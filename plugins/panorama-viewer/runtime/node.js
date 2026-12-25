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
import { PanoramaRenderer } from './panorama-gl.js';

const PROTOCOL = 'hios-plugin-node/v1';
const PLUGIN_ID = 'panorama-viewer';

const qs = (id) => document.getElementById(id);

const els = {
  stage: qs('stage'),
  canvas: qs('panoCanvas'),
  modeSeg: qs('modeSeg'),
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
  selectAspect: qs('selectAspect'),
  btnCapture: qs('btnCapture'),
  fileInput: qs('fileInput'),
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
let currentGpano = null;
let currentSpec = null;
let lastNonFlatMode = 'equirectangular';
let loadToken = 0;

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

function showToast(text, isError = false, duration = 2600) {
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

  // Seam check button is meaningful when horizontal 360 wrapping is active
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
    els.specBadge.textContent = currentSpec.badgeText;
    els.specBadge.hidden = false;
  } else {
    els.specBadge.hidden = true;
  }

  // Cylindrical span slider
  const showSpan = hasImg && mode === 'cylindrical';
  els.spanControl.hidden = !showSpan;
  if (showSpan) {
    const val = Math.round(geom.spanHDeg);
    if (document.activeElement !== els.rangeSpan) els.rangeSpan.value = String(val);
    els.valSpan.textContent = `${val}°`;
  }

  // Source badge & local file picker visibility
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

  // Export aspect selector
  if (els.selectAspect.value !== state.exportAspect) {
    els.selectAspect.value = state.exportAspect;
  }

  // Camera readout
  if (!hasImg) {
    els.readout.textContent = '等待全景图输入';
    return;
  }
  const dims = `${renderer.imageWidth}×${renderer.imageHeight}`;
  if (mode === 'flat') {
    els.readout.textContent = `${dims} · 平面展开 · 缩放 ${flatZoom.toFixed(1)}× · 双击定位`;
  } else {
    const dir = formatDirectionLabel(state.yaw, geom.wrapX);
    els.readout.textContent = `${dims} · ${dir} ${Math.round(state.yaw)}° · 俯仰 ${Math.round(state.pitch)}° · 视角 ${Math.round(state.fov)}°`;
  }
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
          // Ping-pong smoothly across partial cylindrical panorama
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

  // Try direct fetch first (works on Electron hios-asset:// and same-origin URLs)
  try {
    const res = await fetch(source, { credentials: 'omit' });
    if (res.ok) return await res.blob();
  } catch {
    // Fall through to host asset-read / Tauri localhost fallback
  }

  if (/^hios-asset:/i.test(source)) {
    // Preferred cross-platform bridge: host reads bytes cleanly up to 64 MiB
    try {
      const reply = await hostRequest('asset-read', { source }, 'asset-result', 30000);
      if (reply?.dataUrl) {
        const res = await fetch(reply.dataUrl);
        if (res.ok) return await res.blob();
      }
    } catch {
      // Fallback for Tauri Windows custom protocol mapping
      const altUrl = source.replace(/^hios-asset:\/\//i, 'http://hios-asset.localhost/');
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

async function loadPanoramaFromBlob(blob, sourceSignature, isNewSource) {
  const token = ++loadToken;
  // Read header bytes for XMP GPano detection (safe, bounded)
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

  if (isNewSource) {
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

async function loadPanoramaSource(source, forceReload = false) {
  if (!source) {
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

  const sig = source.length > 200 ? `${source.slice(0, 96)}::${source.length}::${source.slice(-48)}` : source;
  if (!forceReload && sig === loadedSourceKey && renderer?.hasImage) {
    renderScene();
    return;
  }

  const isNewSource = Boolean(state.sourceSignature && state.sourceSignature !== sig) || !state.sourceSignature;
  try {
    showToast('正在加载全景图…', false, 0);
    const blob = await fetchImageBlob(source);
    await loadPanoramaFromBlob(blob, sig, isNewSource);
    els.toastPill.hidden = true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showToast(msg, true, 4000);
  }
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
          key: `pano-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name || 'panorama.jpg',
          mime,
          bytes,
        }, 'file-store-result', 45000);
        storedUrl = String(res?.result?.url || '');
      } catch {
        // Standalone or restricted host fallback: still display immediately in memory
      }
    }

    state.localAssetUrl = storedUrl;
    state.localAssetName = file.name || 'panorama';
    const sig = storedUrl || `local:${file.name}:${file.size}:${file.lastModified}`;
    await loadPanoramaFromBlob(file, sig, true);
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
    opt.textContent = preset.width > 0 ? `${preset.label}` : preset.label;
    els.selectAspect.appendChild(opt);
  }
  els.selectAspect.value = state.exportAspect;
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

    // Grab-the-world sensitivity scaled by current FOV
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

  // Double-click: jump into panorama from flat view, or reset view in 3D modes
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

  // Wheel FOV zoom (prevents ReactFlow canvas zoom leakage)
  els.stage.addEventListener('wheel', (e) => {
    if (!renderer?.hasImage) return;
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

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape' && expanded) {
      e.preventDefault();
      persistState(true);
      post('view-close', {});
      return;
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
  }

  const upstream = extractImageSource(payload.inputs?.image);
  activeUpstreamSource = upstream;
  const effectiveSource = upstream || state.localAssetUrl || '';

  syncThemeColors();
  updateHud();
  post('loaded', { ready: true });

  if (effectiveSource) {
    void loadPanoramaSource(effectiveSource);
  } else {
    void loadPanoramaSource('');
  }
}

function initBridge() {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const msg = event.data;
    if (!msg || msg.protocol !== PROTOCOL) return;
    if (msg.pluginId && msg.pluginId !== PLUGIN_ID) return;
    if (hostOrigin !== null && event.origin !== hostOrigin) return;

    if (msg.type === 'asset-result' || msg.type === 'file-store-result' || msg.type === 'file-result') {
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
      const upstream = extractImageSource(inputs.image);
      activeUpstreamSource = upstream;
      const effectiveSource = upstream || state.localAssetUrl || '';
      void loadPanoramaSource(effectiveSource);
      return;
    }

    if (msg.type === 'run') {
      try {
        captureCurrentPerspective(false);
      } catch (err) {
        post('error', {
          runId: msg.payload?.runId,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    }
  });

  // React to theme updates written by hios-ui.js
  new MutationObserver(() => {
    syncThemeColors();
    renderScene();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });

  window.addEventListener('beforeunload', () => {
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

  // Standalone browser preview hook (useful for automated Playwright/UI testing)
  window.__hiosPanoramaDebug = {
    loadDataUrl: (dataUrl) => loadPanoramaSource(dataUrl, true),
    getState: () => ({ ...state, geometry: activeGeometry(), imageWidth: renderer.imageWidth, imageHeight: renderer.imageHeight, isWebGL2: renderer.isWebGL2 }),
    setMode,
    setAngles: (yaw, pitch, fov) => {
      if (yaw !== undefined) state.yaw = yaw;
      if (pitch !== undefined) state.pitch = pitch;
      if (fov !== undefined) state.fov = fov;
      renderScene();
    },
    capturePreview: (w = 960, h = 540) => renderer.captureView(w, h, {
      mode: activeGeometry().activeMode,
      yaw: state.yaw,
      pitch: state.pitch,
      fov: state.fov,
      spanHRad: activeGeometry().spanHRad,
      cylHalfHeight: activeGeometry().cylHalfHeight,
      wrapX: activeGeometry().wrapX,
      showGrid: false,
      flatZoom: 1,
      flatPanX: 0,
      flatPanY: 0,
    }),
  };

  initBridge();
}

boot();
