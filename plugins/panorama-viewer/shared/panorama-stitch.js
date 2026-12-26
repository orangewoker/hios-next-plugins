/**
 * Pure mathematics & CPU reference implementation for 360° equirectangular
 * cubemap extraction (with configurable overlap FOV), cross-edge exposure/white-balance
 * gain compensation, multi-band/feathered stitching, and arbitrary-angle patch-back.
 *
 * Coordinate system matches runtime/panorama-gl.js exactly:
 *   theta = atan2(dir.x, dir.z) in [-PI, PI]  (0 = +Z front, +PI/2 = +X right, +/-PI = -Z back)
 *   phi   = asin(dir.y)         in [-PI/2, PI/2] (+PI/2 = +Y up, -PI/2 = -Y down)
 *   u     = fract(0.5 + theta / 2PI)
 *   v     = 0.5 - phi / PI
 *
 * Zero DOM dependencies (100% testable in Node.js).
 */

import { DEG2RAD, clamp } from './panorama-math.js';

export const DEFAULT_OVERLAP_FOV_DEG = 108;

/**
 * Six canonical orthonormal cubemap faces matching panorama-gl.js computeCameraRay:
 *   right x up = fwd (left-handed screen space: +nx goes right, +ny goes up).
 */
export const CUBE_FACES = [
  {
    id: 'front',
    label: '正前',
    shortLabel: '前',
    yaw: 0,
    pitch: 0,
    fwd: [0, 0, 1],
    right: [1, 0, 0],
    up: [0, 1, 0],
  },
  {
    id: 'right',
    label: '正右',
    shortLabel: '右',
    yaw: 90,
    pitch: 0,
    fwd: [1, 0, 0],
    right: [0, 0, -1],
    up: [0, 1, 0],
  },
  {
    id: 'back',
    label: '正后',
    shortLabel: '后',
    yaw: 180,
    pitch: 0,
    fwd: [0, 0, -1],
    right: [-1, 0, 0],
    up: [0, 1, 0],
  },
  {
    id: 'left',
    label: '正左',
    shortLabel: '左',
    yaw: -90,
    pitch: 0,
    fwd: [-1, 0, 0],
    right: [0, 0, 1],
    up: [0, 1, 0],
  },
  {
    id: 'up',
    label: '顶面',
    shortLabel: '顶',
    yaw: 0,
    pitch: 90,
    fwd: [0, 1, 0],
    right: [1, 0, 0],
    up: [0, 0, -1],
  },
  {
    id: 'down',
    label: '底面',
    shortLabel: '底',
    yaw: 0,
    pitch: -90,
    fwd: [0, -1, 0],
    right: [1, 0, 0],
    up: [0, 0, 1],
  },
];

export const CUBE_FACE_MAP = Object.fromEntries(CUBE_FACES.map((f) => [f.id, f]));

/** 12 undirected neighbor edge pairs among the 6 cube faces (indices into CUBE_FACES). */
export const CUBE_EDGE_PAIRS = [
  [0, 1], [1, 2], [2, 3], [3, 0], // horizontal ring: front-right-back-left
  [0, 4], [1, 4], [2, 4], [3, 4], // upper edges -> up
  [0, 5], [1, 5], [2, 5], [3, 5], // lower edges -> down
];

/** Presets for one-click AI panorama rendering. */
export const AI_STYLE_PRESETS = [
  {
    id: 'enhance-only',
    label: '仅提清保原貌',
    prompt: '真实写实摄影级高清精修，严格保持原图建筑结构、家具造型、色彩色调与光影方向完全不变，仅大幅提升材质微纹理、边缘锐度与画面清晰度。',
  },
  {
    id: 'daylight-real',
    label: '自然日光写实',
    prompt: '晴朗午后自然采光，顶级建筑室内实拍摄影质感，通透真实的自然光影，木质温润、布艺细腻、金属与地砖自然反射，色彩干净高级。',
  },
  {
    id: 'warm-cozy',
    label: '温馨暖光氛围',
    prompt: '黄昏暖调室内实拍摄影，柔和漫射暖光与重点射灯层次分明，材质细节丰富真实，空间通透有温度。',
  },
  {
    id: 'bright-minimal',
    label: '通透高级灰',
    prompt: '阴天柔和自然散射光，低饱和高级灰建筑摄影风格，光影克制细腻，干净通透、材质高级真实。',
  },
];

