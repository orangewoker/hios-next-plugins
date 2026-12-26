/**
 * Pure panorama projection mathematics, XMP GPano metadata parsing,
 * auto-detection for 360° equirectangular & phone cylindrical panoramas,
 * and camera bounds helpers. Zero DOM dependencies (safe for Node tests).
 */

export const PROJECTION_MODES = [
  { id: 'equirectangular', label: '360° 球面', shortLabel: '360° 球面', hint: '完整 360°×180° 球面全景（常见 2:1 渲染图）' },
  { id: 'cylindrical', label: '柱面全景', shortLabel: '柱面', hint: '手机横扫全景或局部宽幅全景，保持竖直建筑笔直' },
  { id: 'little-planet', label: '小星球', shortLabel: '小星球', hint: '球极投影小星球视角' },
  { id: 'flat', label: '平面展开', shortLabel: '平面', hint: '完整平铺查看原图，点击任意位置可定位全景视角' },
];

export const EXPORT_ASPECTS = [
  { id: '16:9', label: '16:9', width: 1920, height: 1080 },
  { id: '4:3', label: '4:3', width: 1600, height: 1200 },
  { id: '1:1', label: '1:1', width: 1440, height: 1440 },
  { id: '9:16', label: '9:16', width: 1080, height: 1920 },
  { id: 'viewport', label: '跟随视口', width: 0, height: 0 },
];

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export function clamp(value, min, max, fallback = min) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function normalizeYaw(deg) {
  const num = Number(deg);
  if (!Number.isFinite(num)) return 0;
  let wrapped = ((num + 180) % 360 + 360) % 360 - 180;
  if (wrapped <= -180) wrapped += 360;
  return wrapped;
}

export function createDefaultState() {
  return {
    mode: 'auto',
    yaw: 0,
    pitch: 0,
    fov: 72,
    spanHDeg: 0, // 0 means auto-computed from XMP GPano or aspect ratio
    showGrid: false,
    autoRotate: false,
    exportAspect: '16:9',
    localAssetUrl: '',
    localAssetName: '',
    sourceSignature: '',
    aiMode: 'from-base', // 'from-base' (7 calls) | 'upscale' (6 calls)
    aiResolution: '8k',  // '4k' | '8k'
    aiModelKey: '',
    aiPrompt: '',
    aiResultUrl: '',
    aiPrevUrl: '',
    aiResultMeta: null,  // { width, height, mode, resolution, faceFov, sourceSignature, faces: [{ id, url }] }
    viewLayer: 'result', // 'result' | 'original'
  };
}

function normalizeAiResultMeta(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const faces = Array.isArray(raw.faces)
    ? raw.faces
        .filter((f) => f && typeof f.id === 'string' && typeof f.url === 'string' && f.url.trim())
        .slice(0, 6)
        .map((f) => ({ id: f.id.slice(0, 16), url: f.url.trim().slice(0, 320) }))
    : [];
  return {
    width: Math.max(0, Math.round(Number(raw.width) || 0)),
    height: Math.max(0, Math.round(Number(raw.height) || 0)),
    mode: raw.mode === 'upscale' ? 'upscale' : 'from-base',
    resolution: raw.resolution === '4k' ? '4k' : '8k',
    faceFov: Number(clamp(raw.faceFov, 90, 130, 108).toFixed(1)),
    sourceSignature: typeof raw.sourceSignature === 'string' ? raw.sourceSignature.slice(0, 240) : '',
    faces,
  };
}

