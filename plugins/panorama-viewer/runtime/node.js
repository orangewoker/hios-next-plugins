import {
  EXPORT_ASPECTS,
  PROJECTION_MODES,
  clamp,
  clampCameraToGeometry,
  computeEffectiveGeometry,
  createDefaultState,
  detectPanoramaSpec,
  formatDirectionLabel,
  normalizeState,
  normalizeYaw,
  parseGPanoXmp,
  resolveExportDimensions,
  uvToCameraAngles,
} from '../shared/panorama-math.js';
import {
  AI_STYLE_PRESETS,
  CUBE_FACES,
  DEFAULT_OVERLAP_FOV_DEG,
  buildCubeFacePrompt,
  buildGlobalPanoramaPrompt,
  buildPatchFixPrompt,
  resolutionConfig,
} from '../shared/panorama-stitch.js';
import { PanoramaRenderer } from './panorama-gl.js';
import {
  canvasToBlob,
  compositePatchIntoPanorama,
  extractSixCubeFaces,
  stitchSixFacesToPanorama,
} from './panorama-stitch-gl.js';
import {
  discoverEditModels,
  extractPromptText,
  runAiImageEdit,
  runWithConcurrency,
  saveBlobToDisk,
  storeBlobToHost,
  toAssetRef,
  toFetchUrl,
} from './panorama-ai.js';

const PROTOCOL = 'hios-plugin-node/v1';
const PLUGIN_ID = 'panorama-viewer';

const qs = (id) => document.getElementById(id);

const els = {
  stage: qs('stage'),
  canvas: qs('panoCanvas'),
  modeSeg: qs('modeSeg'),
  compareSeg: qs('compareSeg'),
  specBadge: qs('specBadge'),
  btnGrid: qs('btnGrid'),
  btnSeam: qs('btnSeam'),
  btnAutoRotate: qs('btnAutoRotate'),
  btnReset: qs('btnReset'),
  btnExpand: qs('btnExpand'),
  emptyOverlay: qs('emptyOverlay'),
  btnOpenEmpty: qs('btnOpenEmpty'),
  dropOverlay: qs('dropOverlay'),
  toastPill: qs('toastPill'),
  readout: qs('readout'),
  spanControl: qs('spanControl'),
  rangeSpan: qs('rangeSpan'),
  valSpan: qs('valSpan'),
  sourcePill: qs('sourcePill'),
  btnOpenFile: qs('btnOpenFile'),
  btnAiStudio: qs('btnAiStudio'),
  btnOutputPanoBar: qs('btnOutputPanoBar'),
  selectAspect: qs('selectAspect'),
  btnCapture: qs('btnCapture'),
  fileInput: qs('fileInput'),

  // AI Drawer
  aiDrawer: qs('aiDrawer'),
  tabAiRender: qs('tabAiRender'),
  tabAiPatch: qs('tabAiPatch'),
  btnAiClose: qs('btnAiClose'),
  paneAiRender: qs('paneAiRender'),
  paneAiPatch: qs('paneAiPatch'),
  aiModeCards: qs('aiModeCards'),
  selectAiModel: qs('selectAiModel'),
  btnRefreshModels: qs('btnRefreshModels'),
  aiResSeg: qs('aiResSeg'),
  aiUpstreamPromptBadge: qs('aiUpstreamPromptBadge'),
  aiPresets: qs('aiPresets'),
  inputAiPrompt: qs('inputAiPrompt'),
  aiProgress: qs('aiProgress'),
  aiProgressText: qs('aiProgressText'),
  aiProgressPct: qs('aiProgressPct'),
  aiProgressFill: qs('aiProgressFill'),
  aiError: qs('aiError'),
  btnAiStart: qs('btnAiStart'),
  btnAiCancel: qs('btnAiCancel'),
  aiResultSection: qs('aiResultSection'),
  aiResultSummary: qs('aiResultSummary'),
  btnSendPanoToCanvas: qs('btnSendPanoToCanvas'),
  btnSavePanoDisk: qs('btnSavePanoDisk'),
  aiFacesGrid: qs('aiFacesGrid'),

  // Patch tab
  aiPatchTarget: qs('aiPatchTarget'),
  selectPatchModel: qs('selectPatchModel'),
  inputPatchPrompt: qs('inputPatchPrompt'),
  patchProgress: qs('patchProgress'),
  patchProgressText: qs('patchProgressText'),
  patchProgressPct: qs('patchProgressPct'),
  patchError: qs('patchError'),
  btnPatchRun: qs('btnPatchRun'),
  btnPatchUndo: qs('btnPatchUndo'),
  btnPatchCancel: qs('btnPatchCancel'),
};

let state = createDefaultState();
let hostOrigin = null;
let nodeId = '';
let expanded = false;
let hostFeatures = {};
let lastSentStateJson = '';
let persistTimer = 0;
let toastTimer = 0;

let renderer = null;
let loadedObjectUrl = '';
let loadedSourceKey = '';
let activeUpstreamSource = '';
let activeUpstreamPrompt = '';
let originalSourceUrl = '';
let originalBlobCache = null;
let resultBlobCache = null;
let currentGpano = null;
let currentSpec = null;
let lastNonFlatMode = 'equirectangular';
let loadToken = 0;

// AI Studio runtime state
let aiDrawerOpen = false;
let aiActiveTab = 'render'; // 'render' | 'patch'
let aiModels = [];
let aiModelsLoaded = false;
let aiBusy = false;
let aiAbortController = null;
let latestFaceInputs = []; // In-memory [{ id, blob, assetUrl }] for fast single-face reroll
const faceThumbCache = new Map(); // assetUrl -> small dataUrl thumbnail for instant UI rendering

// Flat mode transient pan/zoom (non-persistent)
let flatZoom = 1;
let flatPanX = 0;
let flatPanY = 0;

// Pointer drag & smooth inertial damping
let dragState = null;
let velYaw = 0;
let velPitch = 0;
let animFrameId = 0;
let lastAnimTs = 0;

const pendingRequests = new Map();

function post(type, payload = {}) {
  if (window.parent === window) return;
  const target = hostOrigin && hostOrigin !== 'null' ? hostOrigin : '*';
  window.parent.postMessage({ protocol: PROTOCOL, nodeId, pluginId: PLUGIN_ID, type, payload }, target);
}

function hostRequest(type, payload, expectedResponseType, timeoutMs = 30000) {
  const requestId = typeof crypto?.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      pendingRequests.delete(requestId);
      reject(new Error('宿主请求超时'));
    }, timeoutMs);
    pendingRequests.set(requestId, { resolve, reject, timer, expectedResponseType });
    post(type, { ...payload, requestId });
  });
}

function settleHostRequest(responseType, payload) {
  const id = String(payload?.requestId || '');
  const entry = pendingRequests.get(id);
  if (!entry || entry.expectedResponseType !== responseType) return false;
  pendingRequests.delete(id);
  window.clearTimeout(entry.timer);
  if (payload?.error) entry.reject(new Error(String(payload.error)));
  else entry.resolve(payload);
  return true;
}

function showToast(text, isError = false, duration = 2800) {
  window.clearTimeout(toastTimer);
  els.toastPill.textContent = text;
  els.toastPill.classList.toggle('is-error', isError);
  els.toastPill.hidden = false;
  if (duration > 0) {
    toastTimer = window.setTimeout(() => {
      els.toastPill.hidden = true;
    }, duration);
  }
}

function extractImageSource(value) {
  if (!value) return '';
  if (Array.isArray(value)) return extractImageSource(value[0]);
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    return extractImageSource(value.source || value.dataUrl || value.url || value.value || '');
  }
  return '';
}

function sourceSig(source) {
  if (!source) return '';
  return source.length > 200 ? `${source.slice(0, 96)}::${source.length}::${source.slice(-48)}` : source;
}

function hasValidAiResult() {
  return Boolean(state.aiResultUrl && (!state.aiResultMeta?.sourceSignature || !originalSourceUrl || state.aiResultMeta.sourceSignature === sourceSig(originalSourceUrl)));
}

function activeDisplaySource() {
  if (hasValidAiResult() && state.viewLayer !== 'original') {
    return state.aiResultUrl;
  }
  return originalSourceUrl;
}

function activeGeometry() {
  const vpW = Math.max(1, els.stage.clientWidth);
  const vpH = Math.max(1, els.stage.clientHeight);
  const imgW = renderer?.imageWidth || 2000;
  const imgH = renderer?.imageHeight || 1000;
  return computeEffectiveGeometry({
    mode: state.mode,
    imageWidth: imgW,
    imageHeight: imgH,
    customSpanHDeg: state.spanHDeg,
    gpano: currentGpano,
    viewportAspect: vpW / vpH,
    fovDeg: state.fov,
  });
}

function persistState(immediate = false) {
  const nextJson = JSON.stringify(state);
  if (nextJson === lastSentStateJson) return;
  const send = () => {
    lastSentStateJson = JSON.stringify(state);
    post('state', { state });
  };
  window.clearTimeout(persistTimer);
  if (immediate) send();
  else persistTimer = window.setTimeout(send, 160);
}

function syncThemeColors() {
  if (!renderer) return;
  const style = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.dataset.theme === 'light';
  const bg = isLight ? '#e9ecf1' : '#121418';
  const accent = style.getPropertyValue('--hios-accent').trim() || '#007aff';
  renderer.setThemeColors(bg, accent);
}

