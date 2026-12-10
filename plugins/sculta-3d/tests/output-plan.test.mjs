import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function loadOutputPlan() {
  const result = await build({
    entryPoints: [resolve(root, 'src/output-plan.ts')],
    bundle: true,
    treeShaking: true,
    write: false,
    platform: 'node',
    format: 'esm',
    plugins: [{
      name: 'stub-sculta-edge',
      setup(b) {
        b.onResolve({ filter: /^sculta-3d\/edge$/ }, () => ({ path: 'sculta-3d/edge', namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export function loadSculta() { throw new Error("stub"); }' }));
      },
    }],
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`);
}

const mockAdapter = {
  exportSceneBytes(format) {
    return new TextEncoder().encode(`MOCK:${format.toUpperCase()}`);
  },
  exportScenePngBytes(size, view) {
    return new TextEncoder().encode(`PNG:${size}:${view}`);
  },
  exportSceneSvg() {
    return '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
  },
};

const mockPersist = async (name, mime, bytes) => ({
  source: `hios-asset://objects/mock/${encodeURIComponent(name)}`,
  alreadyStored: true,
  mime,
  size: bytes.byteLength,
});

test('buildRunOutputs honors every selected output target on run', async () => {
  const { buildRunOutputs } = await loadOutputPlan();

  const cases = [
    { target: 'glb', portId: 'model', kind: 'file', ext: '.glb', mime: 'model/gltf-binary', fileKind: 'model' },
    { target: 'step', portId: 'model', kind: 'file', ext: '.step', mime: 'application/step', fileKind: undefined },
    { target: '3mf', portId: 'model', kind: 'file', ext: '.3mf', mime: 'model/3mf', fileKind: undefined },
    { target: 'stl', portId: 'model', kind: 'file', ext: '.stl', mime: 'model/stl', fileKind: 'model' },
    { target: 'obj', portId: 'model', kind: 'file', ext: '.obj', mime: 'model/obj', fileKind: 'model' },
    { target: 'png', portId: 'preview', kind: 'image', ext: '-quad.png', mime: 'image/png', fileKind: undefined },
    { target: 'svg', portId: 'blueprint', kind: 'file', ext: '-blueprint.svg', mime: 'image/svg+xml', fileKind: undefined },
  ];

  for (const c of cases) {
    const { outputs, primary } = await buildRunOutputs({
      adapter: mockAdapter,
      persist: mockPersist,
      target: c.target,
      baseName: '啮合双齿轮',
      view: 'quad',
      code: 'g = box(10, 10, 10)',
    });

    assert.equal(outputs.length, 4, `all 4 declared ports should be present for ${c.target}`);
    const added = outputs.filter((o) => o.metadata?.addToCanvas === true);
    assert.equal(added.length, 1, `exactly one port should addToCanvas for ${c.target}`);
    assert.equal(added[0], primary);
    assert.equal(primary.portId, c.portId);
    assert.equal(primary.kind, c.kind);
    assert.ok(primary.name.endsWith(c.ext), `expected ${primary.name} to end with ${c.ext}`);
    assert.equal(primary.mime, c.mime);
    assert.equal(primary.metadata?.fileKind, c.fileKind);
    assert.equal(primary.metadata?.outputFormat, c.target);
    assert.equal(primary.metadata?.alreadyStored, true);
  }
});

test('buildSingleTargetOutput exports selected view for png and non-cached CAD formats accurately', async () => {
  const { buildSingleTargetOutput } = await loadOutputPlan();
  const calls = [];
  const spyAdapter = {
    exportSceneBytes(format) {
      calls.push(`bytes:${format}`);
      return mockAdapter.exportSceneBytes(format);
    },
    exportScenePngBytes(size, view) {
      calls.push(`png:${size}:${view}`);
      return mockAdapter.exportScenePngBytes(size, view);
    },
    exportSceneSvg() {
      calls.push('svg');
      return mockAdapter.exportSceneSvg();
    },
  };

  const stepOut = await buildSingleTargetOutput({
    adapter: spyAdapter,
    persist: mockPersist,
    target: 'step',
    baseName: '法兰盘',
    view: 'iso',
    addToCanvas: true,
    cache: { glb: new Uint8Array([1, 2, 3]) },
  });
  assert.equal(stepOut.name, '法兰盘.step');
  assert.equal(stepOut.mime, 'application/step');
  assert.equal(stepOut.metadata?.fileKind, undefined);
  assert.deepEqual(calls, ['bytes:step']);

  const pngOut = await buildSingleTargetOutput({
    adapter: spyAdapter,
    persist: mockPersist,
    target: 'png',
    baseName: '法兰盘',
    view: 'iso',
    addToCanvas: true,
  });
  assert.equal(pngOut.name, '法兰盘-iso.png');
  assert.equal(pngOut.kind, 'image');
  assert.equal(pngOut.width, 1024);
  assert.deepEqual(calls, ['bytes:step', 'png:1024:iso']);
});
