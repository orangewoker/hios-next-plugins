import type { ScultaEngine, ScultaInvariants, ScultaObservation, ScultaSession } from 'sculta-3d/edge';
import { fetchAiModels, runAiModeling, type AiModelChoice, type ChatTurn } from '../ai-modeler';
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
  title?: string;
  code?: string;
  view?: ScultaView;
  mode?: ScultaStageMode;
  cyanotype?: boolean;
  outputFormat?: ScultaOutputTarget;
  selectedModelKey?: string;
  messages?: ChatTurn[];
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let nodeId = '';
let state: NodeState = { mode: '3d', view: 'quad', cyanotype: false, outputFormat: 'glb', messages: [] };
let inputs: Record<string, unknown> = {};
let supportsOutputBatch = false;
let hydrated = false;
let modelsLoaded = false;
let lastUpstreamSig = '';
let engine: ScultaEngine | null = null;
let session: ScultaSession | null = null;
let viewer: Sculta3DViewer | null = null;
let viewerDisplay: ViewerDisplayMode = 'material';
let pngBlobUrl: string | null = null;
let lastObservation: ScultaObservation | null = null;
let lastGlbBytes: Uint8Array | null = null;
let lastSvgText: string | null = null;
let models: AiModelChoice[] = [];
let busy = false;
let exporting = false;
let activeClientId: string | null = null;
let suppressStateEmit = false;

const pendingHost = new Map<string, { resolve: (val: any) => void; reject: (err: Error) => void; timer: number }>();

function post(type: string, payload: Record<string, unknown> = {}) {
  window.parent.postMessage({ protocol: PROTOCOL, pluginId: PLUGIN_ID, nodeId, type, payload }, '*');
}

function hostRequest(type: string, payload: Record<string, unknown>, timeoutMs = 190_000): Promise<any> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const timer = window.setTimeout(() => {
      if (pendingHost.delete(requestId)) reject(new Error('请求超时，请检查模型配置后重试'));
    }, timeoutMs);
    pendingHost.set(requestId, { resolve, reject, timer });
    post(type, { ...payload, requestId });
  });
}

const aiRequest = (payload: Record<string, unknown>) => hostRequest('ai-request', payload);