function renderScene() {
  if (!renderer) return;
  const geom = activeGeometry();
  const clamped = clampCameraToGeometry(state, geom);
  state.yaw = clamped.yaw;
  state.pitch = clamped.pitch;
  state.fov = clamped.fov;
  if (geom.activeMode !== 'flat') lastNonFlatMode = geom.activeMode;

  renderer.render({
    mode: geom.activeMode,
    yaw: state.yaw,
    pitch: state.pitch,
    fov: state.fov,
    spanHRad: geom.spanHRad,
    cylHalfHeight: geom.cylHalfHeight,
    wrapX: geom.wrapX,
    showGrid: state.showGrid,
    flatZoom,
    flatPanX,
    flatPanY,
  });

  updateHud(geom);
}

function updateAiPanelUi(geom = activeGeometry()) {
  const hasImg = Boolean(renderer?.hasImage);
  const hasAi = hasValidAiResult();

  els.btnAiStudio.disabled = !hasImg;
  els.btnAiStudio.setAttribute('aria-expanded', String(aiDrawerOpen));
  els.aiDrawer.hidden = !aiDrawerOpen || !hasImg;

  // Compare toggle in top HUD
  els.compareSeg.hidden = !hasImg || !hasAi;
  for (const btn of els.compareSeg.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.layer === state.viewLayer));
  }

  // Output panorama quick button in bottom bar
  els.btnOutputPanoBar.hidden = !hasImg || !hasAi;
  els.btnOutputPanoBar.disabled = aiBusy;

  // Tabs
  els.tabAiRender.setAttribute('aria-selected', String(aiActiveTab === 'render'));
  els.tabAiPatch.setAttribute('aria-selected', String(aiActiveTab === 'patch'));
  els.paneAiRender.hidden = aiActiveTab !== 'render';
  els.paneAiPatch.hidden = aiActiveTab !== 'patch';

  // Mode cards & resolution
  for (const card of els.aiModeCards.querySelectorAll('.ai-mode-card')) {
    card.setAttribute('aria-checked', String(card.dataset.aiMode === state.aiMode));
    card.disabled = aiBusy;
  }
  for (const btn of els.aiResSeg.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.res === state.aiResolution));
    btn.disabled = aiBusy;
  }

  const resCfg = resolutionConfig(state.aiResolution);
  const callCount = state.aiMode === 'upscale' ? 6 : 7;
  els.btnAiStart.textContent = aiBusy
    ? '正在生成…'
    : `开始生成 ${resCfg.id.toUpperCase()} 全景（${callCount} 次）`;
  els.btnAiStart.disabled = aiBusy || !hasImg || !selectedAiModel();
  els.btnAiCancel.hidden = !aiBusy;
  els.selectAiModel.disabled = aiBusy;
  els.btnRefreshModels.disabled = aiBusy;
  els.inputAiPrompt.disabled = aiBusy;
  els.aiUpstreamPromptBadge.hidden = !activeUpstreamPrompt;

  // Result section & 6-face reroll tiles
  els.aiResultSection.hidden = !hasAi;
  if (hasAi) {
    const meta = state.aiResultMeta;
    const dims = meta?.width && meta?.height ? `${meta.width}×${meta.height}` : `${renderer?.imageWidth || 0}×${renderer?.imageHeight || 0}`;
    els.aiResultSummary.textContent = `高清全景已就绪 · ${dims}`;
    els.btnSendPanoToCanvas.disabled = aiBusy;
    els.btnSavePanoDisk.disabled = aiBusy;
  }
  for (const btn of els.aiFacesGrid.querySelectorAll('.ai-face-reroll')) {
    btn.disabled = aiBusy;
  }

  // Patch tab live readout
  const dir = formatDirectionLabel(state.yaw, geom.wrapX);
  els.aiPatchTarget.textContent = `当前对准：${dir} ${Math.round(state.yaw)}° · 俯仰 ${Math.round(state.pitch)}° · 视角 ${Math.round(state.fov)}°`;
  els.selectPatchModel.disabled = aiBusy;
  els.inputPatchPrompt.disabled = aiBusy;
  els.btnPatchRun.disabled = aiBusy || !hasImg || !selectedAiModel() || geom.activeMode === 'flat';
  els.btnPatchCancel.hidden = !aiBusy;
  els.btnPatchUndo.hidden = !state.aiPrevUrl || aiBusy;
}

function updateHud(geom = activeGeometry()) {
  const hasImg = Boolean(renderer?.hasImage);
  const mode = geom.activeMode;

  els.emptyOverlay.hidden = hasImg;
  els.stage.classList.toggle('is-empty', !hasImg);
  els.stage.classList.toggle('is-flat', hasImg && mode === 'flat');
  els.btnCapture.disabled = !hasImg;
  els.btnGrid.disabled = !hasImg;
  els.btnAutoRotate.disabled = !hasImg || mode === 'flat';
  els.btnReset.disabled = !hasImg;

  const seamAvailable = hasImg && mode !== 'flat' && geom.wrapX;
  els.btnSeam.hidden = !seamAvailable;

  for (const btn of els.modeSeg.querySelectorAll('button')) {
    const btnMode = btn.dataset.mode;
    btn.setAttribute('aria-pressed', String(btnMode === mode));
    btn.disabled = !hasImg;
  }

  els.btnGrid.setAttribute('aria-pressed', String(state.showGrid));
  els.btnAutoRotate.setAttribute('aria-pressed', String(state.autoRotate));
  els.btnExpand.textContent = expanded ? '↙ 返回节点' : '⛶ 全屏';
  els.btnExpand.title = expanded ? '返回画布节点 (Esc)' : '在全屏大窗口中沉浸查看全景';
  els.btnExpand.hidden = hostFeatures.expandedView === false;

  if (hasImg && currentSpec) {
    els.specBadge.textContent = hasValidAiResult() && state.viewLayer !== 'original'
      ? `AI 高清 · ${renderer.imageWidth}×${renderer.imageHeight}`
      : currentSpec.badgeText;
    els.specBadge.hidden = false;
  } else {
    els.specBadge.hidden = true;
  }

  const showSpan = hasImg && mode === 'cylindrical';
  els.spanControl.hidden = !showSpan;
  if (showSpan) {
    const val = Math.round(geom.spanHDeg);
    if (document.activeElement !== els.rangeSpan) els.rangeSpan.value = String(val);
    els.valSpan.textContent = `${val}°`;
  }

  if (activeUpstreamSource) {
    els.sourcePill.textContent = '已连上游';
    els.sourcePill.title = '当前显示上游连接的全景图；断开连线后可打开本地文件';
    els.sourcePill.hidden = false;
    els.btnOpenFile.hidden = true;
  } else if (hasImg) {
    els.sourcePill.textContent = state.localAssetName ? `本地 · ${state.localAssetName.slice(0, 14)}` : '本地图片';
    els.sourcePill.title = state.localAssetName || '本地全景图';
    els.sourcePill.hidden = false;
    els.btnOpenFile.hidden = false;
  } else {
    els.sourcePill.hidden = true;
    els.btnOpenFile.hidden = false;
  }

  if (els.selectAspect.value !== state.exportAspect) {
    els.selectAspect.value = state.exportAspect;
  }

  if (!hasImg) {
    els.readout.textContent = '等待全景图输入';
  } else {
    const dims = `${renderer.imageWidth}×${renderer.imageHeight}`;
    if (mode === 'flat') {
      els.readout.textContent = `${dims} · 平面展开 · 缩放 ${flatZoom.toFixed(1)}× · 双击定位`;
    } else {
      const dir = formatDirectionLabel(state.yaw, geom.wrapX);
      els.readout.textContent = `${dims} · ${dir} ${Math.round(state.yaw)}° · 俯仰 ${Math.round(state.pitch)}° · 视角 ${Math.round(state.fov)}°`;
    }
  }

  updateAiPanelUi(geom);
}

function ensureAnimationLoop() {
  if (animFrameId) return;
  lastAnimTs = performance.now();
  const tick = (now) => {
    animFrameId = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastAnimTs) / 1000));
    lastAnimTs = now;

    if (!renderer?.hasImage) return;
    const geom = activeGeometry();
    let keepGoing = false;

    if (!dragState) {
      if (state.autoRotate && geom.activeMode !== 'flat') {
        const speed = geom.wrapX ? 11 : 9;
        let nextYaw = state.yaw + speed * dt;
        if (!geom.wrapX && geom.maxYawDeg > 0.5) {
          if (!ensureAnimationLoop._dir) ensureAnimationLoop._dir = 1;
          nextYaw = state.yaw + speed * dt * ensureAnimationLoop._dir;
          if (nextYaw >= geom.maxYawDeg) {
            nextYaw = geom.maxYawDeg;
            ensureAnimationLoop._dir = -1;
          } else if (nextYaw <= -geom.maxYawDeg) {
            nextYaw = -geom.maxYawDeg;
            ensureAnimationLoop._dir = 1;
          }
        }
        state.yaw = geom.wrapX ? normalizeYaw(nextYaw) : nextYaw;
        keepGoing = true;
      }

      if (Math.abs(velYaw) > 0.02 || Math.abs(velPitch) > 0.02) {
        if (geom.activeMode !== 'flat') {
          state.yaw += velYaw * dt * 60;
          state.pitch += velPitch * dt * 60;
        }
        const damping = Math.pow(0.86, dt * 60);
        velYaw *= damping;
        velPitch *= damping;
        if (Math.abs(velYaw) <= 0.02) velYaw = 0;
        if (Math.abs(velPitch) <= 0.02) velPitch = 0;
        if (velYaw !== 0 || velPitch !== 0) keepGoing = true;
        else persistState(false);
      }
    }

    renderScene();
    if (keepGoing) {
      animFrameId = window.requestAnimationFrame(tick);
    }
  };
  animFrameId = window.requestAnimationFrame(tick);
}

