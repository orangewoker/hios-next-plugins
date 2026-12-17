import {
  GEL_SWATCHES,
  LIGHT_ROLES,
  PRESETS,
  SUBJECT_MODES,
  clamp,
  compileRelightPrompt,
  createDefaultState,
  lightColorHex,
  normalizeAzimuth,
  normalizeLight,
  normalizeState,
} from '../shared/compiler.js';
import { RelightScene3D } from './scene3d.js';
import { LightSphereGizmo } from './sphere-gizmo.js';

const PROTOCOL = 'hios-plugin-node/v1';
const PLUGIN_ID = 'relight-studio';
const MAX_LIGHTS = 3;

const qs = (id) => document.getElementById(id);

const els = {
  subjectSeg: qs('subjectSeg'),
  presetBar: qs('presetBar'),
  lightTabs: qs('lightTabs'),
  roleSeg: qs('roleSeg'),
  btnTogglePower: qs('btnTogglePower'),
  viewportCard: qs('viewportCard'),
  glCanvas: qs('glCanvas'),
  stageBadge: qs('stageBadge'),
  refThumbPill: qs('refThumbPill'),
  refThumbImg: qs('refThumbImg'),
  btnSendCanvas: qs('btnSendCanvas'),
  sphereCanvas: qs('sphereCanvas'),
  dirTitle: qs('dirTitle'),
  dirHint: qs('dirHint'),
  btnFront: qs('btnFront'),
  btnBacklight: qs('btnBacklight'),
  btnFlipRear: qs('btnFlipRear'),
  rangeAzimuth: qs('rangeAzimuth'),
  valAzimuth: qs('valAzimuth'),
  rangeElevation: qs('rangeElevation'),
  valElevation: qs('valElevation'),
  rangeSoftness: qs('rangeSoftness'),
  valSoftness: qs('valSoftness'),
  rangeIntensity: qs('rangeIntensity'),
  valIntensity: qs('valIntensity'),
  rangeKelvin: qs('rangeKelvin'),
  valKelvin: qs('valKelvin'),
  btnGelMode: qs('btnGelMode'),
  gelSwatches: qs('gelSwatches'),
  rangeAmbient: qs('rangeAmbient'),
  valAmbient: qs('valAmbient'),
  promptSummary: qs('promptSummary'),
  btnLang: qs('btnLang'),
  btnBindRef: qs('btnBindRef'),
  btnKeepBg: qs('btnKeepBg'),
  btnCopyPrompt: qs('btnCopyPrompt'),
  promptBox: qs('promptBox'),
};

let state = createDefaultState();
let lastPresetId = state.presetId || 'rembrandt';
let hostOrigin = null;
let nodeId = '';
let lastSentStateJson = '';
let lastPublishedPrompt = '';
let publishTimer = 0;
let scene3d = null;
let gizmo = null;
let compiled = compileRelightPrompt(state);

function activeLight() {
  return state.lights.find((l) => l.id === state.activeLightId) || state.lights[0];
}

function post(type, payload = {}) {
  if (window.parent === window) return;
  const target = hostOrigin && hostOrigin !== 'null' ? hostOrigin : '*';
  window.parent.postMessage({ protocol: PROTOCOL, nodeId, pluginId: PLUGIN_ID, type, payload }, target);
}

function persistState(immediate = false) {
  const json = JSON.stringify(state);
  if (json === lastSentStateJson) return;
  const send = () => {
    lastSentStateJson = JSON.stringify(state);
    post('state', { state });
    if (compiled.text && compiled.text !== lastPublishedPrompt) {
      lastPublishedPrompt = compiled.text;
      post('output', {
        output: {
          kind: 'text',
          portId: 'prompt',
          value: compiled.text,
          text: compiled.text,
          name: `重打光提示词-${state.presetId || 'custom'}.txt`,
        },
      });
    }
  };
  clearTimeout(publishTimer);
  if (immediate) send();
  else publishTimer = window.setTimeout(send, 140);
}

