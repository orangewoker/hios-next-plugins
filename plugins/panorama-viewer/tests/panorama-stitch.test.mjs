import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUBE_FACES,
  DEFAULT_OVERLAP_FOV_DEG,
  blendPatchIntoEquirectCPU,
  buildCubeFacePrompt,
  buildGlobalPanoramaPrompt,
  buildPatchFixPrompt,
  computePatchBorderGain,
  cubeOverlapAxisWeight,
  extractCubeFaceCPU,
  measureWrapSeamError,
  resolutionConfig,
  solveCubeGainCompensation,
  stitchCubeFacesToEquirectCPU,
} from '../shared/panorama-stitch.js';
import { createDefaultState, normalizeState } from '../shared/panorama-math.js';

/**
 * Generate a smooth, richly structured synthetic 360° equirectangular panorama
 * where every spherical direction (x, y, z) has a deterministic, C-infinity RGB color.
 */
function makeSyntheticEquirect(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const phi = (0.5 - v) * Math.PI;
    const sp = Math.sin(phi);
    const cp = Math.cos(phi);
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const theta = (u - 0.5) * Math.PI * 2;
      const dx = Math.sin(theta) * cp;
      const dy = sp;
      const dz = Math.cos(theta) * cp;
      const idx = (y * width + x) * 4;
      // Smooth directional pattern spanning all 6 faces with distinct RGB signatures
      data[idx] = Math.round(128 + 65 * dx + 25 * Math.cos(theta * 3) * cp);
      data[idx + 1] = Math.round(128 + 65 * dy + 20 * Math.sin(theta * 2) * cp);
      data[idx + 2] = Math.round(128 + 65 * dz + 20 * Math.sin(phi * 4));
      data[idx + 3] = 255;
    }
  }
  return { data, width, height };
}

function measureDiff(a, b) {
  assert.equal(a.length, b.length);
  let sum = 0;
  let max = 0;
  let count = 0;
  for (let i = 0; i < a.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(a[i + c] - b[i + c]);
      sum += d;
      if (d > max) max = d;
      count++;
    }
  }
  return { mean: sum / count, max };
}

test('6 cubemap faces form right-handed orthonormal bases and overlap weights vanish cleanly at borders', () => {
  for (const face of CUBE_FACES) {
    const [fx, fy, fz] = face.fwd;
    const [rx, ry, rz] = face.right;
    const [ux, uy, uz] = face.up;
    assert.ok(Math.abs(Math.hypot(fx, fy, fz) - 1) < 1e-6, face.id);
    assert.ok(Math.abs(Math.hypot(rx, ry, rz) - 1) < 1e-6, face.id);
    assert.ok(Math.abs(Math.hypot(ux, uy, uz) - 1) < 1e-6, face.id);
    // Orthogonality
    assert.ok(Math.abs(fx * rx + fy * ry + fz * rz) < 1e-6, face.id);
    assert.ok(Math.abs(fx * ux + fy * uy + fz * uz) < 1e-6, face.id);
    assert.ok(Math.abs(rx * ux + ry * uy + rz * uz) < 1e-6, face.id);
    // right x up === fwd (consistent screen orientation with panorama-gl.js)
    const cx = ry * uz - rz * uy;
    const cy = rz * ux - rx * uz;
    const cz = rx * uy - ry * ux;
    assert.ok(Math.hypot(cx - fx, cy - fy, cz - fz) < 1e-6, `${face.id} orientation`);
  }

  const halfTan = Math.tan((DEFAULT_OVERLAP_FOV_DEG * 0.5 * Math.PI) / 180);
  assert.equal(cubeOverlapAxisWeight(0, halfTan), 1);
  assert.equal(cubeOverlapAxisWeight(1 / (halfTan * halfTan) - 0.01, halfTan), 1);
  assert.equal(cubeOverlapAxisWeight(1, halfTan), 0);
  const wEdge = cubeOverlapAxisWeight(1 / halfTan, halfTan);
  assert.ok(wEdge > 0.25 && wEdge < 0.75, `expected smooth mid weight at cube edge, got ${wEdge}`);
});

test('equirect -> 6 overlapping faces -> equirect round-trip preserves geometry, orientation, and seamless wrap', () => {
  const src = makeSyntheticEquirect(256, 128);
  const faces = CUBE_FACES.map((face) => ({
    data: extractCubeFaceCPU(src.data, src.width, src.height, face, 128, DEFAULT_OVERLAP_FOV_DEG),
    width: 128,
    height: 128,
  }));
  const stitched = stitchCubeFacesToEquirectCPU(faces, src.width, src.height, DEFAULT_OVERLAP_FOV_DEG);
  const diff = measureDiff(src.data, stitched);
  assert.ok(diff.mean < 1.2, `round-trip mean error too high: ${diff.mean}`);
  assert.ok(diff.max < 8, `round-trip max error too high: ${diff.max}`);

  const seam = measureWrapSeamError(stitched, src.width, src.height);
  assert.ok(seam.meanAbs < 2.0, `±180° wrap seam discontinuity too high: ${seam.meanAbs}`);
});

