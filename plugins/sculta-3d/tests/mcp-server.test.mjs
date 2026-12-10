import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const serverPath = resolve(root, 'engine/mcp-server.mjs');

function startMcpServer() {
  const child = spawn(process.execPath, [serverPath], {
    cwd: dirname(serverPath),
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let buffer = '';
  const pending = new Map();
  let nextId = 1;

  child.stdout.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    let nl = buffer.indexOf('\n');
    while (nl >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) {
        const msg = JSON.parse(line);
        const handler = pending.get(msg.id);
        if (handler) {
          pending.delete(msg.id);
          if (msg.error) handler.reject(new Error(msg.error.message || 'MCP error'));
          else handler.resolve(msg.result);
        }
      }
      nl = buffer.indexOf('\n');
    }
  });

  const call = (method, params = {}) => new Promise((res, rej) => {
    const id = nextId++;
    pending.set(id, { resolve: res, reject: rej });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });

  const close = () => {
    child.stdin.end();
    child.kill();
  };

  return { call, close };
}

test('Sculta MCP server supports spec, syntax error hints, lofted dagger eval with inline 4-view PNG, and history', async () => {
  const workspaceRoot = mkdtempSync(join(tmpdir(), 'sculta-mcp-test-'));
  const mcp = startMcpServer();
  try {
    const init = await mcp.call('initialize', { protocolVersion: '2024-11-05' });
    assert.equal(init.serverInfo.name, 'sculta-3d');

    const listed = await mcp.call('tools/list');
    const names = listed.tools.map((t) => t.name).sort();
    assert.deepEqual(names, ['sculta_cancel', 'sculta_eval', 'sculta_history', 'sculta_spec']);

    const specRes = await mcp.call('tools/call', { name: 'sculta_spec', arguments: {} });
    const specPayload = JSON.parse(specRes.content[0].text);
    assert.equal(specPayload.ok, true);
    assert.match(specPayload.spec, /严禁使用 `\|>`/);

    // Invalid operator '|>' produces actionable error + traceSummary for DSH self-healing
    const badRes = await mcp.call('tools/call', {
      name: 'sculta_eval',
      arguments: {
        title: '测试报错',
        code: 'b = box(10, 10, 10) |> move(0, 0, 5)',
        _context: { root: workspaceRoot },
      },
    });
    assert.equal(badRes.isError, true);
    const badPayload = JSON.parse(badRes.content[0].text);
    assert.equal(badPayload.ok, false);
    assert.match(badPayload.error, />/);
    assert.ok(badPayload.traceSummary);

    // Valid 300mm dagger model produces watertight geometry + inline 4-view PNG + workspace history
    const daggerCode = `units("mm")
blade = loft([
  [0,   [(0, -18), (4, 0), (0, 18), (-4, 0)]],
  [90,  [(0, -14), (3.5, 0), (0, 14), (-3.5, 0)]],
  [165, [(0, -6),  (2, 0), (0, 6), (-2, 0)]],
  [185, [(0, -0.5),(0.4, 0),(0, 0.5),(-0.4, 0)]]
]) | move(0, 0, 115) | mat("steel", color=(0.72, 0.78, 0.84), metallic=0.9, roughness=0.25)

guard = box(16, 56, 12, z0=106) | bevel(vertical, 3, segs=2) | mat("bronze", color=(0.35, 0.31, 0.27), metallic=0.8, roughness=0.4)
grip = cyl(10, 96, segs=24, z0=14) | mat("leather", color=(0.24, 0.14, 0.10), metallic=0.05, roughness=0.82)
pommel = sphere(13) | scale(0.95, 1.1, 1.25) | move(0, 0, 11) | mat("bronze", color=(0.35, 0.31, 0.27), metallic=0.8, roughness=0.4)`;

    const evalRes = await mcp.call('tools/call', {
      name: 'sculta_eval',
      arguments: {
        title: '暗影匕首',
        code: daggerCode,
        explanation: '总长 300mm，含放样双刃刀身、倒角护手、皮革握柄与配重尾锤。',
        _context: { root: workspaceRoot },
      },
    });
    assert.notEqual(evalRes.isError, true);
    assert.equal(evalRes.content.length, 2, 'should return both JSON text and inline 4-view PNG image');
    const evalPayload = JSON.parse(evalRes.content[0].text);
    assert.equal(evalPayload.ok, true);
    assert.equal(evalPayload.watertight, true);
    assert.equal(evalPayload.partCount, 4);
    assert.match(evalPayload.traceSummary, /暗影匕首/);
    assert.equal(evalRes.content[1].type, 'image');
    assert.equal(evalRes.content[1].mimeType, 'image/png');
    const pngBytes = Buffer.from(evalRes.content[1].data, 'base64');
    assert.equal(pngBytes[0], 0x89);
    assert.equal(pngBytes[1], 0x50);

    const histRes = await mcp.call('tools/call', {
      name: 'sculta_history',
      arguments: { _context: { root: workspaceRoot } },
    });
    const histPayload = JSON.parse(histRes.content[0].text);
    assert.equal(histPayload.ok, true);
    assert.equal(histPayload.versions.length, 1);
    assert.equal(histPayload.versions[0].title, '暗影匕首');
    assert.equal(histPayload.versions[0].watertight, true);
  } finally {
    mcp.close();
    rmSync(workspaceRoot, { recursive: true, force: true });
  }
});