export function cameraBasisFromAngles(yawDeg, pitchDeg) {
  const y = (Number(yawDeg) || 0) * DEG2RAD;
  const p = (Number(pitchDeg) || 0) * DEG2RAD;
  const sy = Math.sin(y);
  const cy = Math.cos(y);
  const sp = Math.sin(p);
  const cp = Math.cos(p);
  return {
    fwd: [sy * cp, sp, cy * cp],
    right: [cy, 0, -sy],
    up: [-sy * sp, cp, -cy * sp],
  };
}

export function resolutionConfig(resolutionId) {
  if (resolutionId === '4k') {
    return {
      id: '4k',
      label: '4K 清晰',
      outWidth: 4096,
      outHeight: 2048,
      faceSize: 1024,
      aiFaceSize: '1024x1024',
      globalSize: '2048x1024',
      patchSize: 1024,
      aiPatchSize: '1024x1024',
    };
  }
  return {
    id: '8k',
    label: '8K 超清',
    outWidth: 8192,
    outHeight: 4096,
    faceSize: 2048,
    aiFaceSize: '2048x2048',
    globalSize: '2048x1024',
    patchSize: 1536,
    aiPatchSize: '2048x2048',
  };
}

/**
 * Build prompts tailored to global panorama pass, each cube face, or local patch fix.
 * Direction-aware constraints prevent AI from hallucinating furniture on ceilings/floors
 * or drifting exposure/color across adjacent faces.
 */
export function buildGlobalPanoramaPrompt(userPrompt) {
  const base = String(userPrompt || '').trim() || AI_STYLE_PRESETS[1].prompt;
  return [
    base,
    '360-degree equirectangular panorama photograph, strictly preserve the exact architectural geometry, furniture layout, camera position, and spatial proportions from the input panorama. Ensure unified global lighting, consistent white balance and color temperature across the entire 360-degree room, and seamless left-to-right horizontal wrap with zero border vignette.',
  ].join('\n');
}

export function buildCubeFacePrompt(faceId, userPrompt, isEnhanceOnly = false) {
  const base = String(userPrompt || '').trim() || AI_STYLE_PRESETS[0].prompt;
  const preserveClause = isEnhanceOnly
    ? 'High-resolution photorealistic detail restoration & upscaling pass. Strictly preserve the exact geometry, perspective lines, object positions, brightness, exposure, and color palette of the input image. Do NOT add, remove, or move any object. Only sharpen edges and enhance authentic surface micro-textures (wood grain, fabric weave, tile reflections, glass clarity). No vignette, no frame borders, keep uniform illumination to the very edges of the image.'
    : 'Photorealistic high-resolution refinement of a single rectilinear face of a 360° room panorama. Strictly preserve the exact architectural structure, furniture placement, lighting direction, exposure level, and color temperature from the input image so this face blends seamlessly with adjacent views. Do NOT add or move objects. Keep uniform lighting all the way to the image borders with zero vignette.';

  let viewClause = 'Eye-level rectilinear interior view.';
  if (faceId === 'up') {
    viewClause = 'Upward-looking CEILING-ONLY rectilinear view. Strictly preserve ceiling structure, beams, recessed panels, track lights, and AC vents exactly as shown. Do NOT invent chairs, tables, people, windows, or wall furniture on the ceiling. Maintain exact ceiling tone and light color.';
  } else if (faceId === 'down') {
    viewClause = 'Downward-looking FLOOR-ONLY rectilinear view. Strictly preserve floor tiles, grout lines, rugs, furniture bases, and contact shadows exactly as shown. Do NOT alter floor color temperature or add unrelated objects.';
  }

  return `${base}\n${viewClause} ${preserveClause}`;
}