test('automatic cross-edge RGB gain compensation dramatically reduces exposure & white-balance seams', () => {
  const src = makeSyntheticEquirect(256, 128);
  const faces = CUBE_FACES.map((face) => ({
    data: extractCubeFaceCPU(src.data, src.width, src.height, face, 128, DEFAULT_OVERLAP_FOV_DEG),
    width: 128,
    height: 128,
  }));

  // Simulate independent AI exposure/color drift on Right (+16% warm) and Left (-14% cool)
  const scaleFace = (faceImg, mr, mg, mb) => {
    const out = new Uint8ClampedArray(faceImg.data.length);
    for (let i = 0; i < out.length; i += 4) {
      out[i] = Math.min(255, Math.round(faceImg.data[i] * mr));
      out[i + 1] = Math.min(255, Math.round(faceImg.data[i + 1] * mg));
      out[i + 2] = Math.min(255, Math.round(faceImg.data[i + 2] * mb));
      out[i + 3] = 255;
    }
    return { data: out, width: faceImg.width, height: faceImg.height };
  };
  const drifted = faces.map((f, idx) =>
    idx === 1 ? scaleFace(f, 1.16, 1.09, 0.91) : idx === 3 ? scaleFace(f, 0.87, 0.92, 1.1) : f,
  );

  const gains = solveCubeGainCompensation(drifted, DEFAULT_OVERLAP_FOV_DEG);
  // Right face (idx 1) was too bright/red and weak blue -> gain R < 1, gain B > 1
  assert.ok(gains[1][0] < 0.94, `expected Right R gain < 0.94, got ${gains[1][0]}`);
  assert.ok(gains[1][2] > 1.05, `expected Right B gain > 1.05, got ${gains[1][2]}`);
  // Left face (idx 3) was too dark/red and strong blue -> gain R > 1, gain B < 1
  assert.ok(gains[3][0] > 1.07, `expected Left R gain > 1.07, got ${gains[3][0]}`);
  assert.ok(gains[3][2] < 0.96, `expected Left B gain < 0.96, got ${gains[3][2]}`);

  const rawStitch = stitchCubeFacesToEquirectCPU(drifted, src.width, src.height, DEFAULT_OVERLAP_FOV_DEG);
  const balancedStitch = stitchCubeFacesToEquirectCPU(drifted, src.width, src.height, DEFAULT_OVERLAP_FOV_DEG, gains);
  const errRaw = measureDiff(src.data, rawStitch);
  const errBal = measureDiff(src.data, balancedStitch);
  assert.ok(errBal.mean < errRaw.mean * 0.45, `gain compensation should cut error >55%: raw=${errRaw.mean.toFixed(2)}, bal=${errBal.mean.toFixed(2)}`);
});

test('local perspective patch-back matches border tone and seamlessly blends only the targeted view', () => {
  const src = makeSyntheticEquirect(256, 128);
  const cam = { yaw: 0, pitch: 0, fov: 72, aspect: 1 };
  const origPatch = {
    data: extractCubeFaceCPU(src.data, src.width, src.height, CUBE_FACES[0], 96, cam.fov),
    width: 96,
    height: 96,
  };
  // Simulate an AI patch that is 15% brighter overall plus a bold center edit
  const editedData = new Uint8ClampedArray(origPatch.data.length);
  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 96; x++) {
      const i = (y * 96 + x) * 4;
      const dist = Math.hypot((x - 48) / 48, (y - 48) / 48);
      if (dist < 0.22) {
        editedData[i] = 240;
        editedData[i + 1] = 60;
        editedData[i + 2] = 60;
      } else {
        editedData[i] = Math.min(255, Math.round(origPatch.data[i] * 1.15));
        editedData[i + 1] = Math.min(255, Math.round(origPatch.data[i + 1] * 1.15));
        editedData[i + 2] = Math.min(255, Math.round(origPatch.data[i + 2] * 1.15));
      }
      editedData[i + 3] = 255;
    }
  }
  const editedPatch = { data: editedData, width: 96, height: 96 };
  const gain = computePatchBorderGain(origPatch, editedPatch);
  assert.ok(gain[0] < 0.92 && gain[1] < 0.92 && gain[2] < 0.92, `expected border gain ~0.87, got ${gain}`);

  const merged = blendPatchIntoEquirectCPU(src, editedPatch, cam, gain);
  // Center of front view (u=0.5, v=0.5) should reflect the red center edit
  const centerIdx = (64 * 256 + 128) * 4;
  assert.ok(merged[centerIdx] > 180 && merged[centerIdx + 1] < 80, 'center patch edit should appear in panorama');
  // Back of panorama (u=0.0, v=0.5) must be 100% untouched
  const backIdx = (64 * 256 + 0) * 4;
  assert.equal(merged[backIdx], src.data[backIdx]);
  assert.equal(merged[backIdx + 1], src.data[backIdx + 1]);
  assert.equal(merged[backIdx + 2], src.data[backIdx + 2]);
});

test('prompts, resolution presets, and normalized state stay safe and consistent', () => {
  assert.equal(resolutionConfig('4k').outWidth, 4096);
  assert.equal(resolutionConfig('8k').outWidth, 8192);
  assert.match(buildCubeFacePrompt('up', '室内自然光'), /CEILING-ONLY/);
  assert.match(buildCubeFacePrompt('down', '室内自然光'), /FLOOR-ONLY/);
  assert.match(buildGlobalPanoramaPrompt(''), /360-degree equirectangular/);
  assert.match(buildPatchFixPrompt(''), /outer 20% border/);

  const s = normalizeState({
    ...createDefaultState(),
    aiMode: 'upscale',
    aiResolution: '4k',
    aiResultUrl: 'hios-asset://local/test.jpg',
    aiResultMeta: { width: 4096, height: 2048, resolution: '4k', faces: [{ id: 'front', url: 'hios-asset://local/f.jpg' }] },
  });
  assert.equal(s.aiMode, 'upscale');
  assert.equal(s.aiResolution, '4k');
  assert.equal(s.aiResultMeta.faces.length, 1);
});