export function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  const validModes = new Set(['auto', 'equirectangular', 'cylindrical', 'little-planet', 'flat']);
  const validAspects = new Set(EXPORT_ASPECTS.map((item) => item.id));
  return {
    mode: validModes.has(raw.mode) ? raw.mode : base.mode,
    yaw: Number(normalizeYaw(raw.yaw ?? base.yaw).toFixed(2)),
    pitch: Number(clamp(raw.pitch, -89, 89, base.pitch).toFixed(2)),
    fov: Number(clamp(raw.fov, 20, 140, base.fov).toFixed(2)),
    spanHDeg: raw.spanHDeg ? Number(clamp(raw.spanHDeg, 60, 360, 0).toFixed(1)) : 0,
    showGrid: Boolean(raw.showGrid),
    autoRotate: Boolean(raw.autoRotate),
    exportAspect: validAspects.has(raw.exportAspect) ? raw.exportAspect : base.exportAspect,
    localAssetUrl: typeof raw.localAssetUrl === 'string' ? raw.localAssetUrl.trim() : '',
    localAssetName: typeof raw.localAssetName === 'string' ? raw.localAssetName.trim().slice(0, 160) : '',
    sourceSignature: typeof raw.sourceSignature === 'string' ? raw.sourceSignature.slice(0, 240) : '',
    aiMode: raw.aiMode === 'upscale' ? 'upscale' : 'from-base',
    aiResolution: raw.aiResolution === '4k' ? '4k' : '8k',
    aiModelKey: typeof raw.aiModelKey === 'string' ? raw.aiModelKey.slice(0, 240) : '',
    aiPrompt: typeof raw.aiPrompt === 'string' ? raw.aiPrompt.slice(0, 4000) : '',
    aiResultUrl: typeof raw.aiResultUrl === 'string' ? raw.aiResultUrl.trim().slice(0, 320) : '',
    aiPrevUrl: typeof raw.aiPrevUrl === 'string' ? raw.aiPrevUrl.trim().slice(0, 320) : '',
    aiResultMeta: normalizeAiResultMeta(raw.aiResultMeta),
    viewLayer: raw.viewLayer === 'original' ? 'original' : 'result',
  };
}

function decodeLatin1Slice(bytes, start, end) {
  const s = Math.max(0, start);
  const e = Math.min(bytes.length, end);
  if (e <= s) return '';
  const chunkSize = 8192;
  let out = '';
  for (let i = s; i < e; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(e, i + chunkSize));
    out += String.fromCharCode.apply(null, slice);
  }
  return out;
}

