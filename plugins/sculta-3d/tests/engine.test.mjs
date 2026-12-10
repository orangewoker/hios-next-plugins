import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cliPath = resolve(root, 'engine/cli.mjs');

function runCli(payload) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [cliPath], {
      cwd: dirname(cliPath),
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    const out = [];
    const err = [];
    child.stdout.on('data', (chunk) => out.push(chunk));
    child.stderr.on('data', (chunk) => err.push(chunk));
    child.on('error', rejectPromise);
    child.on('close', () => {
      const text = Buffer.concat(out).toString('utf8').trim();
      try {
        resolvePromise(JSON.parse(text));
      } catch (parseErr) {
        rejectPromise(new Error(`Invalid CLI JSON: ${text || Buffer.concat(err).toString('utf8')}`));
      }
    });
    child.stdin.end(JSON.stringify(payload), 'utf8');
  });
}

test('spec action returns official Sculta-Pipe language reference', async () => {
  const res = await runCli({ action: 'spec' });
  assert.equal(res.ok, true);
  assert.match(res.spec, /Sculta-Pipe/);
  assert.match(res.spec, /bevel/);
});

test('evaluates enclosure and exports GLB, STEP, 3MF, STL, OBJ, SVG and 4-view PNG', async () => {
  const res = await runCli({
    action: 'eval',
    code: `units("mm")
enclosure = box(80, 60, 40, z0=0)
  | bevel(vertical, 6, segs=3)
  | shell(2.5)
  | mat("alu", color=(0.7, 0.75, 0.8), metallic=0.85, roughness=0.3)`,
    view: 'quad',
    size: 512,
    formats: ['glb', 'step', '3mf', 'stl', 'obj', 'svg'],
    strict: true,
  });

  assert.equal(res.ok, true);
  assert.equal(res.watertight, true);
  assert.equal(res.parts.length, 1);
  assert.equal(res.parts[0].name, 'enclosure');
  assert.equal(res.parts[0].nonManifoldEdges, 0);
  assert.equal(res.lint.clean, true);

  const pngBytes = Buffer.from(res.previewPngBase64, 'base64');
  assert.equal(pngBytes[0], 0x89);
  assert.equal(pngBytes[1], 0x50);
  assert.equal(pngBytes[2], 0x4e);
  assert.equal(pngBytes[3], 0x47);

  const byFormat = new Map(res.files.map((f) => [f.format, f]));
  assert.deepEqual([...byFormat.keys()].sort(), ['3mf', 'glb', 'obj', 'step', 'stl', 'svg']);
  const glbBytes = Buffer.from(byFormat.get('glb').base64, 'base64');
  assert.equal(glbBytes.subarray(0, 4).toString('ascii'), 'glTF');
  const stepText = Buffer.from(byFormat.get('step').base64, 'base64').toString('utf8');
  assert.match(stepText, /ISO-10303-21/);
  const svgText = Buffer.from(byFormat.get('svg').base64, 'base64').toString('utf8');
  assert.match(svgText, /<svg/);
});

test('multi-part assembly reports pairwise contact graph', async () => {
  const res = await runCli({
    action: 'eval',
    code: `units("mm")
base = box(60, 40, 8, z0=0) | cut(cyl(6, 20))
pin = cyl(6, 24, z0=8)`,
    view: 'iso',
    formats: ['glb'],
  });
  assert.equal(res.ok, true);
  assert.equal(res.parts.length, 2);
  assert.ok(Array.isArray(res.lint.contacts));
  assert.ok(res.lint.contacts.length >= 1);
});

test('rejects invalid scripts and scripts with only underscore helpers cleanly', async () => {
  const syntaxRes = await runCli({ action: 'eval', code: 'broken = box(1, 2' });
  assert.equal(syntaxRes.ok, false);
  assert.ok(syntaxRes.error);

  const helperOnlyRes = await runCli({ action: 'eval', code: '_tmp = box(1, 1, 1)' });
  assert.equal(helperOnlyRes.ok, false);
  assert.match(helperOnlyRes.error, /命名零件/);
});
