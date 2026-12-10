import type { ScultaEngine, ScultaInvariants, ScultaLintReport, ScultaObservation, ScultaSession } from 'sculta-3d/edge';
import {
  fetchAiModels,
  runAiModeling,
  SCULTA_INSPIRATION_PROMPTS,
  type AiModelChoice,
  type ChatTurn,
  type ModelVersion,
} from '../ai-modeler';
import { highlightSculta } from '../highlight';
import { presetById } from '../presets';
import {
  formatNum,
  loadScultaEngine,
  sanitizeBaseName,
  SCULTA_EXPORTS,
  SCULTA_VIEWS,
  triggerDownload,
  type ScultaExportFormat,
  type ScultaStageMode,
  type ScultaView,
} from '../sculta-client';
import { createThemedSelect } from '../select';
import { createSculta3DViewer, type Sculta3DViewer, type ViewerDisplayMode } from '../viewer';

const PROTOCOL = 'hios-plugin-app/v1';
const PLUGIN_ID = 'sculta-3d';
const APP_ID = 'sculta-3d';

type PersistedState = {
  title: string;
  code: string;
  view: ScultaView;
  mode: ScultaStageMode;
  cyanotype: boolean;
  selectedModelKey: string;
  messages: ChatTurn[];
  versions: ModelVersion[];
  activeVersionId: string;
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let state: PersistedState = {
  title: '',
  code: '',
  view: 'quad',
  mode: '3d',
  cyanotype: false,
  selectedModelKey: '',
  messages: [],
  versions: [],
  activeVersionId: '',
};

let engine: ScultaEngine | null = null;
let session: ScultaSession | null = null;
let viewer: Sculta3DViewer | null = null;
let viewerDisplay: ViewerDisplayMode = 'material';
let pngBlobUrl: string | null = null;
let lastObservation: ScultaObservation | null = null;
let lastLint: ScultaLintReport | null = null;
let lastSvg: string | null = null;
let models: AiModelChoice[] = [];
let pendingRefs: Array<{ name: string; url: string; previewUrl: string }> = [];
let busy = false;
let activeClientId: string | null = null;
let suppressPersist = false;

const pendingHost = new Map<string, { resolve: (val: any) => void; reject: (err: Error) => void; timer: number }>();

function post(type: string, payload: Record<string, unknown> = {}) {
  window.parent.postMessage({ protocol: PROTOCOL, pluginId: PLUGIN_ID, appId: APP_ID, type, payload }, '*');
}

function hostRequest(type: string, payload: Record<string, unknown>, timeoutMs = 190_000): Promise<any> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const timer = window.setTimeout(() => {
      if (pendingHost.delete(requestId)) reject(new Error('请求超时，请检查模型线路后重试'));
    }, timeoutMs);
    pendingHost.set(requestId, { resolve, reject, timer });
    post(type, { ...payload, requestId });
  });
}

const aiRequest = (payload: Record<string, unknown>) => hostRequest('ai-request', payload);

