import { build } from 'esbuild';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(root, '../..');
const scultaPkg = join(root, 'node_modules/sculta-3d');

await mkdir(join(root, 'assets'), { recursive: true });
await mkdir(join(root, 'engine'), { recursive: true });
await mkdir(join(root, 'runtime'), { recursive: true });
await mkdir(join(root, 'app'), { recursive: true });
await mkdir(join(root, 'shared'), { recursive: true });

// 1. Copy Sculta WASM & GPL-3.0 license
await copyFile(join(scultaPkg, 'wasm/sculta.wasm'), join(root, 'assets/sculta.wasm'));
await copyFile(join(scultaPkg, 'LICENSE'), join(root, 'LICENSE'));

// 2. Bundle isolated Node CLI & MCP engine workers (zero runtime node_modules needed)
await build({
  entryPoints: [join(root, 'src/engine-cli.mjs')],
  outfile: join(root, 'engine/cli.mjs'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  minify: true,
  legalComments: 'eof',
});
await build({
  entryPoints: [join(root, 'src/mcp-server.mjs')],
  outfile: join(root, 'engine/mcp-server.mjs'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  minify: true,
  legalComments: 'eof',
});

// 3. Bundle Canvas Node UI (JS + CSS + HTML)
await build({
  entryPoints: [join(root, 'src/runtime/node.ts')],
  outfile: join(root, 'runtime/node.js'),
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'esm',
  minify: true,
  legalComments: 'eof',
});
await build({
  entryPoints: [join(root, 'src/runtime/node.css')],
  outfile: join(root, 'runtime/node.css'),
  bundle: true,
  minify: true,
});
await copyFile(join(root, 'src/runtime/index.html'), join(root, 'runtime/index.html'));

// 4. Bundle Fullscreen Workbench App UI (JS + CSS + HTML)
await build({
  entryPoints: [join(root, 'src/app/app.ts')],
  outfile: join(root, 'app/app.js'),
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'esm',
  minify: true,
  legalComments: 'eof',
});
await build({
  entryPoints: [join(root, 'src/app/app.css')],
  outfile: join(root, 'app/app.css'),
  bundle: true,
  minify: true,
});
await copyFile(join(root, 'src/app/index.html'), join(root, 'app/index.html'));

// 5. Third-party notices
await writeFile(
  join(root, 'THIRD_PARTY_NOTICES.txt'),
  [
    'Sculta 3D Plugin for HIOS Next',
    'License: GNU General Public License v3.0 or later (GPL-3.0-or-later)',
    'Notice: Free open-source optional plugin provided with full corresponding source.',
    '        Users install on demand at zero cost; do not repackage for commercial sale or profit.',
    '        Any redistribution or derivative work must comply with GPL-3.0-or-later and publish source.',
    '',
    'Includes / derived from:',
    '- Sculta / sculta-3d (https://github.com/wrong-nebula/sculta) — GPL-3.0-or-later',
    '- sculta-cn (https://github.com/bbylw/sculta-cn) — GPL-3.0-or-later (Chinese docs, presets & syntax highlighting)',
    '- three.js (https://threejs.org) — MIT License',
    '',
  ].join('\n'),
  'utf8',
);

// 6. Sync HIOS Plugin UI SDK (injects theme adapter + glass CSS/JS into runtime & app HTML)
execFileSync(process.execPath, [join(repoRoot, 'scripts/sync-plugin-ui.mjs')], { stdio: 'inherit' });
console.log('sculta-3d plugin built successfully.');
