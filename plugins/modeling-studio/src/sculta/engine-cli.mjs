/**
 * Sculta 3D isolated Node subprocess worker (GPL-3.0-or-later).
 * Reads a single JSON command from stdin and writes a single JSON response to stdout.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSculta } from 'sculta-3d/edge';

const VALID_VIEWS = new Set(['quad', 'front', 'back', 'right', 'left', 'top', 'iso']);
const VALID_FORMATS = new Set(['glb', 'step', '3mf', 'stl', 'obj', 'svg']);
const FORMAT_MIMES = {
  glb: 'model/gltf-binary',
  step: 'application/step',
  '3mf': 'model/3mf',
  stl: 'model/stl',
  obj: 'model/obj',
  svg: 'image/svg+xml',
};

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function resolveWasmPath() {
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, '..', 'assets', 'sculta.wasm');
}

async function main() {
  const raw = (await readStdin()).trim();
  if (!raw) throw new Error('Empty request payload');
  const req = JSON.parse(raw);
  const wasmBytes = readFileSync(resolveWasmPath());
  const engine = await loadSculta(wasmBytes);

  if (req.action === 'spec') {
    const topic = typeof req.topic === 'string' ? req.topic.trim() : '';
    const text = topic ? engine.specTopic(topic) : engine.spec();
    process.stdout.write(JSON.stringify({ ok: true, spec: text }));
    return;
  }

  if (req.action !== 'eval') {
    throw new Error(`Unsupported action: ${String(req.action || '')}`);
  }

  const code = typeof req.code === 'string' ? req.code : '';
  if (!code.trim()) throw new Error('Sculta-Pipe 脚本不能为空');
  if (code.length > 100000) throw new Error('Sculta-Pipe 脚本超过 100 KB 限制');

  const strict = req.strict !== false;
  const view = VALID_VIEWS.has(String(req.view || 'quad')) ? String(req.view || 'quad') : 'quad';
  const size = Math.max(256, Math.min(1536, Math.round(Number(req.size || 768))));
  const unit = typeof req.unit === 'string' && req.unit.trim() ? req.unit.trim() : undefined;
  const requestedFormats = Array.isArray(req.formats)
    ? [...new Set(req.formats.map((f) => String(f || '').toLowerCase()).filter((f) => VALID_FORMATS.has(f)))]
    : ['glb'];
  if (!requestedFormats.length) requestedFormats.push('glb');

  const session = engine.createSession();
  try {
    if (Array.isArray(req.assets)) {
      for (const item of req.assets) {
        if (item && typeof item.name === 'string' && typeof item.base64 === 'string') {
          session.insertAsset(item.name, Buffer.from(item.base64, 'base64'));
        }
      }
    }
    const obs = session.eval(code, { strict, ...(unit ? { unit } : {}) });
    if (!obs.ok) {
      process.stdout.write(JSON.stringify({
        ok: false,
        error: obs.text || 'Sculta 求值失败',
        text: obs.text || '',
        elapsedMs: Number(obs.elapsed_ms || 0),
        warnings: obs.warnings || [],
        parts: obs.parts || {},
      }));
      return;
    }

    const partNames = Object.keys(obs.parts || {});
    if (!partNames.length) {
      process.stdout.write(JSON.stringify({
        ok: false,
        error: '脚本未生成任何命名零件（请使用类似 part = box(...) 的赋值语句；以 _ 开头的为临时辅助网格，不会导出）',
        text: obs.text || '',
        elapsedMs: Number(obs.elapsed_ms || 0),
        warnings: obs.warnings || [],
        parts: {},
      }));
      return;
    }

    const lint = session.lint();
    const pngBytes = session.exportScenePngBytes(size, view);
    const pngBase64 = Buffer.from(pngBytes).toString('base64');

    const files = [];
    for (const format of requestedFormats) {
      if (format === 'svg') {
        const svgText = session.exportSceneSvg();
        files.push({
          format: 'svg',
          mime: FORMAT_MIMES.svg,
          base64: Buffer.from(svgText, 'utf8').toString('base64'),
          byteLength: Buffer.byteLength(svgText, 'utf8'),
        });
      } else {
        const bytes = session.exportSceneBytes(format);
        const buf = Buffer.from(bytes);
        files.push({
          format,
          mime: FORMAT_MIMES[format] || 'application/octet-stream',
          base64: buf.toString('base64'),
          byteLength: buf.byteLength,
        });
      }
    }

    const parts = Object.entries(obs.parts || {}).map(([name, info]) => ({
      name,
      verts: info.verts,
      edges: info.edges,
      faces: info.faces,
      tris: info.tris,
      watertight: Boolean(info.watertight),
      nonManifoldEdges: Number(info.non_manifold_edges || 0),
      boundaryEdges: Number(info.boundary_edges || 0),
      genus: Number(info.genus || 0),
      volume: Number(info.volume || 0),
      surfaceArea: Number(info.surface_area || 0),
      size: Array.isArray(info.size) ? info.size.map((n) => Number(Number(n).toFixed(4))) : [0, 0, 0],
      bboxMin: Array.isArray(info.bbox_min) ? info.bbox_min.map((n) => Number(Number(n).toFixed(4))) : [0, 0, 0],
      bboxMax: Array.isArray(info.bbox_max) ? info.bbox_max.map((n) => Number(Number(n).toFixed(4))) : [0, 0, 0],
    }));

    const allWatertight = parts.length > 0 && parts.every((p) => p.watertight && p.nonManifoldEdges === 0);

    process.stdout.write(JSON.stringify({
      ok: true,
      elapsedMs: Number((obs.elapsed_ms || 0).toFixed(2)),
      text: obs.text || '',
      diff: obs.diff || '',
      warnings: obs.warnings || [],
      watertight: allWatertight,
      parts,
      lint: {
        clean: Boolean(lint.clean),
        findings: lint.findings || [],
        contacts: lint.contacts || [],
        text: lint.text || '',
        critique: lint.critique ?? null,
      },
      view,
      size,
      previewPngBase64: pngBase64,
      files,
    }));
  } finally {
    session.free();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stdout.write(JSON.stringify({ ok: false, error: message }));
  process.exitCode = 1;
});