function buildStaticButtons() {
  // Subject switcher (Portrait / Product / Interior)
  els.subjectSeg.innerHTML = '';
  for (const mode of SUBJECT_MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = mode.labelZh.slice(0, 2);
    btn.title = `${mode.labelZh} (${mode.labelEn})`;
    btn.dataset.subject = mode.id;
    btn.addEventListener('click', () => {
      if (state.subject === mode.id) return;
      state.subject = mode.id;
      state.cameraYaw = 0;
      state.cameraPitch = 4;
      state.cameraZoom = 1;
      syncAll(true);
    });
    els.subjectSeg.appendChild(btn);
  }

  // Presets strip
  els.presetBar.innerHTML = '';
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-chip';
    btn.textContent = preset.labelZh;
    btn.dataset.preset = preset.id;
    btn.addEventListener('click', () => {
      state.presetId = preset.id;
      lastPresetId = preset.id;
      state.ambient = preset.ambient;
      state.lights = preset.lights.map((l, i) => normalizeLight(l, i));
      state.activeLightId = state.lights[0].id;
      syncAll(true);
    });
    els.presetBar.appendChild(btn);
  }

  // Role selector
  els.roleSeg.innerHTML = '';
  for (const role of LIGHT_ROLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = role.labelZh;
    btn.dataset.role = role.id;
    btn.addEventListener('click', () => {
      const cur = activeLight();
      if (!cur || cur.role === role.id) return;
      cur.role = role.id;
      state.presetId = 'custom';
      syncAll(true);
    });
    els.roleSeg.appendChild(btn);
  }

  // Cinema gel swatches
  els.gelSwatches.innerHTML = '';
  for (const swatch of GEL_SWATCHES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gel-swatch';
    btn.style.background = swatch.hex;
    btn.title = swatch.labelZh;
    btn.dataset.hex = swatch.hex;
    btn.addEventListener('click', () => {
      const cur = activeLight();
      if (!cur) return;
      cur.colorMode = 'gel';
      cur.gelHex = swatch.hex;
      state.presetId = 'custom';
      syncAll(true);
    });
    els.gelSwatches.appendChild(btn);
  }
}

function renderLightTabs() {
  els.lightTabs.innerHTML = '';
  state.lights.forEach((light, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `light-tab${light.id === state.activeLightId ? ' active' : ''}${light.enabled ? '' : ' muted'}`;
    const dot = document.createElement('span');
    dot.className = 'light-dot';
    const hex = lightColorHex(light);
    dot.style.background = hex;
    dot.style.color = hex;
    const roleObj = LIGHT_ROLES.find((r) => r.id === light.role);
    const label = document.createElement('span');
    label.textContent = `灯 ${idx + 1} · ${roleObj ? roleObj.labelZh : ''} ${light.intensity}%`;
    btn.append(dot, label);

    if (state.lights.length > 1) {
      const del = document.createElement('span');
      del.className = 'light-tab-del';
      del.role = 'button';
      del.title = '删除此灯';
      del.textContent = '×';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        state.lights = state.lights.filter((item) => item.id !== light.id);
        if (!state.lights.some((item) => item.id === state.activeLightId)) {
          state.activeLightId = state.lights[0].id;
        }
        state.presetId = 'custom';
        syncAll(true);
      });
      btn.appendChild(del);
    }

    btn.addEventListener('click', () => {
      if (state.activeLightId === light.id) return;
      state.activeLightId = light.id;
      syncAll(false);
    });
    els.lightTabs.appendChild(btn);
  });

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'add-light-btn';
  addBtn.textContent = state.lights.length >= 2 ? '+ 加灯' : '+ 添加灯光';
  addBtn.title = '最多支持 3 盏独立物理灯光';
  addBtn.disabled = state.lights.length >= MAX_LIGHTS;
  addBtn.addEventListener('click', () => {
    if (state.lights.length >= MAX_LIGHTS) return;
    const nextIdx = state.lights.length;
    const id = `l${Date.now().toString(36).slice(-4)}${nextIdx}`;
    const newLight = normalizeLight(
      nextIdx === 1
        ? { id, role: 'fill', azimuth: 56, elevation: 16, softness: 72, intensity: 40, kelvin: 5800 }
        : { id, role: 'rim', azimuth: 142, elevation: 32, softness: 26, intensity: 95, kelvin: 6800 },
      nextIdx,
    );
    state.lights.push(newLight);
    state.activeLightId = newLight.id;
    state.presetId = 'custom';
    syncAll(true);
  });
  els.lightTabs.appendChild(addBtn);
}

