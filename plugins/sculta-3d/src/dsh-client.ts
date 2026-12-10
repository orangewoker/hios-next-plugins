export interface DshTraceItem {
  id: string;
  kind: 'thinking' | 'tool';
  title: string;
  status: 'running' | 'completed' | 'failed';
  detail?: string;
  durationMs?: number;
}

export interface DshReasoningEffort {
  id: string;
  name: string;
  description?: string;
}

export interface DshCatalogModel {
  id: string;
  name: string;
  description?: string;
  reasoning?: {
    defaultEffort?: string;
    efforts: DshReasoningEffort[];
  };
}

export interface DshCatalogGroup {
  id: string;
  name: string;
  models: DshCatalogModel[];
}

export interface DshModelCatalog {
  default?: {
    provider: string;
    model: string;
    reasoningEffort?: string;
  };
  groups: DshCatalogGroup[];
}

export interface DshNativeModelSelection {
  provider: string;
  model: string;
  reasoningEffort?: string;
}

export interface DshRuntimeSnapshot {
  model?: string;
  routeId?: string;
  reasoningEffort?: string;
  modelRequests?: number;
  processText?: string;
  streamingText?: string;
  trace?: DshTraceItem[];
  lastSeq?: number;
}

export interface DshPollResult {
  done: boolean;
  text: string;
  error?: string;
  runtime?: DshRuntimeSnapshot;
}

export interface ScultaWorkspaceVersion {
  id: string;
  title: string;
  code: string;
  explanation: string;
  createdAt: number;
  watertight: boolean;
  partCount: number;
  totalTriangles: number;
  dimsMm: string;
  lintClean: boolean;
}

export interface DshLiveProgress {
  running: boolean;
  elapsedMs: number;
  modelLabel: string;
  effortLabel?: string;
  modelRequests: number;
  statusText: string;
  trace: DshTraceItem[];
  processText: string;
  streamingText: string;
  error?: string;
}

export type HostAiRequest = (payload: Record<string, unknown>) => Promise<any>;

export const MAX_REF_IMAGES = 4;

export function resolvePluginAssetUrl(url: string): string {
  if (typeof location !== 'undefined' && location.hostname === 'hios-plugin.localhost') {
    return url.replace(/^hios-asset:\/\//i, 'http://hios-asset.localhost/');
  }
  return url;
}

export function encodeDshModelKey(provider: string, model: string): string {
  return provider && model ? `${provider}::${model}` : '';
}

export function decodeDshModelKey(key?: string): { provider: string; model: string } | null {
  if (!key) return null;
  const idx = key.indexOf('::');
  if (idx <= 0) return null;
  const provider = key.slice(0, idx);
  const model = key.slice(idx + 2);
  return provider && model ? { provider, model } : null;
}

export function findCatalogModel(
  catalog: DshModelCatalog | null,
  modelKey?: string,
): { group: DshCatalogGroup; model: DshCatalogModel } | null {
  if (!catalog?.groups?.length) return null;
  const decoded = decodeDshModelKey(modelKey);
  const targetProvider = decoded?.provider || catalog.default?.provider || '';
  const targetModel = decoded?.model || catalog.default?.model || '';
  for (const group of catalog.groups) {
    if (group.id !== targetProvider) continue;
    const found = group.models.find((m) => m.id === targetModel);
    if (found) return { group, model: found };
  }
  return null;
}

export function buildNativeModelPayload(
  catalog: DshModelCatalog | null,
  modelKey?: string,
  effort?: string,
): DshNativeModelSelection | undefined {
  const decoded = decodeDshModelKey(modelKey);
  const matched = findCatalogModel(catalog, modelKey);
  const cleanEffort = effort && matched?.model.reasoning?.efforts?.some((e) => e.id === effort) ? effort : undefined;
  if (decoded) {
    return { provider: decoded.provider, model: decoded.model, ...(cleanEffort ? { reasoningEffort: cleanEffort } : {}) };
  }
  if (cleanEffort && catalog?.default?.provider && catalog?.default?.model) {
    return { provider: catalog.default.provider, model: catalog.default.model, reasoningEffort: cleanEffort };
  }
  return undefined;
}

export async function fetchDshCatalog(aiRequest: HostAiRequest, sessionId: string): Promise<DshModelCatalog> {
  const res = await aiRequest({ action: 'extension-catalog', sessionId });
  return {
    default: res?.default,
    groups: Array.isArray(res?.groups) ? res.groups : [],
  };
}

export async function fetchScultaHistory(aiRequest: HostAiRequest, sessionId: string): Promise<ScultaWorkspaceVersion[]> {
  try {
    const value = await aiRequest({
      action: 'extension-tool',
      sessionId,
      toolId: 'mcp:sculta-3d.engine:sculta_history',
      args: {},
    });
    const text = Array.isArray(value?.content)
      ? value.content.filter((c: any) => c?.type === 'text').map((c: any) => String(c.text || '')).join('\n')
      : '';
    if (!text) return [];
    const parsed = JSON.parse(text);
    return Array.isArray(parsed?.versions) ? parsed.versions : [];
  } catch {
    return [];
  }
}

async function compressImageBlobToDataUrl(blob: Blob): Promise<string> {
  const bitmap = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建参考图预处理画布');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const compressed = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (!compressed || compressed.size > 2 * 1024 * 1024) {
      throw new Error('参考图压缩后仍超过 2 MiB，请使用更小的图片');
    }
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('参考图读取失败'));
      reader.readAsDataURL(compressed);
    });
  } finally {
    bitmap.close();
  }
}

