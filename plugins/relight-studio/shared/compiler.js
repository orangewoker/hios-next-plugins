// Physically-based relighting prompt compiler & preset library (pure ESM, zero DOM).

export const SUBJECT_MODES = Object.freeze([
  { id: 'portrait', labelZh: '人像头胸', labelEn: 'Portrait' },
  { id: 'product', labelZh: '产品静物', labelEn: 'Product' },
  { id: 'interior', labelZh: '室内空间', labelEn: 'Interior' },
]);

export const LIGHT_ROLES = Object.freeze([
  { id: 'key', labelZh: '主光', labelEn: 'Key' },
  { id: 'fill', labelZh: '辅光', labelEn: 'Fill' },
  { id: 'rim', labelZh: '轮廓光', labelEn: 'Rim' },
]);

export const GEL_SWATCHES = Object.freeze([
  { id: 'warm-amber', hex: '#ff9642', labelZh: '电影暖琥珀', labelEn: 'cinematic warm amber' },
  { id: 'steel-cyan', hex: '#4fb8ff', labelZh: '冷青蓝', labelEn: 'cool steel cyan-blue' },
  { id: 'neon-magenta', hex: '#ff4fa3', labelZh: '洋红霓虹', labelEn: 'neon magenta-rose' },
  { id: 'emerald', hex: '#38d39f', labelZh: '冷翠绿', labelEn: 'emerald cyan-green' },
  { id: 'crimson', hex: '#ff4d4d', labelZh: '深绯红', labelEn: 'deep crimson red' },
  { id: 'violet', hex: '#9b6bff', labelZh: '赛博紫', labelEn: 'electric violet' },
]);

/**
 * Curated studio & cinema physical lighting presets.
 * Azimuth convention: 0° = camera front, negative = viewer's left, positive = viewer's right, ±180° = behind subject.
 * Elevation convention: 0° = eye/horizon level, +90° = directly overhead, -45° = below.
 */
export const PRESETS = Object.freeze([
  {
    id: 'rembrandt',
    labelZh: '伦勃朗光',
    labelEn: 'Rembrandt',
    ambient: 14,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -50, elevation: 35, softness: 36, intensity: 100, kelvin: 4800, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'butterfly',
    labelZh: '蝴蝶光',
    labelEn: 'Butterfly',
    ambient: 22,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: 0, elevation: 42, softness: 48, intensity: 100, kelvin: 5400, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'loop',
    labelZh: '环型光',
    labelEn: 'Loop',
    ambient: 20,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -28, elevation: 28, softness: 46, intensity: 100, kelvin: 5200, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'split',
    labelZh: '分割光',
    labelEn: 'Split',
    ambient: 8,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -88, elevation: 10, softness: 24, intensity: 105, kelvin: 5000, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'rim',
    labelZh: '轮廓光',
    labelEn: 'Rim',
    ambient: 10,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -42, elevation: 24, softness: 45, intensity: 72, kelvin: 5400, colorMode: 'kelvin', gelHex: '#ff9642' },
      { id: 'l2', role: 'rim', enabled: true, azimuth: 138, elevation: 32, softness: 22, intensity: 115, kelvin: 6800, colorMode: 'kelvin', gelHex: '#4fb8ff' },
    ],
  },
  {
    id: 'window',
    labelZh: '窗边光',
    labelEn: 'Window Daylight',
    ambient: 26,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -64, elevation: 26, softness: 68, intensity: 96, kelvin: 5800, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'softbox',
    labelZh: '柔光箱',
    labelEn: 'Softbox',
    ambient: 32,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -35, elevation: 22, softness: 78, intensity: 95, kelvin: 5600, colorMode: 'kelvin', gelHex: '#ff9642' },
      { id: 'l2', role: 'fill', enabled: true, azimuth: 52, elevation: 10, softness: 85, intensity: 35, kelvin: 5800, colorMode: 'kelvin', gelHex: '#4fb8ff' },
    ],
  },
  {
    id: 'high-contrast',
    labelZh: '高反差',
    labelEn: 'High Contrast',
    ambient: 5,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -62, elevation: 30, softness: 12, intensity: 120, kelvin: 4600, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'top',
    labelZh: '顶光',
    labelEn: 'Top Light',
    ambient: 12,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: 0, elevation: 80, softness: 38, intensity: 102, kelvin: 5200, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'backlight',
    labelZh: '逆背光',
    labelEn: 'Backlight',
    ambient: 14,
    lights: [
      { id: 'l1', role: 'rim', enabled: true, azimuth: 168, elevation: 28, softness: 28, intensity: 125, kelvin: 3400, colorMode: 'kelvin', gelHex: '#ff9642' },
    ],
  },
  {
    id: 'bicolor',
    labelZh: '冷暖双色',
    labelEn: 'Warm / Cool',
    ambient: 10,
    lights: [
      { id: 'l1', role: 'key', enabled: true, azimuth: -54, elevation: 26, softness: 34, intensity: 100, kelvin: 3200, colorMode: 'kelvin', gelHex: '#ff9642' },
      { id: 'l2', role: 'rim', enabled: true, azimuth: 126, elevation: 20, softness: 42, intensity: 78, kelvin: 7800, colorMode: 'kelvin', gelHex: '#4fb8ff' },
    ],
  },
]);

