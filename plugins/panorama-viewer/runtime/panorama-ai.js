/**
 * HIOS Next Plugin AI & Asset bridge helpers for Panorama Viewer v0.2.0.
 * Uses the standard host `ai-request` (catalog / start / status / cancel),
 * `file-store`, and `file-save` protocols — zero host code modifications needed.
 */

export function toAssetRef(url) {
  return String(url || '').trim().replace(/^https?:\/\/(hios-(?:asset|static-site))\.localhost\//i, '$1://');
}

export function toFetchUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (typeof location !== 'undefined' && location.hostname === 'hios-plugin.localhost') {
    return raw.replace(/^(hios-(?:asset|static-site)):\/\//i, 'http://$1.localhost/');
  }
  return raw;
}

export function extractPromptText(value) {
  if (!value) return '';
  if (Array.isArray(value)) return value.map(extractPromptText).filter(Boolean).join('\n').trim();
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    return extractPromptText(value.text || value.value || value.prompt || '');
  }
  return '';
}

function makeUuid() {
  if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function makeStoreKey(prefix = 'pano') {
  const safe = String(prefix).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 16) || 'pano';
  const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  return `${safe}_${Date.now().toString(36)}_${rand}`.slice(0, 64);
}

function sleepAbortable(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason || new Error('已取消'));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason || new Error('已取消'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Discover all enabled HIOS image-editing models from host AI routes.
 */
export async function discoverEditModels(hostRequest) {
  const reply = await hostRequest('ai-request', { action: 'catalog' }, 'ai-result', 15000);
  const raw = reply?.result?.choices || reply?.choices || [];
  const seen = new Set();
  const models = [];
  for (const item of raw) {
    if (!item || !item.routeId || !item.model || !Array.isArray(item.modes)) continue;
    if (!item.modes.includes('edit')) continue;
    const key = `${item.routeId}::${item.model}`;
    if (seen.has(key)) continue;
    seen.add(key);
    models.push({
      key,
      routeId: String(item.routeId),
      routeName: String(item.routeName || item.routeId),
      model: String(item.model),
      label: `${item.model} · ${item.routeName || item.routeId}`,
    });
  }
  return models;
}

/**
 * Store a Blob via host `file-store` and return a canonical `hios-asset://` URL.
 */
export async function storeBlobToHost(hostRequest, blob, name, purpose = 'draft') {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (!bytes.length) throw new Error('待保存图像为空');
  const mime = blob.type && /^image\/(?:png|jpeg|webp)$/i.test(blob.type) ? blob.type : 'image/jpeg';
  const payload = {
    key: makeStoreKey(purpose === 'draft' ? 'panodraft' : 'panohd'),
    name,
    mime,
    bytes,
  };
  if (purpose) payload.purpose = purpose;
  const reply = await hostRequest('file-store', payload, 'file-store-result', 60000);
  const rawUrl = String(reply?.result?.url || reply?.url || '');
  if (!rawUrl) throw new Error('宿主未返回素材保存地址');
  return { url: toAssetRef(rawUrl), rawUrl, bytes: bytes.byteLength, mime };
}

/**
 * Save a Blob directly to the user's computer via `file-save` (with browser fallback).
 */
export async function saveBlobToDisk(hostRequest, blob, name, supportsFileSave = true) {
  if (supportsFileSave && window.parent !== window) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const mime = blob.type || 'image/jpeg';
    const reply = await hostRequest('file-save', { name, mime, bytes }, 'file-save-result', 60000);
    return Boolean(reply?.result?.saved ?? !reply?.result?.canceled);
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

/**
 * Submit a single HIOS image-edit AI job, poll until completion, and return the
 * canonical `hios-asset://` output URL. Supports clean AbortSignal cancellation.
 */
export async function runAiImageEdit({
  hostRequest,
  model,
  prompt,
  imageAssetUrl,
  size,
  signal,
  onStage,
}) {
  if (signal?.aborted) throw signal.reason || new Error('任务已取消');
  if (!model?.routeId || !model?.model) throw new Error('请先选择一个可用的 AI 生图模型');
  const refUrl = toAssetRef(imageAssetUrl);
  if (!/^hios-asset:\/\//i.test(refUrl)) throw new Error('参考图未成功保存到本地素材库');

  const clientId = makeUuid();
  const sendCancel = () => {
    void hostRequest('ai-request', { action: 'cancel', jobId: clientId }, 'ai-result', 10000).catch(() => {});
  };
  signal?.addEventListener('abort', sendCancel, { once: true });

  try {
    onStage?.('提交中…', 0);
    const startRes = await hostRequest(
      'ai-request',
      {
        action: 'start',
        clientId,
        kind: 'image',
        mode: 'edit',
        routeId: model.routeId,
        model: model.model,
        prompt: String(prompt || '').trim(),
        image: refUrl,
        size,
      },
      'ai-result',
      30000,
    );
    let job = startRes?.result || startRes;
    while (job && job.status === 'running') {
      if (signal?.aborted) throw signal.reason || new Error('任务已取消');
      onStage?.(job.stage || '生成中', Number(job.elapsedSeconds) || 0);
      await sleepAbortable(1800, signal);
      const pollRes = await hostRequest('ai-request', { action: 'status', jobId: clientId }, 'ai-result', 30000);
      job = pollRes?.result || pollRes;
    }
    if (!job || job.status !== 'success' || !job.output?.url) {
      throw new Error(job?.error || (job?.status === 'cancelled' ? '任务已取消' : 'AI 未返回有效图片'));
    }
    return toAssetRef(job.output.url);
  } finally {
    signal?.removeEventListener('abort', sendCancel);
  }
}

/**
 * Bounded-concurrency parallel task runner (respects HIOS PluginAiService max-4 limit).
 */
export async function runWithConcurrency(items, concurrency, worker, signal) {
  const results = new Array(items.length);
  let nextIdx = 0;
  let firstError = null;
  const maxWorkers = Math.max(1, Math.min(concurrency, items.length));

  async function loop() {
    while (!firstError && !signal?.aborted) {
      const idx = nextIdx++;
      if (idx >= items.length) return;
      try {
        results[idx] = await worker(items[idx], idx);
      } catch (err) {
        if (!firstError) firstError = err;
        return;
      }
    }
  }

  await Promise.all(Array.from({ length: maxWorkers }, () => loop()));
  if (firstError) throw firstError;
  if (signal?.aborted) throw signal.reason || new Error('任务已取消');
  return results;
}