function readXmpTag(xml, name) {
  // Attribute syntax: GPano:FullPanoWidthPixels="8000"
  const attrRe = new RegExp(`GPano:${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  const attrMatch = xml.match(attrRe);
  if (attrMatch) return attrMatch[1].trim();
  // Element syntax: <GPano:FullPanoWidthPixels>8000</GPano:FullPanoWidthPixels>
  const elemRe = new RegExp(`<GPano:${name}[^>]*>\\s*([^<]+?)\\s*</GPano:${name}>`, 'i');
  const elemMatch = xml.match(elemRe);
  if (elemMatch) return elemMatch[1].trim();
  return null;
}

/**
 * Parse Google Photo Sphere XMP (GPano:*) metadata from JPEG/PNG/WebP bytes.
 * Scans head (up to 256 KiB) and tail (up to 64 KiB) safely without regex backtracking.
 */
export function parseGPanoXmp(inputBytes) {
  if (!inputBytes) return null;
  const bytes = inputBytes instanceof Uint8Array
    ? inputBytes
    : inputBytes instanceof ArrayBuffer
      ? new Uint8Array(inputBytes)
      : null;
  if (!bytes || bytes.length < 32) return null;

  const head = decodeLatin1Slice(bytes, 0, Math.min(bytes.length, 262144));
  let xmpChunk = '';
  if (head.includes('GPano:')) {
    xmpChunk = head;
  } else if (bytes.length > 262144) {
    const tail = decodeLatin1Slice(bytes, Math.max(262144, bytes.length - 65536), bytes.length);
    if (tail.includes('GPano:')) xmpChunk = tail;
  }
  if (!xmpChunk) return null;

  const startIdx = xmpChunk.indexOf('<x:xmpmeta');
  const endIdx = xmpChunk.indexOf('</x:xmpmeta>');
  const xml = startIdx >= 0 && endIdx > startIdx
    ? xmpChunk.slice(startIdx, endIdx + 12)
    : xmpChunk;

  const numOrNull = (key) => {
    const raw = readXmpTag(xml, key);
    if (raw === null) return null;
    const val = Number(raw);
    return Number.isFinite(val) ? val : null;
  };

  const projectionRaw = readXmpTag(xml, 'ProjectionType');
  const useRaw = readXmpTag(xml, 'UsePanoramaViewer');
  const fullWidth = numOrNull('FullPanoWidthPixels');
  const fullHeight = numOrNull('FullPanoHeightPixels');
  const croppedWidth = numOrNull('CroppedAreaImageWidthPixels');
  const croppedHeight = numOrNull('CroppedAreaImageHeightPixels');
  const croppedLeft = numOrNull('CroppedAreaLeftPixels');
  const croppedTop = numOrNull('CroppedAreaTopPixels');
  const initialHeading = numOrNull('InitialViewHeadingDegrees');
  const initialPitch = numOrNull('InitialViewPitchDegrees');

  if (
    !projectionRaw &&
    !useRaw &&
    fullWidth === null &&
    croppedWidth === null
  ) {
    return null;
  }

  return {
    usePanoramaViewer: useRaw ? useRaw.toLowerCase() === 'true' : true,
    projectionType: projectionRaw ? projectionRaw.toLowerCase() : 'equirectangular',
    fullWidth,
    fullHeight,
    croppedWidth,
    croppedHeight,
    croppedLeft,
    croppedTop,
    initialHeading,
    initialPitch,
  };
}

/**
 * Auto-detect panorama projection mode, angular span, and initial FOV from
 * pixel dimensions + optional GPano XMP metadata.
 */
export function detectPanoramaSpec(width, height, gpano = null) {
  const w = Math.max(1, Number(width) || 1);
  const h = Math.max(1, Number(height) || 1);
  const aspect = w / h;

  // 1. Honor explicit GPano XMP geometry when present and valid
  if (gpano && gpano.fullWidth > 0 && gpano.croppedWidth > 0) {
    const spanHDeg = clamp((gpano.croppedWidth / gpano.fullWidth) * 360, 45, 360, 180);
    const fullH = gpano.fullHeight > 0 ? gpano.fullHeight : gpano.fullWidth / 2;
    const cropH = gpano.croppedHeight > 0 ? gpano.croppedHeight : h;
    const spanVDeg = clamp((cropH / fullH) * 180, 20, 180, 60);
    const isFull360 = spanHDeg >= 350 && spanVDeg >= 165 && gpano.projectionType !== 'cylindrical';
    const suggestedMode = isFull360 ? 'equirectangular' : 'cylindrical';
    const cylSpanV = 2 * Math.atan((spanHDeg * DEG2RAD) / (2 * aspect)) * RAD2DEG;
    const effectiveV = suggestedMode === 'equirectangular' ? spanVDeg : clamp(cylSpanV, 20, 140, spanVDeg);
    const recommendedFov = suggestedMode === 'equirectangular'
      ? 75
      : clamp(Math.round(effectiveV * 0.9), 34, 72, 52);

    return {
      width: w,
      height: h,
      aspect,
      gpano,
      suggestedMode,
      isStandard360: isFull360,
      spanHDeg: Number(spanHDeg.toFixed(1)),
      spanVDeg: Number(effectiveV.toFixed(1)),
      wrapX: spanHDeg >= 359,
      recommendedFov,
      badgeText: isFull360
        ? 'XMP 360° 球面'
        : `XMP 柱面 · ${Math.round(spanHDeg)}°`,
    };
  }

  // 2. Standard 2:1 Equirectangular (AI/3D 360° renders, Insta360/Ricoh Theta)
  if (aspect >= 1.85 && aspect <= 2.15) {
    return {
      width: w,
      height: h,
      aspect,
      gpano: null,
      suggestedMode: 'equirectangular',
      isStandard360: true,
      spanHDeg: 360,
      spanVDeg: 180,
      wrapX: true,
      recommendedFov: 75,
      badgeText: '360° 球面 (2:1)',
    };
  }

  // 3. Wide smartphone / cylindrical panorama (e.g. 2000×548 -> 3.65:1 -> ~212°)
  if (aspect > 2.15) {
    const spanHDeg = clamp(Math.round(aspect * 58), 110, 360, 200);
    const spanHRad = spanHDeg * DEG2RAD;
    const cylHalfHeight = spanHRad / (2 * aspect);
    const spanVDeg = 2 * Math.atan(cylHalfHeight) * RAD2DEG;
    const recommendedFov = clamp(Math.round(spanVDeg * 0.9), 34, 72, 50);
    return {
      width: w,
      height: h,
      aspect,
      gpano: null,
      suggestedMode: 'cylindrical',
      isStandard360: false,
      spanHDeg,
      spanVDeg: Number(spanVDeg.toFixed(1)),
      wrapX: spanHDeg >= 359,
      recommendedFov,
      badgeText: spanHDeg >= 359 ? '360° 柱面全景' : `柱面全景 · 约 ${spanHDeg}°`,
    };
  }

  // 4. Non-standard aspect (< 1.85): default to equirectangular so user can still inspect as 360° or switch to cylindrical/flat
  const fallbackSpanH = clamp(Math.round(aspect * 65), 80, 160, 120);
  const cylHalfHeight = (fallbackSpanH * DEG2RAD) / (2 * aspect);
  const spanVDeg = 2 * Math.atan(cylHalfHeight) * RAD2DEG;
  return {
    width: w,
    height: h,
    aspect,
    gpano: null,
    suggestedMode: 'equirectangular',
    isStandard360: false,
    spanHDeg: fallbackSpanH,
    spanVDeg: Number(spanVDeg.toFixed(1)),
    wrapX: true,
    recommendedFov: 75,
    badgeText: `非 2:1 比例 (${aspect.toFixed(2)}:1)`,
  };
}

/**
 * Compute active shader geometry & camera navigation bounds for the chosen mode.
 */
export function computeEffectiveGeometry({
  mode,
  imageWidth,
  imageHeight,
  customSpanHDeg = 0,
  gpano = null,
  viewportAspect = 16 / 9,
  fovDeg = 72,
}) {
  const spec = detectPanoramaSpec(imageWidth, imageHeight, gpano);
  const activeMode = mode === 'auto' ? spec.suggestedMode : mode;
  const vpAspect = Math.max(0.25, Math.min(6, Number(viewportAspect) || 16 / 9));

  if (activeMode === 'equirectangular') {
    const fov = clamp(fovDeg, 22, 115, 75);
    return {
      activeMode,
      spec,
      spanHDeg: 360,
      spanVDeg: 180,
      spanHRad: Math.PI * 2,
      cylHalfHeight: 1,
      wrapX: true,
      minFov: 22,
      maxFov: 115,
      fov,
      maxYawDeg: 180,
      minPitchDeg: -88,
      maxPitchDeg: 88,
    };
  }

  if (activeMode === 'little-planet') {
    const fov = clamp(fovDeg, 35, 138, 96);
    return {
      activeMode,
      spec,
      spanHDeg: 360,
      spanVDeg: 180,
      spanHRad: Math.PI * 2,
      cylHalfHeight: 1,
      wrapX: true,
      minFov: 35,
      maxFov: 138,
      fov,
      maxYawDeg: 180,
      minPitchDeg: -85,
      maxPitchDeg: 85,
    };
  }

  if (activeMode === 'cylindrical') {
    const baseSpanH = customSpanHDeg > 0
      ? clamp(customSpanHDeg, 60, 360, spec.spanHDeg)
      : (spec.aspect >= 1.85 && spec.aspect <= 2.15 ? 240 : spec.spanHDeg);
    const spanHRad = baseSpanH * DEG2RAD;
    const cylHalfHeight = spanHRad / (2 * spec.aspect);
    const spanVDeg = 2 * Math.atan(cylHalfHeight) * RAD2DEG;
    const wrapX = baseSpanH >= 359.5;
    const minFov = 18;
    const maxFov = clamp(Math.round(Math.max(spanVDeg * 1.35, 75)), 55, 115, 95);
    const fov = clamp(fovDeg, minFov, maxFov, spec.recommendedFov);

    // Viewport horizontal angular extent for clean edge-aligned yaw bounds
    const vHalfRad = (fov * 0.5) * DEG2RAD;
    const hFovDeg = 2 * Math.atan(Math.tan(vHalfRad) * vpAspect) * RAD2DEG;
    const maxYawDeg = wrapX
      ? 180
      : Math.max(0, baseSpanH * 0.5 - Math.min(baseSpanH * 0.48, hFovDeg * 0.46));
    const maxPitchDeg = Math.max(0, Math.min(72, spanVDeg * 0.5 - fov * 0.44));

    return {
      activeMode,
      spec,
      spanHDeg: Number(baseSpanH.toFixed(1)),
      spanVDeg: Number(spanVDeg.toFixed(1)),
      spanHRad,
      cylHalfHeight,
      wrapX,
      minFov,
      maxFov,
      fov,
      maxYawDeg: Number(maxYawDeg.toFixed(2)),
      minPitchDeg: Number((-maxPitchDeg).toFixed(2)),
      maxPitchDeg: Number(maxPitchDeg.toFixed(2)),
    };
  }

  // flat mode
  return {
    activeMode: 'flat',
    spec,
    spanHDeg: spec.spanHDeg,
    spanVDeg: spec.spanVDeg,
    spanHRad: spec.spanHDeg * DEG2RAD,
    cylHalfHeight: (spec.spanHDeg * DEG2RAD) / (2 * spec.aspect),
    wrapX: spec.wrapX,
    minFov: 20,
    maxFov: 120,
    fov: clamp(fovDeg, 20, 120, 72),
    maxYawDeg: 180,
    minPitchDeg: -88,
    maxPitchDeg: 88,
  };
}

/**
 * Clamp camera yaw/pitch/fov cleanly to the active projection geometry.
 */
export function clampCameraToGeometry(camera, geometry) {
  const fov = clamp(camera.fov, geometry.minFov, geometry.maxFov, geometry.fov);
  const yaw = geometry.wrapX
    ? normalizeYaw(camera.yaw)
    : clamp(camera.yaw, -geometry.maxYawDeg, geometry.maxYawDeg, 0);
  const pitch = clamp(camera.pitch, geometry.minPitchDeg, geometry.maxPitchDeg, 0);
  return { yaw, pitch, fov };
}

/**
 * Resolve export output resolution from aspect id + current viewport dimensions.
 */
export function resolveExportDimensions(aspectId, viewportWidth = 1280, viewportHeight = 720) {
  const preset = EXPORT_ASPECTS.find((item) => item.id === aspectId);
  if (preset && preset.width > 0 && preset.height > 0) {
    return { width: preset.width, height: preset.height, label: preset.label };
  }
  const vw = Math.max(160, Number(viewportWidth) || 1280);
  const vh = Math.max(160, Number(viewportHeight) || 720);
  const ratio = vw / vh;
  const maxEdge = 1920;
  if (ratio >= 1) {
    return { width: maxEdge, height: Math.max(256, Math.round(maxEdge / ratio)), label: '跟随视口' };
  }
  return { width: Math.max(256, Math.round(maxEdge * ratio)), height: maxEdge, label: '跟随视口' };
}

/**
 * Compute yaw/pitch target from normalized (u, v) click in flat panorama view.
 */
export function uvToCameraAngles(u, v, targetMode, imageWidth, imageHeight, customSpanHDeg = 0, gpano = null) {
  const nu = clamp(u, 0, 1, 0.5);
  const nv = clamp(v, 0, 1, 0.5);
  const geom = computeEffectiveGeometry({
    mode: targetMode === 'flat' ? 'auto' : targetMode,
    imageWidth,
    imageHeight,
    customSpanHDeg,
    gpano,
  });
  if (geom.activeMode === 'cylindrical') {
    const yaw = (nu - 0.5) * geom.spanHDeg;
    const yCyl = (0.5 - nv) * 2 * geom.cylHalfHeight;
    const pitch = Math.atan(yCyl) * RAD2DEG;
    return { yaw: Number(yaw.toFixed(2)), pitch: Number(clamp(pitch, -80, 80, 0).toFixed(2)) };
  }
  const yaw = normalizeYaw((nu - 0.5) * 360);
  const pitch = clamp((0.5 - nv) * 180, -85, 85, 0);
  return { yaw: Number(yaw.toFixed(2)), pitch: Number(pitch.toFixed(2)) };
}

/**
 * Format compact Chinese compass direction for HUD readout.
 */
export function formatDirectionLabel(yawDeg, is360 = true) {
  const y = normalizeYaw(yawDeg);
  const abs = Math.abs(y);
  if (is360 && abs >= 165) return '背面接缝';
  if (abs < 15) return '正前';
  if (y > 0 && y < 75) return '右前';
  if (y >= 75 && y <= 105) return '正右';
  if (y > 105) return '右后';
  if (y < 0 && y > -75) return '左前';
  if (y <= -75 && y >= -105) return '正左';
  return '左后';
}