function updateRangeVisual(el, value) {
  el.value = String(value);
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  const fill = max > min ? Math.max(0, Math.min(100, ((Number(value) - min) / (max - min)) * 100)) : 0;
  el.style.setProperty('--range-fill', `${fill}%`);
}

function syncUIOnly() {
  const cur = activeLight();
  if (!cur) return;

  // Subject buttons
  for (const btn of els.subjectSeg.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.subject === state.subject));
  }

  // Preset chips
  for (const btn of els.presetBar.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === state.presetId));
  }

  // Role selector
  for (const btn of els.roleSeg.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.role === cur.role));
  }

  // Power button
  els.btnTogglePower.setAttribute('aria-pressed', String(cur.enabled));
  els.btnTogglePower.textContent = cur.enabled ? '已开启' : '已关闭';

  renderLightTabs();

  // Sliders & readouts
  updateRangeVisual(els.rangeAzimuth, cur.azimuth);
  els.valAzimuth.textContent = `${cur.azimuth}°`;
  updateRangeVisual(els.rangeElevation, cur.elevation);
  els.valElevation.textContent = `${cur.elevation}°`;
  updateRangeVisual(els.rangeSoftness, cur.softness);
  els.valSoftness.textContent = `${cur.softness}%`;
  updateRangeVisual(els.rangeIntensity, cur.intensity);
  els.valIntensity.textContent = `${cur.intensity}%`;
  updateRangeVisual(els.rangeKelvin, cur.kelvin);
  els.valKelvin.textContent = cur.colorMode === 'gel' ? '色纸' : `${cur.kelvin}K`;
  els.rangeKelvin.disabled = cur.colorMode === 'gel';
  els.btnGelMode.setAttribute('aria-pressed', String(cur.colorMode === 'gel'));
  els.gelSwatches.classList.toggle('visible', cur.colorMode === 'gel');
  for (const sw of els.gelSwatches.querySelectorAll('button')) {
    sw.setAttribute('aria-pressed', String(sw.dataset.hex.toLowerCase() === cur.gelHex.toLowerCase()));
  }

  updateRangeVisual(els.rangeAmbient, state.ambient);
  els.valAmbient.textContent = `${state.ambient}%`;

  // Compile physical prompt
  compiled = compileRelightPrompt(state);
  const presetObj = PRESETS.find((p) => p.id === state.presetId);
  const badgeTitle = presetObj ? presetObj.labelZh : '自定义布光';
  els.stageBadge.textContent = `${badgeTitle} · ${compiled.contrastRatio}`;

  // Direction label for active light
  const activeDir = cur.id === state.lights[0]?.id ? compiled.keyDirection : compileRelightPrompt({ ...state, lights: [cur] }).keyDirection;
  els.dirTitle.textContent = activeDir.uiZh;
  const isBack = Math.abs(cur.azimuth) > 90;
  els.btnFront.classList.toggle('active', Math.abs(cur.azimuth) <= 20 && Math.abs(cur.elevation) <= 25);
  els.btnBacklight.classList.toggle('active', Math.abs(cur.azimuth) >= 145);
  els.btnFlipRear.classList.toggle('active', isBack);

  // Prompt panel
  els.promptSummary.textContent = state.lang === 'zh' ? compiled.summaryZh : compiled.summaryEn;
  els.btnLang.textContent = state.lang === 'zh' ? '中文' : 'EN';
  els.btnBindRef.setAttribute('aria-pressed', String(state.bindClayRef));
  els.btnKeepBg.setAttribute('aria-pressed', String(state.preserveBackground));
  els.promptBox.value = compiled.text;
}