export function buildPatchFixPrompt(userPrompt) {
  const custom = String(userPrompt || '').trim();
  const focus = custom || '自动修复画面中心区域的畸变、物体瑕疵或拼缝痕迹，使材质与结构自然真实。';
  return `${focus}\nStrictly preserve the outer 20% border area, camera perspective, lighting direction, exposure, and color temperature of the input image so the edited view blends seamlessly back into the surrounding 360° panorama. Zero vignette, zero color shift near borders.`;
}

/**
 * Smooth C1 overlap blend weight for a single cubemap face at normalized face coords (nx, ny) in [-1, 1].
 * For faceFovDeg > 90 (halfTan > 1):
 *   - Inside the inner non-overlapping core (|nx| <= 1/halfTan^2): weight = 1.0 (100% pure sharp interior)
 *   - Across the overlap margin (1/halfTan^2 < |nx| < 1): Hermite smoothstep down to 0.0 at |nx| = 1
 *   - Exactly on the 90° cube boundary (|tx| = 1 => |nx| = 1/halfTan): symmetric 50/50 blend between neighbors
 */
export function cubeOverlapAxisWeight(absN, halfTan) {
  if (absN >= 1) return 0;
  if (halfTan <= 1.0001) return 1;
  const inner = 1 / (halfTan * halfTan);
  if (absN <= inner) return 1;
  const span = Math.max(1e-5, 1 - inner);
  const t = clamp((1 - absN) / span, 0, 1, 0);
  return t * t * (3 - 2 * t);
}

/**
 * Bilinear sample an RGBA Uint8ClampedArray/Uint8Array with optional horizontal wrap.
 */
export function sampleBilinearRGBA(data, width, height, u, v, wrapX = true, out = null, outOffset = 0) {
  const uu = wrapX ? ((u % 1) + 1) % 1 : clamp(u, 0, 1, 0);
  const vv = clamp(v, 0, 1, 0);
  const fx = uu * width - 0.5;
  const fy = vv * height - 0.5;
  let x0 = Math.floor(fx);
  let y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  let x1 = x0 + 1;
  let y1 = y0 + 1;

  if (wrapX) {
    x0 = ((x0 % width) + width) % width;
    x1 = ((x1 % width) + width) % width;
  } else {
    x0 = x0 < 0 ? 0 : x0 >= width ? width - 1 : x0;
    x1 = x1 < 0 ? 0 : x1 >= width ? width - 1 : x1;
  }
  y0 = y0 < 0 ? 0 : y0 >= height ? height - 1 : y0;
  y1 = y1 < 0 ? 0 : y1 >= height ? height - 1 : y1;

  const i00 = (y0 * width + x0) * 4;
  const i10 = (y0 * width + x1) * 4;
  const i01 = (y1 * width + x0) * 4;
  const i11 = (y1 * width + x1) * 4;

  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;

  const r = data[i00] * w00 + data[i10] * w10 + data[i01] * w01 + data[i11] * w11;
  const g = data[i00 + 1] * w00 + data[i10 + 1] * w10 + data[i01 + 1] * w01 + data[i11 + 1] * w11;
  const b = data[i00 + 2] * w00 + data[i10 + 2] * w10 + data[i01 + 2] * w01 + data[i11 + 2] * w11;

  if (out) {
    out[outOffset] = r;
    out[outOffset + 1] = g;
    out[outOffset + 2] = b;
    out[outOffset + 3] = 255;
    return out;
  }
  return [r, g, b];
}

/**
 * Extract a rectilinear perspective face from an equirectangular RGBA buffer.
 */
