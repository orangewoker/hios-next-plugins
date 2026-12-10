import { createInterface } from 'node:readline';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSculta } from 'sculta-3d/edge';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = resolve(here, '../assets/sculta.wasm');

let cachedEngine = null;
let cachedSession = null;
async function getSession() {
  if (!cachedEngine) {
    cachedEngine = await loadSculta(readFileSync(wasmPath));
  }
  if (!cachedSession) {
    cachedSession = cachedEngine.createSession();
  }
  return { engine: cachedEngine, session: cachedSession };
}

const VALID_VIEWS = new Set(['quad', 'iso', 'front', 'back', 'right', 'left', 'top']);
const MAX_VERSIONS = 40;
const memoryStores = new Map();

function historyFile(context) {
  const root = context && typeof context.root === 'string' && context.root.trim() ? context.root.trim() : '';
  return root ? join(root, 'versions.json') : '';
}

function readHistory(context) {
  const file = historyFile(context);
  if (!file) return memoryStores.get('default') || [];
  try {
    if (!existsSync(file)) return [];
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistory(context, versions) {
  const trimmed = versions.slice(-MAX_VERSIONS);
  const file = historyFile(context);
  if (!file) {
    memoryStores.set('default', trimmed);
    return trimmed;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(trimmed, null, 2), 'utf8');
  return trimmed;
}

function round(value, digits = 3) {
  return Number.isFinite(value) ? Number(value.toFixed(digits)) : 0;
}

function computeDimsMm(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const p of parts) {
    const [x0, y0, z0] = p.min || [0, 0, 0];
    const [x1, y1, z1] = p.max || [0, 0, 0];
    minX = Math.min(minX, x0);
    minY = Math.min(minY, y0);
    minZ = Math.min(minZ, z0);
    maxX = Math.max(maxX, x1);
    maxY = Math.max(maxY, y1);
    maxZ = Math.max(maxZ, z1);
  }
  if (!Number.isFinite(minX)) return '0×0×0 mm';
  const dx = Math.round((maxX - minX) * 1000 * 10) / 10;
  const dy = Math.round((maxY - minY) * 1000 * 10) / 10;
  const dz = Math.round((maxZ - minZ) * 1000 * 10) / 10;
  return `${dx}×${dy}×${dz} mm`;
}

const SYNTAX_PITFALLS = [
  '',
  '---',
  'Sculta-Pipe 常见语法避坑指南（务必遵守）：',
  '1. 管道操作符必须是单竖线 `|`，严禁使用 `|>`、`->` 或 `=>`（否则报 unexpected character \'>\'）。',
  '2. 严禁使用 `>`、`<`、`==`、`!=`、`if/else`、三元表达式、`for` 语句块或 `return`；仅支持纯数学表达式 `+ - * / sqrt sin cos tan asin acos atan atan2 abs pi` 与列表推导 `[expr for i in range(n)]`。',
  '3. `def f(a=1) = expr` 只允许单行表达式，禁止多行缩进函数体。',
  '4. 坐标与单位：Z 轴向上；首行写 `units("mm")` 后所有尺寸按毫米计算。至少保留一个不以 `_` 开头的命名零件作为最终输出（所有命名零件自动组成完整装配体）。',
  '5. 复杂渐变外形（刀刃、把手、流线外壳、瓶颈、武器）优先使用 `loft([[z, [(x,y), ...]], ...])` 沿轴向放样多个截面（每个截面点数相同、按逆时针顺序排列），再用 `add`/`cut`/`bevel`/`radial`/`array` 细化护手、凹槽与缠绕纹理。',
].join('\n');

const schema = (properties, required = []) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

export const tools = [
  {
    name: 'sculta_spec',
    description: '查阅 Sculta-Pipe 官方语言规范与语法避坑指南。编写复杂几何或遇到语法报错时先调用此工具确认精确语法。',
    inputSchema: schema({}),
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'sculta_eval',
    description: '在离线 Rust WASM 引擎中求值 Sculta-Pipe 脚本，严格检查水密性与装配工艺，保存版本并返回几何统计与 4 视图棚拍 PNG 图片供你直接视觉核验与迭代优化。',
    inputSchema: schema(
      {
        title: { type: 'string', description: '简洁的中文或英文模型名称（如：暗影匕首、五孔法兰盘）' },
        code: { type: 'string', description: '完整的 Sculta-Pipe 脚本，至少保留一个不以下划线开头的命名零件' },
        explanation: { type: 'string', description: '简短说明本次模型的结构、关键尺寸（mm）或修改要点' },
        view: { type: 'string', enum: ['quad', 'iso', 'front', 'back', 'right', 'left', 'top'], description: '渲染核验视角，默认 quad（四视图）' },
        size: { type: 'number', description: '核验 PNG 分辨率（256-1024），默认 640' },
      },
      ['title', 'code'],
    ),
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'sculta_history',
    description: '读取当前会话中已成功构建的 Sculta 3D 版本列表。',
    inputSchema: schema({}),
    _meta: { 'hios/uiOnly': true },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'sculta_cancel',
    description: '标记停止当前建模会话任务。',
    inputSchema: schema({}),
    _meta: { 'hios/uiOnly': true, 'hios/cancelOnStop': true },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
];

async function handleToolCall(name, rawArgs) {
  const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
  const context = args._context && typeof args._context === 'object' ? args._context : null;

  if (name === 'sculta_cancel') {
    return { content: [{ type: 'text', text: JSON.stringify({ ok: true, cancelled: true }) }] };
  }

  if (name === 'sculta_history') {
    const versions = readHistory(context);
    return { content: [{ type: 'text', text: JSON.stringify({ ok: true, versions }) }] };
  }

  const { engine, session } = await getSession();

  if (name === 'sculta_spec') {
    const text = `${engine.spec()}${SYNTAX_PITFALLS}`;
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({ ok: true, traceSummary: '已查阅 Sculta-Pipe 语法规范', spec: text }),
      }],
    };
  }

  if (name === 'sculta_eval') {
    const title = String(args.title || 'Sculta 3D 模型').trim().slice(0, 64) || 'Sculta 3D 模型';
    const code = String(args.code || '').trim();
    const explanation = String(args.explanation || '').trim().slice(0, 400);
    if (!code) {
      return {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify({ ok: false, error: 'code 不能为空', traceSummary: '脚本为空' }) }],
      };
    }

    try {
      session.tx('reset');
      const obs = session.eval(code, { strict: true });
      const rawParts = obs.parts || {};
      const partEntries = Object.entries(rawParts);
      if (!obs.ok || !partEntries.length) {
        const errText = obs.text || '脚本未产出命名零件（不要只使用 _ 开头临时变量）';
        return {
          isError: true,
          content: [{
            type: 'text',
            text: JSON.stringify({
              ok: false,
              error: errText,
              traceSummary: `求值报错：${errText.slice(0, 120)}`,
              hint: '请根据报错修正脚本；管道符只允许单竖线 |，禁止 |>、>、<、==、if/else 或多行 def；不确定语法请调用 sculta_spec。',
            }),
          }],
        };
      }

      const parts = partEntries.map(([partName, inv]) => ({
        name: partName,
        vertices: inv.vertices,
        triangles: inv.triangles,
        watertight: Boolean(inv.watertight),
        nonManifoldEdges: inv.non_manifold_edges,
        volume: round(inv.volume, 6),
        min: (inv.bbox_min || [0, 0, 0]).map((v) => round(v, 4)),
        max: (inv.bbox_max || [0, 0, 0]).map((v) => round(v, 4)),
      }));
      const watertight = parts.every((p) => p.watertight && p.nonManifoldEdges === 0);
      const totalTriangles = parts.reduce((sum, p) => sum + (p.triangles || 0), 0);
      const dimsMm = computeDimsMm(parts);
      const lint = session.lint();
      const lintClean = Boolean(lint?.clean);

      const view = VALID_VIEWS.has(String(args.view || 'quad')) ? String(args.view || 'quad') : 'quad';
      const size = Math.max(256, Math.min(1024, Math.round(Number(args.size) || 640)));
      const pngBytes = session.exportScenePngBytes(size, view);
      const pngBase64 = Buffer.from(pngBytes).toString('base64');

      const existing = readHistory(context);
      const versionId = `v${existing.length + 1}-${Date.now().toString(36)}`;
      const record = {
        id: versionId,
        title,
        code,
        explanation: explanation || `已构建「${title}」（${parts.length} 个零件，${dimsMm}）`,
        createdAt: Date.now(),
        watertight,
        partCount: parts.length,
        totalTriangles,
        dimsMm,
        lintClean,
      };
      writeHistory(context, [...existing, record]);

      const traceSummary = `${title} · ${parts.length} 零件 · ${watertight ? '水密 OK' : '非流形'} · ${totalTriangles.toLocaleString()} 面 · ${dimsMm}`;
      const payload = {
        ok: true,
        versionId,
        title,
        watertight,
        partCount: parts.length,
        totalTriangles,
        dimsMm,
        lintClean,
        traceSummary,
        parts,
        lint: {
          clean: lintClean,
          issues: (lint?.issues || []).slice(0, 12),
          contacts: (lint?.contacts || []).slice(0, 16),
        },
        note: '已附本次构建的 4 视图棚拍渲染图，请对照用户需求和参考图直接目视检查轮廓、比例与装配细节；如有瑕疵可继续微调脚本后再次调用 sculta_eval。',
      };
      return {
        content: [
          { type: 'text', text: JSON.stringify(payload) },
          { type: 'image', mimeType: 'image/png', data: pngBase64 },
        ],
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return {
        isError: true,
        content: [{
          type: 'text',
          text: JSON.stringify({
            ok: false,
            error: msg,
            traceSummary: `执行异常：${msg.slice(0, 120)}`,
          }),
        }],
      };
    }
  }

  throw new Error(`未知工具：${name}`);
}

const send = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);
const lines = createInterface({ input: process.stdin });

lines.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
    if (req.id === undefined) return;
    let result;
    if (req.method === 'initialize') {
      result = {
        protocolVersion: req.params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'sculta-3d', version: '0.2.0' },
      };
    } else if (req.method === 'ping') {
      result = {};
    } else if (req.method === 'tools/list') {
      result = { tools };
    } else if (req.method === 'tools/call') {
      const toolName = req.params?.name;
      if (!tools.some((t) => t.name === toolName)) {
        throw new Error(`未知工具：${toolName}`);
      }
      result = await handleToolCall(toolName, req.params?.arguments);
    } else {
      send({ jsonrpc: '2.0', id: req.id, error: { code: -32601, message: 'Method not found' } });
      return;
    }
    send({ jsonrpc: '2.0', id: req.id, result });
  } catch (error) {
    send({
      jsonrpc: '2.0',
      id: req?.id ?? null,
      error: { code: -32603, message: error instanceof Error ? error.message : String(error) },
    });
  }
});

lines.on('close', () => {
  process.exit(0);
});
process.on('SIGTERM', () => process.exit(0));
