// This worker is local to one Chrome profile. The server never sees Google credentials.
const endpoint = 'http://127.0.0.1:47836/flow/v1';
const projectOf = (url) => url?.match(/^(https:\/\/flow\.google\.com\/project\/[a-z0-9-]{6,90})\/?(?:[?#].*)?$/i)?.[1];
const secret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) => x.toString(16).padStart(2, '0')).join('');
const local = chrome.storage.local;
const session = chrome.storage.session;
const read = async () => (await local.get('binding')).binding;
void local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
let ticking = false,
  pairing = false,
  statusText = '等待连接';
const encoder = new TextEncoder();
async function sign(key, message) {
  const hmac = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const bytes = await crypto.subtle.sign('HMAC', hmac, encoder.encode(message));
  return Array.from(new Uint8Array(bytes), (x) => x.toString(16).padStart(2, '0')).join('');
}
async function request(binding, body) {
  const { id, pairKey, project, profile } = binding;
  const nonce = Date.now() + ':' + crypto.randomUUID();
  const raw = JSON.stringify({ ...body, id, project, profile });
  const auth = await sign(pairKey, 'request:' + nonce + ':' + raw);
  const res = await fetch(endpoint, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-Flow-Nonce': nonce, 'X-Flow-Auth': auth },
    body: raw,
    signal: AbortSignal.timeout(25000),
  });
  const response = await res.text();
  if (res.ok && (await sign(pairKey, 'response:' + nonce + ':' + response)) !== res.headers.get('X-Flow-Auth'))
    throw Error('无法验证本机 HIOS 实例');
  const data = JSON.parse(response);
  if (!res.ok || data.error) throw Error(data.error || '请检查 HIOS 版本和扩展来源');
  return data;
}
async function bind(code) {
  if (pairing) throw Error('正在配对');
  pairing = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const project = projectOf(tab?.url);
    if (tab?.incognito) throw Error('不支持无痕窗口，请在普通 Chrome 窗口中配对。');
    if (!project) throw Error('请先在 Flow 首页点击「＋ 新建项目」或打开一个专用项目，进入编辑页后再配对。');
    const probe = await chrome.tabs.sendMessage(tab.id, { action: 'inspect' }).catch(() => null);
    if (!probe) throw Error('请刷新 Flow 项目页后再配对');
    if (probe.error) throw Error(probe.error);
    const profile = (await local.get('profile')).profile || crypto.randomUUID();
    const seed = secret(),
      pairKey = await sign(code, 'binding:' + seed);
    const { id, name } = await request(
      { profile, pairKey: code, project },
      { action: 'pair', seed, identity: probe.identity, caps: probe.caps }
    );
    await local.set({ profile, binding: { profile, id, name, pairKey, project, identity: probe.identity } });
    await session.set({ tabId: tab.id });
    await chrome.alarms.create('reconnect', { periodInMinutes: 1 });
    statusText = '已连接';
    return { name, status: statusText };
  } finally {
    pairing = false;
  }
}
async function projectTab(binding, open = false) {
  const { tabId } = await session.get('tabId');
  let tab = tabId && (await chrome.tabs.get(tabId).catch(() => null));
  if (projectOf(tab?.url) !== binding.project) {
    // A restored Chrome session may give the project a new tab id. Reconnect
    // only to a unique match. In-flight jobs are pinned to their pageId.
    const matches = (await chrome.tabs.query({ url: 'https://flow.google.com/project/*' })).filter(
      (t) => projectOf(t.url) === binding.project && !t.incognito
    );
    if (matches.length > 1) throw Error('存在多个同一项目的页面，请只保留专用标签页');
    tab = matches[0] || (open && (await chrome.tabs.create({ url: binding.project, active: false })));
    if (tab) await session.set({ tabId: tab.id });
  }
  return tab;
}
async function focus(tab) {
  await chrome.windows.update(tab.windowId, { focused: true });
  await chrome.tabs.update(tab.id, { active: true });
}
const sendToPage = (tab, msg) => chrome.tabs.sendMessage(tab.id, msg, { frameId: 0 });
async function probe(binding) {
  const tab = await projectTab(binding);
  if (!tab || tab.status !== 'complete') throw Error('请打开专用项目并等页面加载完成');
  const result = await sendToPage(tab, { action: 'probe', project: binding.project }).catch(() => null);
  if (!result) throw Error('项目脚本未响应。请在 Flow 项目页按 F5 刷新后自检');
  if (result.error === '任务已结束或取消') throw Error('HIOS 尚不支持自检，请重启更新后的开发版');
  if (!result.ok) throw Error(result.error || '未收到 HIOS 的自检回复');
  if (result.paused) throw Error('通信正常，账号已暂停。请在 HIOS 中核对项目并重新配对');
  return { ok: true, online: result.online };
}
async function tick() {
  if (ticking || pairing) return;
  ticking = true;
  try {
    const binding = await read();
    if (!binding) return;
    const tab = await projectTab(binding);
    if (!tab || tab.status !== 'complete') {
      statusText = '请打开专用项目';
      return;
    }
    const state = await sendToPage(tab, { action: 'state' }).catch(() => null);
    if (!state?.pageId || state.project !== binding.project || (!state.identity && !state.error)) {
      statusText = '等待项目就绪，请刷新页面';
      return;
    }
    if (pairing) return;
    const answer = await request(binding, {
      action: 'poll',
      identity: state.identity,
      pageId: state.pageId,
      running: state.running,
      stage: state.stage,
      error: state.error,
      failedJob: state.failedJob,
      failure: state.failure,
      pause: state.pause,
    });
    statusText = answer.paused ? '已暂停，请在 HIOS 检查' : state.running ? state.stage || '执行中'
      : answer.job || answer.current ? '等待项目确认接单' : state.failure || '已连接';
    if (answer.focus) await focus(tab).catch(() => {});
    if (state.running && state.running !== answer.current) {
      await sendToPage(tab, { action: 'stop', id: state.running }).catch(() => {});
    }
    if (answer.job) {
      const ack = await sendToPage(tab, { action: 'run', job: answer.job }).catch(() => null);
      // A lost reply is not a rejection: the page may already have accepted.
      // Let the host reconcile it on the next heartbeat, never replay a click.
      if (!ack && answer.job.pageId) {
        statusText = '未收到页面回执，正在核对接单状态';
      } else if (!ack?.ok) {
        await request(binding, {
          action: 'fail',
          jobId: answer.job.id,
          pageId: answer.job.pageId,
          error: ack?.error || '专用页面未响应，未重新提交',
        });
      }
    }
  } catch (e) {
    statusText = e.message === 'Failed to fetch' ? '等待 HIOS 启动' : e.message;
  } finally {
    ticking = false;
  }
}

