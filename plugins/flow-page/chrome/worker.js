// This worker is local to one Chrome profile. The server never sees Google credentials.
const endpoint = 'http://127.0.0.1:47836/flow/v1';
const flowProject = (url) =>
  url?.match(/^(https:\/\/flow\.google\.com\/project\/[a-z0-9-]{6,90})\/?(?:[?#].*)?$/i)?.[1];
const sites = ['flow', 'gemini', 'studio'];
const projectOf = (url) => {
  // The bound document switches to /image while composing. Keep the same
  // project and tab identity; the page still requires /app for initial pairing.
  if (/^https:\/\/gemini\.google\.com\/(?:u\/\d+\/)?(?:app(?:\/[a-z0-9_-]+)?|image)\/?(?:[?#].*)?$/i.test(url))
    return 'https://gemini.google.com/app';
  if (/^https:\/\/aistudio\.google\.com\/(?:u\/\d+\/)?prompts\/[\w-]+\/?(?:[?#].*)?$/i.test(url))
    return 'https://aistudio.google.com/prompts/new_chat';
  return flowProject(url);
};
const siteOf = (url) =>
  url?.startsWith('https://gemini.google.com/')
    ? 'gemini'
    : url?.startsWith('https://aistudio.google.com/')
      ? 'studio'
      : 'flow';
const bindingKey = (site) => (site === 'flow' ? 'binding' : 'binding:' + site);
const tabKey = (site) => (site === 'flow' ? 'tabId' : 'tabId:' + site);
const secret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) => x.toString(16).padStart(2, '0')).join('');
const local = chrome.storage.local;
const session = chrome.storage.session;
const read = async (site) => (await local.get(bindingKey(site)))[bindingKey(site)];
const all = async () => (await Promise.all(sites.map(read))).filter(Boolean);
const status = {};
const ticking = new Set();
void local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
let pairing = false;
const encoder = new TextEncoder();
async function sign(key, message) {
  const hmac = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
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
    if (!project) throw Error('请进入 Gemini 或 AI Studio 新对话，或在 Flow 点击「＋ 新建项目」进入编辑页。');
    const site = siteOf(project);
    const probe = await sendToPage(tab, { action: 'inspect' }).catch(() => null);
    if (!probe) throw Error('请刷新专用网页后再配对');
    if (probe.error) throw Error(probe.error);
    const profile = (await local.get('profile')).profile || crypto.randomUUID();
    const seed = secret();
    // Linking another tab is a popup-only operation authenticated by an existing
    // binding. A content script never gets the profile secret or pairing code.
    const payload = { seed, identity: probe.identity, caps: probe.caps };
    let paired,
      key = code;
    if (code) {
      paired = await request({ profile, pairKey: code, project }, { action: 'pair', ...payload });
    } else {
      const bindings = (await all()).filter((b) => b.identity === probe.identity);
      if (!bindings.length) throw Error('请为当前 Google 账号获取配对码');
      for (const anchor of bindings) {
        try {
          paired = await request(anchor, { action: 'link', target: project, ...payload });
          key = anchor.pairKey;
          break;
        } catch (e) {
          if (anchor === bindings.at(-1) || !/未配对/.test(e.message)) throw e;
        }
      }
    }
    const { id, name } = paired;
    const pairKey = await sign(key, 'binding:' + seed);
    await local.set({
      profile,
      [bindingKey(site)]: { profile, id, name, pairKey, project, identity: probe.identity },
    });
    await session.set({ [tabKey(site)]: tab.id });
    await chrome.alarms.create('reconnect', { periodInMinutes: 1 });
    status[site] = '已连接';
    return { name, status: status[site], site, canLink: true };
  } finally {
    pairing = false;
  }
}
async function projectTab(binding, open = false) {
  const site = siteOf(binding.project),
    key = tabKey(site);
  const tabId = (await session.get(key))[key];
  let tab = tabId && (await chrome.tabs.get(tabId).catch(() => null));
  if (projectOf(tab?.url) !== binding.project || tab?.incognito) {
    if (site !== 'flow') {
      // Never adopt an arbitrary conversation after a browser restart.
      if (!open) return;
      tab = await chrome.tabs.create({ url: binding.project, active: false });
      await session.set({ [key]: tab.id });
      return tab;
    }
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
async function preflight(tab) {
  const project = projectOf(tab?.url);
  if (!project || siteOf(project) === 'flow' || tab.incognito) return;
  const result = await sendToPage(tab, { action: 'preflight' }).catch(() => null);
  if (result?.ok) return;
  if (result?.retry) return { reason: result.error };
  if (!result?.error || result.error === '页面请求无效')
    return { reason: '网页尚未连接新版扩展，请刷新后重新打开扩展。' };
  return { reason: result.error, startUrl: newChatUrl(tab.url, project) };
}
function newChatUrl(url, project) {
  // Use only the known new-chat URL and numeric account selector, never
  // forward a conversation ID, prompt, or arbitrary query from a shared URL.
  const current = new URL(url);
  const start = new URL(project);
  const prefix = current.pathname.match(/^\/u\/\d+(?=\/)/)?.[0];
  const account = current.searchParams.get('authuser');
  if (prefix) start.pathname = prefix + start.pathname;
  else if (/^\d+$/.test(account)) start.searchParams.set('authuser', account);
  return start.href;
}
async function probe(binding) {
  const tab = await projectTab(binding);
  if (!tab || tab.status !== 'complete') throw Error('请打开专用网页并等页面加载完成');
  const result = await sendToPage(tab, { action: 'probe', project: binding.project }).catch(() => null);
  if (!result) throw Error('网页脚本未响应。请在专用网页按 F5 刷新后自检');
  if (result.error === '任务已结束或取消') throw Error('HIOS 尚不支持自检，请重启更新后的开发版');
  if (!result.ok) throw Error(result.error || '未收到 HIOS 的自检回复');
  if (result.paused) throw Error('通信正常，账号已暂停。请在 HIOS 中核对项目并重新配对');
  return { ok: true, online: result.online };
}
async function tick() {
  await Promise.all(sites.map(poll));
}
async function poll(site) {
  if (ticking.has(site) || pairing) return;
  ticking.add(site);
  try {
    const binding = await read(site);
    if (!binding) return;
    const tab = await projectTab(binding);
    if (!tab || tab.status !== 'complete') {
      status[site] = '请打开专用网页';
      return;
    }
    const state = await sendToPage(tab, { action: 'state' }).catch(() => null);
    if (!state?.pageId || state.project !== binding.project || (!state.identity && !state.error)) {
      status[site] = '等待网页就绪，请刷新页面';
      return;
    }
    if (pairing) return;
    const answer = await request(binding, {
      action: 'poll',
      identity: state.identity,
      pageId: state.pageId,
      running: state.running,
      reset: state.reset,
      stage: state.stage,
      error: state.error,
      failedJob: state.failedJob,
      failure: state.failure,
      pause: state.pause,
    });
    status[site] = answer.paused
      ? '已暂停，请在 HIOS 检查'
      : state.running
        ? state.stage || '执行中'
        : answer.job || answer.current
          ? '等待网页确认接单'
          : state.failure || '已连接';
    if (answer.reset && state.reset && !state.running && site !== 'flow') {
      const result = await sendToPage(tab, { action: 'reset', pageId: state.pageId });
      if (site === 'studio' && result?.newTab && state.identity === binding.identity) {
        const key = tabKey(site);
        if (pairing || (await session.get(key))[key] !== tab.id) return;
        // Bound the fallback if Studio redirects the fresh tab to history.
        if ((await session.get('studioRecovery')).studioRecovery === tab.id)
          throw Error('AI Studio 新页仍有对话，请在空白 Playground 重新连接');
        const next = await chrome.tabs.create({
          windowId: tab.windowId, active: false, url: newChatUrl(tab.url, binding.project),
        });
        if (!pairing && (await session.get(key))[key] === tab.id)
          await session.set({ [key]: next.id, studioRecovery: next.id });
      }
      return;
    }
    if (answer.focus) await focus(tab).catch(() => {});
    if (state.running && state.running !== answer.current) {
      await sendToPage(tab, { action: 'stop', id: state.running }).catch(() => {});
    }
    if (answer.job) {
      const ack = await sendToPage(tab, { action: 'run', job: answer.job }).catch(() => null);
      if (site === 'studio' && ack?.ok) await session.set({ studioRecovery: null });
      // A lost reply is not a rejection: the page may already have accepted.
      // Let the host reconcile it on the next heartbeat, never replay a click.
      if (!ack && answer.job.pageId) {
        status[site] = '未收到页面回执，正在核对接单状态';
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
    status[site] = e.message === 'Failed to fetch' ? '等待 HIOS 启动' : e.message;
  } finally {
    ticking.delete(site);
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
  if (sender.url === chrome.runtime.getURL('popup.html') && !sender.tab) {
    if (msg.action === 'pair' || msg.action === 'link') return bind(msg.action === 'link' ? '' : msg.code);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const site = siteOf(tab?.url);
    const binding = await read(site);
    if (msg.action === 'resultCheck') {
      if (site !== 'studio' || !binding || tab.incognito || projectOf(tab.url) !== binding.project)
        throw Error('请在已连接账号的 AI Studio 结果页核对');
      const state = await sendToPage(tab, { action: 'state' });
      if (!state?.identity || state.identity !== binding.identity || !state.pageId)
        throw Error('未确认当前账号，请刷新结果页再试');
      const result = await sendToPage(tab, { action: 'resultCheck', pageId: state.pageId, identity: state.identity });
      if (!result?.sha256) throw Error(result?.error || '请刷新结果页再试');
      return { summary: result.summary, sha256: result.sha256 };
    }
    if (msg.action === 'accountCheck' || msg.action === 'modelCheck') {
      if (site === 'flow' || !projectOf(tab?.url) || tab?.incognito)
        throw Error('请打开 Gemini 或 AI Studio 专用页');
      const scan = msg.action === 'modelCheck';
      const result = await sendToPage(tab, { action: scan ? 'inspect' : 'accountCheck' }).catch(() => null);
      if (result?.error && result.error !== '页面请求无效') throw Error(result.error);
      if (scan && result?.caps?.models?.length) return { ok: true, site, models: result.caps.models };
      if (!result?.ok) throw Error('请在当前网页按 F5 刷新，再检测账号');
      return { ok: true, site };
    }
    if (msg.action === 'probe' && binding) return probe(binding);
    if (msg.action === 'open' && binding) await focus(await projectTab(binding, true));
    return {
      name: binding?.name, status: status[site] || '等待连接', site, canLink: (await all()).length > 0,
      blocked: msg.action === 'preflight' ? await preflight(tab) : undefined,
    };
  }
  const site = siteOf(sender.url);
  const binding = await read(site),
    key = tabKey(site);
  if (
    !binding ||
    !sender.tab ||
    sender.tab.incognito ||
    sender.tab.id !== (await session.get(key))[key] ||
    sender.frameId !== 0 ||
    projectOf(sender.url) !== binding.project ||
    !['accept', 'probe', 'commit', 'ref', 'chunk', 'complete', 'fail', 'media', 'text',
      'originalStart', 'originalPoll'].includes(msg.action)
  )
    throw Error('非绑定的专用页面');
  if (
    site !== 'flow' &&
    msg.action === 'media' &&
    (msg.original || !/^https:\/\/([\w-]+\.)+googleusercontent\.com\//.test(msg.url))
  )
    throw Error('不支持的图片来源');
  if (msg.action === 'media') return download(binding, msg);
  return request(binding, msg);
}
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (e) =>
    reply({
      error:
        e.message === 'Failed to fetch' ? '无法连接本机 HIOS，请检查「Google 页面」插件是否已启用' : e.message,
    })
  );
  return true;
});
chrome.alarms.onAlarm.addListener(() => void tick());
chrome.runtime.onStartup.addListener(async () => {
  if ((await all()).length) await chrome.alarms.create('reconnect', { periodInMinutes: 1 });
  void tick();
});
setInterval(tick, 2500);
void tick();