export function extractCubeFaceCPU(srcData, srcW, srcH, face, faceSize, fovDeg = DEFAULT_OVERLAP_FOV_DEG) {
  const halfTan = Math.tan(clamp(fovDeg, 90, 130, DEFAULT_OVERLAP_FOV_DEG) * 0.5 * DEG2RAD);
  const out = new Uint8ClampedArray(faceSize * faceSize * 4);
  const [fx, fy, fz] = face.fwd;
  const [rx, ry, rz] = face.right;
  const [ux, uy, uz] = face.up;
  const invTwoPi = 1 / (Math.PI * 2);
  const invPi = 1 / Math.PI;
  const sample = [0, 0, 0, 255];

  for (let py = 0; py < faceSize; py++) {
    const ny = 1 - ((py + 0.5) / faceSize) * 2;
    const nyT = ny * halfTan;
    for (let px = 0; px < faceSize; px++) {
      const nx = ((px + 0.5) / faceSize) * 2 - 1;
      const nxT = nx * halfTan;
      const dx = fx + nxT * rx + nyT * ux;
      const dy = fy + nxT * ry + nyT * uy;
      const dz = fz + nxT * rz + nyT * uz;
      const invLen = 1 / Math.hypot(dx, dy, dz);
      const dirX = dx * invLen;
      const dirY = dy * invLen;
      const dirZ = dz * invLen;

      const theta = Math.atan2(dirX, dirZ);
      const phi = Math.asin(dirY < -1 ? -1 : dirY > 1 ? 1 : dirY);
      const u = 0.5 + theta * invTwoPi;
      const v = 0.5 - phi * invPi;

      sampleBilinearRGBA(srcData, srcW, srcH, u, v, true, sample, 0);
      const idx = (py * faceSize + px) * 4;
      out[idx] = Math.round(sample[0]);
      out[idx + 1] = Math.round(sample[1]);
      out[idx + 2] = Math.round(sample[2]);
      out[idx + 3] = 255;
    }
  }
  return out;
}

/**
 * Project a 3D unit direction onto a cube face; returns null if outside face FOV.
 */
export function projectDirectionToFace(dx, dy, dz, face, halfTan) {
  const dFwd = dx * face.fwd[0] + dy * face.fwd[1] + dz * face.fwd[2];
  if (dFwd <= 1e-4) return null;
  const tx = (dx * face.right[0] + dy * face.right[1] + dz * face.right[2]) / dFwd;
  const ty = (dx * face.up[0] + dy * face.up[1] + dz * face.up[2]) / dFwd;
  const nx = tx / halfTan;
  const ny = ty / halfTan;
  if (Math.abs(nx) >= 1 || Math.abs(ny) >= 1) return null;
  return {
    u: nx * 0.5 + 0.5,
    v: 0.5 - ny * 0.5,
    nx,
    ny,
    dFwd,
  };
}

/**
 * Solve automatic per-face RGB exposure & white-balance gains across all 12 overlapping
 * cubemap edges so neighboring faces share identical brightness and color temperature.
 *
 * Returns array of 6 RGB gain triplets `[[r,g,b], ...]` normalized around mean 1.0
 * and softly clamped to [minGain, maxGain] to avoid extreme shifts.
 */