// Fallback only for a Flow-rendered, signed Google media URL rejected by page CORS.
// Transfer in bounded chunks, never attach cookies or follow arbitrary redirects.
async function download(binding, params) {
  const url = new URL(params.url);
  const original = params.original === true;
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    !(original
      ? url.hostname === 'flow-content.google' && /^\/image\/[^/]/.test(url.pathname)
      : url.hostname.endsWith('.googleusercontent.com') || url.hostname === 'storage.googleapis.com')
  )
    throw Error('媒体地址不属于 Flow');
  let blob;
  try {
    const response = await fetch(url.href, {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(original ? 20000 : 90000),
    });
    const mime = response.headers.get('content-type') || '';
    if (!response.ok || !(original ? /^image\/(jpeg|png|webp)\b/i : /^(image|video)\//).test(mime))
      throw Error('无法读取 Flow 媒体');
    blob = await response.blob();
    if (!blob.size || blob.size > 120 * 1024 * 1024) throw Error('媒体为空或超过 120 MB');
  } catch (error) {
    // Only a pre-transfer failure can fall back to the corresponding preview.
    // Once a chunk is sent, never mix two files under the same result index.
    if (original) return { unavailable: true };
    throw error;
  }
  const step = 768 * 1024;
  for (let pos = 0; pos < blob.size; pos += step) {
    const bytes = new Uint8Array(await blob.slice(pos, pos + step).arrayBuffer());
    let raw = '';
    for (let i = 0; i < bytes.length; i += 16384) raw += String.fromCharCode(...bytes.subarray(i, i + 16384));
    await request(binding, {
      action: 'chunk',
      jobId: params.jobId,
      pageId: params.pageId,
      index: params.index,
      data: btoa(raw),
      offset: (pos / 3) * 4,
      end: pos + step >= blob.size,
    });
  }
  return { ok: true };
}
async function handle(msg, sender) {
  const binding = await read();
  if (sender.url === chrome.runtime.getURL('popup.html') && !sender.tab) {
    if (msg.action === 'pair') return bind(msg.code);
    if (msg.action === 'probe' && binding) return probe(binding);
    if (msg.action === 'open' && binding) await focus(await projectTab(binding, true));
    return { name: binding?.name, status: statusText };
  }
  if (
    !binding ||
    sender.tab?.id !== (await session.get('tabId')).tabId ||
    sender.frameId !== 0 ||
    projectOf(sender.url) !== binding.project ||
    !['accept', 'probe', 'commit', 'ref', 'chunk', 'complete', 'fail', 'media'].includes(msg.action)
  )
    throw Error('非绑定的 Flow 项目');
  if (msg.action === 'media') return download(binding, msg);
  return request(binding, msg);
}
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (e) =>
    reply({ error: e.message === 'Failed to fetch' ? '无法连接本机 HIOS，请检查「Flow页面」插件是否已启用' : e.message })
  );
  return true;
});
chrome.alarms.onAlarm.addListener(() => void tick());
chrome.runtime.onStartup.addListener(async () => {
  if (await read()) await chrome.alarms.create('reconnect', { periodInMinutes: 1 });
  void tick();
});
setInterval(tick, 2500);
void tick();
