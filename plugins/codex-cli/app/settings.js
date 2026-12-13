const protocol = 'hios-plugin-app/v1';
const pluginId = 'codex-cli', appId = 'settings';
const get = id => document.getElementById(id);
const post = (type, payload) => parent.postMessage({ protocol, pluginId, appId, type, payload }, '*');
let initialized = false, sequence = 0, pending;
let catalog = [], saved = { models: [], fast: false }, available = false;

function request(action, data = {}) {
  return new Promise((resolve, reject) => {
    const requestId = ++sequence;
    const timer = setTimeout(() => {
      pending = null;
      reject(new Error('宿主未响应，请确认 HIOS 已支持 Codex CLI 插件。'));
    }, action === 'detect' ? 35000 : 5000);
    pending = { requestId, timer, resolve, reject };
    post('codex-cli-request', { requestId, action, ...data });
  });
}

function message(text = '', error = false) {
  get('message').textContent = text;
  get('message').classList.toggle('error', error);
}

const boxes = () => Array.from(get('models').querySelectorAll('input'));
const selection = () => boxes().filter(el => el.checked).map(el => el.value);

function controls(busy = false) {
  const selected = selection();
  const count = selected.length;
  get('detect').disabled = busy;
  get('save').disabled = busy || !available || !count;
  const canAccelerate = catalog.some(m => m.fast && selected.includes(m.id));
  get('fast').disabled = busy || !available || !canAccelerate;
  if (!busy && available && !canAccelerate) get('fast').checked = false;
  get('disconnect').hidden = !saved.models.length;
  get('disconnect').disabled = busy;
  get('all').disabled = busy || !available;
  get('all').textContent = count && count === catalog.length ? '取消全选' : '全选';
  get('count').textContent = catalog.length ? '已选 ' + count + ' / ' + catalog.length : '';
  for (const box of boxes()) box.disabled = busy || !available;
}

function render() {
  get('fast').checked = saved.fast;
  get('models').replaceChildren(...catalog.map((model, index) => {
    const label = document.createElement('label');
    label.className = 'model';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = model.id;
    box.checked = saved.models.length ? saved.models.some(m => m.id === model.id) : index === 0;
    const name = document.createElement('span');
    name.textContent = model.id;
    label.append(box, name);
    for (const badge of [model.vision && '看图', model.fast && 'Fast'].filter(Boolean)) {
      const tag = document.createElement('small');
      tag.textContent = badge;
      label.append(tag);
    }
    return label;
  }));
}

async function detect() {
  controls(true);
  available = false;
  message();
  get('status').classList.remove('ready');
  get('status').textContent = '正在检测本机 Codex CLI…';
  try {
    saved = await request('status');
    catalog = saved.models;
    render();
    controls(true);
    const result = await request('detect');
    catalog = result.catalog;
    available = true;
    get('status').textContent = '已连接 · ' + catalog.length + ' 个可用模型';
    get('status').classList.add('ready');
    render();
    if (saved.models.length > selection().length) message('部分已映射模型当前不可用，保存后将移除。', true);
  } catch (error) {
    get('status').textContent = '未能连接本机 Codex CLI';
    message(error.message, true);
  } finally { controls(); }
}

async function update(disconnect) {
  controls(true);
  message();
  try {
    saved = disconnect ? await request('disconnect') : await request('save', { models: selection(), fast: get('fast').checked });
    if (disconnect) {
      catalog = [];
      available = false;
      get('status').classList.remove('ready');
      get('status').textContent = '已断开映射 · 重新检测后可再次选择';
      render();
      message('已从 AI 路由移除。');
    } else {
      message('已保存。可在「AI 路由 → Codex CLI」查看。');
    }
  } catch (error) { message(error.message, true); }
  finally { controls(); }
}

get('models').onchange = () => { controls(); message(); };
get('fast').onchange = () => message();
get('all').onclick = () => {
  const all = selection().length === catalog.length;
  for (const box of boxes()) box.checked = !all;
  controls();
  message();
};
get('detect').onclick = detect;
get('save').onclick = () => update(false);
get('disconnect').onclick = () => update(true);
window.addEventListener('message', event => {
  const data = event.data;
  if (event.source !== parent || data?.protocol !== protocol || data.pluginId !== pluginId || data.appId !== appId) return;
  if (data.type === 'init' && !initialized) {
    initialized = true;
    void detect();
  }
  if (data.type === 'codex-cli-result' && pending && data.payload?.requestId === pending.requestId) {
    const { resolve, reject, timer } = pending;
    clearTimeout(timer);
    pending = null;
    if (data.payload.error) reject(new Error(data.payload.error));
    else resolve(data.payload.result);
  }
});
post('ready');