export function solveCubeGainCompensation(facesRGBA, fovDeg = DEFAULT_OVERLAP_FOV_DEG, options = {}) {
  const identity = CUBE_FACES.map(() => [1, 1, 1]);
  const halfTan = Math.tan(clamp(fovDeg, 90, 130, DEFAULT_OVERLAP_FOV_DEG) * 0.5 * DEG2RAD);
  if (!Array.isArray(facesRGBA) || facesRGBA.length !== 6 || halfTan <= 1.01) {
    return identity;
  }

  const samplesAlongEdge = options.samplesAlongEdge ?? 28;
  const samplesAcrossEdge = options.samplesAcrossEdge ?? 7;
  const minGain = options.minGain ?? 0.8;
  const maxGain = options.maxGain ?? 1.25;
  const sigmaN = options.sigmaN ?? 10; // overlap data term weight
  const sigmaG = options.sigmaG ?? 0.35; // gentle prior toward gain = 1.0

  // Collect paired channel intensity statistics for each of the 12 cube edges
  const pairStats = [];
  const margin = Math.min(0.95, halfTan - 1);
  const sampleA = [0, 0, 0, 255];
  const sampleB = [0, 0, 0, 255];

  for (const [idxA, idxB] of CUBE_EDGE_PAIRS) {
    const fA = CUBE_FACES[idxA];
    const fB = CUBE_FACES[idxB];
    const imgA = facesRGBA[idxA];
    const imgB = facesRGBA[idxB];
    if (!imgA || !imgB) continue;

    // Edge runs along the direction orthogonal to both face normals: axis = fA.fwd x fB.fwd
    const ax = fA.fwd[1] * fB.fwd[2] - fA.fwd[2] * fB.fwd[1];
    const ay = fA.fwd[2] * fB.fwd[0] - fA.fwd[0] * fB.fwd[2];
    const az = fA.fwd[0] * fB.fwd[1] - fA.fwd[1] * fB.fwd[0];

    const sumA = [0, 0, 0];
    const sumB = [0, 0, 0];
    let count = 0;

    for (let s = 0; s < samplesAlongEdge; s++) {
      // Sample within [-0.82, +0.82] along the cube edge to stay clear of extreme 3-way corners
      const along = -0.82 + (1.64 * (s + 0.5)) / samplesAlongEdge;
      for (let t = 0; t < samplesAcrossEdge; t++) {
        // Sweep across the overlap band around the 45° diagonal between fA.fwd and fB.fwd
        const across = -0.78 * margin + (1.56 * margin * (t + 0.5)) / samplesAcrossEdge;
        const wA = 1 - across * 0.5;
        const wB = 1 + across * 0.5;
        const dx = fA.fwd[0] * wA + fB.fwd[0] * wB + ax * along;
        const dy = fA.fwd[1] * wA + fB.fwd[1] * wB + ay * along;
        const dz = fA.fwd[2] * wA + fB.fwd[2] * wB + az * along;
        const len = Math.hypot(dx, dy, dz);
        if (len < 1e-6) continue;
        const ux = dx / len;
        const uy = dy / len;
        const uz = dz / len;

        const pA = projectDirectionToFace(ux, uy, uz, fA, halfTan);
        const pB = projectDirectionToFace(ux, uy, uz, fB, halfTan);
        if (!pA || !pB) continue;

        sampleBilinearRGBA(imgA.data, imgA.width, imgA.height, pA.u, pA.v, false, sampleA, 0);
        sampleBilinearRGBA(imgB.data, imgB.width, imgB.height, pB.u, pB.v, false, sampleB, 0);

        // Skip blown-out highlights or crushed blacks so sun/lamps don't bias global gain
        const lumA = 0.299 * sampleA[0] + 0.587 * sampleA[1] + 0.114 * sampleA[2];
        const lumB = 0.299 * sampleB[0] + 0.587 * sampleB[1] + 0.114 * sampleB[2];
        if (lumA < 10 || lumA > 246 || lumB < 10 || lumB > 246) continue;

        sumA[0] += sampleA[0];
        sumA[1] += sampleA[1];
        sumA[2] += sampleA[2];
        sumB[0] += sampleB[0];
        sumB[1] += sampleB[1];
        sumB[2] += sampleB[2];
        count += 1;
      }
    }

    if (count >= 12) {
      pairStats.push({
        i: idxA,
        j: idxB,
        count,
        meanA: [sumA[0] / count, sumA[1] / count, sumA[2] / count],
        meanB: [sumB[0] / count, sumB[1] / count, sumB[2] / count],
      });
    }
  }

  if (!pairStats.length) return identity;

  // Solve Brown & Lowe global gain compensation per channel via damped Gauss-Seidel:
  // minimize sum_{(i,j)} w_ij * (g_i * I_ij - g_j * I_ji)^2 + prior * sum_i (g_i - 1)^2
  const gains = CUBE_FACES.map(() => [1, 1, 1]);
  const invSigmaN2 = 1 / (sigmaN * sigmaN);
  const invSigmaG2 = 1 / (sigmaG * sigmaG);

  for (let ch = 0; ch < 3; ch++) {
    const g = [1, 1, 1, 1, 1, 1];
    for (let iter = 0; iter < 30; iter++) {
      for (let i = 0; i < 6; i++) {
        let num = invSigmaG2;
        let den = invSigmaG2;
        for (const edge of pairStats) {
          if (edge.i === i) {
            const w = edge.count * invSigmaN2;
            const iSelf = edge.meanA[ch];
            const iOther = edge.meanB[ch];
            num += w * iSelf * iOther * g[edge.j];
            den += w * iSelf * iSelf;
          } else if (edge.j === i) {
            const w = edge.count * invSigmaN2;
            const iSelf = edge.meanB[ch];
            const iOther = edge.meanA[ch];
            num += w * iSelf * iOther * g[edge.i];
            den += w * iSelf * iSelf;
          }
        }
        if (den > 1e-8) {
          g[i] = clamp(num / den, minGain, maxGain, 1);
        }
      }
      // Keep geometric mean gain anchored at 1.0 so overall panorama exposure never drifts
      const mean = (g[0] + g[1] + g[2] + g[3] + g[4] + g[5]) / 6;
      if (mean > 1e-4) {
        for (let i = 0; i < 6; i++) g[i] = clamp(g[i] / mean, minGain, maxGain, 1);
      }
    }
    for (let i = 0; i < 6; i++) {
      gains[i][ch] = Number(g[i].toFixed(4));
    }
  }
  return gains;
}

