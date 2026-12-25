import assert from 'node:assert/strict';
import {
  clampCameraToGeometry,
  computeEffectiveGeometry,
  createDefaultState,
  detectPanoramaSpec,
  formatDirectionLabel,
  normalizeState,
  normalizeYaw,
  parseGPanoXmp,
  resolveExportDimensions,
  uvToCameraAngles,
} from '../plugins/panorama-viewer/shared/panorama-math.js';

// 1. Standard 2:1 360°×180° rendered panorama (e.g., 8K equirectangular)
{
  const spec = detectPanoramaSpec(8192, 4096, null);
  assert.equal(spec.suggestedMode, 'equirectangular');
  assert.equal(spec.isStandard360, true);
  assert.equal(spec.spanHDeg, 360);
  assert.equal(spec.spanVDeg, 180);
  assert.equal(spec.wrapX, true);
  assert.equal(spec.recommendedFov, 75);
}

// 2. Wide smartphone panorama (2000×548, ratio 3.65:1 — matches real phone sample)
{
  const spec = detectPanoramaSpec(2000, 548, null);
  assert.equal(spec.suggestedMode, 'cylindrical');
  assert.equal(spec.isStandard360, false);
  assert.equal(spec.wrapX, false);
  assert.ok(spec.spanHDeg >= 200 && spec.spanHDeg <= 225, `unexpected spanHDeg: ${spec.spanHDeg}`);
  assert.ok(spec.spanVDeg >= 48 && spec.spanVDeg <= 60, `unexpected spanVDeg: ${spec.spanVDeg}`);
  assert.ok(spec.recommendedFov >= 42 && spec.recommendedFov <= 54, `unexpected fov: ${spec.recommendedFov}`);

  // Cylindrical edge-aligned camera bounds
  const geom = computeEffectiveGeometry({
    mode: 'cylindrical',
    imageWidth: 2000,
    imageHeight: 548,
    viewportAspect: 16 / 9,
    fovDeg: spec.recommendedFov,
  });
  assert.equal(geom.wrapX, false);
  assert.ok(geom.maxYawDeg > 40 && geom.maxYawDeg < geom.spanHDeg / 2);
  const clamped = clampCameraToGeometry({ yaw: 160, pitch: 40, fov: spec.recommendedFov }, geom);
  assert.equal(clamped.yaw, geom.maxYawDeg);
  assert.equal(clamped.pitch, geom.maxPitchDeg);
}

// 3. Full 360° cylindrical strip (e.g. 6000×900)
{
  const spec = detectPanoramaSpec(6000, 900, null);
  assert.equal(spec.suggestedMode, 'cylindrical');
  assert.equal(spec.spanHDeg, 360);
  assert.equal(spec.wrapX, true);
}

// 4. XMP GPano parsing (attribute syntax & element syntax)
{
  const xmpAttr = new TextEncoder().encode(
    'binary-prefix<x:xmpmeta><rdf:RDF><rdf:Description GPano:UsePanoramaViewer="True" GPano:ProjectionType="equirectangular" GPano:FullPanoWidthPixels="10000" GPano:FullPanoHeightPixels="5000" GPano:CroppedAreaImageWidthPixels="5000" GPano:CroppedAreaImageHeightPixels="1800" GPano:InitialViewHeadingDegrees="35" /></rdf:RDF></x:xmpmeta>',
  );
  const gpano = parseGPanoXmp(xmpAttr);
  assert.ok(gpano);
  assert.equal(gpano.usePanoramaViewer, true);
  assert.equal(gpano.projectionType, 'equirectangular');
  assert.equal(gpano.fullWidth, 10000);
  assert.equal(gpano.croppedWidth, 5000);
  assert.equal(gpano.initialHeading, 35);

  const spec = detectPanoramaSpec(5000, 1800, gpano);
  assert.equal(spec.suggestedMode, 'cylindrical');
  assert.equal(spec.spanHDeg, 180);
  assert.equal(spec.wrapX, false);

  const xmpElem = new TextEncoder().encode(
    '<x:xmpmeta><GPano:ProjectionType>equirectangular</GPano:ProjectionType><GPano:FullPanoWidthPixels>8000</GPano:FullPanoWidthPixels><GPano:FullPanoHeightPixels>4000</GPano:FullPanoHeightPixels><GPano:CroppedAreaImageWidthPixels>8000</GPano:CroppedAreaImageWidthPixels><GPano:CroppedAreaImageHeightPixels>4000</GPano:CroppedAreaImageHeightPixels></x:xmpmeta>',
  );
  const full = parseGPanoXmp(xmpElem);
  assert.ok(full);
  const fullSpec = detectPanoramaSpec(8000, 4000, full);
  assert.equal(fullSpec.suggestedMode, 'equirectangular');
  assert.equal(fullSpec.isStandard360, true);
  assert.equal(fullSpec.wrapX, true);
}

// 5. Yaw normalization, flat-to-angle mapping, export dimensions & state normalization
{
  assert.equal(normalizeYaw(180), 180);
  assert.equal(normalizeYaw(-180), 180);
  assert.equal(normalizeYaw(270), -90);
  assert.equal(normalizeYaw(-270), 90);
  assert.equal(formatDirectionLabel(180, true), '背面接缝');
  assert.equal(formatDirectionLabel(0, true), '正前');

  const centerAngles = uvToCameraAngles(0.5, 0.5, 'equirectangular', 4096, 2048);
  assert.equal(centerAngles.yaw, 0);
  assert.equal(centerAngles.pitch, 0);

  const rightAngles = uvToCameraAngles(0.75, 0.5, 'equirectangular', 4096, 2048);
  assert.equal(rightAngles.yaw, 90);

  const d169 = resolveExportDimensions('16:9', 640, 400);
  assert.deepEqual({ w: d169.width, h: d169.height }, { w: 1920, h: 1080 });

  const dVp = resolveExportDimensions('viewport', 800, 400);
  assert.deepEqual({ w: dVp.width, h: dVp.height }, { w: 1920, h: 960 });

  const st = normalizeState({ mode: 'invalid', yaw: 540, pitch: 200, fov: 5, spanHDeg: 999 });
  assert.equal(st.mode, createDefaultState().mode);
  assert.equal(st.yaw, 180);
  assert.equal(st.pitch, 89);
  assert.equal(st.fov, 20);
  assert.equal(st.spanHDeg, 360);
}

console.log('PASS panorama-viewer math & GPano tests');
