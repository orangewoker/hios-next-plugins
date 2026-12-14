const protocol = 'hios-plugin-app/v1',
  pluginId = 'flow-page',
  appId = 'settings';
const form = document.querySelector('form');
const send = (type, payload) => parent.postMessage({ protocol, pluginId, appId, type, payload }, '*');
const flowEl = (id) => document.getElementById('flow-' + id);
const sites = { flow: 'Flow', gemini: 'Gemini', studio: 'AI Studio' };
const names = {
  'gemini-nano-banana-3': 'Nano Banana 3',
  'gemini-nano-banana-2.1': 'Nano Banana 2.1',
  'gemini-3.1-flash-lite-image': 'Nano Banana 2 Lite',
  'gemini-3.1-flash-image': 'Nano Banana 2',
  'gemini-3-pro-image': 'Nano Banana Pro',
  'gemini-2.5-flash-image': 'Nano Banana',
};
let filter = '';
let initialized = false,
  serial = 0,
  pending,
  flowSignature = '';

function flowFeedback(message = '') {
  flowEl('feedback').hidden = !message;
  flowEl('feedback').textContent = message;
}
function flowRequest(action, payload = {}) {
  if (!initialized || (pending && (action === 'list' || pending.action !== 'list'))) return;
  if (pending) clearTimeout(pending.timer);
  if (action !== 'list') flowFeedback();
  const requestId = ++serial;
  const timer = setTimeout(() => {
    pending = undefined;
    flowEl('summary').textContent = '宿主未响应';
    flowSignature = '';
    flowFeedback('请使用支持「Google 页面」插件的新版 HIOS 主程序。');
  }, 9000);
  pending = { requestId, action, timer };
  send('flow-page-request', { ...payload, action, requestId });
}

function flowRender(data) {
  const signature = JSON.stringify(data);
  if (signature === flowSignature) return;
  const { pairing, accounts, waiting } = data;
  if (!flowSignature && accounts.length) flowEl('guide').open = false;
  flowSignature = signature;
  flowFeedback(data.error);
  form.hidden = !!pairing;
  flowEl('code').hidden = !pairing;
  flowEl('pass').value = pairing?.code || '';
  flowEl('label').textContent = pairing ? '「' + pairing.name + '」一次性配对码 · 5 分钟内有效' : '';
  const online = accounts.filter((a) => a.online).length;
  flowEl('summary').textContent = accounts.length
    ? '网站连接 · ' + online + '/' + accounts.length + ' 在线 · ' + waiting + ' 排队'
    : '等待连接 Chrome 个人资料';
  const ul = flowEl('accounts');
  ul.replaceChildren();
  const tabs = flowEl('sites');
  tabs.replaceChildren();
  if (!accounts.some((a) => a.site === filter)) filter = '';
  for (const [site, title] of Object.entries({ '': '全部', ...sites })) {
    const matches = accounts.filter((a) => !site || (a.site || 'flow') === site);
    const tab = document.createElement('button');
    tab.className = 'hios-control';
    tab.type = 'button';
    tab.disabled = !matches.length;
    tab.setAttribute('aria-pressed', String(filter === site));
    tab.textContent = title + ' · ' + matches.length;
    tab.onclick = () => {
      filter = site;
      flowSignature = '';
      flowRender(data);
    };
    tabs.append(tab);
  }
  for (const account of accounts
    .filter((a) => !filter || (a.site || 'flow') === filter)
    .sort((a, b) => a.name.localeCompare(b.name) || String(a.site).localeCompare(String(b.site)))) {
    const item = document.createElement('li'),
      info = document.createElement('div'),
      actions = document.createElement('div');
    const line = (value, css = 'detail') => {
      const el = document.createElement('div');
      el.textContent = value;
      el.className = css;
      info.append(el);
    };
    const state = account.error ? '已暂停' : account.online ? (account.busy ? '执行中' : '在线') : '离线';
    line(
      account.name +
        '   /   ' +
        (sites[account.site] || 'Flow') +
        ' · ' +
        state +
        (account.waiting ? ' · 排队 ' + account.waiting : ''),
      'name' + (account.online ? ' online' : '')
    );
    const chips = document.createElement('div');
    chips.className = 'model-chips';
    for (const model of account.models) {
      const chip = document.createElement('span');
      chip.title = model;
      chip.textContent = names[model] || model;
      chips.append(chip);
    }
    info.append(chips);
    if (account.error) line(account.error, 'detail error');
    if (account.stage) line(account.stage + (account.credits ? ' · 网页预估 ' + account.credits : ''));
    actions.className = 'actions';
    const action = (label, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = fn;
      b.className = 'hios-control';
      return b;
    };
    actions.append(action('查看网页', () => flowRequest('focus', { id: account.id })));
    if (!account.busy) {
      if (!pairing) actions.append(action('重新配对', () => flowRequest('pair', { name: account.name })));
      const remove = action('断开', () =>
        remove.replaceWith(
          action('确认断开本地路由', () => flowRequest('remove', { id: account.id })),
          action('取消', () => {
            flowSignature = '';
            flowRender(data);
          })
        )
      );
      actions.append(remove);
    }
    item.append(info, actions);
    ul.append(item);
  }
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  if (!name) return flowFeedback('请输入账号备注。');
  if (!form.hidden) flowRequest('pair', { name });
});
flowEl('pass').onclick = (e) => e.target.select();
flowEl('folder').onclick = () => flowRequest('folder');
flowEl('cancel').onclick = () => flowRequest('cancel');
addEventListener('message', (e) => {
  const m = e.data;
  if (e.source !== parent || m?.protocol !== protocol || m.pluginId !== pluginId || m.appId !== appId) return;
  if (m.type === 'init' && !initialized) {
    initialized = true;
    form.querySelector('button').disabled = false;
    flowEl('folder').disabled = false;
    flowRequest('list');
    return;
  }
  if (m.type !== 'flow-page-result' || !pending || m.payload?.requestId !== pending.requestId) return;
  const { timer, action } = pending;
  clearTimeout(timer);
  pending = undefined;
  if (m.payload.error) return flowFeedback(m.payload.error);
  if (!m.payload.result) return flowFeedback('当前宿主不支持 Chrome 配对，请更新 HIOS。');
  if (action === 'pair') form.elements.name.value = '';
  flowRender(m.payload.result);
});
setInterval(() => flowRequest('list'), 2500);
send('ready');
