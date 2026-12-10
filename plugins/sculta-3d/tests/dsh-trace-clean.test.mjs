import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function loadDshClient() {
  const out = await build({
    entryPoints: [resolve(root, 'src/dsh-client.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
  });
  const encoded = Buffer.from(out.outputFiles[0].text, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

test('cleanDshTraceDetail strips Node stack traces and File sandbox noise', async () => {
  const { cleanDshTraceDetail, refineDshTraceTitle } = await loadDshClient();

  const err1 = `Error: code run failed (exception): TypeError: tools.sculta_spec is not a function
    at D:\\AIGC\\00AItool\\HIOS NEXT\\deepseek-harness\\projects\\.ptc-repl-2.js:1:26
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
File sandbox: danger-full-access.`;
  assert.equal(cleanDshTraceDetail(err1), '工具名不匹配，正在自动切换为 MCP 完整工具名重试');
  assert.equal(refineDshTraceTitle({ id: '1', kind: 'tool', title: '脚本执行', status: 'failed', detail: err1 }), '查阅 Sculta 语法规范');

  const err2 = `Error: code run failed (exception): ToolCallError: {"ok":false,"error":"line 27: invariant violation on 'grip': self-intersecting surface on result","traceSummary":"执行异常：line 27: invariant violation on 'grip': self-intersecting surface on result"}
    at bindingFailure (file:///D:/AIGC/HIOS%20NEXT/runtime/deepseek-harness/lib/process.js:1160:22)
File sandbox: danger-full-access.`;
  const cleaned2 = cleanDshTraceDetail(err2);
  assert.doesNotMatch(cleaned2, /bindingFailure|File sandbox/);
  assert.match(cleaned2, /几何自交校验回滚/);
  assert.equal(refineDshTraceTitle({ id: '2', kind: 'tool', title: '脚本执行', status: 'failed', detail: err2 }), '构建并校验 3D 模型');

  const err3 = `Error: code run failed (exception): ToolCallError: invalid arguments: missing required property "file_path"
    at bindingFailure (file:///D:/AIGC/HIOS%20NEXT/runtime/deepseek-harness/lib/process.js:1160:22)
File sandbox: danger-full-access.`;
  assert.equal(cleanDshTraceDetail(err3), '预览图读取参数校正中（切换为 file_path）');
  assert.equal(refineDshTraceTitle({ id: '3', kind: 'tool', title: '脚本执行', status: 'failed', detail: err3 }), '检查四视图渲染图');

  const err4 = `Error: code run failed (exception): ToolCallError: {"ok":false,"error":"line 5: unexpected character ':'","traceSummary":"执行异常：line 5: unexpected character ':'"}
    at bindingFailure (file:///D:/AIGC/HIOS%20NEXT/runtime/deepseek-harness/lib/process.js:1160:22)
File sandbox: danger-full-access.`;
  assert.match(cleanDshTraceDetail(err4), /\/\/ 注释/);
});
