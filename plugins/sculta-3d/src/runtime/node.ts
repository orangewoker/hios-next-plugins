import type { ScultaEngine, ScultaInvariants, ScultaObservation, ScultaSession } from 'sculta-3d/edge';
import type { ChatTurn } from '../ai-modeler';
import {
  buildDshModelingPrompt,
  buildDshTraceNode,
  buildNativeModelPayload,
  encodeDshModelKey,
  fetchDshCatalog,
  findCatalogModel,
  formatElapsed,
  prepareDshReferenceImages,
  runDshModelingTurn,
  type DshLiveProgress,
  type DshModelCatalog,
  type ScultaWorkspaceVersion,
} from '../dsh-client';
import { highlightSculta } from '../highlight';
import { buildRunOutputs, buildSingleTargetOutput, exportPayloadForTarget } from '../output-plan';
import { presetById } from '../presets';
import {
  bytesToDataUrl,
  loadScultaEngine,
  normalizeOutputTarget,
  outputTargetSpec,
  SCULTA_OUTPUT_TARGETS,
  SCULTA_VIEWS,
  triggerDownload,
  type ScultaOutputTarget,
  type ScultaStageMode,
  type ScultaView,
} from '../sculta-client';
import { createThemedSelect } from '../select';
import { createSculta3DViewer, type Sculta3DViewer, type ViewerDisplayMode } from '../viewer';

const PROTOCOL = 'hios-plugin-node/v1';
const PLUGIN_ID = 'sculta-3d';

type NodeState = {
  sessionId?: string;
  ownerNodeId?: string;
  title?: string;
  code?: string;
  view?: ScultaView;
  mode?: ScultaStageMode;
  cyanotype?: boolean;
  outputFormat?: ScultaOutputTarget;
  selectedDshModelKey?: string;
  selectedDshEffort?: string;
  messages?: ChatTurn[];
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let nodeId = '';
let state: NodeState = {
  sessionId: '',
  mode: '3d',
  view: 'quad',
  cyanotype: false,
  outputFormat: 'glb',
  selectedDshModelKey: '',
  selectedDshEffort: '',
  messages: [],
};
let inputs: Record<string, unknown> = {};
let supportsOutputBatch = false;
let hydrated = false;
let catalogLoaded = false;
let lastUpstreamSig = '';
let engine: ScultaEngine | null = null;
let session: ScultaSession | null = null;
let viewer: Sculta3DViewer | null = null;
let viewerDisplay: ViewerDisplayMode = 'material';
let pngBlobUrl: string | null = null;
let lastObservation: ScultaObservation | null = null;
let lastGlbBytes: Uint8Array | null = null;
let lastSvgText: string | null = null;
let dshCatalog: DshModelCatalog | null = null;
let busy = false;
let stopping = false;
let exporting = false;
let suppressStateEmit = false;
let liveElapsedTimer: number | null = null;
let currentLiveProgress: DshLiveProgress | null = null;

const pendingHost = new Map<string, { resolve: (val: any) => void; reject: (err: Error) => void; timer: number }>();

function post(type: string, payload: Record<string, unknown> = {}) {
  window.parent.postMessage({ protocol: PROTOCOL, pluginId: PLUGIN_ID, nodeId, type, payload }, '*');
}

function hostRequest(type: string, payload: Record<string, unknown>, timeoutMs = 190_000): Promise<any> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const timer = window.setTimeout(() => {
      if (pendingHost.delete(requestId)) reject(new Error('宿主响应超时，请检查 DSH 是否正常运行后重试'));
    }, timeoutMs);
    pendingHost.set(requestId, { resolve, reject, timer });
    post(type, { ...payload, requestId });
  });
}

const aiRequest = (payload: Record<string, unknown>) => hostRequest('ai-request', payload);

function ensureSessionId(): string {
  if (!state.sessionId || !/^[a-f0-9-]{36}$/i.test(state.sessionId)) {
    state.sessionId = crypto.randomUUID();
  }
  return state.sessionId;
}