function syncAll(commitState = false, immediate = false) {
  syncUIOnly();
  gizmo?.setState(state.lights, state.activeLightId);
  scene3d?.applyState(state);
  if (commitState) persistState(immediate);
}

const NEUTRAL_DEFAULTS = Object.freeze({
  azimuth: 0,
  elevation: 0,
  softness: 36,
  intensity: 100,
  kelvin: 5600,
  ambient: 14,
});

function getResetTarget(key) {
  const preset = PRESETS.find((p) => p.id === (state.presetId !== 'custom' ? state.presetId : lastPresetId));
  if (key === 'ambient') {
    const presetVal = preset ? preset.ambient : NEUTRAL_DEFAULTS.ambient;
    return state.ambient !== presetVal ? presetVal : NEUTRAL_DEFAULTS.ambient;
  }
  const cur = activeLight();
  const idx = Math.max(0, state.lights.indexOf(cur));
  const presetLight = preset?.lights?.[idx];
  const presetVal = presetLight && key in presetLight ? presetLight[key] : NEUTRAL_DEFAULTS[key];
  if (key === 'kelvin' && cur?.colorMode === 'gel') return presetVal;
  return cur && cur[key] !== presetVal ? presetVal : NEUTRAL_DEFAULTS[key];
}

function bindSliderEvents() {
  const bindLightSlider = (el, valEl, key, parseFn = (v) => Number(v)) => {
    el.addEventListener('input', () => {
      const cur = activeLight();
      if (!cur) return;
      cur[key] = parseFn(el.value);
      state.presetId = 'custom';
      syncAll(true, false);
    });
    el.addEventListener('change', () => persistState(true));

    const reset = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cur = activeLight();
      if (!cur) return;
      if (key === 'kelvin') cur.colorMode = 'kelvin';
      cur[key] = parseFn(getResetTarget(key));
      state.presetId = 'custom';
      syncAll(true, true);
    };
    el.addEventListener('dblclick', reset);
    valEl?.addEventListener('dblclick', reset);
    el.closest('.slider-row, .kelvin-header')?.querySelector('.slider-label')?.addEventListener('dblclick', reset);
  };

  bindLightSlider(els.rangeAzimuth, els.valAzimuth, 'azimuth', (v) => normalizeAzimuth(v));
  bindLightSlider(els.rangeElevation, els.valElevation, 'elevation', (v) => Math.round(clamp(v, -45, 90, 30)));
  bindLightSlider(els.rangeSoftness, els.valSoftness, 'softness', (v) => Math.round(clamp(v, 0, 100, 36)));
  bindLightSlider(els.rangeIntensity, els.valIntensity, 'intensity', (v) => Math.round(clamp(v, 5, 160, 100)));
  bindLightSlider(els.rangeKelvin, els.valKelvin, 'kelvin', (v) => Math.round(clamp(v, 2500, 9000, 5600)));

  els.rangeAmbient.addEventListener('input', () => {
    state.ambient = Math.round(clamp(els.rangeAmbient.value, 0, 60, 14));
    state.presetId = 'custom';
    syncAll(true, false);
  });
  els.rangeAmbient.addEventListener('change', () => persistState(true));
  const resetAmbient = (e) => {
    e.preventDefault();
    e.stopPropagation();
    state.ambient = getResetTarget('ambient');
    state.presetId = 'custom';
    syncAll(true, true);
  };
  els.rangeAmbient.addEventListener('dblclick', resetAmbient);
  els.valAmbient.addEventListener('dblclick', resetAmbient);
  els.rangeAmbient.closest('.slider-row')?.querySelector('.slider-label')?.addEventListener('dblclick', resetAmbient);

  els.btnTogglePower.addEventListener('click', () => {
    const cur = activeLight();
    if (!cur) return;
    // Prevent disabling the last remaining enabled light
    const enabledCount = state.lights.filter((l) => l.enabled).length;
    if (cur.enabled && enabledCount <= 1) return;
    cur.enabled = !cur.enabled;
    syncAll(true, true);
  });

  els.btnGelMode.addEventListener('click', () => {
    const cur = activeLight();
    if (!cur) return;
    cur.colorMode = cur.colorMode === 'gel' ? 'kelvin' : 'gel';
    state.presetId = 'custom';
    syncAll(true, true);
  });

  // Quick sphere direction buttons
  els.btnFront.addEventListener('click', () => {
    const cur = activeLight();
    if (!cur) return;
    cur.azimuth = 0;
    cur.elevation = 16;
    state.presetId = 'custom';
    syncAll(true, true);
  });

  els.btnBacklight.addEventListener('click', () => {
    const cur = activeLight();
    if (!cur) return;
    cur.azimuth = 168;
    cur.elevation = 28;
    state.presetId = 'custom';
    syncAll(true, true);
  });

  els.btnFlipRear.addEventListener('click', () => {
    const cur = activeLight();
    if (!cur) return;
    // Flip smoothly between front and rear hemisphere preserving left/right side
    cur.azimuth = cur.azimuth >= 0 ? normalizeAzimuth(180 - cur.azimuth) : normalizeAzimuth(-180 - cur.azimuth);
    state.presetId = 'custom';
    syncAll(true, true);
  });

  // Prompt tools
  els.btnLang.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncAll(true, true);
  });

  els.btnBindRef.addEventListener('click', () => {
    state.bindClayRef = !state.bindClayRef;
    syncAll(true, true);
  });

  els.btnKeepBg.addEventListener('click', () => {
    state.preserveBackground = !state.preserveBackground;
    syncAll(true, true);
  });

  els.btnCopyPrompt.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(compiled.text);
    } catch {
      els.promptBox.select();
      document.execCommand('copy');
    }
    els.btnCopyPrompt.textContent = '已复制 ✓';
    els.btnCopyPrompt.classList.add('copied');
    window.setTimeout(() => {
      els.btnCopyPrompt.textContent = '复制';
      els.btnCopyPrompt.classList.remove('copied');
    }, 1400);
  });

  // Send 3D clay light-map directly to canvas as an Image node
  els.btnSendCanvas.addEventListener('click', () => {
    if (!scene3d) return;
    // Automatically enable dual-image clay binding so the prompt instructs AI to read ONLY lighting from Image 2
    if (!state.bindClayRef) {
      state.bindClayRef = true;
      syncAll(true, true);
    }
    const snap = scene3d.captureLightMap(768);
    const presetObj = PRESETS.find((p) => p.id === state.presetId);
    const subjectObj = SUBJECT_MODES.find((s) => s.id === state.subject);
    const fileName = `布光参考-${subjectObj?.labelZh || '白模'}-${presetObj?.labelZh || '自定义'}.png`;

    post('output', {
      output: {
        kind: 'image',
        portId: 'lightmap',
        dataUrl: snap.dataUrl,
        width: snap.width,
        height: snap.height,
        mime: 'image/png',
        name: fileName,
        metadata: { addToCanvas: true },
      },
    });

    // Also ensure latest prompt is synced cleanly into connected prompt nodes
    if (compiled.text) {
      lastPublishedPrompt = compiled.text;
      post('output', {
        output: {
          kind: 'text',
          portId: 'prompt',
          value: compiled.text,
          text: compiled.text,
          name: `重打光提示词-${state.presetId || 'custom'}.txt`,
        },
      });
    }

    els.btnSendCanvas.textContent = '已发送 ✓';
    els.btnSendCanvas.classList.add('sent');
    window.setTimeout(() => {
      els.btnSendCanvas.textContent = '发送至画布 ↗';
      els.btnSendCanvas.classList.remove('sent');
    }, 1500);
  });
}