export async function prepareDshReferenceImages(
  refs: Array<{ source: string; name?: string }>,
): Promise<Array<{ source: string; name: string }>> {
  const prepared: Array<{ source: string; name: string }> = [];
  for (const ref of refs.slice(0, MAX_REF_IMAGES)) {
    const raw = String(ref.source || '').trim();
    if (!raw) continue;
    const name = String(ref.name || `参考图 ${prepared.length + 1}`).slice(0, 120);
    const fetchUrl = raw.startsWith('data:') ? raw : resolvePluginAssetUrl(raw);
    const response = await fetch(fetchUrl);
    if (!response.ok) throw new Error(`读取参考图失败：${name}`);
    const blob = await response.blob();
    const dataUrl = await compressImageBlobToDataUrl(blob);
    prepared.push({ source: dataUrl, name });
  }
  return prepared;
}

export function buildDshModelingPrompt(params: {
  userPrompt: string;
  currentTitle?: string;
  currentCode?: string;
  hasImages: boolean;
}): string {
  const parts: string[] = [];
  if (params.currentCode?.trim()) {
    parts.push(
      `当前画布/工作台中已有模型「${params.currentTitle || '当前模型'}」，其 Sculta-Pipe 脚本如下：\n\`\`\`sculta\n${params.currentCode.trim()}\n\`\`\`\n若用户要求修改、调整尺寸或新增细节，请在现有脚本基础上迭代；若用户要求全新造型，请重新编写完整脚本。`,
    );
  } else {
    parts.push('当前尚无模型，请根据用户需求从零构建高质量、严格水密的 Sculta-Pipe 3D 模型。');
  }
  if (params.hasImages) {
    parts.push('已附参考图：请先在思考与说明中拆解可见外形轮廓、关键比例与分件结构（刀刃/主体/装饰/材质），再编写脚本并调用 sculta_eval 生成 4 视图核验，对照参考图做至少一次视觉检查与修正。');
  }
  parts.push(
    '执行要求：不确定语法时先调用 sculta_spec；必须调用 sculta_eval 提交最终脚本并确认 watertight=true 与 4 视图效果满意后再向用户做简短中文汇报（切勿把大段代码原样粘贴在最终回复里）。',
  );
  parts.push(`用户需求：\n${params.userPrompt.trim()}`);
  return parts.join('\n\n');
}

export function deriveDshStatusText(
  runtime: DshRuntimeSnapshot | undefined,
  hasImages: boolean,
  elapsedMs: number,
): string {
  const trace = runtime?.trace || [];
  const runningTool = [...trace].reverse().find((item) => item.kind === 'tool' && item.status === 'running');
  if (runningTool) return `正在执行：${runningTool.title}…`;
  const lastFailed = [...trace].reverse().find((item) => item.kind === 'tool' && item.status === 'failed');
  if (lastFailed && trace[trace.length - 1] === lastFailed) return '正在根据报错修正建模脚本…';
  if (runtime?.streamingText?.trim()) return 'DSH 正在整理建模结果…';
  const lastTool = [...trace].reverse().find((item) => item.kind === 'tool' && item.status === 'completed');
  if (lastTool) return 'DSH 正在视觉检查四视图并规划下一步…';
  if (trace.some((item) => item.kind === 'thinking')) return 'DSH 已完成构思，准备调用建模工具…';
  if (elapsedMs < 3000) return hasImages ? 'DSH 正在读取参考图并启动思考…' : 'DSH 正在启动深度思考…';
  return hasImages ? 'DSH 正在分析参考图结构与尺寸比例…' : 'DSH 正在构思三维结构与尺寸参数…';
}

