import { queryJob, submitJob } from '../api';
import { applyTheme, configureNodeBridge, post, type HostTheme } from '../bridge';
import { loadConfig } from '../storage';
import { DEFAULT_PARAMS, type ApiConfig, type GenerateParams, type ResultFile } from '../types';
import { enhanceNodeSelects, syncNodeSelects } from './select';
import './node.css';

type NodeInput = { input?: unknown };
type NodeState = Record<string, unknown>;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const field = (id: string) => $<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(id);
const values = ['provider', 'model', 'baseUrl', 'prompt', 'generateType', 'resultFormat', 'enablePBR'];
const secretFields = ['apiKey', 'secretId', 'secretKey'];
let nodeId = '';
let inputs: NodeInput = {};
let state: NodeState = {};
let running = false;
let latestJob = '';
const assetPending = new Map<string, { resolve: (value: string) => void; reject: (reason: Error) => void }>();

function status(message: string) { $('status').textContent = message; $('job').textContent = message; }
function asString(value: unknown) { return typeof value === 'string' ? value.trim() : ''; }
function connectedValues() { return (Array.isArray(inputs.input) ? inputs.input : [inputs.input]).map(asString).filter(Boolean); }
function looksLikeImage(value: string) { return /^(?:data:image\/|hios-asset:|https?:\/\/)/i.test(value); }
function classifiedInputs() {
  const connected = connectedValues();
  return { images: connected.filter(looksLikeImage), texts: connected.filter((value) => !looksLikeImage(value)) };
}
function saveState() {
  state = Object.fromEntries(values.map((key) => [key, key === 'enablePBR' ? (field(key) as HTMLInputElement).checked : field(key).value]));
  post('state', { state });
}
function updateProvider() {
  const native = field('provider').value === 'tencent';
  const hub = field('provider').value === 'tokenhub';
  const model = field('model') as HTMLSelectElement;
  for (const option of model.options) option.hidden = hub !== (option.value === '3.6');
  if (hub) model.value = '3.6'; else if (model.value === '3.6') model.value = DEFAULT_PARAMS.model;
  model.disabled = hub;
  field('generateType').closest<HTMLElement>('.row')!.hidden = hub;
  field('enablePBR').parentElement!.hidden = hub;
  document.querySelector<HTMLElement>('p.hint')!.hidden = hub;
  $('apiKeyRow').hidden = native;
  $('secretIdRow').hidden = !native;
  $('secretKeyRow').hidden = !native;
  syncNodeSelects();
}
function showInputs() {
  const { images, texts } = classifiedInputs();
  $('inputSummary').textContent = images.length > 1 ? `已识别 ${images.length} 张图片：多视图生模型${texts.length ? ` · ${texts.length} 条辅助文字` : ''}` : images.length === 1 ? `已识别 1 张图片：单图生模型${texts.length ? ` · ${texts.length} 条辅助文字` : ''}` : texts.length ? `已识别 ${texts.length} 条文字：文生模型` : '可在下方输入提示词，或连接任意文字/图片节点';
}
function applyState() {
  const config = loadConfig();
  field('provider').value = asString(state.provider) || config.provider;
  field('model').value = asString(state.model) || DEFAULT_PARAMS.model;
  field('baseUrl').value = asString(state.baseUrl) || config.baseUrl;
  field('prompt').value = asString(state.prompt);
  field('generateType').value = asString(state.generateType) || DEFAULT_PARAMS.generateType;
  field('resultFormat').value = asString(state.resultFormat);
  (field('enablePBR') as HTMLInputElement).checked = typeof state.enablePBR === 'boolean' ? state.enablePBR : true;
  secretFields.forEach((key) => { field(key).value ||= key === 'apiKey' ? (config.provider === field('provider').value ? config.apiKey : '') : key === 'secretId' ? config.secretId : config.secretKey; });
  updateProvider(); showInputs();
}
function configFromForm(): ApiConfig {
  const saved = loadConfig();
  return { ...saved, provider: field('provider').value as ApiConfig['provider'], baseUrl: field('baseUrl').value.trim(), apiKey: field('apiKey').value.trim(), secretId: field('secretId').value.trim(), secretKey: field('secretKey').value.trim() };
}
function requestAsset(source: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    assetPending.set(requestId, { resolve, reject });
    post('asset-read', { requestId, source });
    window.setTimeout(() => { if (assetPending.delete(requestId)) reject(new Error('读取画布图片超时')); }, 30000);
  });
}
async function normalizedImage(source: string) {
  if (/^hios-asset:/i.test(source)) source = await requestAsset(source);
  if (/^https?:\/\//i.test(source)) return source;
  const match = /^data:(image\/(?:png|jpe?g|webp));base64,([a-z0-9+/=]+)$/i.exec(source);
  if (!match) throw new Error('图片输入必须是 HTTP(S) 链接或 JPG、PNG、WEBP 画布图片');
  if (match[2].length > 8 * 1024 * 1024) throw new Error('单张图片不能超过 6 MB');
  return source;
}
async function paramsFromInputs(): Promise<GenerateParams> {
  const { images, texts } = classifiedInputs();
  const prompt = texts.join('\n\n') || field('prompt').value.trim();
  const params: GenerateParams = { ...DEFAULT_PARAMS, model: field('model').value as GenerateParams['model'], prompt, generateType: field('generateType').value as GenerateParams['generateType'], resultFormat: field('resultFormat').value as GenerateParams['resultFormat'], enablePBR: (field('enablePBR') as HTMLInputElement).checked, multiViewImages: [], inputMode: images.length > 1 ? 'multiview' : images.length === 1 ? 'image' : 'text' };
  if (images.length > 4) throw new Error('多视图最多连接 4 张图片');
  if (images.length > 1) params.multiViewImages = await Promise.all(images.map(async (source, index) => ({ viewType: ['front', 'left', 'right', 'back'][index], data: await normalizedImage(source), name: `视图 ${index + 1}` })));
  else if (images.length === 1) params.image = await normalizedImage(images[0]);
  return params;
}
function modelFile(files: ResultFile[]) { return files.find((file) => file.type === 'GLB') || files.find((file) => /\.(?:glb|obj|fbx|stl|usdz)(?:\?|$)/i.test(file.url)) || files[0]; }
function fileName(file: ResultFile) { return `混元3D-${latestJob}.${(file.type || 'glb').toLowerCase()}`; }
function renderResult(file: ResultFile, preview: string) {
  const result = $('result'); result.replaceChildren();
  const link = document.createElement('a'); link.href = file.url; link.target = '_blank'; link.rel = 'noopener'; link.textContent = `下载 ${file.type || '模型文件'}`; result.append(link);
  if (preview) { const image = document.createElement('img'); image.src = preview; image.alt = '模型预览'; result.append(image); }
}
async function run() {
  if (running) return;
  running = true;
  try {
    const config = configFromForm();
    const params = await paramsFromInputs();
    status('正在提交生成任务…');
    latestJob = await submitJob(config, params);
    status(`任务 ${latestJob} 已提交，正在生成…`);
    const started = Date.now();
    let failures = 0;
    while (Date.now() - started < 18 * 60 * 1000) {
      await new Promise((resolve) => window.setTimeout(resolve, Math.max(2, config.pollSeconds) * 1000));
      let response;
      try { response = await queryJob(config, latestJob, params.engine); failures = 0; }
      catch (error) { if (++failures >= 5) throw error; status(`查询暂时失败，正在重试（${failures}/5）`); continue; }
      if (response.status === 'FAIL') throw new Error(response.errorMessage || response.errorCode || '3D 生成失败');
      if (response.status !== 'DONE') { status(`任务 ${latestJob} · ${response.status === 'RUN' ? '生成中' : '排队中'}`); continue; }
      const file = modelFile(response.files);
      if (!file?.url) throw new Error('任务完成，但接口未返回模型文件');
      const preview = response.files.find((item) => item.previewImageUrl)?.previewImageUrl || '';
      const resultJson = { jobId: latestJob, status: response.status, provider: config.provider, model: params.model, inputMode: params.inputMode, files: response.files, previewImageUrl: preview, creditConsumed: response.creditConsumed, creditDetails: response.creditDetails };
      post('output', { output: { kind: 'file', portId: 'result', source: file.url, url: file.url, name: fileName(file), mime: file.type === 'GLB' ? 'model/gltf-binary' : 'application/octet-stream', metadata: { jobId: latestJob, format: file.type, previewImageUrl: preview, resultJson } } });
      post('run-complete', {});
      renderResult(file, preview);
      status(`生成完成 · ${latestJob}`);
      return;
    }
    throw new Error('任务仍在生成，画布节点等待超时；可在混元3D应用中查询任务 ID：' + latestJob);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    status(message); post('error', { message });
  } finally { running = false; }
}

values.forEach((key) => field(key).addEventListener('change', () => {
  if (key === 'provider') {
    const current = field('baseUrl').value.trim();
    if (!current || ['https://tokenhub.tencentmaas.com','https://api.ai3d.cloud.tencent.com', 'https://ai3d.tencentcloudapi.com'].includes(current)) field('baseUrl').value = field('provider').value === 'tokenhub' ? 'https://tokenhub.tencentmaas.com' : field('provider').value === 'tencent' ? 'https://ai3d.tencentcloudapi.com' : 'https://api.ai3d.cloud.tencent.com';
    field('apiKey').value = '';
    updateProvider();
  }
  saveState();
}));
$('openApp').addEventListener('click', () => post('open-app', { appId: 'hunyuan-3d' }));
window.addEventListener('message', (event: MessageEvent) => {
  const message = event.data;
  if (!message || message.protocol !== 'hios-plugin-node/v1' || (nodeId && message.nodeId !== nodeId)) return;
  const payload = message.payload || {};
  if (message.type === 'init') {
    nodeId = String(payload.nodeId || message.nodeId || ''); configureNodeBridge(nodeId);
    inputs = payload.inputs || {}; state = payload.state || {};
    applyTheme(payload.theme as HostTheme); applyState(); post('loaded');
  } else if (message.type === 'run') { inputs = payload.inputs || inputs; showInputs(); void run(); }
  else if (message.type === 'asset-result') {
    const pending = assetPending.get(String(payload.requestId || ''));
    if (pending) { assetPending.delete(String(payload.requestId)); if (payload.error) pending.reject(new Error(String(payload.error))); else pending.resolve(String(payload.dataUrl || '')); }
  }
});
enhanceNodeSelects();
configureNodeBridge('');
post('ready');