function stopAnimationLoop() {
  if (animFrameId) {
    window.cancelAnimationFrame(animFrameId);
    animFrameId = 0;
  }
  velYaw = 0;
  velPitch = 0;
}

async function fetchImageBlob(source) {
  if (/^data:image\//i.test(source) || /^blob:/i.test(source)) {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`图片读取失败 (${res.status})`);
    return res.blob();
  }

  const fetchCandidate = toFetchUrl(source);
  const canDirectFetch = !/^hios-asset:/i.test(fetchCandidate) || location.protocol === 'hios-plugin:';
  if (canDirectFetch) {
    try {
      const res = await fetch(fetchCandidate, { credentials: 'omit' });
      if (res.ok) return await res.blob();
    } catch {
      // Fall through to raw URL / host asset-read fallback
    }
  }

  if (fetchCandidate !== source && (!/^hios-asset:/i.test(source) || location.protocol === 'hios-plugin:')) {
    try {
      const res = await fetch(source, { credentials: 'omit' });
      if (res.ok) return await res.blob();
    } catch {
      // continue
    }
  }

  const ref = toAssetRef(source);
  if (/^hios-asset:/i.test(ref)) {
    try {
      const reply = await hostRequest('asset-read', { source: ref }, 'asset-result', 30000);
      if (reply?.dataUrl) {
        const res = await fetch(reply.dataUrl);
        if (res.ok) return await res.blob();
      }
    } catch {
      const altUrl = ref.replace(/^hios-asset:\/\//i, 'http://hios-asset.localhost/');
      const res = await fetch(altUrl, { credentials: 'omit' });
      if (res.ok) return await res.blob();
    }
  }

  throw new Error('无法读取全景图资源，请确认图片已连接或重新选择本地文件');
}

function decodeBlobToImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve({ img, objectUrl: url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片解码失败，请确认文件为有效的 JPG / PNG / WebP'));
    };
    img.src = url;
  });
}

async function loadImageFromUrl(url) {
  const blob = await fetchImageBlob(url);
  return { ...(await decodeBlobToImage(blob)), blob };
}

async function loadPanoramaFromBlob(blob, sourceSignature, isNewSource, preserveCamera = false) {
  const token = ++loadToken;
  let gpano = null;
  try {
    const headBuf = await blob.slice(0, Math.min(blob.size, 262144)).arrayBuffer();
    gpano = parseGPanoXmp(new Uint8Array(headBuf));
    if (!gpano && blob.size > 262144) {
      const tailBuf = await blob.slice(Math.max(262144, blob.size - 65536)).arrayBuffer();
      gpano = parseGPanoXmp(new Uint8Array(tailBuf));
    }
  } catch {
    gpano = null;
  }

  const { img, objectUrl } = await decodeBlobToImage(blob);
  if (token !== loadToken) {
    URL.revokeObjectURL(objectUrl);
    return;
  }

  if (loadedObjectUrl) URL.revokeObjectURL(loadedObjectUrl);
  loadedObjectUrl = objectUrl;
  loadedSourceKey = sourceSignature;
  currentGpano = gpano;
  renderer.setImage(img);
  currentSpec = detectPanoramaSpec(renderer.imageWidth, renderer.imageHeight, gpano);

  if (isNewSource && !preserveCamera) {
    state.mode = currentSpec.suggestedMode;
    state.spanHDeg = 0;
    state.yaw = gpano?.initialHeading ?? 0;
    state.pitch = gpano?.initialPitch ?? 0;
    state.fov = currentSpec.recommendedFov;
    state.sourceSignature = sourceSignature;
    flatZoom = 1;
    flatPanX = 0;
    flatPanY = 0;
    persistState(false);
  } else if (state.mode === 'auto') {
    state.mode = currentSpec.suggestedMode;
    state.fov = currentSpec.recommendedFov;
  }

  renderScene();
  if (state.autoRotate) ensureAnimationLoop();
  post('loaded', {
    ready: true,
    width: renderer.imageWidth,
    height: renderer.imageHeight,
    mode: activeGeometry().activeMode,
  });
}

async function loadActiveDisplay(forceReload = false, preserveCamera = false) {
  const src = activeDisplaySource();
  if (!src) {
    if (loadedSourceKey) {
      loadedSourceKey = '';
      if (loadedObjectUrl) {
        URL.revokeObjectURL(loadedObjectUrl);
        loadedObjectUrl = '';
      }
      currentGpano = null;
      currentSpec = null;
      stopAnimationLoop();
      renderer?.clearImage();
      renderScene();
    }
    return;
  }

  const sig = sourceSig(src);
  if (!forceReload && sig === loadedSourceKey && renderer?.hasImage) {
    renderScene();
    return;
  }

  const origSig = sourceSig(originalSourceUrl);
  const isNewSource = !preserveCamera && (Boolean(state.sourceSignature && state.sourceSignature !== origSig) || !state.sourceSignature);

  try {
    if (!preserveCamera) showToast('正在加载全景图…', false, 0);
    const blob = await fetchImageBlob(src);
    if (src === originalSourceUrl) originalBlobCache = blob;
    if (src === state.aiResultUrl) resultBlobCache = blob;
    await loadPanoramaFromBlob(blob, sig, isNewSource, preserveCamera);
    if (!preserveCamera) els.toastPill.hidden = true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showToast(msg, true, 4000);
  }
}

function handleSourceChange(newOriginalUrl) {
  const prevOrigSig = sourceSig(originalSourceUrl);
  const nextOrigSig = sourceSig(newOriginalUrl);
  originalSourceUrl = newOriginalUrl;

  if (prevOrigSig && nextOrigSig && prevOrigSig !== nextOrigSig) {
    // Switched to a brand-new input panorama: clear previous AI result cache
    if (state.aiResultMeta?.sourceSignature && state.aiResultMeta.sourceSignature !== nextOrigSig) {
      state.aiResultUrl = '';
      state.aiPrevUrl = '';
      state.aiResultMeta = null;
      state.viewLayer = 'result';
      resultBlobCache = null;
      latestFaceInputs = [];
      renderFaceTiles();
      persistState(false);
    }
    originalBlobCache = null;
  }
  if (!nextOrigSig) {
    originalBlobCache = null;
  }
  void loadActiveDisplay();
}