export async function runDshModelingTurn(params: {
  aiRequest: HostAiRequest;
  sessionId: string;
  prompt: string;
  nativeModel?: DshNativeModelSelection;
  images: Array<{ source: string; name: string }>;
  startedAt: number;
  shouldStop: () => boolean;
  onProgress: (progress: DshLiveProgress) => void;
  onVersion: (version: ScultaWorkspaceVersion) => void;
}): Promise<{
  text: string;
  error?: string;
  runtime?: DshRuntimeSnapshot;
  elapsedMs: number;
  latestVersion: ScultaWorkspaceVersion | null;
  allVersions: ScultaWorkspaceVersion[];
}> {
  const seenVersionIds = new Set<string>();
  const initialVersions = await fetchScultaHistory(params.aiRequest, params.sessionId);
  for (const v of initialVersions) seenVersionIds.add(v.id);

  let latestVersion: ScultaWorkspaceVersion | null = null;
  let lastRuntime: DshRuntimeSnapshot | undefined;
  let lastModelLabel = params.nativeModel?.model || 'DSH 默认模型';
  let lastEffortLabel = params.nativeModel?.reasoningEffort;

  const emitProgress = (running: boolean, poll?: DshPollResult) => {
    const runtime = poll?.runtime || lastRuntime;
    if (runtime?.model) lastModelLabel = runtime.model;
    if (runtime?.reasoningEffort) lastEffortLabel = runtime.reasoningEffort;
    const elapsedMs = Math.max(0, Date.now() - params.startedAt);
    params.onProgress({
      running,
      elapsedMs,
      modelLabel: lastModelLabel,
      effortLabel: lastEffortLabel,
      modelRequests: runtime?.modelRequests || 0,
      statusText: poll?.error
        ? poll.error
        : !running
          ? '建模思考已完成'
          : deriveDshStatusText(runtime, params.images.length > 0, elapsedMs),
      trace: runtime?.trace || [],
      processText: (runtime?.processText || '').trim(),
      streamingText: (runtime?.streamingText || '').trim(),
      error: poll?.error,
    });
  };

  emitProgress(true);

  await params.aiRequest({
    action: 'extension-start',
    sessionId: params.sessionId,
    prompt: params.prompt,
    ...(params.nativeModel ? { nativeModel: params.nativeModel } : {}),
    ...(params.images.length ? { images: params.images } : {}),
  });

  if (params.shouldStop()) {
    await params.aiRequest({ action: 'extension-stop', sessionId: params.sessionId }).catch(() => undefined);
    throw new Error('已停止当前建模任务');
  }

  let finalPoll: DshPollResult = { done: false, text: '' };
  let tick = 0;

  try {
    while (!params.shouldStop()) {
      const poll = (await params.aiRequest({
        action: 'extension-poll',
        sessionId: params.sessionId,
      })) as DshPollResult;
      lastRuntime = poll.runtime || lastRuntime;
      finalPoll = poll;

      // Check for newly evaluated Sculta 3D versions so viewport updates live!
      tick += 1;
      if (poll.done || tick % 2 === 1 || (poll.runtime?.trace || []).some((t) => t.kind === 'tool' && t.status === 'completed')) {
        const versions = await fetchScultaHistory(params.aiRequest, params.sessionId);
        const fresh = versions.filter((v) => !seenVersionIds.has(v.id) && v.createdAt >= params.startedAt - 2000);
        if (fresh.length) {
          for (const item of fresh) seenVersionIds.add(item.id);
          latestVersion = fresh[fresh.length - 1];
          params.onVersion(latestVersion);
        }
      }

      emitProgress(!poll.done, poll);

      if (poll.done) {
        break;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 750));
    }
  } finally {
    await params.aiRequest({ action: 'extension-stop', sessionId: params.sessionId }).catch(() => undefined);
  }

  const allVersions = await fetchScultaHistory(params.aiRequest, params.sessionId);
  if (!latestVersion) {
    const createdThisTurn = allVersions.filter((v) => v.createdAt >= params.startedAt - 2000);
    if (createdThisTurn.length) {
      latestVersion = createdThisTurn[createdThisTurn.length - 1];
      params.onVersion(latestVersion);
    }
  }

  const elapsedMs = Math.max(0, Date.now() - params.startedAt);
  emitProgress(false, finalPoll);

  if (params.shouldStop()) {
    throw new Error('已停止当前建模任务');
  }

  return {
    text: (finalPoll.text || '').trim(),
    error: finalPoll.error,
    runtime: lastRuntime,
    elapsedMs,
    latestVersion,
    allVersions,
  };
}