function storeBinary(name: string, mime: string, bytes: Uint8Array): Promise<{ url: string; name: string; size: number }> {
  const key = `sc-${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
  return hostRequest('file-store', { key, name, mime, bytes }, 30_000);
}

function emitState() {
  if (suppressStateEmit || !nodeId) return;
  post('state', { state });
}

function modelKey(c: AiModelChoice): string {
  return `${c.routeId}::${c.model}`;
}

function selectedModel(): AiModelChoice | undefined {
  return models.find((m) => modelKey(m) === state.selectedModelKey) || models[0];
}

function upstreamPromptText(): string {
  const raw = inputs.prompt ?? inputs.script;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  if (Array.isArray(raw)) return raw.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean).join('\n');
  return '';
}

function upstreamReferenceImages(): string[] {
  const raw = inputs.reference;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.map((v) => (typeof v === 'string' ? v.trim() : '')).filter((u) => /^hios-asset:\/\//i.test(u)).slice(0, 4);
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
  return JSON.stringify({ p: upstreamPromptText(), r: upstreamReferenceImages() });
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

  const hasUpstream = Boolean(upstreamPromptText() || upstreamReferenceImages().length);
  $('upstreamHint').hidden = !hasUpstream;
}

function renderChatLog() {
  const log = $('chatLog');
  const msgs = state.messages || [];
  log.hidden = msgs.length === 0;
  log.replaceChildren();
  for (const m of msgs.slice(-6)) {
    const item = document.createElement('div');
    item.className = `node-msg ${m.role}${m.error ? ' error' : ''}`;
    item.textContent = m.meta ? `${m.text}（${m.meta}）` : m.text;
    log.append(item);
  }
  log.scrollTop = log.scrollHeight;
}

function setBusy(next: boolean, text = '') {
  busy = next;
  ($<HTMLButtonElement>('sendBtn')).disabled = next;
  $('stopBtn').hidden = !next;
  $('chatProgress').hidden = !next;
  if (text) $('chatProgressText').textContent = text;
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

async function runAiPrompt(rawPrompt?: string): Promise<boolean> {
  if (busy) return false;
  const input = $<HTMLTextAreaElement>('chatInput');
  const prompt = (rawPrompt ?? input.value).trim() || upstreamPromptText();
  const refImages = upstreamReferenceImages();
  if (!prompt && !refImages.length) return false;

  if (!engine || !session) return false;
  let choice = selectedModel();
  if (!choice) {
    await refreshModels();
    choice = selectedModel();
  }
  if (!choice) {
    state.messages = [...(state.messages || []), { id: crypto.randomUUID(), role: 'assistant', text: '未检测到可用 AI 模型，请先在设置中启用一个对话模型。', error: true, createdAt: Date.now() }];
    renderChatLog();
    return false;
  }

  if (rawPrompt === undefined) input.value = '';
  const userText = prompt || '根据参考图生成 3D 模型与工程图纸';
  state.messages = [...(state.messages || []), { id: crypto.randomUUID(), role: 'user', text: userText, createdAt: Date.now() }];
  emitState();
  renderChatLog();

  setBusy(true, 'AI 正在设计三维结构…');
  try {
    const result = await runAiModeling({
      aiRequest,
      engine,
      session,
      choice,
      userPrompt: userText,
      images: refImages,
      history: (state.messages || []).slice(0, -1),
      currentTitle: currentTitle(),
      currentCode: state.code || '',
      onProgress: (stage) => { $('chatProgressText').textContent = stage; },
      onClientId: (cid) => { activeClientId = cid; },
    });

    if (result.kind === 'reply') {
      state.messages = [...(state.messages || []), { id: crypto.randomUUID(), role: 'assistant', text: result.text, createdAt: Date.now() }];
      emitState();
      renderChatLog();
      return false;
    }

    state.title = result.title;
    state.code = result.code;
    lastUpstreamSig = upstreamSignature();
    const partCount = Object.keys(result.observation.parts || {}).length;
    state.messages = [
      ...(state.messages || []),
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: result.explanation,
        meta: `${partCount} 零件 · 水密 OK`,
        createdAt: Date.now(),
      },
    ];
    emitState();
    renderChatLog();
    return await renderModel();
  } catch (error) {
    state.messages = [
      ...(state.messages || []),
      { id: crypto.randomUUID(), role: 'assistant', text: error instanceof Error ? error.message : String(error), error: true, createdAt: Date.now() },
    ];
    emitState();
    renderChatLog();
    return false;
  } finally {
    activeClientId = null;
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
      ok = await runAiPrompt(typedPrompt);
    } else if (hasUpstream && (!state.code?.trim() || sig !== lastUpstreamSig)) {
      ok = await runAiPrompt(upstreamPrompt || undefined);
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
  ariaLabel: 'AI 模型',
  compact: true,
  value: '',
  options: [{ value: '', label: '加载模型…' }],
  onChange(value) {
    state.selectedModelKey = value;
    emitState();
  },
});
$('modelSelectMount').append(modelSelect.root);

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

async function refreshModels() {
  try {
    models = await fetchAiModels(aiRequest);
    if (!models.length) {
      modelSelect.setOptions([{ value: '', label: '未配置对话模型' }], '');
      return;
    }
    if (!models.some((m) => modelKey(m) === state.selectedModelKey)) {
      state.selectedModelKey = modelKey(models[0]);
    }
    modelSelect.setOptions(
      models.map((m) => ({ value: modelKey(m), label: m.model, description: m.routeName })),
      state.selectedModelKey,
    );
  } catch {
    modelSelect.setOptions([{ value: '', label: '模型列表不可用' }], '');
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
    { id: crypto.randomUUID(), role: 'assistant', text: `已载入示例「${preset.title}」，可直接旋转预览或在下方继续对话修改。`, createdAt: Date.now() },
  ];
  emitState();
  renderChatLog();
  void renderModel();
});

$('sendBtn').addEventListener('click', () => { void runAiPrompt(); });
$('stopBtn').addEventListener('click', () => {
  if (activeClientId) void aiRequest({ action: 'cancel-decision', clientId: activeClientId }).catch(() => undefined);
});
$('chatInput').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    void runAiPrompt();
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

function applyIncomingState(nextState: NodeState, nextInputs: Record<string, unknown>) {
  const prevCode = state.code || '';
  const prevMode = currentMode();
  const prevView = currentView();
  suppressStateEmit = true;
  inputs = nextInputs || {};
  state = {
    title: typeof nextState.title === 'string' ? nextState.title : state.title || '',
    code: typeof nextState.code === 'string' ? nextState.code : state.code || '',
    view: (nextState.view as ScultaView) || state.view || 'quad',
    mode: (nextState.mode as ScultaStageMode) || state.mode || '3d',
    cyanotype: typeof nextState.cyanotype === 'boolean' ? nextState.cyanotype : state.cyanotype === true,
    outputFormat: nextState.outputFormat !== undefined
      ? normalizeOutputTarget(nextState.outputFormat)
      : currentOutputFormat(),
    selectedModelKey: typeof nextState.selectedModelKey === 'string' ? nextState.selectedModelKey : state.selectedModelKey || '',
    messages: Array.isArray(nextState.messages) ? nextState.messages : state.messages || [],
  };
  viewSelect.setValue(currentView());
  outputFormatSelect.setValue(currentOutputFormat());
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
    applyIncomingState((payload.state || {}) as NodeState, (payload.inputs || {}) as Record<string, unknown>);
    post('loaded');
    if (!modelsLoaded) {
      modelsLoaded = true;
      void refreshModels();
    }
  } else if (message.type === 'run') {
    inputs = (payload.inputs as Record<string, unknown>) || inputs;
    if (!hydrated && payload.state && typeof payload.state === 'object') {
      applyIncomingState(payload.state as NodeState, inputs);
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