/**
 * Highlight-preserving gain application: linear in shadows/midtones, softly rolls off
 * near 255 to prevent harsh clipping on bright windows or lamps.
 */
export function applySoftGain(value, gain) {
  if (Math.abs(gain - 1) < 1e-4) return value;
  const x = value / 255;
  if (gain <= 1) return clamp(x * gain, 0, 1, x) * 255;
  // Soft shoulder roll-off above 0.75
  const linear = x * gain;
  const shoulder = 1 - Math.pow(1 - x, gain);
  const blend = clamp((x - 0.65) / 0.35, 0, 1, 0);
  const t = blend * blend * (3 - 2 * blend);
  return clamp(linear * (1 - t) + shoulder * t, 0, 1, x) * 255;
}

/**
 * Stitch 6 cubemap RGBA faces (with overlap FOV & optional RGB gains) into an
 * equirectangular RGBA buffer on CPU. Used directly in Node unit tests and as a
 * guaranteed fallback when WebGL2 is unavailable.
 */
export function stitchCubeFacesToEquirectCPU(facesRGBA, outW, outH, fovDeg = DEFAULT_OVERLAP_FOV_DEG, gains = null) {
  const halfTan = Math.tan(clamp(fovDeg, 90, 130, DEFAULT_OVERLAP_FOV_DEG) * 0.5 * DEG2RAD);
  const useBlend = halfTan > 1.001;
  const effectiveGains = gains || CUBE_FACES.map(() => [1, 1, 1]);
  const out = new Uint8ClampedArray(outW * outH * 4);
  const sample = [0, 0, 0, 255];

  for (let ey = 0; ey < outH; ey++) {
    const v = (ey + 0.5) / outH;
    const phi = (0.5 - v) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let ex = 0; ex < outW; ex++) {
      const u = (ex + 0.5) / outW;
      const theta = (u - 0.5) * Math.PI * 2;
      const dx = Math.sin(theta) * cosPhi;
      const dy = sinPhi;
      const dz = Math.cos(theta) * cosPhi;

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;
      let bestFaceIdx = -1;
      let bestDFwd = -Infinity;
      let bestProj = null;

      for (let i = 0; i < 6; i++) {
        const face = CUBE_FACES[i];
        const proj = projectDirectionToFace(dx, dy, dz, face, halfTan);
        if (!proj) continue;
        if (proj.dFwd > bestDFwd) {
          bestDFwd = proj.dFwd;
          bestFaceIdx = i;
          bestProj = proj;
        }
        if (!useBlend) continue;
        const wx = cubeOverlapAxisWeight(Math.abs(proj.nx), halfTan);
        const wy = cubeOverlapAxisWeight(Math.abs(proj.ny), halfTan);
        const w = wx * wy;
        if (w <= 1e-6) continue;
        const img = facesRGBA[i];
        sampleBilinearRGBA(img.data, img.width, img.height, proj.u, proj.v, false, sample, 0);
        const gi = effectiveGains[i];
        rSum += applySoftGain(sample[0], gi[0]) * w;
        gSum += applySoftGain(sample[1], gi[1]) * w;
        bSum += applySoftGain(sample[2], gi[2]) * w;
        wSum += w;
      }

      const idx = (ey * outW + ex) * 4;
      if (wSum > 1e-6) {
        out[idx] = Math.round(rSum / wSum);
        out[idx + 1] = Math.round(gSum / wSum);
        out[idx + 2] = Math.round(bSum / wSum);
      } else if (bestFaceIdx >= 0 && bestProj) {
        const img = facesRGBA[bestFaceIdx];
        sampleBilinearRGBA(img.data, img.width, img.height, bestProj.u, bestProj.v, false, sample, 0);
        const gi = effectiveGains[bestFaceIdx];
        out[idx] = Math.round(applySoftGain(sample[0], gi[0]));
        out[idx + 1] = Math.round(applySoftGain(sample[1], gi[1]));
        out[idx + 2] = Math.round(applySoftGain(sample[2], gi[2]));
      }
      out[idx + 3] = 255;
    }
  }
  return out;
}