function storeBinary(name: string, mime: string, bytes: Uint8Array): Promise<{ url: string; name: string; size: number }> {
  const key = `sc-${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
  return hostRequest('file-store', { key, name, mime, bytes }, 30_000);
}

function emitState() {
  if (suppressStateEmit || !nodeId) return;
  post('state', { state });
}

function upstreamPromptText(): string {
  const raw = inputs.prompt ?? inputs.script;
  const extract = (value: unknown): string => {
    if (typeof value === 'string') return value.trim();
    if (value && typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      return String(obj.text || obj.value || '').trim();
    }
    return '';
  };
  if (Array.isArray(raw)) return raw.map(extract).filter(Boolean).join('\n');
  return extract(raw);
}

function upstreamReferenceImages(): Array<{ source: string; name: string }> {
  const collected: Array<{ source: string; name: string }> = [];
  const visit = (value: unknown, depth = 0) => {
    if (!value || depth > 4) return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item, depth + 1);
      return;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (/^(?:hios-asset:\/\/|https?:\/\/hios-asset\.localhost\/|data:image\/)/i.test(trimmed)) {
        collected.push({ source: trimmed, name: `画布参考图 ${collected.length + 1}` });
      }
      return;
    }
    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      const src = String(obj.source || obj.url || obj.dataUrl || obj.assetUrl || obj.mediaUrl || '').trim();
      if (/^(?:hios-asset:\/\/|https?:\/\/hios-asset\.localhost\/|data:image\/)/i.test(src)) {
        collected.push({ source: src, name: String(obj.name || `画布参考图 ${collected.length + 1}`) });
        return;
      }
      for (const key of ['value', 'images', 'files', 'outputs', 'items']) {
        if (key in obj) visit(obj[key], depth + 1);
      }
    }
  };
  visit(inputs.reference);
  return collected
    .filter((item, idx) => collected.findIndex((other) => other.source === item.source) === idx)
    .slice(0, 4);
}

function currentMode(): ScultaStageMode {
  return state.mode || '3d';
}

function currentView(): ScultaView {
  return state.view || 'quad';
}

function currentTitle(): string {
  return state.title?.trim() || 'Sculta 3D';
}

function currentOutputFormat(): ScultaOutputTarget {
  return normalizeOutputTarget(state.outputFormat);
}

function upstreamSignature(): string {
  return JSON.stringify({ p: upstreamPromptText(), r: upstreamReferenceImages().map((i) => i.source) });
}

function syncCodeOverlay() {
  const textarea = $<HTMLTextAreaElement>('codeInput');
  const code = state.code || '';
  if (textarea.value !== code) textarea.value = code;
  const html = highlightSculta(textarea.value);
  $('highlight').innerHTML = textarea.value.endsWith('\n') ? `${html}\n ` : html;
  const lines = Math.max(1, textarea.value.split('\n').length);
  $('gutter').textContent = Array.from({ length: lines }, (_, i) => String(i + 1)).join('\n');
}

function updateUi() {
  const hasModel = Boolean(lastObservation?.ok && state.code?.trim());
  const mode = currentMode();

  $('modelTitle').textContent = currentTitle();
  $('stageEmpty').hidden = hasModel;
  $('viewerStage').hidden = !hasModel || mode !== '3d';
  $('pngPreview').hidden = !hasModel || mode !== 'png';
  $('svgStage').hidden = !hasModel || mode !== 'svg';

  $('stageOverlayBar').hidden = !hasModel;
  $('viewerDisplayTabs').hidden = !hasModel || mode !== '3d';
  $('viewSelectMount').hidden = !hasModel || mode !== 'png';
  $('cyanotypeBtn').hidden = !hasModel || mode !== 'svg';
  $('cyanotypeBtn').classList.toggle('primary', state.cyanotype === true);
  $('svgStage').classList.toggle('cyanotype', state.cyanotype === true);

  for (const btn of $('modeTabs').querySelectorAll('button')) {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  }

  const spec = outputTargetSpec(currentOutputFormat());
  const downloadBtn = $<HTMLButtonElement>('downloadBtn');
  const sendCanvasBtn = $<HTMLButtonElement>('sendCanvasBtn');
  downloadBtn.disabled = !hasModel || exporting;
  downloadBtn.title = `下载 ${spec.label} 到本地`;
  sendCanvasBtn.disabled = !hasModel || exporting;
  sendCanvasBtn.title = `将 ${spec.label} 发送到画布（点击下方「运行」也会输出此格式）`;

  const badge = $('statusBadge');
  if (!hasModel || !lastObservation) {
    badge.hidden = true;
  } else {
    const entries = Object.entries(lastObservation.parts || {}) as Array<[string, ScultaInvariants]>;
    const allWt = entries.length > 0 && entries.every(([, p]) => p.watertight && p.non_manifold_edges === 0);
    badge.hidden = false;
    badge.className = `sc-badge ${allWt ? 'ok' : 'warn'}`;
    badge.textContent = allWt ? '水密 OK' : '非流形';
  }

  const refCount = upstreamReferenceImages().length;
  const hasText = Boolean(upstreamPromptText());
  const hint = $('upstreamHint');
  hint.hidden = !hasText && !refCount;
  if (refCount && hasText) hint.textContent = `已连文本+${refCount}图`;
  else if (refCount) hint.textContent = `已连 ${refCount} 张图`;
  else if (hasText) hint.textContent = '已连文本';
}

function renderLiveProcess(progress: DshLiveProgress | null) {
  currentLiveProgress = progress;
  const host = $('liveProcessHost');
  if (!progress) {
    host.hidden = true;
    host.replaceChildren();
    return;
  }
  host.hidden = false;
  host.replaceChildren(buildDshTraceNode(progress, { compact: true }));
  host.scrollTop = host.scrollHeight;
}

function renderChatLog() {
  const log = $('chatLog');
  const msgs = state.messages || [];
  log.hidden = msgs.length === 0;
  log.replaceChildren();
  for (const m of msgs.slice(-8)) {
    const item = document.createElement('div');
    item.className = `node-msg ${m.role}${m.error ? ' error' : ''}`;

    if (m.role === 'assistant' && m.dshProcess && (m.dshProcess.trace.length || m.dshProcess.processText)) {
      const details = document.createElement('details');
      details.className = 'dsh-turn-details';
      const stepCount = m.dshProcess.trace.length;
      const summary = document.createElement('summary');
      summary.textContent = `查看 DSH 思考与构建过程（${stepCount} 步 · ${formatElapsed(m.dshProcess.elapsedMs)}）`;
      details.append(summary, buildDshTraceNode({ ...m.dshProcess, running: false }, { compact: true, collapsed: true }));
      item.append(details);
    }

    const body = document.createElement('div');
    body.textContent = m.meta ? `${m.text}（${m.meta}）` : m.text;
    item.append(body);
    log.append(item);
  }
  log.scrollTop = log.scrollHeight;
}

function setBusy(next: boolean) {
  busy = next;
  ($<HTMLButtonElement>('sendBtn')).disabled = next;
  ($<HTMLButtonElement>('refreshModelsBtn')).disabled = next;
  $('stopBtn').hidden = !next;
  if (!next) {
    if (liveElapsedTimer !== null) {
      window.clearInterval(liveElapsedTimer);
      liveElapsedTimer = null;
    }
    renderLiveProcess(null);
  }
}

async function ensureViewer(): Promise<Sculta3DViewer> {
  if (!viewer) {
    viewer = createSculta3DViewer($('viewerStage'));
    viewer.setDisplay(viewerDisplay);
  }
  return viewer;
}

async function renderModel(): Promise<boolean> {
  if (!session) return false;
  const code = (state.code || '').trim();
  if (!code) {
    lastObservation = null;
    lastGlbBytes = null;
    lastSvgText = null;
    updateUi();
    return false;
  }
  try {
    session.tx('reset');
    if (typeof (session as any).setUnit === 'function') (session as any).setUnit('m');
    const obs = session.eval(code, { strict: true });
    if (!obs.ok || !Object.keys(obs.parts || {}).length) {
      $('codeErrorBanner').textContent = obs.text || '未产出有效命名零件';
      $('codeErrorBanner').hidden = false;
      return false;
    }
    $('codeErrorBanner').hidden = true;
    lastObservation = obs;
    lastGlbBytes = null;
    lastSvgText = null;
    syncCodeOverlay();
    updateUi();

    const mode = currentMode();
    if (mode === '3d') {
      const glb = session.exportSceneBytes('glb');
      lastGlbBytes = glb;
      const v = await ensureViewer();
      await v.loadGlbBytes(glb);
      v.resizeNow();
    } else if (mode === 'svg') {
      const svg = session.exportSceneSvg();
      lastSvgText = svg;
      $('svgStage').innerHTML = svg;
    } else {
      const png = session.exportScenePngBytes(768, currentView());
      const url = URL.createObjectURL(new Blob([png as BlobPart], { type: 'image/png' }));
      if (pngBlobUrl) URL.revokeObjectURL(pngBlobUrl);
      pngBlobUrl = url;
      ($<HTMLImageElement>('pngPreview')).src = url;
    }
    return true;
  } catch (error) {
    $('codeErrorBanner').textContent = error instanceof Error ? error.message : String(error);
    $('codeErrorBanner').hidden = false;
    return false;
  }
}

async function persistOrDataUrl(name: string, mime: string, bytes: Uint8Array): Promise<{ source: string; alreadyStored: boolean }> {
  try {
    const stored = await storeBinary(name, mime, bytes);
    return { source: stored.url, alreadyStored: true };
  } catch {
    return { source: bytesToDataUrl(bytes, mime), alreadyStored: false };
  }
}

function downloadSelectedTarget() {
  if (!session || !lastObservation?.ok) return;
  const target = currentOutputFormat();
  const payload = exportPayloadForTarget(session, target, currentTitle(), currentView(), {
    glb: lastGlbBytes,
    svg: lastSvgText,
  });
  triggerDownload(payload.bytes, payload.name, payload.mime);
}

async function sendSelectedTargetToCanvas() {
  if (!session || !lastObservation?.ok || exporting) return;
  exporting = true;
  updateUi();
  try {
    const output = await buildSingleTargetOutput({
      adapter: session,
      persist: persistOrDataUrl,
      target: currentOutputFormat(),
      baseName: currentTitle(),
      view: currentView(),
      addToCanvas: true,
      cache: { glb: lastGlbBytes, svg: lastSvgText },
    });
    post('output', { output });
  } catch (error) {
    post('error', { message: error instanceof Error ? error.message : String(error) });
  } finally {
    exporting = false;
    updateUi();
  }
}

async function applyLiveVersion(version: ScultaWorkspaceVersion) {
  state.title = version.title;
  state.code = version.code;
  emitState();
  await renderModel();
}

async function runDshPrompt(rawPrompt?: string): Promise<boolean> {
  if (busy) return false;
  const input = $<HTMLTextAreaElement>('chatInput');
  const prompt = (rawPrompt ?? input.value).trim() || upstreamPromptText();
  const refItems = upstreamReferenceImages();
  if (!prompt && !refItems.length) return false;
  if (!engine || !session) return false;

  if (!dshCatalog) {
    await refreshDshModels();
  }

  if (rawPrompt === undefined) input.value = '';
  const userText = prompt || '根据参考图构建 3D 模型，还原轮廓、比例、结构细节与合理材质。';
  state.messages = [...(state.messages || []), { id: crypto.randomUUID(), role: 'user', text: userText, createdAt: Date.now() }];
  emitState();
  renderChatLog();

  stopping = false;
  setBusy(true);
  const startedAt = Date.now();
  const sessionId = ensureSessionId();
  const nativeModel = buildNativeModelPayload(dshCatalog, state.selectedDshModelKey, state.selectedDshEffort);
  let lastSnapshot: DshLiveProgress | null = null;

  renderLiveProcess({
    running: true,
    elapsedMs: 0,
    modelLabel: nativeModel?.model || dshCatalog?.default?.model || 'DSH 默认模型',
    effortLabel: nativeModel?.reasoningEffort || dshCatalog?.default?.reasoningEffort,
    modelRequests: 0,
    statusText: refItems.length ? `正在预处理 ${refItems.length} 张参考图并启动 DSH…` : '正在连接 DSH 并启动深度思考…',
    trace: [],
    processText: '',
    streamingText: '',
  });

  liveElapsedTimer = window.setInterval(() => {
    if (!busy || !currentLiveProgress) return;
    renderLiveProcess({ ...currentLiveProgress, elapsedMs: Math.max(0, Date.now() - startedAt) });
  }, 1000);

  try {
    const preparedImages = await prepareDshReferenceImages(refItems);
    if (stopping) throw new Error('已停止当前建模任务');

    const outboundPrompt = buildDshModelingPrompt({
      userPrompt: userText,
      currentTitle: currentTitle(),
      currentCode: state.code || '',
      hasImages: preparedImages.length > 0,
    });

    const result = await runDshModelingTurn({
      aiRequest,
      sessionId,
      prompt: outboundPrompt,
      nativeModel,
      images: preparedImages,
      startedAt,
      shouldStop: () => stopping,
      onProgress: (progress) => {
        lastSnapshot = progress;
        renderLiveProcess(progress);
      },
      onVersion: (version) => {
        void applyLiveVersion(version);
      },
    });

    if (result.error && !result.latestVersion) {
      throw new Error(result.error);
    }

    const savedProcess: DshLiveProgress | undefined = lastSnapshot
      ? { ...lastSnapshot, running: false, elapsedMs: result.elapsedMs }
      : undefined;

    if (result.latestVersion) {
      state.title = result.latestVersion.title;
      state.code = result.latestVersion.code;
      lastUpstreamSig = upstreamSignature();
      const ok = await renderModel();
      const replyText = result.text || result.latestVersion.explanation || `已完成「${result.latestVersion.title}」建模。`;
      state.messages = [
        ...(state.messages || []),
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: replyText,
          meta: `${result.latestVersion.partCount} 零件 · ${result.latestVersion.watertight ? '水密 OK' : '非流形'} · ${result.latestVersion.dimsMm}`,
          dshProcess: savedProcess,
          createdAt: Date.now(),
        },
      ];
      emitState();
      renderChatLog();
      return ok;
    }

    state.messages = [
      ...(state.messages || []),
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: result.text || 'DSH 未产出新模型，请展开思考过程查看详情。',
        dshProcess: savedProcess,
        createdAt: Date.now(),
      },
    ];
    emitState();
    renderChatLog();
    return Boolean(lastObservation?.ok);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const savedProcess: DshLiveProgress | undefined = lastSnapshot
      ? { ...lastSnapshot, running: false, error: message }
      : undefined;
    state.messages = [
      ...(state.messages || []),
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: message,
        error: true,
        dshProcess: savedProcess,
        createdAt: Date.now(),
      },
    ];
    emitState();
    renderChatLog();
    return false;
  } finally {
    stopping = false;
    setBusy(false);
  }
}

async function handleGraphRun(runId: string) {
  try {
    if (!session) throw new Error('Sculta WASM 引擎尚未就绪');
    const typedPrompt = ($<HTMLTextAreaElement>('chatInput').value || '').trim();
    const upstreamPrompt = upstreamPromptText();
    const hasUpstream = Boolean(upstreamPrompt || upstreamReferenceImages().length);
    const sig = upstreamSignature();
    let ok = false;
    if (typedPrompt) {
      ok = await runDshPrompt(typedPrompt);
    } else if (hasUpstream && (!state.code?.trim() || sig !== lastUpstreamSig)) {
      ok = await runDshPrompt(upstreamPrompt || undefined);
    } else if (lastObservation?.ok && state.code?.trim()) {
      ok = true;
    } else {
      ok = await renderModel();
    }
    if (!ok || !lastObservation?.ok) throw new Error('尚未生成有效的 3D 模型');

    const { outputs, primary } = await buildRunOutputs({
      adapter: session,
      persist: persistOrDataUrl,
      target: currentOutputFormat(),
      baseName: currentTitle(),
      view: currentView(),
      code: state.code || '',
      cache: { glb: lastGlbBytes, svg: lastSvgText },
    });
    if (supportsOutputBatch && runId) post('output-batch', { runId, outputs });
    else post('output', { output: primary });
  } catch (error) {
    post('error', { message: error instanceof Error ? error.message : String(error) });
  }
}

// Mount themed controls
const modelSelect = createThemedSelect({
  ariaLabel: 'DSH 模型',
  compact: true,
  value: '',
  options: [{ value: '', label: '加载 DSH 模型…' }],
  onChange(value) {
    state.selectedDshModelKey = value;
    syncEffortSelect();
    emitState();
  },
});
$('modelSelectMount').append(modelSelect.root);

const effortSelect = createThemedSelect({
  ariaLabel: '推理深度',
  compact: true,
  value: '',
  options: [{ value: '', label: '默认' }],
  onChange(value) {
    state.selectedDshEffort = value;
    emitState();
  },
});
$('effortSelectMount').append(effortSelect.root);

function syncEffortSelect() {
  const matched = findCatalogModel(dshCatalog, state.selectedDshModelKey);
  const efforts = matched?.model.reasoning?.efforts || [];
  const mount = $('effortSelectMount');
  if (!efforts.length) {
    mount.hidden = true;
    state.selectedDshEffort = '';
    return;
  }
  mount.hidden = false;
  const fallback = matched?.model.reasoning?.defaultEffort || dshCatalog?.default?.reasoningEffort || efforts[0].id;
  if (!efforts.some((e) => e.id === state.selectedDshEffort)) {
    state.selectedDshEffort = fallback;
  }
  effortSelect.setOptions(
    efforts.map((e) => ({ value: e.id, label: e.name, description: e.description })),
    state.selectedDshEffort,
  );
}

const viewSelect = createThemedSelect({
  ariaLabel: '视角',
  compact: true,
  value: 'quad',
  options: SCULTA_VIEWS.map((v) => ({ value: v.id, label: v.label })),
  onChange(value) {
    state.view = value as ScultaView;
    emitState();
    void renderModel();
  },
});
$('viewSelectMount').append(viewSelect.root);

const outputFormatSelect = createThemedSelect({
  ariaLabel: '导出格式',
  compact: true,
  value: 'glb',
  options: SCULTA_OUTPUT_TARGETS.map((item) => ({
    value: item.id,
    label: item.label,
    description: item.description,
  })),
  onChange(value) {
    state.outputFormat = normalizeOutputTarget(value);
    emitState();
    updateUi();
  },
});
$('outputFormatMount').append(outputFormatSelect.root);

async function refreshDshModels() {
  try {
    const sid = ensureSessionId();
    dshCatalog = await fetchDshCatalog(aiRequest, sid);
    const defaultLabel = dshCatalog.default?.model ? `DSH 默认 · ${dshCatalog.default.model}` : 'DSH 默认模型';
    const options: Array<{ value: string; label: string; description?: string }> = [
      { value: '', label: defaultLabel, description: '跟随智能体 DSH 默认设置' },
    ];
    for (const group of dshCatalog.groups || []) {
      for (const m of group.models || []) {
        options.push({
          value: encodeDshModelKey(group.id, m.id),
          label: m.name || m.id,
          description: group.name,
        });
      }
    }
    if (state.selectedDshModelKey && !options.some((o) => o.value === state.selectedDshModelKey)) {
      state.selectedDshModelKey = '';
    }
    modelSelect.setOptions(options, state.selectedDshModelKey || '');
    syncEffortSelect();
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    modelSelect.setOptions([{ value: '', label: 'DSH 模型未就绪（点 ↻ 重试）', description: msg.slice(0, 80) }], '');
    $('effortSelectMount').hidden = true;
  }
}

// Wire events
$('modeTabs').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest('button');
  if (!btn?.dataset.mode) return;
  state.mode = btn.dataset.mode as ScultaStageMode;
  emitState();
  void renderModel();
});

$('viewerDisplayTabs').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest('button');
  if (!btn?.dataset.display) return;
  viewerDisplay = btn.dataset.display as ViewerDisplayMode;
  for (const b of $('viewerDisplayTabs').querySelectorAll('button')) {
    b.classList.toggle('active', b.dataset.display === viewerDisplay);
  }
  viewer?.setDisplay(viewerDisplay);
});

$('cyanotypeBtn').addEventListener('click', () => {
  state.cyanotype = state.cyanotype !== true;
  emitState();
  updateUi();
});

$('stageEmpty').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-sample]');
  if (!btn?.dataset.sample) return;
  const preset = presetById(btn.dataset.sample);
  state.title = preset.title;
  state.code = preset.code;
  state.messages = [
    ...(state.messages || []),
    { id: crypto.randomUUID(), role: 'assistant', text: `已载入示例「${preset.title}」，可直接旋转预览或在下方继续让 DSH 对话修改。`, createdAt: Date.now() },
  ];
  emitState();
  renderChatLog();
  void renderModel();
});

$('sendBtn').addEventListener('click', () => { void runDshPrompt(); });
$('stopBtn').addEventListener('click', () => {
  stopping = true;
  if (state.sessionId) {
    void aiRequest({ action: 'extension-stop', sessionId: state.sessionId }).catch(() => undefined);
  }
});
$('refreshModelsBtn').addEventListener('click', () => { void refreshDshModels(); });
$('chatInput').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    void runDshPrompt();
  }
});

$('downloadBtn').addEventListener('click', () => { downloadSelectedTarget(); });
$('sendCanvasBtn').addEventListener('click', () => { void sendSelectedTargetToCanvas(); });
$('codeBtn').addEventListener('click', () => {
  const overlay = $('codeOverlay');
  if (overlay.hidden) {
    syncCodeOverlay();
    overlay.hidden = false;
  } else {
    overlay.hidden = true;
  }
});
$('openAppBtn').addEventListener('click', () => {
  post('open-app', {
    appId: 'sculta-3d',
    payload: {
      command: {
        type: 'load-script',
        title: currentTitle(),
        code: state.code || '',
        view: currentView(),
        mode: currentMode(),
        cyanotype: state.cyanotype === true,
        selectedDshModelKey: state.selectedDshModelKey || '',
        selectedDshEffort: state.selectedDshEffort || '',
        messages: state.messages || [],
      },
    },
  });
});

$('closeCodeBtn').addEventListener('click', () => { $('codeOverlay').hidden = true; });
$('applyCodeBtn').addEventListener('click', async () => {
  state.code = ($<HTMLTextAreaElement>('codeInput')).value;
  emitState();
  const ok = await renderModel();
  if (ok) $('codeOverlay').hidden = true;
});

const codeInput = $<HTMLTextAreaElement>('codeInput');
codeInput.addEventListener('input', () => {
  const html = highlightSculta(codeInput.value);
  $('highlight').innerHTML = codeInput.value.endsWith('\n') ? `${html}\n ` : html;
  const lines = Math.max(1, codeInput.value.split('\n').length);
  $('gutter').textContent = Array.from({ length: lines }, (_, i) => String(i + 1)).join('\n');
});
codeInput.addEventListener('scroll', () => {
  $('highlight').scrollTop = codeInput.scrollTop;
  $('highlight').scrollLeft = codeInput.scrollLeft;
  $('gutter').scrollTop = codeInput.scrollTop;
});

function applyIncomingState(nextState: NodeState, nextInputs: Record<string, unknown>, incomingNodeId: string) {
  const prevCode = state.code || '';
  const prevMode = currentMode();
  const prevView = currentView();
  suppressStateEmit = true;
  inputs = nextInputs || {};

  // Cloned canvas nodes must get a fresh DSH sessionId so they don't collide.
  const cloned = Boolean(nextState.ownerNodeId && incomingNodeId && nextState.ownerNodeId !== incomingNodeId);
  state = {
    sessionId: !cloned && typeof nextState.sessionId === 'string' && /^[a-f0-9-]{36}$/i.test(nextState.sessionId)
      ? nextState.sessionId
      : state.sessionId || crypto.randomUUID(),
    ownerNodeId: incomingNodeId || state.ownerNodeId || '',
    title: typeof nextState.title === 'string' ? nextState.title : state.title || '',
    code: typeof nextState.code === 'string' ? nextState.code : state.code || '',
    view: (nextState.view as ScultaView) || state.view || 'quad',
    mode: (nextState.mode as ScultaStageMode) || state.mode || '3d',
    cyanotype: typeof nextState.cyanotype === 'boolean' ? nextState.cyanotype : state.cyanotype === true,
    outputFormat: nextState.outputFormat !== undefined
      ? normalizeOutputTarget(nextState.outputFormat)
      : currentOutputFormat(),
    selectedDshModelKey: typeof nextState.selectedDshModelKey === 'string'
      ? nextState.selectedDshModelKey
      : state.selectedDshModelKey || '',
    selectedDshEffort: typeof nextState.selectedDshEffort === 'string'
      ? nextState.selectedDshEffort
      : state.selectedDshEffort || '',
    messages: Array.isArray(nextState.messages) ? nextState.messages : state.messages || [],
  };
  viewSelect.setValue(currentView());
  outputFormatSelect.setValue(currentOutputFormat());
  if (dshCatalog) {
    modelSelect.setValue(state.selectedDshModelKey || '');
    syncEffortSelect();
  }
  syncCodeOverlay();
  renderChatLog();
  updateUi();
  suppressStateEmit = false;
  hydrated = true;
  const renderChanged = prevCode !== (state.code || '') || prevMode !== currentMode() || prevView !== currentView();
  if (session && state.code && (renderChanged || !lastObservation)) void renderModel();
}

window.addEventListener('message', (event: MessageEvent) => {
  const message = event.data;
  if (!message || message.protocol !== PROTOCOL) return;
  if (nodeId && message.nodeId && message.nodeId !== nodeId) return;
  const payload = (message.payload || {}) as Record<string, unknown>;

  if (message.type === 'ai-result' || message.type === 'file-store-result') {
    const reqId = String(payload.requestId || '');
    const entry = pendingHost.get(reqId);
    if (entry) {
      window.clearTimeout(entry.timer);
      pendingHost.delete(reqId);
      if (payload.error) entry.reject(new Error(String(payload.error)));
      else entry.resolve(payload.result);
    }
    return;
  }

  if (message.type === 'init') {
    nodeId = String(payload.nodeId || message.nodeId || '');
    supportsOutputBatch = Boolean((payload.features as Record<string, unknown> | undefined)?.outputBatch);
    applyIncomingState((payload.state || {}) as NodeState, (payload.inputs || {}) as Record<string, unknown>, nodeId);
    post('loaded');
    if (!catalogLoaded) {
      catalogLoaded = true;
      void refreshDshModels();
    }
  } else if (message.type === 'run') {
    inputs = (payload.inputs as Record<string, unknown>) || inputs;
    if (!hydrated && payload.state && typeof payload.state === 'object') {
      applyIncomingState(payload.state as NodeState, inputs, nodeId);
    } else if (payload.state && typeof payload.state === 'object') {
      const incoming = payload.state as NodeState;
      if (!state.code?.trim() && typeof incoming.code === 'string' && incoming.code.trim()) {
        state.code = incoming.code;
      }
      if (!state.title?.trim() && typeof incoming.title === 'string' && incoming.title.trim()) {
        state.title = incoming.title;
      }
    }
    void handleGraphRun(String(payload.runId || ''));
  }
});

// Boot
updateUi();
post('ready');

void loadScultaEngine('../assets/sculta.wasm')
  .then((loaded) => {
    engine = loaded;
    session = loaded.createSession();
    if (state.code) void renderModel();
  })
  .catch((error) => {
    state.messages = [{ id: crypto.randomUUID(), role: 'assistant', text: `WASM 引擎加载失败：${error instanceof Error ? error.message : String(error)}`, error: true, createdAt: Date.now() }];
    renderChatLog();
  });
