const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { extname, join, resolve, sep } = require('node:path');
const http = require('node:http');

const pluginRoot = resolve(__dirname, '../plugins/panorama-viewer');
const samplePath = process.env.SAMPLE_PANO_PATH || '';
const shotDir = process.env.SCREENSHOT_DIR || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

let server;
let win;

app.whenReady().then(async () => {
  if (shotDir) mkdirSync(shotDir, { recursive: true });

  const hostHtml = `<!doctype html><html><body style="margin:0;background:#14161b">
    <iframe id="plugin" sandbox="allow-scripts allow-same-origin" style="width:820px;height:520px;border:0;display:block"></iframe>
    <script>
      window.messages = [];
      window.saved = {};
      window.inputs = {};
      window.expanded = false;
      window.themeMode = 'dark';
      const plugin = document.getElementById('plugin');
      window.send = (type, payload = {}) => plugin.contentWindow.postMessage({
        protocol: 'hios-plugin-node/v1',
        pluginId: 'panorama-viewer',
        nodeId: 'test-pano-node',
        type,
        payload,
      }, '*');
      window.themePayload = () => window.themeMode === 'light'
        ? {
            mode: 'light',
            tokens: { background:'#f5f6f8', surface:'#ffffff', control:'#f0f2f5', text:'#1c2128', textSecondary:'#5f6875', border:'#d9dde4', accent:'#007aff', accentContrast:'#ffffff', positive:'#228b54' },
            design: { version: 1, radiusControl: 10, radiusPanel: 16, controlHeight: 32, gap: 10, padding: 14 },
          }
        : {
            mode: 'dark',
            tokens: { background:'#1a1c20', surface:'#22242a', control:'#2b2e35', text:'#eef1f5', textSecondary:'#9ea5b2', border:'#353841', accent:'#007aff', accentContrast:'#ffffff', positive:'#34b876' },
            design: { version: 1, radiusControl: 10, radiusPanel: 16, controlHeight: 32, gap: 10, padding: 14 },
          };
      window.init = () => window.send('init', {
        nodeId: 'test-pano-node',
        pluginId: 'panorama-viewer',
        state: window.saved,
        inputs: window.inputs,
        features: { expandedView: true, assetRead: true },
        view: { expanded: window.expanded },
        theme: window.themePayload(),
      });
      window.addEventListener('message', (e) => {
        if (e.source !== plugin.contentWindow || e.data?.protocol !== 'hios-plugin-node/v1') return;
        window.messages.push(e.data);
        if (e.data.type === 'ready') window.init();
        if (e.data.type === 'state' && e.data.payload?.state) window.saved = e.data.payload.state;
      });
      plugin.src = '/runtime/index.html';
    </script>
  </body></html>`;

  server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (pathname === '/') {
      res.setHeader('content-type', 'text/html; charset=utf-8');
      res.end(hostHtml);
      return;
    }
    if (pathname === '/sample.jpg' && samplePath && existsSync(samplePath)) {
      res.setHeader('content-type', 'image/jpeg');
      res.end(readFileSync(samplePath));
      return;
    }
    const file = resolve(pluginRoot, '.' + pathname);
    if (!file.startsWith(pluginRoot + sep) || !existsSync(file)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.setHeader('content-type', MIME[extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  win = new BrowserWindow({
    show: false,
    width: 820,
    height: 520,
    useContentSize: true,
    webPreferences: { offscreen: true, backgroundThrottling: false },
  });
  const errors = [];
  win.webContents.on('console-message', (event) => {
    if (event.level === 'error') errors.push(event.message);
  });

  const js = (code) => win.webContents.executeJavaScript(code);
  const child = (code) => win.webContents.mainFrame.frames[0].executeJavaScript(code);
  const wait = async (check, label = 'condition') => {
    for (let i = 0; i < 150; i++) {
      try {
        if (await check()) return;
      } catch {
        // retry
      }
      await sleep(40);
    }
    throw new Error(`UI timeout waiting for ${label}`);
  };
  const snap = async (filename) => {
    if (!shotDir) return;
    await child(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    await sleep(60);
    const img = await win.webContents.capturePage();
    writeFileSync(join(shotDir, filename), img.toPNG());
  };

  try {
    await win.loadURL(`http://127.0.0.1:${port}/`);
    await wait(() => js(`messages.some(m => m.type === 'loaded')`), 'plugin loaded');

    // Verify empty state renders cleanly before any image is connected
    assert.equal(await child(`document.getElementById('emptyOverlay').hidden`), false);
    assert.equal(await child(`document.getElementById('btnCapture').disabled`), true);

    // 1. Load phone cylindrical panorama (real user sample if provided, else synthetic 2000x548 sunset)
    if (samplePath && existsSync(samplePath)) {
      await js(`window.inputs = { image: 'http://127.0.0.1:${port}/sample.jpg' }; window.init();`);
    } else {
      await js(`(() => {
        const c = document.createElement('canvas'); c.width = 2000; c.height = 548;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 548);
        g.addColorStop(0, '#2a5ca8'); g.addColorStop(0.75, '#e8b07b'); g.addColorStop(1, '#1d222b');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 2000, 548);
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = '#252c36'; ctx.fillRect(60 + i * 70, 310 - (i % 3) * 35, 42, 238 + (i % 3) * 35);
        }
        window.inputs = { image: c.toDataURL('image/jpeg', 0.92) };
        window.init();
      })()`);
    }

    await wait(() => child(`window.__hiosPanoramaDebug?.getState()?.imageWidth === 2000`), 'phone pano decoded');
    await sleep(220);

    const phoneState = await child(`window.__hiosPanoramaDebug.getState()`);
    assert.equal(phoneState.geometry.activeMode, 'cylindrical', 'Wide phone pano must auto-detect cylindrical');
    assert.equal(phoneState.imageWidth, 2000);
    assert.equal(phoneState.imageHeight, 548);
    assert.equal(await child(`document.getElementById('emptyOverlay').hidden`), true);
    assert.equal(await child(`document.getElementById('spanControl').hidden`), false);
    console.log('Phone pano:', phoneState.imageWidth + 'x' + phoneState.imageHeight, phoneState.geometry.activeMode, 'spanH=' + phoneState.geometry.spanHDeg, 'fov=' + phoneState.fov, 'webgl2=' + phoneState.isWebGL2);
    await snap('pano-1-phone-center.png');

    // Pan left toward the residential buildings & streetlamp on the left side
    await child(`window.__hiosPanoramaDebug.setAngles(-62, 0, 48)`);
    await sleep(150);
    await snap('pano-2-phone-left-buildings.png');

    // Pan right toward the warm sunset & far-right towers
    await child(`window.__hiosPanoramaDebug.setAngles(45, 0, 48)`);
    await sleep(150);
    await snap('pano-3-phone-right-sunset.png');

    // Capture current perspective view ("截取视角 ↗") and verify non-black high-res PNG output
    await child(`document.getElementById('btnCapture').click()`);
    await wait(() => js(`messages.some(m => m.type === 'output')`), 'capture output');
    const captureOut = await js(`messages.filter(m => m.type === 'output').at(-1).payload.output`);
    assert.equal(captureOut.kind, 'image');
    assert.equal(captureOut.portId, 'view');
    assert.equal(captureOut.width, 1920);
    assert.equal(captureOut.height, 1080);
    assert.equal(captureOut.metadata.addToCanvas, true);
    assert.ok(captureOut.dataUrl.startsWith('data:image/png;base64,'));
    if (shotDir) {
      writeFileSync(join(shotDir, 'pano-4-captured-1920x1080.png'), Buffer.from(captureOut.dataUrl.split(',')[1], 'base64'));
    }

    const colorStats = await js(`new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 96; c.height = 54;
        const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 96, 54);
        const d = ctx.getImageData(0, 0, 96, 54).data;
        let minR = 255, maxR = 0, minB = 255, maxB = 0;
        for (let i = 0; i < d.length; i += 4) {
          minR = Math.min(minR, d[i]); maxR = Math.max(maxR, d[i]);
          minB = Math.min(minB, d[i + 2]); maxB = Math.max(maxB, d[i + 2]);
        }
        resolve({ rangeR: maxR - minR, rangeB: maxB - minB });
      };
      img.src = messages.filter(m => m.type === 'output').at(-1).payload.output.dataUrl;
    })`);
    console.log('Captured pixel dynamic range:', colorStats);
    assert.ok(colorStats.rangeR > 60 && colorStats.rangeB > 60, 'Captured image must contain real rendered pixels');

    // Switch to Flat 2D mode with grid overlay
    await child(`document.querySelector('button[data-mode="flat"]').click(); document.getElementById('btnGrid').click();`);
    await sleep(160);
    await snap('pano-5-phone-flat.png');

    // 2. Load 2:1 360°×180° equirectangular panorama & test 360° mode, 180° seam check, Little Planet & Light theme
    await js(`(() => {
      const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 1024);
      g.addColorStop(0, '#0f2447'); g.addColorStop(0.42, '#4f8fd4'); g.addColorStop(0.5, '#f2b872');
      g.addColorStop(0.51, '#3e5c3d'); g.addColorStop(1, '#1a2419');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 2048, 1024);
      for (let i = 0; i < 12; i++) {
        const x = (i / 12) * 2048;
        ctx.fillStyle = i % 2 === 0 ? '#2b3440' : '#435061';
        ctx.fillRect(x - 18, 360, 36, 175);
        ctx.fillStyle = '#ffe29c'; ctx.fillRect(x - 6, 385, 12, 32);
      }
      ctx.fillStyle = '#ff6b4a';
      ctx.fillRect(0, 440, 24, 144);
      ctx.fillRect(2024, 440, 24, 144);
      ctx.beginPath(); ctx.arc(1024, 340, 48, 0, Math.PI * 2); ctx.fillStyle = '#fff3c4'; ctx.fill();
      window.inputs = { image: c.toDataURL('image/png') };
      window.send('inputs', { inputs: window.inputs });
    })()`);

    await wait(() => child(`window.__hiosPanoramaDebug?.getState()?.imageWidth === 2048`), '360 equirect decoded');
    await sleep(200);
    const eqState = await child(`window.__hiosPanoramaDebug.getState()`);
    assert.equal(eqState.geometry.activeMode, 'equirectangular', '2:1 pano must auto-detect equirectangular');

    // Test 180° seam check
    await child(`document.getElementById('btnSeam').click()`);
    await sleep(180);
    const seamState = await child(`window.__hiosPanoramaDebug.getState()`);
    assert.equal(seamState.yaw, 180);
    assert.equal(seamState.showGrid, true);
    await snap('pano-6-360-seam180.png');

    // Test Little Planet + Light theme
    await child(`document.querySelector('button[data-mode="little-planet"]').click()`);
    await js(`window.themeMode = 'light'; window.send('theme', { theme: window.themePayload() });`);
    await sleep(200);
    await snap('pano-7-little-planet-light.png');

    // Test Fullscreen expand trigger -> host receives view-open
    await child(`document.getElementById('btnExpand').click()`);
    await wait(() => js(`messages.some(m => m.type === 'view-open')`), 'view-open');

    // Test host 'run' lifecycle -> outputs clean view image
    const outBefore = await js(`messages.filter(m => m.type === 'output').length`);
    await js(`window.send('run', { runId: 'run-verify-1' })`);
    await wait(() => js(`messages.filter(m => m.type === 'output').length > ${outBefore}`), 'run output');

    assert.equal(errors.length, 0, `Unexpected console errors: ${errors.join(' | ')}`);
    console.log('PASS panorama-viewer Electron WebGL UI & protocol verification');
  } finally {
    win?.destroy();
    server?.close();
    app.quit();
  }
}).catch((err) => {
  console.error(err);
  win?.destroy();
  server?.close();
  app.exit(1);
});