function resolveAssetPreviewUrl(url: string): string {
  return window.location.hostname === 'hios-plugin.localhost'
    ? url.replace(/^hios-asset:\/\//i, 'http://hios-asset.localhost/')
    : url;
}

function persistState() {
  if (suppressPersist) return;
  post('state', { state });
}

function modelKey(c: AiModelChoice): string {
  return `${c.routeId}::${c.model}`;
}

function selectedModel(): AiModelChoice | undefined {
  return models.find((m) => modelKey(m) === state.selectedModelKey) || models[0];
}

function syncCodeDrawer() {
  const textarea = $<HTMLTextAreaElement>('codeInput');
  if (textarea.value !== state.code) textarea.value = state.code;
  const html = highlightSculta(textarea.value);
  $('highlight').innerHTML = textarea.value.endsWith('\n') ? `${html}\n ` : html;
  const lines = Math.max(1, textarea.value.split('\n').length);
  $('gutter').textContent = Array.from({ length: lines }, (_, i) => String(i + 1)).join('\n');
  $('highlight').scrollTop = textarea.scrollTop;
  $('highlight').scrollLeft = textarea.scrollLeft;
  $('gutter').scrollTop = textarea.scrollTop;
}

function setCodeError(message: string | null) {
  const el = $('codeErrorBanner');
  el.textContent = message || '';
  el.hidden = !message;
}

function updateShowcaseControls() {
  const hasModel = Boolean(lastObservation?.ok && state.code.trim());
  $('stageEmpty').hidden = hasModel;
  $('viewerStage').hidden = !hasModel || state.mode !== '3d';
  $('pngPreview').hidden = !hasModel || state.mode !== 'png';
  $('svgStage').hidden = !hasModel || state.mode !== 'svg';

  $('viewerDisplayTabs').hidden = state.mode !== '3d';
  $('resetViewBtn').hidden = state.mode !== '3d';
  $('viewSelectMount').hidden = state.mode !== 'png';
  $('cyanotypeBtn').hidden = state.mode !== 'svg';
  $('lightboxBtn').hidden = !hasModel || state.mode === '3d';

  $('cyanotypeBtn').classList.toggle('primary', state.cyanotype);
  $('svgStage').classList.toggle('cyanotype', state.cyanotype);

  for (const btn of $('modeTabs').querySelectorAll('button')) {
    btn.classList.toggle('active', btn.dataset.mode === state.mode);
  }

  $('modelTitle').textContent = state.title || (hasModel ? 'AI 3D 模型' : '等待生成模型');
  ($<HTMLButtonElement>('quickGlbBtn')).disabled = !hasModel;
  ($<HTMLButtonElement>('quickStepBtn')).disabled = !hasModel;
  ($<HTMLButtonElement>('quickSvgBtn')).disabled = !hasModel;
}

function renderInfoDrawer() {
  const body = $('infoDrawerBody');
  const statusPill = $('statusPill');
  const metricSummary = $('metricSummary');

  if (!lastObservation || !lastObservation.ok) {
    statusPill.hidden = true;
    metricSummary.textContent = engine ? '离线 WASM 引擎就绪 · 在左侧描述即可生成 3D 模型与工程图纸' : 'WASM 离线引擎准备中…';
    body.innerHTML = '<div style="color:var(--sc-text-2);font-size:12px;">暂无模型几何信息。</div>';
    return;
  }

  const entries = Object.entries(lastObservation.parts || {}) as Array<[string, ScultaInvariants]>;
  const allWt = entries.length > 0 && entries.every(([, p]) => p.watertight && p.non_manifold_edges === 0);
  const first = entries[0]?.[1];
  const dimsText = first ? first.size.map((n) => formatNum(n, 1)).join(' × ') : '—';

  statusPill.hidden = false;
  statusPill.className = `sc-badge ${allWt ? 'ok' : 'warn'}`;
  statusPill.textContent = allWt ? '水密 OK' : '非流形';
  metricSummary.textContent = `${entries.length} 零件 · ${dimsText} · ${formatNum(lastObservation.elapsed_ms, 1)} ms`;

  body.replaceChildren();
  const table = document.createElement('table');
  table.className = 'parts-table';
  table.innerHTML = '<thead><tr><th>零件</th><th>状态</th><th>面数</th><th>尺寸 (X×Y×Z)</th></tr></thead>';
  const tbody = document.createElement('tbody');
  for (const [name, p] of entries) {
    const ok = p.watertight && p.non_manifold_edges === 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="mono"><strong>${name}</strong></td><td><span class="sc-badge ${ok ? 'ok' : 'err'}">${ok ? 'OK' : `NM=${p.non_manifold_edges}`}</span></td><td class="mono">${p.faces}</td><td class="mono">${p.size.map((n) => formatNum(n, 1)).join(' × ')}</td>`;
    tbody.append(tr);
  }
  table.append(tbody);
  body.append(table);

  if (lastLint) {
    if (lastLint.findings.length === 0) {
      const card = document.createElement('div');
      card.className = 'lint-card';
      card.innerHTML = '<span>工艺检查通过，无薄壁或退化风险</span><span class="sc-badge ok">PASS</span>';
      body.append(card);
    } else {
      for (const f of lastLint.findings) {
        const card = document.createElement('div');
        card.className = 'lint-card';
        card.innerHTML = `<span>[${f.code}] ${f.part}: ${f.message}</span><span class="sc-badge warn">${f.severity}</span>`;
        body.append(card);
      }
    }
    for (const c of lastLint.contacts) {
      const card = document.createElement('div');
      card.className = 'lint-card';
      card.innerHTML = `<span style="font-family:var(--sc-mono)">${c.a} ↔ ${c.b} (${formatNum(c.min_distance, 3)})</span><span class="sc-badge ${c.kind === 'Intersecting' ? 'err' : 'ok'}">${c.kind}</span>`;
      body.append(card);
    }
  }
}

async function ensureViewer(): Promise<Sculta3DViewer> {
  if (!viewer) {
    viewer = createSculta3DViewer($('viewerStage'));
    viewer.setDisplay(viewerDisplay);
  }
  return viewer;
}

async function renderCurrentModel(keepCodeDrawerSynced = true): Promise<boolean> {
  if (!session) return false;
  if (!state.code.trim()) {
    lastObservation = null;
    lastLint = null;
    lastSvg = null;
    renderInfoDrawer();
    updateShowcaseControls();
    return false;
  }
  try {
    session.tx('reset');
    const obs = session.eval(state.code, { strict: true });
    if (!obs.ok || !Object.keys(obs.parts || {}).length) {
      setCodeError(obs.text || '未产出命名零件');
      return false;
    }
    setCodeError(null);
    lastObservation = obs;
    lastLint = session.lint();
    lastSvg = null;

    if (keepCodeDrawerSynced) syncCodeDrawer();
    updateShowcaseControls();
    renderInfoDrawer();

    if (state.mode === '3d') {
      const glb = session.exportSceneBytes('glb');
      const v = await ensureViewer();
      await v.loadGlbBytes(glb);
      v.resizeNow();
    } else if (state.mode === 'svg') {
      const svg = session.exportSceneSvg();
      lastSvg = svg;
      $('svgStage').innerHTML = svg;
    } else {
      const png = session.exportScenePngBytes(1024, state.view);
      const url = URL.createObjectURL(new Blob([png as BlobPart], { type: 'image/png' }));
      if (pngBlobUrl) URL.revokeObjectURL(pngBlobUrl);
      pngBlobUrl = url;
      ($<HTMLImageElement>('pngPreview')).src = url;
    }
    return true;
  } catch (error) {
    setCodeError(error instanceof Error ? error.message : String(error));
    return false;
  }
}

function renderChat() {
  const container = $('chatMessages');
  const welcome = $('chatWelcome');
  const hasMessages = state.messages.length > 0;
  welcome.hidden = hasMessages;

  for (const child of [...container.children]) {
    if (child !== welcome) child.remove();
  }

  for (const msg of state.messages) {
    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${msg.role}${msg.error ? ' error' : ''}`;

    if (msg.images?.length) {
      const thumbs = document.createElement('div');
      thumbs.className = 'msg-thumbs';
      for (const img of msg.images) {
        const el = document.createElement('img');
        el.src = resolveAssetPreviewUrl(img.url);
        el.alt = img.name;
        thumbs.append(el);
      }
      bubble.append(thumbs);
    }

    const text = document.createElement('div');
    text.textContent = msg.text;
    bubble.append(text);

    if (msg.meta || msg.versionId) {
      const footer = document.createElement('div');
      footer.className = 'msg-footer';
      const meta = document.createElement('span');
      meta.textContent = msg.meta || '';
      footer.append(meta);
      if (msg.versionId) {
        const verBtn = document.createElement('button');
        verBtn.type = 'button';
        verBtn.className = 'msg-version-btn';
        verBtn.textContent = state.activeVersionId === msg.versionId ? '当前版本' : '切回此版本';
        verBtn.addEventListener('click', () => {
          const found = state.versions.find((v) => v.id === msg.versionId);
          if (!found) return;
          state.activeVersionId = found.id;
          state.title = found.title;
          state.code = found.code;
          syncVersionSelect();
          persistState();
          renderChat();
          void renderCurrentModel();
        });
        footer.append(verBtn);
      }
      bubble.append(footer);
    }

    container.append(bubble);
  }
  container.scrollTop = container.scrollHeight;
}

function renderPendingRefs() {
  const list = $('refList');
  list.replaceChildren();
  list.hidden = pendingRefs.length === 0;
  pendingRefs.forEach((ref, idx) => {
    const chip = document.createElement('div');
    chip.className = 'ref-chip';
    const img = document.createElement('img');
    img.src = ref.previewUrl;
    img.alt = ref.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.title = '移除参考图';
    remove.addEventListener('click', () => {
      pendingRefs = pendingRefs.filter((_, i) => i !== idx);
      renderPendingRefs();
    });
    chip.append(img, remove);
    list.append(chip);
  });
}

function setBusy(next: boolean, progressText = '') {
  busy = next;
  ($<HTMLButtonElement>('sendBtn')).disabled = next;
  $('stopBtn').hidden = !next;
  $('chatProgress').hidden = !next;
  if (progressText) $('chatProgressText').textContent = progressText;
}

// Mount themed dropdowns
const modelSelect = createThemedSelect({
  ariaLabel: '选择 AI 模型',
  compact: true,
  value: '',
  options: [{ value: '', label: '正在读取已配置模型…' }],
  onChange(value) {
    state.selectedModelKey = value;
    persistState();
  },
});
$('modelSelectMount').append(modelSelect.root);

const versionSelect = createThemedSelect({
  ariaLabel: '版本切换',
  compact: true,
  value: '',
  options: [{ value: '', label: '暂无版本' }],
  onChange(value) {
    const found = state.versions.find((v) => v.id === value);
    if (!found) return;
    state.activeVersionId = found.id;
    state.title = found.title;
    state.code = found.code;
    persistState();
    renderChat();
    void renderCurrentModel();
  },
});
$('versionSelectMount').append(versionSelect.root);
$('versionSelectMount').hidden = true;

function syncVersionSelect() {
  if (!state.versions.length) {
    $('versionSelectMount').hidden = true;
    return;
  }
  $('versionSelectMount').hidden = false;
  versionSelect.setOptions(
    state.versions.map((v, idx) => ({
      value: v.id,
      label: `v${state.versions.length - idx} · ${v.title}`,
      description: v.summary,
    })),
    state.activeVersionId || state.versions[0].id,
  );
}

const viewSelect = createThemedSelect({
  ariaLabel: '视角选择',
  compact: true,
  value: state.view,
  options: SCULTA_VIEWS.map((v) => ({ value: v.id, label: v.label })),
  onChange(value) {
    state.view = value as ScultaView;
    persistState();
    void renderCurrentModel(false);
  },
});
$('viewSelectMount').append(viewSelect.root);

const exportSelect = createThemedSelect({
  ariaLabel: '导出格式',
  compact: true,
  value: '__menu__',
  options: [
    { value: '__menu__', label: '导出…' },
    ...SCULTA_EXPORTS.map((e) => ({
      value: e.format,
      label: `导出 ${e.label}`,
      description: e.format === 'step' ? 'CAD 实体 (AP214)' : e.format === '3mf' ? '3D 打印格式' : undefined,
    })),
    { value: 'png', label: '导出四视图 PNG' },
    { value: 'svg', label: '导出工程图纸 SVG' },
  ],
  onChange(value) {
    exportSelect.setValue('__menu__');
    if (value === '__menu__' || !session || !lastObservation?.ok) return;
    const base = sanitizeBaseName(state.title || 'sculta-model');
    if (value === 'png') {
      triggerDownload(session.exportScenePngBytes(1280, state.view), `${base}-${state.view}.png`, 'image/png');
      return;
    }
    if (value === 'svg') {
      triggerDownload(session.exportSceneSvg(), `${base}-blueprint.svg`, 'image/svg+xml');
      return;
    }
    const spec = SCULTA_EXPORTS.find((e) => e.format === (value as ScultaExportFormat));
    if (spec) triggerDownload(session.exportSceneBytes(spec.format), `${base}.${spec.format}`, spec.mime);
  },
});
$('exportSelectMount').append(exportSelect.root);

async function refreshModels() {
  try {
    models = await fetchAiModels(aiRequest);
    if (!models.length) {
      modelSelect.setOptions([{ value: '', label: '未检测到可用对话模型（请在设置中启用）' }], '');
      return;
    }
    if (!models.some((m) => modelKey(m) === state.selectedModelKey)) {
      state.selectedModelKey = modelKey(models[0]);
    }
    modelSelect.setOptions(
      models.map((m) => ({ value: modelKey(m), label: m.model, description: m.routeName })),
      state.selectedModelKey,
    );
  } catch (error) {
    modelSelect.setOptions([{ value: '', label: '模型列表读取失败，点击右侧刷新' }], '');
  }
}

async function addReferenceFiles(files: FileList | File[]) {
  const list = Array.from(files);
  if (!list.length) return;
  if (pendingRefs.length + list.length > 4) {
    state.messages.push({ id: crypto.randomUUID(), role: 'assistant', text: '最多一次附加 4 张参考图。', error: true, createdAt: Date.now() });
    renderChat();
    return;
  }
  for (const file of list) {
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) continue;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const key = `ref-${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
    const stored = await hostRequest('file-store', { key, purpose: 'draft', name: file.name, mime: file.type, bytes }, 30_000);
    pendingRefs.push({
      name: file.name,
      url: String(stored.url),
      previewUrl: resolveAssetPreviewUrl(String(stored.url)),
    });
  }
  renderPendingRefs();
}

async function submitChat(customPrompt?: string) {
  if (busy) return;
  const textarea = $<HTMLTextAreaElement>('chatInput');
  const prompt = (customPrompt ?? textarea.value).trim();
  if (!prompt && !pendingRefs.length) return;

  if (!engine || !session) {
    state.messages.push({ id: crypto.randomUUID(), role: 'assistant', text: 'Sculta 离线引擎仍在初始化，请稍候 1 秒再试。', error: true, createdAt: Date.now() });
    renderChat();
    return;
  }

  let choice = selectedModel();
  if (!choice) {
    await refreshModels();
    choice = selectedModel();
  }
  if (!choice) {
    state.messages.push({ id: crypto.randomUUID(), role: 'assistant', text: '当前没有可用的 AI 对话模型，请先在 HIOS「设置 → 模型路由」中启用至少一个对话模型。', error: true, createdAt: Date.now() });
    renderChat();
    return;
  }

  if (customPrompt === undefined) textarea.value = '';
  const attached = [...pendingRefs];
  pendingRefs = [];
  renderPendingRefs();

  const userText = prompt || '请根据参考图构建 3D 模型，还原轮廓、比例、结构细节与合理材质。';
  const userTurn: ChatTurn = {
    id: crypto.randomUUID(),
    role: 'user',
    text: userText,
    ...(attached.length ? { images: attached.map((a) => ({ name: a.name, url: a.url })) } : {}),
    createdAt: Date.now(),
  };
  state.messages.push(userTurn);
  persistState();
  renderChat();

  setBusy(true, 'AI 正在构思三维结构与尺寸…');
  try {
    const result = await runAiModeling({
      aiRequest,
      engine,
      session,
      choice,
      userPrompt: userText,
      images: attached.map((a) => a.url),
      history: state.messages.slice(0, -1),
      currentTitle: state.title,
      currentCode: state.code,
      onProgress: (stage) => { $('chatProgressText').textContent = stage; },
      onClientId: (cid) => { activeClientId = cid; },
    });

    if (result.kind === 'reply') {
      state.messages.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        text: result.text,
        createdAt: Date.now(),
      });
    } else {
      const partEntries = Object.entries(result.observation.parts || {});
      const first = partEntries[0]?.[1];
      const dims = first ? first.size.map((n) => formatNum(n, 1)).join(' × ') : '';
      const version: ModelVersion = {
        id: crypto.randomUUID(),
        title: result.title,
        code: result.code,
        prompt: userText,
        summary: `${partEntries.length} 零件${dims ? ` · ${dims}` : ''}`,
        createdAt: Date.now(),
      };
      state.versions = [version, ...state.versions].slice(0, 20);
      state.activeVersionId = version.id;
      state.title = result.title;
      state.code = result.code;
      syncVersionSelect();
      await renderCurrentModel();

      state.messages.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        text: result.explanation,
        versionId: version.id,
        meta: `已生成 · ${version.summary} · 水密 OK`,
        createdAt: Date.now(),
      });
    }
    persistState();
    renderChat();
  } catch (error) {
    state.messages.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      text: error instanceof Error ? error.message : String(error),
      error: true,
      createdAt: Date.now(),
    });
    persistState();
    renderChat();
  } finally {
    activeClientId = null;
    setBusy(false);
  }
}

function loadSample(sampleId: string) {
  const preset = presetById(sampleId);
  const version: ModelVersion = {
    id: crypto.randomUUID(),
    title: preset.title,
    code: preset.code,
    prompt: `示例：${preset.title}`,
    summary: preset.summary,
    createdAt: Date.now(),
  };
  state.versions = [version, ...state.versions].slice(0, 20);
  state.activeVersionId = version.id;
  state.title = preset.title;
  state.code = preset.code;
  state.messages.push({
    id: crypto.randomUUID(),
    role: 'assistant',
    text: `已载入示例「${preset.title}」（${preset.summary}）。你可以直接旋转查看 3D 模型、切换到「四视图」或「工程图纸」，也可以直接在下方告诉我怎么改尺寸、加孔或换材质。`,
    versionId: version.id,
    meta: '示例模型',
    createdAt: Date.now(),
  });
  syncVersionSelect();
  persistState();
  renderChat();
  void renderCurrentModel();
}

// Mount inspiration prompt cards
const inspirationList = $('inspirationList');
for (const item of SCULTA_INSPIRATION_PROMPTS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'inspiration-btn';
  btn.innerHTML = `<strong>${item.label}</strong><span>${item.prompt}</span>`;
  btn.addEventListener('click', () => { void submitChat(item.prompt); });
  inspirationList.append(btn);
}

// Wire events
$('sendBtn').addEventListener('click', () => { void submitChat(); });
$('stopBtn').addEventListener('click', () => {
  if (activeClientId) {
    void aiRequest({ action: 'cancel-decision', clientId: activeClientId }).catch(() => undefined);
  }
});
$('refreshModelsBtn').addEventListener('click', () => { void refreshModels(); });
$('newChatBtn').addEventListener('click', () => {
  if (busy) return;
  state.messages = [];
  state.versions = [];
  state.activeVersionId = '';
  state.title = '';
  state.code = '';
  pendingRefs = [];
  renderPendingRefs();
  syncVersionSelect();
  persistState();
  renderChat();
  void renderCurrentModel();
});

$('addRefBtn').addEventListener('click', () => { ($<HTMLInputElement>('refFileInput')).click(); });
$('refFileInput').addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement;
  if (input.files?.length) void addReferenceFiles(input.files);
  input.value = '';
});

const chatInput = $<HTMLTextAreaElement>('chatInput');
chatInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    void submitChat();
  }
});

$('stageEmpty').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-sample]');
  if (btn?.dataset.sample) loadSample(btn.dataset.sample);
});

$('modeTabs').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest('button');
  if (!btn?.dataset.mode) return;
  state.mode = btn.dataset.mode as ScultaStageMode;
  persistState();
  void renderCurrentModel(false);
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

$('resetViewBtn').addEventListener('click', () => { viewer?.setView('iso'); });
$('cyanotypeBtn').addEventListener('click', () => {
  state.cyanotype = !state.cyanotype;
  persistState();
  updateShowcaseControls();
});

$('quickGlbBtn').addEventListener('click', () => {
  if (!session || !lastObservation?.ok) return;
  triggerDownload(session.exportSceneBytes('glb'), `${sanitizeBaseName(state.title)}.glb`, 'model/gltf-binary');
});
$('quickStepBtn').addEventListener('click', () => {
  if (!session || !lastObservation?.ok) return;
  triggerDownload(session.exportSceneBytes('step'), `${sanitizeBaseName(state.title)}.step`, 'application/step');
});
$('quickSvgBtn').addEventListener('click', () => {
  if (!session || !lastObservation?.ok) return;
  triggerDownload(session.exportSceneSvg(), `${sanitizeBaseName(state.title)}-blueprint.svg`, 'image/svg+xml');
});

$('infoDrawerBtn').addEventListener('click', () => {
  const open = $('infoDrawer').hidden;
  $('codeDrawer').hidden = true;
  $('infoDrawer').hidden = !open;
});
$('closeInfoBtn').addEventListener('click', () => { $('infoDrawer').hidden = true; });

$('codeDrawerBtn').addEventListener('click', () => {
  const open = $('codeDrawer').hidden;
  $('infoDrawer').hidden = true;
  $('codeDrawer').hidden = !open;
  if (open) syncCodeDrawer();
});
$('closeCodeBtn').addEventListener('click', () => { $('codeDrawer').hidden = true; });
$('copyCodeBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(state.code);
    $('copyCodeBtn').textContent = '已复制';
    window.setTimeout(() => { $('copyCodeBtn').textContent = '复制'; }, 1200);
  } catch {}
});
$('applyCodeBtn').addEventListener('click', () => {
  state.code = ($<HTMLTextAreaElement>('codeInput')).value;
  persistState();
  void renderCurrentModel(false);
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

const openLightbox = () => {
  if (!lastObservation?.ok || state.mode === '3d') return;
  const dialog = $<HTMLDialogElement>('lightboxDialog');
  const body = $('lightboxBody');
  $('lightboxTitle').textContent = `${state.title || 'Sculta 3D'} · ${state.mode === 'svg' ? '工程图纸 SVG' : `棚拍 (${state.view})`}`;
  body.replaceChildren();
  if (state.mode === 'svg' && lastSvg) {
    const stage = document.createElement('div');
    stage.className = `sc-svg-stage${state.cyanotype ? ' cyanotype' : ''}`;
    stage.innerHTML = lastSvg;
    body.append(stage);
  } else if (pngBlobUrl) {
    const img = document.createElement('img');
    img.src = pngBlobUrl;
    img.alt = '放大预览';
    body.append(img);
  }
  if (!dialog.open) dialog.showModal();
};
$('lightboxBtn').addEventListener('click', openLightbox);
$('pngPreview').addEventListener('click', openLightbox);
$('closeLightboxBtn').addEventListener('click', () => { $<HTMLDialogElement>('lightboxDialog').close(); });

function applyLoadedState(raw: Partial<PersistedState>) {
  suppressPersist = true;
  state = {
    title: typeof raw.title === 'string' ? raw.title : '',
    code: typeof raw.code === 'string' ? raw.code : '',
    view: (raw.view as ScultaView) || 'quad',
    mode: (raw.mode as ScultaStageMode) || '3d',
    cyanotype: raw.cyanotype === true,
    selectedModelKey: typeof raw.selectedModelKey === 'string' ? raw.selectedModelKey : '',
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    versions: Array.isArray(raw.versions) ? raw.versions : [],
    activeVersionId: typeof raw.activeVersionId === 'string' ? raw.activeVersionId : '',
  };
  viewSelect.setValue(state.view);
  syncVersionSelect();
  renderChat();
  syncCodeDrawer();
  updateShowcaseControls();
  suppressPersist = false;
  if (session && state.code) void renderCurrentModel();
}

window.addEventListener('message', (event: MessageEvent) => {
  const message = event.data;
  if (!message || message.protocol !== PROTOCOL) return;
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
    const saved = (payload.state || {}) as Partial<PersistedState>;
    const command = payload.command as Record<string, unknown> | undefined;
    if (command?.type === 'load-script' && typeof command.code === 'string') {
      applyLoadedState({
        ...saved,
        title: typeof command.title === 'string' ? command.title : 'Sculta 模型',
        code: command.code,
        view: (command.view as ScultaView) || 'quad',
        mode: (command.mode as ScultaStageMode) || '3d',
        cyanotype: command.cyanotype === true,
        messages: Array.isArray(command.messages) ? (command.messages as ChatTurn[]) : saved.messages || [],
      });
    } else if (saved.code || saved.messages?.length) {
      applyLoadedState(saved);
    }
    void refreshModels();
  } else if (message.type === 'command') {
    const command = (payload.command || payload) as Record<string, unknown>;
    if (command?.type === 'load-script' && typeof command.code === 'string') {
      applyLoadedState({
        ...state,
        title: typeof command.title === 'string' ? command.title : state.title || 'Sculta 模型',
        code: command.code,
        view: (command.view as ScultaView) || state.view,
        mode: (command.mode as ScultaStageMode) || '3d',
        cyanotype: command.cyanotype === true,
      });
    }
  }
});

// Boot
updateShowcaseControls();
renderChat();
post('ready');

void loadScultaEngine('../assets/sculta.wasm')
  .then((loaded) => {
    engine = loaded;
    session = loaded.createSession();
    renderInfoDrawer();
    if (state.code) void renderCurrentModel();
  })
  .catch((error) => {
    $('metricSummary').textContent = `引擎加载失败：${error instanceof Error ? error.message : String(error)}`;
  });