function bindCameraControls() {
  // Bottom floating camera pills
  document.querySelectorAll('.camera-bar button[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cam;
      if (cmd === 'left') state.cameraYaw = clamp(state.cameraYaw - 32, -140, 140, 0);
      else if (cmd === 'front') { state.cameraYaw = 0; state.cameraPitch = 4; }
      else if (cmd === 'right') state.cameraYaw = clamp(state.cameraYaw + 32, -140, 140, 0);
      else if (cmd === 'zoomIn') state.cameraZoom = Number(clamp(state.cameraZoom + 0.14, 0.65, 1.8, 1).toFixed(2));
      else if (cmd === 'zoomOut') state.cameraZoom = Number(clamp(state.cameraZoom - 0.14, 0.65, 1.8, 1).toFixed(2));
      else if (cmd === 'reset') { state.cameraYaw = 0; state.cameraPitch = 4; state.cameraZoom = 1; }
      syncAll(true, true);
    });
  });

  // Smooth interactive 3D orbit drag directly on WebGL canvas
  let orbiting = false;
  let startX = 0;
  let startY = 0;
  let baseYaw = 0;
  let basePitch = 4;

  els.glCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    orbiting = true;
    startX = e.clientX;
    startY = e.clientY;
    baseYaw = state.cameraYaw;
    basePitch = state.cameraPitch;
    els.glCanvas.setPointerCapture?.(e.pointerId);
  });

  els.glCanvas.addEventListener('pointermove', (e) => {
    if (!orbiting) return;
    e.preventDefault();
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    state.cameraYaw = Math.round(clamp(baseYaw - dx * 0.55, -165, 165, 0));
    state.cameraPitch = Math.round(clamp(basePitch + dy * 0.35, -30, 50, 4));
    scene3d?.applyState(state);
  });

  const endOrbit = (e) => {
    if (!orbiting) return;
    orbiting = false;
    try { els.glCanvas.releasePointerCapture?.(e.pointerId); } catch {}
    persistState(true);
  };
  els.glCanvas.addEventListener('pointerup', endOrbit);
  els.glCanvas.addEventListener('pointercancel', endOrbit);

  els.glCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const step = e.deltaY > 0 ? -0.08 : 0.08;
    state.cameraZoom = Number(clamp(state.cameraZoom + step, 0.65, 1.8, 1).toFixed(2));
    scene3d?.applyState(state);
    persistState(false);
  }, { passive: false });
}