export function clamp(value, min, max, fallback = min) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function normalizeAzimuth(deg) {
  let a = Number(deg);
  if (!Number.isFinite(a)) return 0;
  a = ((a + 180) % 360 + 360) % 360 - 180;
  return Math.round(a === -180 ? 180 : a);
}

export function normalizeLight(raw, index = 0) {
  const role = raw?.role === 'fill' || raw?.role === 'rim' ? raw.role : (index === 0 ? 'key' : index === 1 ? 'fill' : 'rim');
  return {
    id: String(raw?.id || `l${index + 1}`),
    role,
    enabled: raw?.enabled !== false,
    azimuth: normalizeAzimuth(raw?.azimuth ?? (index === 0 ? -50 : index === 1 ? 58 : 140)),
    elevation: Math.round(clamp(raw?.elevation ?? (index === 0 ? 35 : 18), -45, 90, 30)),
    softness: Math.round(clamp(raw?.softness ?? 36, 0, 100, 36)),
    intensity: Math.round(clamp(raw?.intensity ?? (index === 0 ? 100 : 45), 5, 160, 100)),
    kelvin: Math.round(clamp(raw?.kelvin ?? 4800, 2500, 9000, 4800)),
    colorMode: raw?.colorMode === 'gel' ? 'gel' : 'kelvin',
    gelHex: /^#[0-9a-f]{6}$/i.test(String(raw?.gelHex || '')) ? String(raw.gelHex).toLowerCase() : '#ff9642',
  };
}

export function createDefaultState() {
  const rembrandt = PRESETS[0];
  return {
    subject: 'portrait',
    presetId: rembrandt.id,
    activeLightId: rembrandt.lights[0].id,
    ambient: rembrandt.ambient,
    lang: 'en',
    detail: 'cinematic',
    bindClayRef: false,
    preserveBackground: true,
    cameraYaw: 0,
    cameraPitch: 4,
    cameraZoom: 1,
    lights: rembrandt.lights.map((l, i) => normalizeLight(l, i)),
  };
}

export function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  const subject = SUBJECT_MODES.some(m => m.id === raw.subject) ? raw.subject : base.subject;
  const rawLights = Array.isArray(raw.lights) && raw.lights.length ? raw.lights.slice(0, 3) : base.lights;
  const lights = rawLights.map((l, i) => normalizeLight(l, i));
  const activeLightId = lights.some(l => l.id === raw.activeLightId) ? raw.activeLightId : lights[0].id;
  return {
    subject,
    presetId: typeof raw.presetId === 'string' ? raw.presetId : 'custom',
    activeLightId,
    ambient: Math.round(clamp(raw.ambient, 0, 60, base.ambient)),
    lang: raw.lang === 'zh' ? 'zh' : 'en',
    detail: raw.detail === 'standard' ? 'standard' : 'cinematic',
    bindClayRef: Boolean(raw.bindClayRef),
    preserveBackground: raw.preserveBackground !== false,
    cameraYaw: Math.round(clamp(raw.cameraYaw, -180, 180, 0)),
    cameraPitch: Math.round(clamp(raw.cameraPitch, -45, 55, 4)),
    cameraZoom: Number(clamp(raw.cameraZoom, 0.65, 1.8, 1).toFixed(2)),
    lights,
  };
}

/**
 * Physically-grounded blackbody Kelvin to sRGB (Tanner Helland / Planckian locus approximation, 2500K–9000K).
 */
export function kelvinToRgb(kelvin) {
  const k = clamp(kelvin, 2500, 9000, 5600) / 100;
  let r, g, b;
  if (k <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(k) - 161.1195681661;
    b = k <= 19 ? 0 : 138.5177312231 * Math.log(k - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(k - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(k - 60, -0.0755148492);
    b = 255;
  }
  return {
    r: Math.round(clamp(r, 0, 255, 255)),
    g: Math.round(clamp(g, 0, 255, 255)),
    b: Math.round(clamp(b, 0, 255, 255)),
  };
}

export function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255, 0).toString(16).padStart(2, '0')).join('');
}