/**
 * Compute border RGB gain to match a locally AI-edited perspective patch to the
 * original captured perspective view before feather-blending back into the panorama.
 */
export function computePatchBorderGain(origRGBA, patchRGBA, borderFrac = 0.14) {
  if (!origRGBA || !patchRGBA) return [1, 1, 1];
  const w = origRGBA.width;
  const h = origRGBA.height;
  const pW = patchRGBA.width;
  const pH = patchRGBA.height;
  const sumOrig = [0, 0, 0];
  const sumPatch = [0, 0, 0];
  let count = 0;
  const step = Math.max(1, Math.floor(Math.min(w, h) / 64));
  const sample = [0, 0, 0, 255];

  for (let y = 0; y < h; y += step) {
    const ny = Math.abs(((y + 0.5) / h) * 2 - 1);
    for (let x = 0; x < w; x += step) {
      const nx = Math.abs(((x + 0.5) / w) * 2 - 1);
      const edge = Math.max(nx, ny);
      if (edge < 1 - borderFrac * 2 || edge > 0.98) continue;
      const oi = (y * w + x) * 4;
      const or = origRGBA.data[oi];
      const og = origRGBA.data[oi + 1];
      const ob = origRGBA.data[oi + 2];
      sampleBilinearRGBA(patchRGBA.data, pW, pH, (x + 0.5) / w, (y + 0.5) / h, false, sample, 0);
      const lumO = 0.299 * or + 0.587 * og + 0.114 * ob;
      const lumP = 0.299 * sample[0] + 0.587 * sample[1] + 0.114 * sample[2];
      if (lumO < 10 || lumO > 246 || lumP < 10 || lumP > 246) continue;
      sumOrig[0] += or;
      sumOrig[1] += og;
      sumOrig[2] += ob;
      sumPatch[0] += sample[0];
      sumPatch[1] += sample[1];
      sumPatch[2] += sample[2];
      count += 1;
    }
  }
  if (count < 16) return [1, 1, 1];
  return [0, 1, 2].map((ch) => {
    const ratio = sumPatch[ch] > 1 ? sumOrig[ch] / sumPatch[ch] : 1;
    return Number(clamp(ratio, 0.78, 1.28, 1).toFixed(4));
  });
}