export function formatElapsed(ms: number): string {
  const sec = Math.max(0, ms / 1000);
  if (sec < 60) return `${sec.toFixed(sec < 10 ? 1 : 0)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}m ${s}s`;
}

/**
 * Renders a spacious, readable DSH thinking & tool trace block for either the
 * live running state (expanded) or a completed chat turn (collapsible details).
 */
export function buildDshTraceNode(
  snapshot: DshLiveProgress,
  options: { compact?: boolean; collapsed?: boolean } = {},
): HTMLElement {
  const root = document.createElement('div');
  root.className = `dsh-process-card${snapshot.running ? ' is-running' : ''}${options.compact ? ' is-compact' : ''}`;

  const header = document.createElement('div');
  header.className = 'dsh-process-header';

  const statusGroup = document.createElement('div');
  statusGroup.className = 'dsh-process-title-row';

  const dot = document.createElement('span');
  dot.className = `dsh-status-dot${snapshot.running ? ' pulsing' : snapshot.error ? ' failed' : ' done'}`;
  statusGroup.append(dot);

  const title = document.createElement('strong');
  title.className = 'dsh-process-title';
  title.textContent = snapshot.statusText || (snapshot.running ? 'DSH 正在思考…' : 'DSH 思考与建模过程');
  statusGroup.append(title);

  const meta = document.createElement('div');
  meta.className = 'dsh-process-meta';
  const tags = [
    snapshot.modelLabel,
    snapshot.effortLabel ? snapshot.effortLabel.toUpperCase() : '',
    snapshot.modelRequests > 0 ? `第 ${snapshot.modelRequests} 轮` : '',
    formatElapsed(snapshot.elapsedMs),
  ].filter(Boolean);
  meta.textContent = tags.join(' · ');

  header.append(statusGroup, meta);
  root.append(header);

  const body = document.createElement('div');
  body.className = 'dsh-process-body';

  const trace = snapshot.trace || [];
  let thinkingIdx = 0;
  const lastThinkingIndex = trace.map((t) => t.kind).lastIndexOf('thinking');

  if (!trace.length && !snapshot.processText && !snapshot.streamingText) {
    const emptyHint = document.createElement('div');
    emptyHint.className = 'dsh-process-placeholder';
    emptyHint.textContent = snapshot.running
      ? '等待 DSH 返回首段思考推理与工具步骤…'
      : '本轮未产生额外工具或思考步骤。';
    body.append(emptyHint);
  } else {
    trace.forEach((item, index) => {
      if (item.kind === 'thinking') {
        thinkingIdx += 1;
        const details = document.createElement('details');
        details.className = 'dsh-trace-thinking';
        // Keep the latest thinking step expanded while running so the user watches DSH reason live!
        if (!options.collapsed && (snapshot.running ? index === lastThinkingIndex : index === lastThinkingIndex && !options.compact)) {
          details.open = true;
        }
        const summary = document.createElement('summary');
        summary.innerHTML = `<span class="dsh-trace-glyph">✦</span><span>思考过程 #${thinkingIdx}</span>`;
        details.append(summary);
        if (item.detail) {
          const pre = document.createElement('div');
          pre.className = 'dsh-thinking-text';
          pre.textContent = item.detail;
          details.append(pre);
        }
        body.append(details);
      } else {
        const row = document.createElement('div');
        row.className = `dsh-trace-tool is-${item.status}`;
        const top = document.createElement('div');
        top.className = 'dsh-trace-tool-top';

        const left = document.createElement('span');
        left.className = 'dsh-trace-tool-name';
        left.innerHTML = `<span class="dsh-trace-glyph">⚙</span>`;
        const nameSpan = document.createElement('span');
        nameSpan.textContent = item.title;
        left.append(nameSpan);

        const badge = document.createElement('span');
        badge.className = `dsh-trace-badge is-${item.status}`;
        badge.textContent = item.status === 'running' ? '执行中…' : item.status === 'failed' ? '报错修正中' : '已完成';

        top.append(left, badge);
        row.append(top);

        if (item.detail) {
          const detailEl = document.createElement('div');
          detailEl.className = 'dsh-trace-tool-detail';
          detailEl.textContent = item.detail;
          row.append(detailEl);
        }
        body.append(row);
      }
    });

    if (snapshot.processText) {
      const notes = document.createElement('div');
      notes.className = 'dsh-process-notes';
      notes.textContent = snapshot.processText;
      body.append(notes);
    }

    if (snapshot.running && snapshot.streamingText) {
      const stream = document.createElement('div');
      stream.className = 'dsh-process-stream';
      stream.textContent = snapshot.streamingText;
      body.append(stream);
    }
  }

  root.append(body);
  return root;
}