export function lightColorHex(light) {
  if (light.colorMode === 'gel' && /^#[0-9a-f]{6}$/i.test(light.gelHex || '')) return light.gelHex;
  return rgbToHex(kelvinToRgb(light.kelvin));
}

/**
 * Human-readable spatial direction label for UI + prompt compiler.
 */
export function describeDirection(azimuth, elevation) {
  const az = normalizeAzimuth(azimuth);
  const absAz = Math.abs(az);
  const el = clamp(elevation, -45, 90, 0);
  const isLeft = az < 0;

  let horizEn, horizZh, sideEn, sideZh, oppSideEn, oppSideZh;
  if (el >= 72) {
    horizEn = 'directly overhead';
    horizZh = '正上方顶射';
    sideEn = 'top crown and upper planes';
    sideZh = '顶部与上表面';
    oppSideEn = 'lower recessed planes';
    oppSideZh = '下方凹陷与底部区域';
  } else if (absAz <= 14) {
    horizEn = 'front-center';
    horizZh = '正前方';
    sideEn = 'center-front planes';
    sideZh = '正面中心区域';
    oppSideEn = 'recessed outer edges';
    oppSideZh = '外侧轮廓与下方';
  } else if (absAz <= 65) {
    horizEn = isLeft ? 'front-left' : 'front-right';
    horizZh = isLeft ? '左前方' : '右前方';
    sideEn = isLeft ? 'left side (viewer’s left)' : 'right side (viewer’s right)';
    sideZh = isLeft ? '画面左侧受光面' : '画面右侧受光面';
    oppSideEn = isLeft ? 'opposite right side' : 'opposite left side';
    oppSideZh = isLeft ? '画面右侧背光面' : '画面左侧背光面';
  } else if (absAz <= 112) {
    horizEn = isLeft ? 'camera-left side' : 'camera-right side';
    horizZh = isLeft ? '正左侧' : '正右侧';
    sideEn = isLeft ? 'left half (viewer’s left)' : 'right half (viewer’s right)';
    sideZh = isLeft ? '画面左半侧' : '画面右半侧';
    oppSideEn = isLeft ? 'opposite right half' : 'opposite left half';
    oppSideZh = isLeft ? '画面右半侧' : '画面左半侧';
  } else if (absAz <= 158) {
    horizEn = isLeft ? 'rear-left three-quarter back' : 'rear-right three-quarter back';
    horizZh = isLeft ? '左后方侧逆' : '右后方侧逆';
    sideEn = isLeft ? 'left silhouette edge and rear rim' : 'right silhouette edge and rear rim';
    sideZh = isLeft ? '左侧轮廓边缘与后侧受光沿' : '右侧轮廓边缘与后侧受光沿';
    oppSideEn = 'camera-facing front planes';
    oppSideZh = '面向镜头的正面区域';
  } else {
    horizEn = 'directly behind the subject (backlight)';
    horizZh = '正后方逆光';
    sideEn = 'outer silhouette rim';
    sideZh = '主体外缘轮廓线';
    oppSideEn = 'camera-facing front planes';
    oppSideZh = '朝向镜头的整个正面';
  }

  let elevEn = '', elevZh = '', uiZh = horizZh;
  if (el >= 72) {
    elevEn = `at a steep ${Math.round(el)}° top-down angle`;
    elevZh = `约 ${Math.round(el)}° 垂直向下俯射`;
    uiZh = '正上方顶光';
  } else if (el >= 48) {
    elevEn = `from high above (${Math.round(el)}° elevation)`;
    elevZh = `高位俯射（仰角 ${Math.round(el)}°）`;
    uiZh = `${horizZh}高位`;
  } else if (el >= 18) {
    elevEn = `from above eye level (${Math.round(el)}° elevation)`;
    elevZh = `偏上方斜射（仰角 ${Math.round(el)}°）`;
    uiZh = `${horizZh}偏上`;
  } else if (el >= -8) {
    elevEn = `near eye/horizon level (${Math.round(el)}° elevation)`;
    elevZh = `近似平射（仰角 ${Math.round(el)}°）`;
    uiZh = `${horizZh}平光`;
  } else {
    elevEn = `from below (${Math.round(el)}° under-angle)`;
    elevZh = `低位仰射（仰角 ${Math.round(el)}°）`;
    uiZh = `${horizZh}偏下`;
  }

  // Top-down clock face: 6:00 = camera (front), 9:00 = viewer's left (-90°), 3:00 = viewer's right (+90°), 12:00 = behind (±180°).
  const rawClock = ((6 - az / 30) % 12 + 12) % 12;
  const snappedHalf = Math.round(rawClock * 2) / 2;
  const wrapped = ((snappedHalf % 12) + 12) % 12;
  const wholeH = Math.floor(wrapped) || 12;
  const clockLabel = wrapped % 1 === 0.5 ? `${wholeH}:30` : `${wholeH}:00`;

  return {
    az,
    el,
    absAz,
    isLeft,
    horizEn,
    horizZh,
    elevEn,
    elevZh,
    uiZh,
    sideEn,
    sideZh,
    oppSideEn,
    oppSideZh,
    clockLabel,
  };
}

function describeSpectrum(light) {
  if (light.colorMode === 'gel') {
    const match = GEL_SWATCHES.find(s => s.hex.toLowerCase() === light.gelHex.toLowerCase());
    const gelEn = match ? `${match.labelEn} cinema gel (${light.gelHex})` : `tinted cinema gel (${light.gelHex})`;
    const gelZh = match ? `${match.labelZh}色纸光（${light.gelHex}）` : `彩色滤光片色光（${light.gelHex}）`;
    return {
      en: gelEn,
      zh: gelZh,
      shadowComplEn: 'deep natural desaturated shadows retaining true material contrast',
      shadowComplZh: '暗部保持自然低饱和阴影层次，避免整张画面被均匀染脏',
    };
  }
  const k = Math.round(light.kelvin);
  if (k <= 3200) {
    return {
      en: `warm ${k}K tungsten / golden-hour amber spectrum`,
      zh: `${k}K 暖钨丝/黄金时刻琥珀色温`,
      shadowComplEn: 'subtle cool slate-blue tonal shift in shadow troughs caused by natural color-temperature contrast',
      shadowComplZh: '阴影深处呈现符合物理冷暖对比的微弱冷灰蓝暗调',
    };
  }
  if (k <= 4300) {
    return {
      en: `warm ${k}K late-afternoon sunlight tint`,
      zh: `${k}K 暖调午后斜阳色温`,
      shadowComplEn: 'slightly cooler neutral-slate shadows',
      shadowComplZh: '阴影部分略带中性偏冷的层次反差',
    };
  }
  if (k <= 5200) {
    return {
      en: `natural warm-neutral ${k}K studio daylight`,
      zh: `${k}K 自然暖中性日光色温`,
      shadowComplEn: 'clean neutral-cool shadow tones',
      shadowComplZh: '干净自然的中性微冷阴影色调',
    };
  }
  if (k <= 6100) {
    return {
      en: `crisp neutral ${k}K calibrated daylight`,
      zh: `${k}K 标准纯白中性日光色温`,
      shadowComplEn: 'color-accurate neutral charcoal shadows',
      shadowComplZh: '准确还原材质本色的中性深灰阴影',
    };
  }
  if (k <= 7400) {
    return {
      en: `cool ${k}K open-shade overcast sky light`,
      zh: `${k}K 冷调阴天/北窗天光色温`,
      shadowComplEn: 'deep cool-neutral shadows with crisp tonal separation',
      shadowComplZh: '清冷干净的暗部过渡与通透反差',
    };
  }
  return {
    en: `cold ${k}K moonlight / twilight arctic blue spectrum`,
    zh: `${k}K 凛冽月光/蓝调时刻冷青色温`,
    shadowComplEn: 'deep indigo-charcoal shadows with high nocturnal contrast',
    shadowComplZh: '深邃冷蓝黑阴影与清冷夜景反差',
  };
}

function describeSoftness(softness) {
  const s = clamp(softness, 0, 100, 36);
  if (s <= 18) {
    return {
      en: `compact hard directional light source (softness ${s}%) producing a crisp, tightly defined shadow terminator, sharp cast-shadow edges, and focused specular highlights`,
      zh: `小面积硬质点/聚光光源（柔和度 ${s}%），形成锐利清晰的明暗交界线、硬朗的投影边缘与集中高光`,
    };
  }
  if (s <= 45) {
    return {
      en: `focused medium-sized directional modifier (softness ${s}%) casting a sculpted shadow terminator with a narrow, physically feathered penumbra`,
      zh: `中等尺寸聚光柔光罩/塑光光源（柔和度 ${s}%），产生立体分明的明暗交界线与紧致自然的半影过渡`,
    };
  }
  if (s <= 72) {
    return {
      en: `large diffused directional source such as a studio softbox or side window (softness ${s}%), yielding a smooth progressive terminator roll-off and broad soft penumbra`,
      zh: `大面积漫射光源如柔光箱或侧窗（柔和度 ${s}%），光线包覆柔和，明暗交界线渐进过渡、投影半影宽阔自然`,
    };
  }
  return {
    en: `extra-large wrap-around diffused scrim (softness ${s}%) producing velvety highlight-to-shadow roll-off and ultra-feathered penumbra while strictly preserving directional falloff`,
    zh: `超大面积柔光屏漫射光源（柔和度 ${s}%），高光到暗部过渡如丝般柔和、投影边缘极度羽化，但仍保持明确的单向衰减方向`,
  };
}

function describeIntensity(intensity) {
  const v = clamp(intensity, 5, 160, 100);
  if (v < 40) return { en: `low-intensity subtle (${v}%)`, zh: `低亮度微弱光强（${v}%）` };
  if (v < 80) return { en: `moderate balanced (${v}%)`, zh: `中等克制光强（${v}%）` };
  if (v <= 115) return { en: `strong well-exposed (${v}%)`, zh: `标准饱满光强（${v}%）` };
  return { en: `high-output punchy (${v}%)`, zh: `高出力强反差光强（${v}%）` };
}

function detectCanonicalPattern(keyLight, subject) {
  const az = Math.abs(normalizeAzimuth(keyLight.azimuth));
  const el = keyLight.elevation;
  if (subject === 'portrait') {
    if (el >= 68) {
      return {
        en: 'Overhead top-down illumination sculpts bright highlights along the crown, forehead ridge, nose bridge, and shoulders while casting deep downward shadows inside the eye sockets and beneath the nose and chin.',
        zh: '高位顶射光在额头高点、鼻梁与肩线形成亮部，同时在眼窝深处、鼻下与下颌下方投射明显的向下阴影。',
      };
    }
    if (az >= 125) {
      return {
        en: 'Rear rim/backlight traces a luminous grazing edge highlight along the hair strands, temple contour, ear rim, and shoulders, leaving the camera-facing face in moody low-key shadow.',
        zh: '后侧逆光沿着发丝边缘、太阳穴、耳廓与肩部勾勒出明亮的掠射轮廓光，镜头正面面部自然沉入低明度暗调中。',
      };
    }
    if (az >= 72 && az <= 108 && el <= 36) {
      return {
        en: 'Classic split-lighting geometry divides the face cleanly down the vertical midline—fully illuminating the near side while plunging the far cheek, eye, and neck into dramatic low-key shadow.',
        zh: '形成经典分割光结构：沿面部中轴线一分为二，近光侧轮廓分明，远光侧脸颊与颈部整体沉入深邃阴影。',
      };
    }
    if (az >= 35 && az <= 65 && el >= 20 && el <= 52) {
      return {
        en: 'Classic Rembrandt shadow geometry: the nose casts a clean diagonal shadow that merges with the shadowed far cheek, leaving an iconic inverted triangle of light beneath the far eye.',
        zh: '形成经典伦勃朗光影结构：鼻梁投下斜向阴影并与背光侧脸颊暗部相连，在背光侧眼下留出标志性的倒三角形亮斑。',
      };
    }
    if (az <= 15 && el >= 24 && el <= 58) {
      return {
        en: 'Classic butterfly (Paramount) lighting geometry: casts a compact symmetrical butterfly-shaped shadow directly beneath the nose and sculpts crisp highlights along the cheekbones and forehead.',
        zh: '形成经典蝴蝶光（派拉蒙光）结构：在鼻底正下方投出紧凑对称的蝶形短影，并勾勒额头与颧骨立体高光。',
      };
    }
    if (az >= 16 && az <= 36 && el >= 14 && el <= 48) {
      return {
        en: 'Classic loop lighting casts a short downward-angled shadow just beside the nose without merging into the cheek shadow, preserving natural facial dimensionality.',
        zh: '形成经典环型光结构：在鼻翼背光侧投出短小微斜的弧形鼻影，但未与脸颊阴影完全闭合，立体感自然克制。',
      };
    }
    if (el <= -10) {
      return {
        en: 'Upward low-angle lighting reverses natural shadow planes, illuminating the underside of the jaw, chin, nostrils, and brow underside while casting tall dramatic upward shadows.',
        zh: '低位仰射光反转常规明暗关系，照亮下颌底面、鼻翼下方与眉骨下沿，并向上投射富有戏剧张力的拉长阴影。',
      };
    }
  }
  if (subject === 'product') {
    if (az >= 125) {
      return {
        en: 'Rear grazing rim illumination defines crisp Fresnel edge highlights and translucent contours along the product silhouette while projecting a long forward shadow toward the camera across the tabletop.',
        zh: '后侧掠射轮廓光在产品边缘勾出锐利的菲涅尔亮边与通透材质轮廓，同时在台面向镜头方向拉出清晰的顺向投影。',
      };
    }
    if (el >= 68) {
      return {
        en: 'Steep overhead studio illumination highlights the top bevels and horizontal caps while grounding the object with tight, dark contact shadows directly beneath its footprint.',
        zh: '高位顶射光突出产品顶部倒角与平面质感，并在物体底脚正下方形成紧凑深沉的接触阴影。',
      };
    }
    return {
      en: 'Directional studio key geometry sweeps cleanly across the hero product faces, creating a crisp light-to-shadow gradient along curved bevels and casting a single grounded shadow away from the light across the supporting surface.',
      zh: '单向棚拍主光沿产品主体曲面自然扫过，在倒角与弧面上拉开清晰的明暗渐变，并在支撑台面上向背光方向投出扎实投影。',
    };
  }
  if (subject === 'interior') {
    if (az >= 125) {
      return {
        en: 'Directional light enters from the rear architectural aperture toward the camera, carving strong luminous floor/table bounce streaks and dramatic silhouette contrast on interior furnishings.',
        zh: '自然光从空间后侧窗洞/开口朝向镜头方向射入，在地面与桌面拉出逆向光带与修长投影，家具与结构呈现清晰的逆光立体轮廓。',
      };
    }
    return {
      en: 'Natural directional light shafts enter across the interior space along the exact light vector, illuminating directly struck wall/floor patches while casting geometrically consistent shadows from architectural planes and furnishings.',
      zh: '单向自然光线沿精确入射角斜穿室内空间，仅直接照亮受光墙面、台面与地面光斑，家具与建筑结构沿背光方向投出几何一致的真实阴影。',
    };
  }
  return null;
}

function describeAmbientBounce(ambient, subject) {
  const a = clamp(ambient, 0, 60, 14);
  const surfaceEn = subject === 'portrait'
    ? 'adjacent clothing, shoulder planes, and subtle room surfaces'
    : subject === 'product'
      ? 'the supporting tabletop and nearby matte studio walls'
      : 'directly sunlit floor and wall planes (physical radiosity bounce)';
  const surfaceZh = subject === 'portrait'
    ? '衣物、肩部与邻近空间表面'
    : subject === 'product'
      ? '支撑台面与邻近哑光墙面'
      : '被主光直接照亮的地面与墙面（物理漫反射互反射）';

  if (a <= 8) {
    return {
      en: `Minimal environmental diffuse bounce (${a}% negative-fill cavity): allow shadow-side planes to fall into deep, unlifted shadow density with rich black-point contrast and zero artificial shadow recovery; preserve strict dark Contact Ambient Occlusion (Contact AO) inside tight crevices.`,
      zh: `极低环境漫反射（${a}% 吸光暗房黑旗环境）：背光暗部自然沉入深邃暗调，绝不人为提亮死黑或拉平反差；在细微缝隙与接触处保留扎实的接触环境光遮蔽（Contact AO）。`,
    };
  }
  if (a <= 22) {
    return {
      en: `Subtle, physically localized secondary diffuse bounce (${a}%) reflected softly off ${surfaceEn} onto the immediate shadow-side rim only—never uniform global ambient fill. Deep shadow cores and Contact Ambient Occlusion (Contact AO) in crevices remain dark and firmly anchored.`,
      zh: `克制的局部物理二次漫反射（${a}%）：仅由${surfaceZh}向背光边缘反射微弱柔和的间接补光，绝非均匀全局环境光；深阴影核心与结构缝隙处的接触环境光遮蔽（Contact AO）依然保持沉稳深暗。`,
    };
  }
  if (a <= 40) {
    return {
      en: `Natural localized indirect diffuse bounce (${a}%) reflecting softly from ${surfaceEn} to preserve subtle mid-shadow detail without flattening the primary key-to-shadow hierarchy. Retain crisp Contact Ambient Occlusion (Contact AO) in narrow recesses and inverse-square light falloff into the background.`,
      zh: `自然的空间二次漫反射（${a}%）：来自${surfaceZh}的柔和间接反射光适度托起暗部中间层次，但严格维持清晰的主暗光比与方向性；细缝接触环境光遮蔽（Contact AO）清晰，背景遵循平方反比律自然衰减。`,
    };
  }
  return {
    en: `Airy bright-environment multi-bounce diffuse fill (${a}%) reflected naturally off light-colored ${surfaceEn}, gently lifting shadow readability while still obeying directional key falloff and preserving real Contact Ambient Occlusion (Contact AO) at contact junctions—never flat shadowless illumination.`,
    zh: `明亮空间的自然多次漫反射（${a}%）：浅色${surfaceZh}产生的漫反射柔和提亮暗部细节，但仍严格遵循主光方向性衰减与接触环境光遮蔽（Contact AO），绝不退化为平光无影照明。`,
  };
}

function describeSubjectPBR(subject, activeLights) {
  const lightCount = activeLights.length;
  if (subject === 'portrait') {
    return {
      en: `Physically-based subject optical response: realistic skin micro-roughness specular roll-off and delicate warm subsurface scattering (SSS) along any visible skin or ear rims; directional anisotropic sheen along hair strands; authentic Lambertian diffuse shading and weave depth on clothing and drapery; and wherever eyes are visible, crisp ocular catchlights matching ONLY the ${lightCount === 1 ? 'single active light direction' : `${lightCount} active light directions`} (completely removing old mismatched reflections).`,
      zh: `基于物理的人物与服饰光学响应：所有可见皮肤与耳廓边缘呈现真实的微粗糙度高光衰减与细腻暖调次表面散射（SSS）；发丝沿入射角呈现真实各向异性光泽；衣物、披风与织物呈自然兰伯特漫反射与褶皱明暗；若画面可见眼部，仅保留与当前 ${lightCount} 盏有效光源方向完全一致的真实眼神光（彻底清除原图残留的错位反光）。`,
    };
  }
  if (subject === 'product') {
    return {
      en: 'Physically-based product PBR response: accurate directional Fresnel reflections and crisp specular highlights on glossy, glass, or metallic surfaces; smooth Lambertian diffuse falloff on matte, ceramic, or textured surfaces; realistic distance-dependent shadow penumbra widening on the base surface; and subtle localized color bounce from the tabletop onto lower product bevels.',
      zh: '基于物理的产品 PBR 材质响应：玻璃、金属与高光表面呈现准确的菲涅尔定向反射与锐利高光；哑光、陶瓷与织物表面呈平滑兰伯特漫反射衰减；台面投影遵循距离越远半影越宽的物理规律，且物体底部倒角受台面局部反光影响。',
    };
  }
  return {
    en: 'Physically-based interior light transport: realistic directional light shafts and window-aperture falloff; natural radiosity bounce and subtle color bleeding from sunlit floor/wall surfaces onto adjacent ceilings and shaded walls; accurate specular reflections on wood, glass, stone, and metal fixtures; and anchored Contact AO along wall corners, baseboards, and furniture legs.',
    zh: '基于物理的室内光传输：呈现真实定向入射光束与空间距离衰减；被直接照亮的墙面/地面向邻近天花板与背光墙面产生细腻的物理漫反射与微弱色溢（Radiosity）；木质、石材、玻璃与金属家具呈现准确各向高光，墙角、踢脚线与家具底部具备扎实的接触遮蔽（Contact AO）。',
  };
}

export function computeContrastRatio(lights) {
  const active = lights.filter(l => l.enabled);
  if (active.length < 2) return null;
  const key = active.find(l => l.role === 'key') || active[0];
  const fill = active.find(l => l.id !== key.id && l.role === 'fill');
  if (!fill) return null;
  const ratio = Math.max(1.2, (key.intensity + fill.intensity * 0.6) / Math.max(10, fill.intensity * 0.6));
  const rounded = ratio >= 7 ? '8:1' : ratio >= 5 ? '6:1' : ratio >= 3.3 ? '4:1' : ratio >= 2.3 ? '3:1' : '2:1';
  const moodEn = ratio >= 5 ? 'high-drama chiaroscuro' : ratio >= 3 ? 'sculpted cinematic' : 'balanced commercial';
  const moodZh = ratio >= 5 ? '高戏剧明暗反差' : ratio >= 3 ? '立体电影感' : '均衡商业质感';
  return { ratio, label: rounded, moodEn, moodZh };
}

/**
 * Compile full physically-based relighting prompt from normalized plugin state.
 */
export function compileRelightPrompt(rawState) {
  const state = normalizeState(rawState);
  const activeLights = state.lights.filter(l => l.enabled);
  const effectiveLights = activeLights.length ? activeLights : [state.lights[0]];
  const keyLight = effectiveLights.find(l => l.role === 'key') || effectiveLights[0];
  const secondaryLights = effectiveLights.filter(l => l.id !== keyLight.id);

  const keyDir = describeDirection(keyLight.azimuth, keyLight.elevation);
  const keySpec = describeSpectrum(keyLight);
  const keySoft = describeSoftness(keyLight.softness);
  const keyInt = describeIntensity(keyLight.intensity);
  const pattern = detectCanonicalPattern(keyLight, state.subject);
  const bounce = describeAmbientBounce(state.ambient, state.subject);
  const pbr = describeSubjectPBR(state.subject, effectiveLights);
  const contrast = computeContrastRatio(effectiveLights);
  const isZh = state.lang === 'zh';
  const isCinematic = state.detail === 'cinematic';

  const sections = [];

  // 1. Strict De-Lighting & Anti-Fake-GI Lock
  if (isZh) {
    const subjectLock = state.subject === 'portrait'
      ? '严格保持原图人物身份、身姿朝向、发型、服饰材质、配饰道具、画面构图及所有可见五官神态完全不变（绝不改变人物朝向或凭空捏造未露出的五官）'
      : state.subject === 'product'
        ? '严格保持原图产品的几何轮廓、品牌标签、文字细节、材质纹理与机位构图完全不变'
        : '严格保持原图室内建筑结构、家具陈设布局、材质肌理与镜头透视完全不变';
    const bgRule = state.preserveBackground
      ? '保留原有背景环境，但必须让背景受光与投影衰减完全服从新的单一物理光场，杜绝“人物与背景光影割裂”的贴图感。'
      : '让背景亮度随新光源的平方反比距离自然衰减压暗，形成真实的影棚深邃空间落差。';
    sections.push(
      `【物理重打光 · 先去原光】彻底清除原图中所有既有的平光、虚假均匀全局光（Fake GI）、棚拍残留高光、旧投影与错位眼神光，将画面重置为符合物理规律的纯材质固有色基底，同时${subjectLock}。${bgRule}`
    );
  } else {
    const subjectLock = state.subject === 'portrait'
      ? 'strictly preserving exact subject identity, body orientation, posture, hair, clothing/props, camera framing, and any visible facial features or expression (never alter subject pose/facing direction or invent unseen facial features)'
      : state.subject === 'product'
        ? 'strictly preserving exact product geometry, proportions, labels/typography, surface materials, and camera perspective'
        : 'strictly preserving exact architectural geometry, furniture layout, surface materials, and camera perspective';
    const bgRule = state.preserveBackground
      ? 'Keep the existing background scene intact, but re-illuminate it consistently under the exact same physical light direction and shadow falloff so subject and environment share one unified light field.'
      : 'Allow the background to fall off naturally into deep shadow according to inverse-square distance decay from the new light source.';
    sections.push(
      `Physically-based relighting — first strip and completely neutralize all existing lighting from the source image, eliminating any flat fill, fake uniform global illumination (GI), original specular hotspots, baked cast shadows, and mismatched reflections, while ${subjectLock}. ${bgRule}`
    );
  }

  // 2. Primary Key Light Vector + Angular Size + Blackbody Spectrum
  if (isZh) {
    const roleLabel = keyLight.role === 'rim' ? '主逆轮廓光' : '唯一主光源';
    sections.push(
      `【主光物理入射】仅引入一盏来自${keyDir.horizZh}（约 ${keyDir.clockLabel} 钟点方向，水平角 ${keyDir.az}°，${keyDir.elevZh}）的真实${roleLabel}：采用${keySoft.zh}，输出为${keyInt.zh}，光色为${keySpec.zh}。光线沿真实直线传播，直接照亮${keyDir.sideZh}，并沿几何曲率向${keyDir.oppSideZh}自然衰减。`
    );
  } else {
    const roleLabel = keyLight.role === 'rim' ? 'primary directional rim/backlight' : 'primary directional key light';
    sections.push(
      `Introduce a physically real ${roleLabel} entering from the ${keyDir.horizEn} (around the ${keyDir.clockLabel} clock position, azimuth ${keyDir.az}°, ${keyDir.elevEn}): a ${keySoft.en}, at ${keyInt.en} output with a ${keySpec.en}. Incident rays directly illuminate the ${keyDir.sideEn} and fall off smoothly across surface curvature toward the ${keyDir.oppSideEn} following real inverse-square light decay.`
    );
  }

  // 3. Shadow Geometry, Canonical Pattern & Complementary Color Contrast
  if (isZh) {
    const patternPart = pattern ? pattern.zh : '';
    const colorShadow = isCinematic ? `${keySpec.shadowComplZh}。` : '';
    sections.push(
      `【阴影几何与衰减】投影严格遵循主光入射反方向投射，近处投影边缘紧凑锐利、随距离拉远半影自然加宽羽化；${patternPart}${colorShadow}`
    );
  } else {
    const patternPart = pattern ? `${pattern.en} ` : '';
    const colorShadow = isCinematic ? `Shadows exhibit ${keySpec.shadowComplEn}.` : '';
    sections.push(
      `Cast shadows project cleanly opposite the light vector with physically accurate penumbra widening over distance. ${patternPart}${colorShadow}`.trim()
    );
  }

  // 4. Multi-Light Cooperation (Fill / Rim)
  if (secondaryLights.length > 0) {
    const parts = secondaryLights.map((light, idx) => {
      const dir = describeDirection(light.azimuth, light.elevation);
      const spec = describeSpectrum(light);
      const soft = describeSoftness(light.softness);
      const int = describeIntensity(light.intensity);
      if (isZh) {
        const tag = light.role === 'rim' ? '轮廓分离光' : light.role === 'fill' ? '定向辅光' : `辅助光源 ${idx + 2}`;
        const constraint = light.role === 'rim'
          ? '仅沿主体受光边缘勾勒菲涅尔掠射亮边，绝不冲淡正面主暗部反差'
          : '仅适度补充暗部细节层次，严禁消除或冲平主光形成的清晰投影与立体光比';
        return `${tag}位于${dir.horizZh}（水平角 ${dir.az}°，${dir.elevZh}），${soft.zh}，${int.zh}，光色为${spec.zh}（${constraint}）`;
      }
      const tag = light.role === 'rim' ? 'a secondary rim/kicker light' : light.role === 'fill' ? 'a controlled directional fill light' : `secondary light #${idx + 2}`;
      const constraint = light.role === 'rim'
        ? 'grazing only the silhouette rim to separate subject from background without washing out key shadows'
        : 'gently lifting shadow readability without cancelling the primary key shadows or flattening form';
      return `Add ${tag} from the ${dir.horizEn} (azimuth ${dir.az}°, ${dir.elevEn}) using a ${soft.en}, ${int.en} intensity, ${spec.en}, ${constraint}.`;
    });
    if (isZh) {
      const ratioText = contrast ? `整体主辅光比维持在约 ${contrast.label}（${contrast.moodZh}）。` : '';
      sections.push(`【多灯物理协同】${parts.join('；')}。${ratioText}`);
    } else {
      const ratioText = contrast ? ` Maintain an overall key-to-fill contrast ratio of approximately ${contrast.label} (${contrast.moodEn}).` : '';
      sections.push(`${parts.join(' ')}${ratioText}`);
    }
  }

  // 5. Physical Diffuse Bounce (NO fake GI) + PBR Material Optics
  if (isZh) {
    sections.push(`【真实漫反射与接触遮蔽】${bounce.zh}`);
    if (isCinematic) sections.push(`【材质光学响应】${pbr.zh}`);
  } else {
    sections.push(bounce.en);
    if (isCinematic) sections.push(pbr.en);
  }

  // 6. Optional 3D Clay Reference Image Binding
  if (state.bindClayRef) {
    if (isZh) {
      sections.push(
        '【双图参考绑定】图 1 严格作为主体身份、细节、材质与构图锁定源；图 2（3D 中性哑光白模布光图）仅作为物理光照方向、明暗交界线、投影角度、光比与色温的参考标准——仅迁移图 2 的真实光影分布到图 1，绝不复制光头白模外形或单调灰背景。'
      );
    } else {
      sections.push(
        'Reference binding: use Image 1 exclusively to lock subject identity, geometry, textures, clothing, and composition; use Image 2 (the 3D neutral matte clay lighting render) strictly as a physical reference for incident light direction, shadow terminator placement, cast-shadow angle, contrast ratio, and color temperature—transfer ONLY its optical light distribution onto Image 1, and never copy the clay mannequin geometry or plain studio grey backdrop.'
      );
    }
  }

  const text = sections.join(isZh ? '\n' : ' ');
  return {
    text,
    summaryZh: `${keyDir.uiZh} · ${keyLight.colorMode === 'gel' ? '色纸' : `${keyLight.kelvin}K`} · 柔光 ${keyLight.softness}% · 漫反射 ${state.ambient}%${secondaryLights.length ? ` · ${effectiveLights.length} 盏灯` : ''}`,
    summaryEn: `${keyDir.horizEn} (${keyDir.az}° / ${keyLight.elevation}°) · ${keyLight.colorMode === 'gel' ? keyLight.gelHex : `${keyLight.kelvin}K`} · Soft ${keyLight.softness}% · Bounce ${state.ambient}%`,
    keyDirection: keyDir,
    contrastRatio: contrast?.label || (state.ambient <= 10 ? '8:1+' : state.ambient <= 22 ? '4:1' : '2.5:1'),
  };
}