async function openLocalFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    showToast('请选择图片文件（JPG / PNG / WebP）', true);
    return;
  }
  try {
    showToast('正在载入本地全景图…', false, 0);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = file.type && /^image\/(?:png|jpeg|webp|avif)$/i.test(file.type)
      ? file.type
      : (/\.png$/i.test(file.name) ? 'image/png' : /\.webp$/i.test(file.name) ? 'image/webp' : 'image/jpeg');

    let storedUrl = '';
    if (window.parent !== window) {
      try {
        const res = await hostRequest('file-store', {
          key: `pano_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          name: file.name || 'panorama.jpg',
          mime,
          bytes,
        }, 'file-store-result', 45000);
        storedUrl = toAssetRef(String(res?.result?.url || ''));
      } catch {
        // Standalone fallback
      }
    }

    state.localAssetUrl = storedUrl;
    state.localAssetName = file.name || 'panorama';
    const sig = storedUrl || `local:${file.name}:${file.size}:${file.lastModified}`;
    originalSourceUrl = storedUrl || sig;
    originalBlobCache = file;
    state.aiResultUrl = '';
    state.aiPrevUrl = '';
    state.aiResultMeta = null;
    state.viewLayer = 'result';
    resultBlobCache = null;
    latestFaceInputs = [];
    renderFaceTiles();

    await loadPanoramaFromBlob(file, sourceSig(originalSourceUrl), true, false);
    state.sourceSignature = sourceSig(originalSourceUrl);
    persistState(true);
    if (activeUpstreamSource) {
      showToast('已预览本地全景图（断开上游连线可保持本地图）', false, 3200);
    } else {
      els.toastPill.hidden = true;
    }
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), true, 4000);
  }
}

/* ==================== AI Model Discovery & Drawer ==================== */

function selectedAiModel() {
  const key = state.aiModelKey || els.selectAiModel.value;
  return aiModels.find((m) => m.key === key) || aiModels[0] || null;
}

function populateModelSelects() {
  const targets = [els.selectAiModel, els.selectPatchModel];
  for (const sel of targets) {
    sel.innerHTML = '';
    if (!aiModels.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '未检测到图片编辑模型（请在设置配置 AI 路由）';
      sel.appendChild(opt);
      continue;
    }
    for (const m of aiModels) {
      const opt = document.createElement('option');
      opt.value = m.key;
      opt.textContent = m.label;
      sel.appendChild(opt);
    }
    const valid = aiModels.find((m) => m.key === state.aiModelKey);
    const chosen = valid ? valid.key : aiModels[0].key;
    state.aiModelKey = chosen;
    sel.value = chosen;
  }
  updateAiPanelUi();
}

async function refreshAiModels(silent = false) {
  if (window.parent === window) {
    populateModelSelects();
    return;
  }
  try {
    aiModels = await discoverEditModels(hostRequest);
    aiModelsLoaded = true;
    populateModelSelects();
  } catch (err) {
    if (!silent) {
      showAiError(err instanceof Error ? err.message : String(err));
    }
    populateModelSelects();
  }
}

function showAiError(msg) {
  const text = String(msg || '').trim();
  els.aiError.textContent = text;
  els.aiError.hidden = !text;
}

function showPatchError(msg) {
  const text = String(msg || '').trim();
  els.patchError.textContent = text;
  els.patchError.hidden = !text;
}

function setAiProgress(text, pct = null) {
  els.aiProgress.hidden = false;
  els.aiProgressText.textContent = text;
  if (typeof pct === 'number' && Number.isFinite(pct)) {
    const p = clamp(Math.round(pct), 0, 100, 0);
    els.aiProgressPct.textContent = `${p}%`;
    els.aiProgressFill.style.width = `${p}%`;
  } else {
    els.aiProgressPct.textContent = '';
  }
}

function hideAiProgress() {
  els.aiProgress.hidden = true;
  els.aiProgressFill.style.width = '0%';
}

function makeFaceThumbDataUrl(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 160, 160);
    return c.toDataURL('image/jpeg', 0.8);
  } catch {
    return '';
  }
}

function renderFaceTiles() {
  els.aiFacesGrid.innerHTML = '';
  const faces = state.aiResultMeta?.faces || [];
  if (!faces.length) return;
  for (let i = 0; i < CUBE_FACES.length; i++) {
    const face = CUBE_FACES[i];
    const saved = faces.find((f) => f.id === face.id);
    if (!saved?.url) continue;

    const tile = document.createElement('div');
    tile.className = 'ai-face-tile';
    const img = document.createElement('img');
    const cachedThumb = faceThumbCache.get(saved.url);
    const directSrc = toFetchUrl(saved.url);
    if (cachedThumb) {
      img.src = cachedThumb;
    } else if (!/^hios-asset:/i.test(directSrc) || location.protocol === 'hios-plugin:') {
      img.src = directSrc;
      img.addEventListener('error', () => {
        void loadImageFromUrl(saved.url).then((loaded) => {
          const thumb = makeFaceThumbDataUrl(loaded.img);
          URL.revokeObjectURL(loaded.objectUrl);
          if (thumb) {
            faceThumbCache.set(saved.url, thumb);
            img.src = thumb;
          }
        }).catch(() => {});
      }, { once: true });
    } else {
      void loadImageFromUrl(saved.url).then((loaded) => {
        const thumb = makeFaceThumbDataUrl(loaded.img);
        URL.revokeObjectURL(loaded.objectUrl);
        if (thumb) {
          faceThumbCache.set(saved.url, thumb);
          img.src = thumb;
        }
      }).catch(() => {});
    }
    img.alt = face.label;
    img.loading = 'lazy';
    img.addEventListener('click', () => {
      state.mode = 'equirectangular';
      state.yaw = face.yaw;
      state.pitch = face.pitch;
      state.fov = 78;
      renderScene();
    });
    img.title = `点击跳转查看「${face.label}」视角`;

    const label = document.createElement('span');
    label.className = 'ai-face-label';
    label.textContent = face.label;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ai-face-reroll';
    btn.textContent = '重跑';
    btn.disabled = aiBusy;
    btn.title = `只重新渲染「${face.label}」这一面，并自动重新匀色无缝拼回全景`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      void rerollSingleFace(i);
    });

    tile.appendChild(img);
    tile.appendChild(label);
    tile.appendChild(btn);
    els.aiFacesGrid.appendChild(tile);
  }
}

function effectiveUserPrompt() {
  const typed = state.aiPrompt.trim();
  if (activeUpstreamPrompt && typed) return `${activeUpstreamPrompt}\n${typed}`;
  return typed || activeUpstreamPrompt || '';
}

async function encodeAndStorePanorama(canvas, resId) {
  // 8K JPEG 0.96 is ~8-14 MB (visually lossless, always safe under 64 MiB host limit & fast on canvas)
  const mime = resId === '4k' ? 'image/jpeg' : 'image/jpeg';
  const quality = 0.96;
  const blob = await canvasToBlob(canvas, mime, quality);
  const name = `全景高清-${resId.toUpperCase()}-${canvas.width}x${canvas.height}-${Date.now().toString(36)}.jpg`;
  const stored = await storeBlobToHost(hostRequest, blob, name, undefined);
  return { ...stored, blob, name, width: canvas.width, height: canvas.height };
}

/**
 * Full foolproof pipeline:
 *  - Mode 'from-base': (1) 2K Global Panorama Pass -> (2) Extract 6 overlapping 108° faces
 *    -> (3) Refine 6 faces at 1K/2K (concurrency=3) -> (4) Auto RGB gain balance + GPU 2-band stitch
 *  - Mode 'upscale':   (1) Extract 6 overlapping 108° faces directly -> (2) Refine 6 faces -> (3) Stitch
 */
async function runFullAiPanorama() {
  if (aiBusy) return;
  const model = selectedAiModel();
  if (!model) {
    showAiError('请先在 HIOS「设置 → AI 路由」配置并启用支持图生图/编辑的图片模型');
    return;
  }
  if (!originalSourceUrl && !originalBlobCache) {
    showAiError('请先连接或打开一张全景图');
    return;
  }

  aiBusy = true;
  showAiError('');
  const controller = new AbortController();
  aiAbortController = controller;
  const { signal } = controller;
  const resCfg = resolutionConfig(state.aiResolution);
  const isFromBase = state.aiMode === 'from-base';
  const totalCalls = isFromBase ? 7 : 6;
  const userPrompt = effectiveUserPrompt();
  let completedCalls = 0;

  updateAiPanelUi();
  const openedUrlsToRevoke = [];

  try {
    // Load original panorama image
    setAiProgress('正在读取原始全景图…', 3);
    const origBlob = originalBlobCache || (await fetchImageBlob(originalSourceUrl));
    originalBlobCache = origBlob;
    const origDecoded = await decodeBlobToImage(origBlob);
    openedUrlsToRevoke.push(origDecoded.objectUrl);

    let splitSourceImage = origDecoded.img;

    // Step 1 (from-base mode): Global 2K Panorama Pass to lock unified lighting & color temperature
    if (isFromBase) {
      setAiProgress(`[1/${totalCalls}] 正在进行全屋光影统一定调…`, 8);
      // Prepare clean 2048x1024 draft image for fast global AI pass
      const gCanvas = document.createElement('canvas');
      gCanvas.width = 2048;
      gCanvas.height = 1024;
      const gCtx = gCanvas.getContext('2d');
      gCtx.imageSmoothingEnabled = true;
      gCtx.imageSmoothingQuality = 'high';
      gCtx.drawImage(origDecoded.img, 0, 0, 2048, 1024);
      const gBlob = await canvasToBlob(gCanvas, 'image/jpeg', 0.94);
      const gStored = await storeBlobToHost(hostRequest, gBlob, 'pano-global-input.jpg', 'draft');
      signal.throwIfAborted();

      const globalOutUrl = await runAiImageEdit({
        hostRequest,
        model,
        prompt: buildGlobalPanoramaPrompt(userPrompt),
        imageAssetUrl: gStored.url,
        size: resCfg.globalSize,
        signal,
        onStage: (stage, sec) => {
          setAiProgress(`[1/${totalCalls}] 全局光影定调 · ${stage}${sec ? ` (${sec}s)` : ''}`, 10);
        },
      });
      completedCalls += 1;
      signal.throwIfAborted();

      setAiProgress(`[${completedCalls}/${totalCalls}] 全局定调完成，正在拆 6 面重叠视角…`, 18);
      const globalLoaded = await loadImageFromUrl(globalOutUrl);
      openedUrlsToRevoke.push(globalLoaded.objectUrl);
      splitSourceImage = globalLoaded.img;
    } else {
      setAiProgress('正在带重叠边拆出 6 个透视面…', 8);
    }

    // Step 2: Extract 6 overlapping 108° rectilinear faces on GPU
    const extracted = await extractSixCubeFaces(renderer, splitSourceImage, resCfg.faceSize, DEFAULT_OVERLAP_FOV_DEG);
    signal.throwIfAborted();

    // Store all 6 input face drafts so AI jobs can reference them cleanly
    setAiProgress('正在上传 6 个面图准备并发精修…', isFromBase ? 22 : 14);
    latestFaceInputs = [];
    for (const item of extracted) {
      const stored = await storeBlobToHost(hostRequest, item.blob, `pano-in-${item.face.id}.jpg`, 'draft');
      latestFaceInputs.push({ id: item.face.id, label: item.face.label, blob: item.blob, assetUrl: stored.url });
      signal.throwIfAborted();
    }

    // Step 3: Refine all 6 faces with concurrency = 3 (safe under host max-4 cap)
    const faceStates = CUBE_FACES.map((f) => ({ id: f.id, label: f.label, status: '等待' }));
    const updateFacesProgress = () => {
      const activeLabels = faceStates.filter((f) => f.status === '运行').map((f) => f.label).join('/');
      const pct = 22 + Math.round((completedCalls / totalCalls) * 68);
      setAiProgress(
        `[${completedCalls}/${totalCalls}] 正在精修 6 面细节${activeLabels ? `（${activeLabels}）` : ''}…`,
        pct,
      );
    };
    updateFacesProgress();

    const aiFaceAssetUrls = await runWithConcurrency(
      latestFaceInputs,
      3,
      async (item, idx) => {
        faceStates[idx].status = '运行';
        updateFacesProgress();
        const url = await runAiImageEdit({
          hostRequest,
          model,
          prompt: buildCubeFacePrompt(item.id, userPrompt, !isFromBase),
          imageAssetUrl: item.assetUrl,
          size: resCfg.aiFaceSize,
          signal,
          onStage: () => updateFacesProgress(),
        });
        faceStates[idx].status = '完成';
        completedCalls += 1;
        updateFacesProgress();
        return url;
      },
      signal,
    );
    signal.throwIfAborted();

    // Step 4: Decode all 6 rendered faces -> automatic gain balance + GPU 2-band seamless stitch
    setAiProgress(`正在自动匀色并无缝拼回 ${resCfg.id.toUpperCase()} 全景…`, 93);
    const loadedFaces = [];
    for (const url of aiFaceAssetUrls) {
      const loaded = await loadImageFromUrl(url);
      openedUrlsToRevoke.push(loaded.objectUrl);
      const thumb = makeFaceThumbDataUrl(loaded.img);
      if (thumb) faceThumbCache.set(url, thumb);
      loadedFaces.push(loaded.img);
      signal.throwIfAborted();
    }

    const stitched = await stitchSixFacesToPanorama(loadedFaces, resCfg.outWidth, resCfg.outHeight, DEFAULT_OVERLAP_FOV_DEG);
    signal.throwIfAborted();

    setAiProgress('正在保存高清全景图…', 97);
    const saved = await encodeAndStorePanorama(stitched.canvas, resCfg.id);

    state.aiPrevUrl = state.aiResultUrl || '';
    state.aiResultUrl = saved.url;
    state.aiResultMeta = {
      width: saved.width,
      height: saved.height,
      mode: state.aiMode,
      resolution: resCfg.id,
      faceFov: DEFAULT_OVERLAP_FOV_DEG,
      sourceSignature: sourceSig(originalSourceUrl),
      faces: CUBE_FACES.map((f, idx) => ({ id: f.id, url: aiFaceAssetUrls[idx] })),
    };
    state.viewLayer = 'result';
    state.mode = 'equirectangular';
    resultBlobCache = saved.blob;
    persistState(true);

    await loadPanoramaFromBlob(saved.blob, sourceSig(saved.url), false, true);
    renderFaceTiles();
    hideAiProgress();
    requestAnimationFrame(() => {
      els.aiResultSection.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    showToast(`已完成 ${saved.width}×${saved.height} 无缝高清全景！可在画布直接 360° 检查或发到画布`, false, 4500);
  } catch (err) {
    hideAiProgress();
    const msg = err instanceof Error ? err.message : String(err);
    if (!signal.aborted) {
      showAiError(msg);
      showToast(msg, true, 4000);
    } else {
      showToast('已取消 AI 全景生成', false, 2400);
    }
  } finally {
    for (const url of openedUrlsToRevoke) URL.revokeObjectURL(url);
    aiBusy = false;
    aiAbortController = null;
    updateAiPanelUi();
  }
}

/**
 * Re-render ONLY 1 of the 6 cube faces, then re-run auto RGB gain matching +
 * GPU 2-band seamless stitching in < 250ms.
 */
async function rerollSingleFace(faceIdx) {
  if (aiBusy) return;
  const face = CUBE_FACES[faceIdx];
  const model = selectedAiModel();
  if (!face || !model) {
    showAiError('请先选择可用的 AI 生图模型');
    return;
  }
  const existingFaces = state.aiResultMeta?.faces || [];
  if (existingFaces.length !== 6) {
    showAiError('当前缺少完整的 6 面记录，请重新生成完整全景');
    return;
  }

  aiBusy = true;
  showAiError('');
  const controller = new AbortController();
  aiAbortController = controller;
  const { signal } = controller;
  const resCfg = resolutionConfig(state.aiResultMeta?.resolution || state.aiResolution);
  const fovDeg = state.aiResultMeta?.faceFov || DEFAULT_OVERLAP_FOV_DEG;
  const isEnhanceOnly = state.aiResultMeta?.mode === 'upscale';
  const openedUrlsToRevoke = [];
  updateAiPanelUi();

  try {
    setAiProgress(`正在准备重跑「${face.label}」面…`, 15);
    let inputAssetUrl = latestFaceInputs[faceIdx]?.assetUrl || '';
    if (!inputAssetUrl) {
      // Fallback: extract this face fresh from the rendered panorama (to preserve global lighting) or original
      const baseSrc = state.aiResultUrl || originalSourceUrl;
      const loadedBase = await loadImageFromUrl(baseSrc);
      openedUrlsToRevoke.push(loadedBase.objectUrl);
      const extracted = await extractSixCubeFaces(renderer, loadedBase.img, resCfg.faceSize, fovDeg);
      const stored = await storeBlobToHost(hostRequest, extracted[faceIdx].blob, `pano-in-${face.id}.jpg`, 'draft');
      inputAssetUrl = stored.url;
    }
    signal.throwIfAborted();

    const newFaceUrl = await runAiImageEdit({
      hostRequest,
      model,
      prompt: buildCubeFacePrompt(face.id, effectiveUserPrompt(), isEnhanceOnly),
      imageAssetUrl: inputAssetUrl,
      size: resCfg.aiFaceSize,
      signal,
      onStage: (stage, sec) => {
        setAiProgress(`重跑「${face.label}」· ${stage}${sec ? ` (${sec}s)` : ''}`, 48);
      },
    });
    signal.throwIfAborted();

    const nextFaceUrls = CUBE_FACES.map((f, idx) => (idx === faceIdx ? newFaceUrl : existingFaces.find((x) => x.id === f.id)?.url));
    setAiProgress('正在重新匀色并无缝拼回全景…', 82);
    const loadedFaces = [];
    for (const url of nextFaceUrls) {
      const loaded = await loadImageFromUrl(url);
      openedUrlsToRevoke.push(loaded.objectUrl);
      const thumb = makeFaceThumbDataUrl(loaded.img);
      if (thumb) faceThumbCache.set(url, thumb);
      loadedFaces.push(loaded.img);
      signal.throwIfAborted();
    }

    const stitched = await stitchSixFacesToPanorama(loadedFaces, resCfg.outWidth, resCfg.outHeight, fovDeg);
    const saved = await encodeAndStorePanorama(stitched.canvas, resCfg.id);

    state.aiPrevUrl = state.aiResultUrl || '';
    state.aiResultUrl = saved.url;
    state.aiResultMeta = {
      ...state.aiResultMeta,
      width: saved.width,
      height: saved.height,
      faces: CUBE_FACES.map((f, idx) => ({ id: f.id, url: nextFaceUrls[idx] })),
    };
    state.viewLayer = 'result';
    resultBlobCache = saved.blob;
    persistState(true);

    await loadPanoramaFromBlob(saved.blob, sourceSig(saved.url), false, true);
    renderFaceTiles();
    hideAiProgress();
    showToast(`「${face.label}」已重跑并无缝拼回 ${saved.width}×${saved.height} 全景`, false, 3600);
  } catch (err) {
    hideAiProgress();
    const msg = err instanceof Error ? err.message : String(err);
    if (!signal.aborted) {
      showAiError(msg);
      showToast(msg, true, 4000);
    }
  } finally {
    for (const url of openedUrlsToRevoke) URL.revokeObjectURL(url);
    aiBusy = false;
    aiAbortController = null;
    updateAiPanelUi();
  }
}

/**
 * Point-and-fix local perspective patch:
 * Captures the exact camera view (yaw, pitch, fov) at 1:1 -> AI edits -> border RGB gain match
 * -> feathered back-projection onto the active 4K/8K (or original) panorama.
 */
async function runLocalPatchFix() {
  if (aiBusy) return;
  const model = selectedAiModel();
  if (!model) {
    showPatchError('请先在 HIOS「设置 → AI 路由」配置并启用支持图生图/编辑的图片模型');
    return;
  }
  if (!renderer?.hasImage) {
    showPatchError('尚未加载全景图');
    return;
  }

  aiBusy = true;
  showPatchError('');
  els.patchProgress.hidden = false;
  els.patchProgressText.textContent = '正在截取当前视角…';
  els.patchProgressPct.textContent = '';

  const controller = new AbortController();
  aiAbortController = controller;
  const { signal } = controller;
  const openedUrlsToRevoke = [];
  updateAiPanelUi();

  try {
    const geom = activeGeometry();
    const clamped = clampCameraToGeometry(state, geom);
    const cam = { yaw: clamped.yaw, pitch: clamped.pitch, fov: clamp(clamped.fov, 32, 105, 72), aspect: 1 };
    const isHighRes = (renderer.imageWidth || 0) >= 6000;
    const patchPx = isHighRes ? 1536 : 1024;
    const aiSize = isHighRes ? '2048x2048' : '1024x1024';

    const snap = renderer.captureView(patchPx, patchPx, {
      mode: 'equirectangular',
      yaw: cam.yaw,
      pitch: cam.pitch,
      fov: cam.fov,
      spanHRad: Math.PI * 2,
      cylHalfHeight: 1,
      wrapX: true,
      showGrid: false,
      flatZoom: 1,
      flatPanX: 0,
      flatPanY: 0,
    });

    const origPatchImg = new Image();
    await new Promise((resolve, reject) => {
      origPatchImg.onload = resolve;
      origPatchImg.onerror = () => reject(new Error('局部视角截取解码失败'));
      origPatchImg.src = snap.dataUrl;
    });
    const capCanvas = document.createElement('canvas');
    capCanvas.width = patchPx;
    capCanvas.height = patchPx;
    capCanvas.getContext('2d').drawImage(origPatchImg, 0, 0, patchPx, patchPx);
    const capBlob = await canvasToBlob(capCanvas, 'image/jpeg', 0.95);
    const storedCap = await storeBlobToHost(hostRequest, capBlob, 'pano-patch-input.jpg', 'draft');
    signal.throwIfAborted();

    els.patchProgressText.textContent = 'AI 正在修补当前视角…';
    const editedUrl = await runAiImageEdit({
      hostRequest,
      model,
      prompt: buildPatchFixPrompt(els.inputPatchPrompt.value),
      imageAssetUrl: storedCap.url,
      size: aiSize,
      signal,
      onStage: (stage, sec) => {
        els.patchProgressText.textContent = `局部修补 · ${stage}`;
        els.patchProgressPct.textContent = sec ? `${sec}s` : '';
      },
    });
    signal.throwIfAborted();

    els.patchProgressText.textContent = '正在无痕羽化贴回全景图…';
    const baseSrc = activeDisplaySource();
    const baseLoaded = await loadImageFromUrl(baseSrc);
    const patchLoaded = await loadImageFromUrl(editedUrl);
    openedUrlsToRevoke.push(baseLoaded.objectUrl, patchLoaded.objectUrl);

    const composited = await compositePatchIntoPanorama(baseLoaded.img, origPatchImg, patchLoaded.img, cam);
    const resId = composited.canvas.width >= 6000 ? '8k' : '4k';
    const saved = await encodeAndStorePanorama(composited.canvas, resId);

    state.aiPrevUrl = state.aiResultUrl || '';
    state.aiResultUrl = saved.url;
    state.aiResultMeta = {
      ...(state.aiResultMeta || { mode: state.aiMode, resolution: resId, faceFov: DEFAULT_OVERLAP_FOV_DEG, faces: [] }),
      width: saved.width,
      height: saved.height,
      sourceSignature: sourceSig(originalSourceUrl),
    };
    state.viewLayer = 'result';
    resultBlobCache = saved.blob;
    persistState(true);

    await loadPanoramaFromBlob(saved.blob, sourceSig(saved.url), false, true);
    showToast('当前视角已无痕修补并贴回全景图！', false, 3400);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!signal.aborted) {
      showPatchError(msg);
      showToast(msg, true, 4000);
    } else {
      showToast('已取消局部修补', false, 2200);
    }
  } finally {
    for (const url of openedUrlsToRevoke) URL.revokeObjectURL(url);
    els.patchProgress.hidden = true;
    aiBusy = false;
    aiAbortController = null;
    updateAiPanelUi();
  }
}

async function undoLastPatch() {
  if (aiBusy || !state.aiPrevUrl) return;
  const prev = state.aiPrevUrl;
  state.aiResultUrl = prev;
  state.aiPrevUrl = '';
  state.viewLayer = 'result';
  resultBlobCache = null;
  persistState(true);
  await loadActiveDisplay(true, true);
  showToast('已恢复到上一步全景图');
}

function sendAiPanoramaToCanvas(addToCanvas = true) {
  if (!state.aiResultUrl) throw new Error('请先生成高清全景图');
  const w = state.aiResultMeta?.width || renderer?.imageWidth || 4096;
  const h = state.aiResultMeta?.height || renderer?.imageHeight || 2048;
  const resTag = w >= 6000 ? '8K' : '4K';
  post('output', {
    output: {
      kind: 'image',
      portId: 'panorama',
      source: state.aiResultUrl,
      width: w,
      height: h,
      mime: 'image/jpeg',
      name: `AI高清全景-${resTag}-${w}x${h}.jpg`,
      metadata: {
        alreadyStored: true,
        addToCanvas,
        projection: 'equirectangular',
      },
    },
  });
  if (addToCanvas) {
    showToast(`已将 ${w}×${h} 高清全景图发送到画布`);
  }
}

async function saveAiPanoramaDisk() {
  if (!state.aiResultUrl) return;
  try {
    showToast('正在准备保存高清全景图…', false, 0);
    const blob = resultBlobCache || (await fetchImageBlob(state.aiResultUrl));
    resultBlobCache = blob;
    const w = state.aiResultMeta?.width || renderer?.imageWidth || 4096;
    const h = state.aiResultMeta?.height || renderer?.imageHeight || 2048;
    const resTag = w >= 6000 ? '8K' : '4K';
    const saved = await saveBlobToDisk(hostRequest, blob, `AI高清全景-${resTag}-${w}x${h}.jpg`, hostFeatures.fileSave !== false);
    if (saved) showToast(`已保存 ${w}×${h} 高清全景图`);
    else els.toastPill.hidden = true;
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), true, 4000);
  }
}

/* ==================== Viewing & Perspective Capture ==================== */

function resetView() {
  stopAnimationLoop();
  const geom = activeGeometry();
  state.yaw = currentGpano?.initialHeading ?? 0;
  state.pitch = currentGpano?.initialPitch ?? 0;
  if (geom.activeMode === 'little-planet') state.fov = 96;
  else if (geom.activeMode === 'cylindrical') state.fov = currentSpec?.recommendedFov ?? 52;
  else state.fov = 75;
  flatZoom = 1;
  flatPanX = 0;
  flatPanY = 0;
  renderScene();
  persistState(true);
}

function jumpToSeam() {
  stopAnimationLoop();
  state.autoRotate = false;
  state.yaw = 180;
  state.pitch = 0;
  state.showGrid = true;
  renderScene();
  persistState(true);
  showToast('已定位于 ±180° 背面接缝处，可缩放检查拼接', false, 2600);
}

function setMode(nextMode) {
  if (!renderer?.hasImage) return;
  const prevGeom = activeGeometry();
  if (prevGeom.activeMode === nextMode) return;
  stopAnimationLoop();
  state.mode = nextMode;
  if (nextMode === 'little-planet') {
    state.fov = 96;
    state.pitch = 0;
  } else if (nextMode === 'cylindrical') {
    state.fov = currentSpec?.recommendedFov ?? 52;
    state.pitch = 0;
  } else if (nextMode === 'equirectangular') {
    state.fov = 75;
  } else if (nextMode === 'flat') {
    state.autoRotate = false;
    flatZoom = 1;
    flatPanX = 0;
    flatPanY = 0;
  }
  renderScene();
  persistState(true);
}

function captureCurrentPerspective(addToCanvas = false) {
  if (!renderer?.hasImage) {
    throw new Error('请先连接或打开全景图');
  }
  const geom = activeGeometry();
  const dims = resolveExportDimensions(state.exportAspect, els.stage.clientWidth, els.stage.clientHeight);
  const captureMode = geom.activeMode === 'flat' ? lastNonFlatMode : geom.activeMode;
  const capGeom = computeEffectiveGeometry({
    mode: captureMode,
    imageWidth: renderer.imageWidth,
    imageHeight: renderer.imageHeight,
    customSpanHDeg: state.spanHDeg,
    gpano: currentGpano,
    viewportAspect: dims.width / dims.height,
    fovDeg: state.fov,
  });
  const clamped = clampCameraToGeometry(state, capGeom);

  const snap = renderer.captureView(dims.width, dims.height, {
    mode: capGeom.activeMode,
    yaw: clamped.yaw,
    pitch: clamped.pitch,
    fov: clamped.fov,
    spanHRad: capGeom.spanHRad,
    cylHalfHeight: capGeom.cylHalfHeight,
    wrapX: capGeom.wrapX,
    showGrid: false,
    flatZoom: 1,
    flatPanX: 0,
    flatPanY: 0,
  });

  const name = `全景视角-${capGeom.activeMode}-yaw${Math.round(clamped.yaw)}-fov${Math.round(clamped.fov)}.png`;
  post('output', {
    output: {
      kind: 'image',
      portId: 'view',
      source: snap.dataUrl,
      dataUrl: snap.dataUrl,
      width: snap.width,
      height: snap.height,
      mime: 'image/png',
      name,
      metadata: {
        addToCanvas,
        projection: capGeom.activeMode,
        yaw: clamped.yaw,
        pitch: clamped.pitch,
        fov: clamped.fov,
      },
    },
  });
  return snap;
}

function buildStaticControls() {
  els.modeSeg.innerHTML = '';
  for (const mode of PROJECTION_MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.mode = mode.id;
    btn.textContent = mode.shortLabel;
    btn.title = mode.hint;
    btn.addEventListener('click', () => setMode(mode.id));
    els.modeSeg.appendChild(btn);
  }

  els.selectAspect.innerHTML = '';
  for (const preset of EXPORT_ASPECTS) {
    const opt = document.createElement('option');
    opt.value = preset.id;
    opt.textContent = preset.label;
    els.selectAspect.appendChild(opt);
  }
  els.selectAspect.value = state.exportAspect;

  // Quick style preset chips inside AI drawer
  els.aiPresets.innerHTML = '';
  for (const preset of AI_STYLE_PRESETS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ai-preset-chip';
    chip.textContent = preset.label;
    chip.title = preset.prompt;
    chip.addEventListener('click', () => {
      if (aiBusy) return;
      state.aiPrompt = preset.prompt;
      els.inputAiPrompt.value = preset.prompt;
      persistState(true);
    });
    els.aiPresets.appendChild(chip);
  }
}

function bindEvents() {
  els.btnGrid.addEventListener('click', () => {
    state.showGrid = !state.showGrid;
    renderScene();
    persistState(true);
  });

  els.btnSeam.addEventListener('click', jumpToSeam);

  els.btnAutoRotate.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    if (state.autoRotate) ensureAnimationLoop();
    else stopAnimationLoop();
    updateHud();
    persistState(true);
  });

  els.btnReset.addEventListener('click', resetView);

  els.btnExpand.addEventListener('click', () => {
    persistState(true);
    post(expanded ? 'view-close' : 'view-open', {});
  });

  // Before / After 360° compare toggle (preserves exact yaw/pitch/fov!)
  for (const btn of els.compareSeg.querySelectorAll('button')) {
    btn.addEventListener('click', () => {
      const layer = btn.dataset.layer === 'original' ? 'original' : 'result';
      if (state.viewLayer === layer) return;
      state.viewLayer = layer;
      persistState(false);
      void loadActiveDisplay(true, true);
    });
  }

  // AI Studio Drawer controls
  els.btnAiStudio.addEventListener('click', () => {
    aiDrawerOpen = !aiDrawerOpen;
    if (aiDrawerOpen) {
      if (!aiModelsLoaded) void refreshAiModels(true);
      renderFaceTiles();
    }
    updateAiPanelUi();
  });

  els.btnAiClose.addEventListener('click', () => {
    aiDrawerOpen = false;
    updateAiPanelUi();
  });

  els.tabAiRender.addEventListener('click', () => {
    aiActiveTab = 'render';
    updateAiPanelUi();
  });

  els.tabAiPatch.addEventListener('click', () => {
    aiActiveTab = 'patch';
    if (!aiModelsLoaded) void refreshAiModels(true);
    updateAiPanelUi();
  });

  for (const card of els.aiModeCards.querySelectorAll('.ai-mode-card')) {
    card.addEventListener('click', () => {
      if (aiBusy) return;
      state.aiMode = card.dataset.aiMode === 'upscale' ? 'upscale' : 'from-base';
      persistState(true);
      updateAiPanelUi();
    });
  }

  for (const btn of els.aiResSeg.querySelectorAll('button')) {
    btn.addEventListener('click', () => {
      if (aiBusy) return;
      state.aiResolution = btn.dataset.res === '4k' ? '4k' : '8k';
      persistState(true);
      updateAiPanelUi();
    });
  }

  const syncModelChoice = (val) => {
    state.aiModelKey = val;
    els.selectAiModel.value = val;
    els.selectPatchModel.value = val;
    persistState(true);
    updateAiPanelUi();
  };
  els.selectAiModel.addEventListener('change', () => syncModelChoice(els.selectAiModel.value));
  els.selectPatchModel.addEventListener('change', () => syncModelChoice(els.selectPatchModel.value));
  els.btnRefreshModels.addEventListener('click', () => void refreshAiModels(false));

  els.inputAiPrompt.addEventListener('input', () => {
    state.aiPrompt = els.inputAiPrompt.value;
    persistState(false);
  });

  els.btnAiStart.addEventListener('click', () => void runFullAiPanorama());
  els.btnAiCancel.addEventListener('click', () => aiAbortController?.abort(new Error('用户已取消')));
  els.btnSendPanoToCanvas.addEventListener('click', () => sendAiPanoramaToCanvas(true));
  els.btnOutputPanoBar.addEventListener('click', () => sendAiPanoramaToCanvas(true));
  els.btnSavePanoDisk.addEventListener('click', () => void saveAiPanoramaDisk());

  els.btnPatchRun.addEventListener('click', () => void runLocalPatchFix());
  els.btnPatchCancel.addEventListener('click', () => aiAbortController?.abort(new Error('用户已取消')));
  els.btnPatchUndo.addEventListener('click', () => void undoLastPatch());

  // Stop wheel events inside the AI drawer from zooming the panorama canvas underneath
  els.aiDrawer.addEventListener('wheel', (e) => {
    e.stopPropagation();
  }, { passive: true });
  els.aiDrawer.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });

  els.rangeSpan.addEventListener('input', () => {
    state.spanHDeg = clamp(els.rangeSpan.value, 60, 360, 210);
    renderScene();
    persistState(false);
  });

  els.rangeSpan.addEventListener('dblclick', () => {
    state.spanHDeg = 0;
    if (currentSpec) state.fov = currentSpec.recommendedFov;
    renderScene();
    persistState(true);
    showToast('已恢复自动估算水平覆盖角');
  });

  els.selectAspect.addEventListener('change', () => {
    state.exportAspect = els.selectAspect.value;
    persistState(true);
  });

  const triggerFilePicker = () => {
    els.fileInput.value = '';
    els.fileInput.click();
  };
  els.btnOpenEmpty.addEventListener('click', triggerFilePicker);
  els.btnOpenFile.addEventListener('click', triggerFilePicker);
  els.fileInput.addEventListener('change', () => {
    const file = els.fileInput.files?.[0];
    if (file) void openLocalFile(file);
  });

  els.btnCapture.addEventListener('click', () => {
    try {
      const snap = captureCurrentPerspective(true);
      showToast(`已截取 ${snap.width}×${snap.height} 视角并发送到画布`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err), true);
    }
  });

  // File drag & drop onto stage
  let dragDepth = 0;
  const hasFileData = (e) => Array.from(e.dataTransfer?.types || []).includes('Files');
  els.stage.addEventListener('dragenter', (e) => {
    if (!hasFileData(e)) return;
    e.preventDefault();
    dragDepth += 1;
    els.dropOverlay.hidden = false;
  });
  els.stage.addEventListener('dragover', (e) => {
    if (!hasFileData(e)) return;
    e.preventDefault();
  });
  els.stage.addEventListener('dragleave', (e) => {
    if (!hasFileData(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) els.dropOverlay.hidden = true;
  });
  els.stage.addEventListener('drop', (e) => {
    if (!hasFileData(e)) return;
    e.preventDefault();
    dragDepth = 0;
    els.dropOverlay.hidden = true;
    const file = e.dataTransfer?.files?.[0];
    if (file) void openLocalFile(file);
  });

  // Pointer drag-to-look
  els.canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !renderer?.hasImage) return;
    e.preventDefault();
    e.stopPropagation();
    els.stage.focus({ preventScroll: true });
    els.canvas.setPointerCapture(e.pointerId);
    stopAnimationLoop();
    state.autoRotate = false;
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
    };
    els.stage.classList.add('is-dragging');
  });

  els.canvas.addEventListener('pointermove', (e) => {
    if (!dragState || dragState.pointerId !== e.pointerId || !renderer?.hasImage) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.moved += Math.hypot(dx, dy);

    const geom = activeGeometry();
    const rect = els.canvas.getBoundingClientRect();
    const h = Math.max(120, rect.height);
    const w = Math.max(120, rect.width);

    if (geom.activeMode === 'flat') {
      if (flatZoom > 1.01) {
        const imgAspect = renderer.imageWidth / Math.max(1, renderer.imageHeight);
        const vpAspect = w / h;
        const scaleX = vpAspect >= imgAspect ? imgAspect / vpAspect : 1;
        const scaleY = vpAspect >= imgAspect ? 1 : vpAspect / imgAspect;
        flatPanX = clamp(flatPanX + dx / (w * scaleX * flatZoom), -0.5, 0.5, 0);
        flatPanY = clamp(flatPanY - dy / (h * scaleY * flatZoom), -0.5, 0.5, 0);
        renderScene();
      }
      return;
    }

    const degPerPx = geom.fov / h;
    const dYaw = -dx * degPerPx * (geom.activeMode === 'little-planet' ? 1.15 : 1.0);
    const dPitch = dy * degPerPx * (geom.activeMode === 'little-planet' ? 0.8 : 1.0);
    state.yaw += dYaw;
    state.pitch += dPitch;
    velYaw = dYaw * 0.65;
    velPitch = dPitch * 0.65;
    renderScene();
  });

  const endPointerDrag = (e) => {
    if (!dragState || dragState.pointerId !== e.pointerId) return;
    const wasClick = dragState.moved < 5;
    const clickX = e.clientX;
    const clickY = e.clientY;
    dragState = null;
    els.stage.classList.remove('is-dragging');
    try {
      if (els.canvas.hasPointerCapture(e.pointerId)) els.canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const geom = activeGeometry();
    if (wasClick && geom.activeMode === 'flat' && renderer?.hasImage) {
      const rect = els.canvas.getBoundingClientRect();
      const uv = renderer.flatPointerToUv(
        (clickX - rect.left) / Math.max(1, rect.width),
        (clickY - rect.top) / Math.max(1, rect.height),
        flatZoom,
        flatPanX,
        flatPanY,
      );
      if (uv) {
        const target = uvToCameraAngles(
          uv.u,
          uv.v,
          lastNonFlatMode,
          renderer.imageWidth,
          renderer.imageHeight,
          state.spanHDeg,
          currentGpano,
        );
        state.yaw = target.yaw;
        state.pitch = target.pitch;
        state.showGrid = true;
        renderScene();
        persistState(true);
      }
      return;
    }

    if (Math.abs(velYaw) > 0.08 || Math.abs(velPitch) > 0.08) {
      ensureAnimationLoop();
    } else {
      velYaw = 0;
      velPitch = 0;
      persistState(true);
    }
  };
  els.canvas.addEventListener('pointerup', endPointerDrag);
  els.canvas.addEventListener('pointercancel', endPointerDrag);

  els.canvas.addEventListener('dblclick', (e) => {
    if (!renderer?.hasImage) return;
    e.preventDefault();
    e.stopPropagation();
    const geom = activeGeometry();
    if (geom.activeMode === 'flat') {
      const rect = els.canvas.getBoundingClientRect();
      const uv = renderer.flatPointerToUv(
        (e.clientX - rect.left) / Math.max(1, rect.width),
        (e.clientY - rect.top) / Math.max(1, rect.height),
        flatZoom,
        flatPanX,
        flatPanY,
      );
      if (uv) {
        const target = uvToCameraAngles(
          uv.u,
          uv.v,
          lastNonFlatMode,
          renderer.imageWidth,
          renderer.imageHeight,
          state.spanHDeg,
          currentGpano,
        );
        state.yaw = target.yaw;
        state.pitch = target.pitch;
      }
      setMode(lastNonFlatMode);
      return;
    }
    resetView();
  });

  els.stage.addEventListener('wheel', (e) => {
    if (!renderer?.hasImage) return;
    if (els.aiDrawer && !els.aiDrawer.hidden && els.aiDrawer.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    const geom = activeGeometry();
    if (geom.activeMode === 'flat') {
      const factor = Math.exp(-e.deltaY * 0.0018);
      flatZoom = clamp(flatZoom * factor, 1, 8, 1);
      if (flatZoom <= 1.01) {
        flatZoom = 1;
        flatPanX = 0;
        flatPanY = 0;
      }
      renderScene();
      return;
    }
    const factor = Math.exp(e.deltaY * 0.0012);
    state.fov = clamp(state.fov * factor, geom.minFov, geom.maxFov, geom.fov);
    renderScene();
    persistState(false);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape') {
      if (aiDrawerOpen) {
        e.preventDefault();
        aiDrawerOpen = false;
        updateAiPanelUi();
        return;
      }
      if (expanded) {
        e.preventDefault();
        persistState(true);
        post('view-close', {});
        return;
      }
    }
    if (!renderer?.hasImage) return;
    const step = 6;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      state.yaw -= step;
      renderScene();
      persistState(false);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      state.yaw += step;
      renderScene();
      persistState(false);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.pitch += step * 0.7;
      renderScene();
      persistState(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.pitch -= step * 0.7;
      renderScene();
      persistState(false);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      state.fov = clamp(state.fov * 0.88, 18, 138, 72);
      renderScene();
      persistState(false);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      state.fov = clamp(state.fov * 1.14, 18, 138, 72);
      renderScene();
      persistState(false);
    } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
      e.preventDefault();
      resetView();
    } else if (e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      state.showGrid = !state.showGrid;
      renderScene();
      persistState(true);
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      if (activeGeometry().wrapX) jumpToSeam();
    } else if (e.key === ' ') {
      e.preventDefault();
      state.autoRotate = !state.autoRotate;
      if (state.autoRotate) ensureAnimationLoop();
      else stopAnimationLoop();
      updateHud();
      persistState(true);
    } else if (e.key === '1') {
      setMode('equirectangular');
    } else if (e.key === '2') {
      setMode('cylindrical');
    } else if (e.key === '3') {
      setMode('little-planet');
    } else if (e.key === '4') {
      setMode('flat');
    }
  });
}

function hydrate(payload = {}) {
  nodeId = String(payload.nodeId || nodeId || '');
  if (payload.features && typeof payload.features === 'object') {
    hostFeatures = payload.features;
  }
  expanded = Boolean(payload.view?.expanded);
  document.documentElement.dataset.expanded = expanded ? 'true' : 'false';

  if (payload.state && typeof payload.state === 'object' && Object.keys(payload.state).length > 0) {
    state = normalizeState(payload.state);
    lastSentStateJson = JSON.stringify(state);
    els.inputAiPrompt.value = state.aiPrompt || '';
  }

  const upstream = extractImageSource(payload.inputs?.image);
  activeUpstreamSource = upstream;
  activeUpstreamPrompt = extractPromptText(payload.inputs?.prompt);

  const effectiveOriginal = upstream || state.localAssetUrl || '';
  syncThemeColors();
  renderFaceTiles();
  updateHud();
  post('loaded', { ready: true });

  handleSourceChange(effectiveOriginal);
  if (!aiModelsLoaded && window.parent !== window) {
    void refreshAiModels(true);
  }
}

function initBridge() {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const msg = event.data;
    if (!msg || msg.protocol !== PROTOCOL) return;
    if (msg.pluginId && msg.pluginId !== PLUGIN_ID) return;
    if (hostOrigin !== null && event.origin !== hostOrigin) return;

    if (
      msg.type === 'asset-result' ||
      msg.type === 'file-store-result' ||
      msg.type === 'file-save-result' ||
      msg.type === 'file-result' ||
      msg.type === 'ai-result'
    ) {
      settleHostRequest(msg.type, msg.payload || {});
      return;
    }

    if (msg.type === 'init') {
      hostOrigin = event.origin;
      hydrate(msg.payload || {});
      return;
    }

    if (msg.type === 'theme') {
      syncThemeColors();
      renderScene();
      return;
    }

    if (msg.type === 'inputs') {
      const inputs = msg.payload?.inputs || msg.payload || {};
      activeUpstreamSource = extractImageSource(inputs.image);
      activeUpstreamPrompt = extractPromptText(inputs.prompt);
      updateAiPanelUi();
      const effectiveOriginal = activeUpstreamSource || state.localAssetUrl || '';
      handleSourceChange(effectiveOriginal);
      return;
    }

    if (msg.type === 'cancel') {
      aiAbortController?.abort(new Error('画布已停止任务'));
      return;
    }

    if (msg.type === 'run') {
      try {
        if (hasValidAiResult()) {
          sendAiPanoramaToCanvas(false);
        } else {
          captureCurrentPerspective(false);
        }
      } catch (err) {
        post('error', {
          runId: msg.payload?.runId,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    }
  });

  new MutationObserver(() => {
    syncThemeColors();
    renderScene();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });

  window.addEventListener('beforeunload', () => {
    aiAbortController?.abort(new Error('页面已关闭'));
    stopAnimationLoop();
    if (loadedObjectUrl) URL.revokeObjectURL(loadedObjectUrl);
    renderer?.dispose();
  });

  post('ready', {});
}

function boot() {
  buildStaticControls();
  renderer = new PanoramaRenderer(els.canvas);
  syncThemeColors();
  bindEvents();

  const resizeStage = () => {
    const w = els.stage.clientWidth;
    const h = els.stage.clientHeight;
    if (w > 0 && h > 0) {
      renderer.resize(w, h);
      renderScene();
    }
  };
  new ResizeObserver(resizeStage).observe(els.stage);
  resizeStage();

  window.__hiosPanoramaDebug = {
    loadDataUrl: (dataUrl) => {
      originalSourceUrl = dataUrl;
      return loadActiveDisplay(true, false);
    },
    getState: () => ({
      ...state,
      geometry: activeGeometry(),
      imageWidth: renderer.imageWidth,
      imageHeight: renderer.imageHeight,
      isWebGL2: renderer.isWebGL2,
      aiDrawerOpen,
    }),
    setMode,
    openAiDrawer: (open = true, tab = 'render') => {
      aiDrawerOpen = open;
      aiActiveTab = tab;
      updateAiPanelUi();
    },
    setAngles: (yaw, pitch, fov) => {
      if (yaw !== undefined) state.yaw = yaw;
      if (pitch !== undefined) state.pitch = pitch;
      if (fov !== undefined) state.fov = fov;
      renderScene();
    },
    extractSixCubeFaces: (size = 512, fov = DEFAULT_OVERLAP_FOV_DEG) =>
      extractSixCubeFaces(renderer, renderer.sourceImage, size, fov),
    stitchSixFaces: (imgs, w = 2048, h = 1024, fov = DEFAULT_OVERLAP_FOV_DEG) =>
      stitchSixFacesToPanorama(imgs, w, h, fov),
  };

  initBridge();
}

boot();