/**
 * Blend a locally AI-edited rectilinear perspective patch back onto an equirectangular
 * RGBA buffer using the exact camera `(yaw, pitch, fov, aspect)` and an elliptical
 * cosine-squared feather mask so the borders vanish invisibly.
 */
export function blendPatchIntoEquirectCPU(baseRGBA, patchRGBA, camera, gain = [1, 1, 1], featherStart = 0.62) {
  const outW = baseRGBA.width;
  const outH = baseRGBA.height;
  const out = new Uint8ClampedArray(baseRGBA.data);
  const basis = cameraBasisFromAngles(camera.yaw, camera.pitch);
  const halfH = Math.tan(clamp(camera.fov, 20, 125, 72) * 0.5 * DEG2RAD);
  const aspect = Math.max(0.25, Math.min(4, Number(camera.aspect) || 1));
  const halfW = halfH * aspect;
  const sample = [0, 0, 0, 255];

  for (let ey = 0; ey < outH; ey++) {
    const v = (ey + 0.5) / outH;
    const phi = (0.5 - v) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let ex = 0; ex < outW; ex++) {
      const u = (ex + 0.5) / outW;
      const theta = (u - 0.5) * Math.PI * 2;
      const dx = Math.sin(theta) * cosPhi;
      const dy = sinPhi;
      const dz = Math.cos(theta) * cosPhi;

      const dFwd = dx * basis.fwd[0] + dy * basis.fwd[1] + dz * basis.fwd[2];
      if (dFwd <= 1e-4) continue;
      const nx = (dx * basis.right[0] + dy * basis.right[1] + dz * basis.right[2]) / (dFwd * halfW);
      const ny = (dx * basis.up[0] + dy * basis.up[1] + dz * basis.up[2]) / (dFwd * halfH);
      if (Math.abs(nx) >= 1 || Math.abs(ny) >= 1) continue;

      // Smooth super-elliptical feather mask (1 in center, 0 at border)
      const radial = Math.hypot(nx, ny);
      const boxEdge = Math.max(Math.abs(nx), Math.abs(ny));
      const d = Math.max(boxEdge, radial * 0.92);
      if (d >= 1) continue;
      let alpha = 1;
      if (d > featherStart) {
        const t = clamp((1 - d) / Math.max(0.05, 1 - featherStart), 0, 1, 0);
        alpha = t * t * (3 - 2 * t);
      }
      if (alpha <= 1e-4) continue;

      const pu = nx * 0.5 + 0.5;
      const pv = 0.5 - ny * 0.5;
      sampleBilinearRGBA(patchRGBA.data, patchRGBA.width, patchRGBA.height, pu, pv, false, sample, 0);
      const pr = applySoftGain(sample[0], gain[0]);
      const pg = applySoftGain(sample[1], gain[1]);
      const pb = applySoftGain(sample[2], gain[2]);

      const idx = (ey * outW + ex) * 4;
      const invA = 1 - alpha;
      out[idx] = Math.round(out[idx] * invA + pr * alpha);
      out[idx + 1] = Math.round(out[idx + 1] * invA + pg * alpha);
      out[idx + 2] = Math.round(out[idx + 2] * invA + pb * alpha);
    }
  }
  return out;
}

/**
 * Measure maximum & mean RGB seam discontinuity across the ±180° left-right wrap
 * of an equirectangular image (for automated quality tests).
 */
export function measureWrapSeamError(data, width, height) {
  let sumAbs = 0;
  let maxAbs = 0;
  let count = 0;
  for (let y = 0; y < height; y++) {
    const leftIdx = (y * width + 0) * 4;
    const rightIdx = (y * width + (width - 1)) * 4;
    for (let ch = 0; ch < 3; ch++) {
      const diff = Math.abs(data[leftIdx + ch] - data[rightIdx + ch]);
      sumAbs += diff;
      if (diff > maxAbs) maxAbs = diff;
      count += 1;
    }
  }
  return { meanAbs: count ? sumAbs / count : 0, maxAbs };
}