function updateInputPreview(inputs) {
  const raw = inputs?.image;
  const src = Array.isArray(raw) ? raw[0] : (typeof raw === 'string' ? raw : raw?.source || raw?.dataUrl || raw?.url || '');
  if (src && typeof src === 'string') {
    els.refThumbImg.src = src;
    els.refThumbPill.classList.add('visible');
  } else {
    els.refThumbImg.removeAttribute('src');
    els.refThumbPill.classList.remove('visible');
  }
}

function applyTheme(theme) {
  const mode = theme?.mode === 'light' ? 'light' : 'dark';
  scene3d?.setBackdropTheme(mode);
  window.setTimeout(() => gizmo?.draw(), 16);
}

function initBridge() {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const msg = event.data;
    if (!msg || msg.protocol !== PROTOCOL) return;
    if (msg.pluginId && msg.pluginId !== PLUGIN_ID) return;
    if (hostOrigin !== null && event.origin !== hostOrigin) return;

    if (msg.type === 'init') {
      hostOrigin = event.origin;
      nodeId = String(msg.payload?.nodeId || msg.nodeId || '');
      if (msg.payload?.state && Object.keys(msg.payload.state).length > 0) {
        state = normalizeState(msg.payload.state);
        if (state.presetId && state.presetId !== 'custom') lastPresetId = state.presetId;
        lastSentStateJson = JSON.stringify(state);
      }
      updateInputPreview(msg.payload?.inputs);
      applyTheme(msg.payload?.theme);
      syncAll(false);
      post('loaded', {});
      // Publish initial physical prompt so downstream prompt/generate nodes have fresh output immediately
      if (compiled.text) {
        lastPublishedPrompt = compiled.text;
        post('output', {
          output: {
            kind: 'text',
            portId: 'prompt',
            value: compiled.text,
            text: compiled.text,
            name: `重打光提示词-${state.presetId || 'custom'}.txt`,
          },
        });
      }
      return;
    }

    if (msg.type === 'theme') {
      applyTheme(msg.payload?.theme);
      return;
    }

    if (msg.type === 'inputs') {
      updateInputPreview(msg.payload?.inputs || msg.payload);
      return;
    }

    if (msg.type === 'state') {
      const incoming = msg.payload?.state;
      if (!incoming) return;
      const normalized = normalizeState(incoming);
      const nextJson = JSON.stringify(normalized);
      if (nextJson === lastSentStateJson) return;
      state = normalized;
      lastSentStateJson = nextJson;
      syncAll(false);
      return;
    }

    if (msg.type === 'run') {
      const runId = msg.payload?.runId;
      if (!runId) return;
      const snap = scene3d ? scene3d.captureLightMap(768) : null;
      compiled = compileRelightPrompt(state);
      const outputs = [
        {
          kind: 'text',
          portId: 'prompt',
          value: compiled.text,
          text: compiled.text,
          name: `重打光提示词-${state.presetId || 'custom'}.txt`,
        },
      ];
      if (snap?.dataUrl) {
        const presetObj = PRESETS.find((p) => p.id === state.presetId);
        const subjectObj = SUBJECT_MODES.find((s) => s.id === state.subject);
        outputs.push({
          kind: 'image',
          portId: 'lightmap',
          dataUrl: snap.dataUrl,
          width: snap.width,
          height: snap.height,
          mime: 'image/png',
          name: `布光参考-${subjectObj?.labelZh || '白模'}-${presetObj?.labelZh || '自定义'}.png`,
        });
      }
      post('output-batch', { runId, outputs });
      // Also mirror the text prompt through single-port output after batch settles
      // so any directly connected editable Prompt/Note node visibly receives the text.
      window.setTimeout(() => {
        if (!compiled.text) return;
        lastPublishedPrompt = compiled.text;
        post('output', {
          output: {
            kind: 'text',
            portId: 'prompt',
            value: compiled.text,
            text: compiled.text,
            name: `重打光提示词-${state.presetId || 'custom'}.txt`,
          },
        });
      }, 160);
    }
  });

  // Also observe data-theme mutations applied by hios-ui.js
  new MutationObserver(() => {
    const mode = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    scene3d?.setBackdropTheme(mode);
    gizmo?.draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  post('ready', {});
}

function boot() {
  buildStaticButtons();
  scene3d = new RelightScene3D(els.glCanvas);
  gizmo = new LightSphereGizmo(els.sphereCanvas, {
    onSelectLight: (id) => {
      state.activeLightId = id;
      syncAll(false);
    },
    onAngleChange: ({ azimuth, elevation }, isFinal) => {
      const cur = activeLight();
      if (!cur) return;
      cur.azimuth = azimuth;
      cur.elevation = elevation;
      state.presetId = 'custom';
      syncAll(true, isFinal);
    },
  });

  bindSliderEvents();
  bindCameraControls();

  // Keep WebGL viewport & sphere gizmo crisp on node resize
  new ResizeObserver(() => {
    scene3d?.resize();
    gizmo?.resize();
  }).observe(els.viewportCard);

  syncAll(false);
  initBridge();
}

boot();
