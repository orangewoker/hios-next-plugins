import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  PCFShadowMap,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from './three.bundle.js';
import { buildInteriorBox, buildPortraitBust, buildProductStage } from './models.js';
import { clamp, lightColorHex } from '../shared/compiler.js';

const MAX_LIGHTS = 3;
const LIGHT_DISTANCE = 6.5;

/**
 * Convert studio azimuth/elevation degrees to Three.js world vector.
 * Camera faces -Z from +Z:
 *   azimuth = 0°   => front (+Z)
 *   azimuth = -90° => viewer's left (-X)
 *   azimuth = +90° => viewer's right (+X)
 *   azimuth = 180° => behind subject (-Z)
 *   elevation > 0° => above horizon (+Y)
 */
export function sphericalToVector(azimuthDeg, elevationDeg, radius = LIGHT_DISTANCE) {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return new Vector3(
    radius * Math.sin(az) * cosEl,
    radius * Math.sin(el),
    radius * Math.cos(az) * cosEl,
  );
}

/**
 * On-demand physically-grounded Three.js relighting viewport.
 * Renders ONLY when requested (zero permanent idle requestAnimationFrame loop).
 */
export class RelightScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.disposed = false;
    this.rafId = 0;
    this.currentSubject = '';
    this.lastState = null;

    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    this.scene = new Scene();
    this.scene.background = new Color(0x23262d);

    this.camera = new PerspectiveCamera(28, 1, 0.1, 50);
    this.target = new Vector3(0, 0.08, 0);

    // Build subject cache lazily for instant switching
    this.subjectRoot = new Group();
    this.scene.add(this.subjectRoot);
    this.subjects = new Map();

    // Physical ambient / directional bounce floor (controlled conservatively by state.ambient)
    this.ambientLight = new AmbientLight(0x9fb0c7, 0.08);
    this.hemiLight = new HemisphereLight(0xcdd8e8, 0x2c2926, 0.16);
    this.scene.add(this.ambientLight, this.hemiLight);

    // Pre-allocate 3 physical light rigs (each has 1 main shadow-casting directional + 2 angular area-wrap twins)
    this.rigs = [];
    for (let i = 0; i < MAX_LIGHTS; i++) {
      const main = new DirectionalLight(0xffffff, 0);
      main.castShadow = true;
      main.shadow.mapSize.set(2048, 2048);
      main.shadow.camera.near = 1.0;
      main.shadow.camera.far = 16.0;
      const d = 2.6;
      main.shadow.camera.left = -d;
      main.shadow.camera.right = d;
      main.shadow.camera.top = d;
      main.shadow.camera.bottom = -d;
      main.shadow.bias = -0.00045;
      main.shadow.normalBias = 0.018;
      main.shadow.radius = 3.0;
      main.target.position.set(0, 0, 0);

      // Softbox angular wrap lights (simulate finite angular emitter size wrapping across terminator)
      const wrapA = new DirectionalLight(0xffffff, 0);
      const wrapB = new DirectionalLight(0xffffff, 0);
      wrapA.castShadow = false;
      wrapB.castShadow = false;
      wrapA.target.position.set(0, 0, 0);
      wrapB.target.position.set(0, 0, 0);

      this.scene.add(main, main.target, wrapA, wrapA.target, wrapB, wrapB.target);
      this.rigs.push({ main, wrapA, wrapB });
    }

    this.resize();
  }

  getSubjectMesh(subjectId) {
    if (!this.subjects.has(subjectId)) {
      let mesh;
      if (subjectId === 'product') mesh = buildProductStage();
      else if (subjectId === 'interior') mesh = buildInteriorBox();
      else mesh = buildPortraitBust();
      this.subjects.set(subjectId, mesh);
    }
    return this.subjects.get(subjectId);
  }

  setSubject(subjectId) {
    const id = subjectId === 'product' || subjectId === 'interior' ? subjectId : 'portrait';
    if (this.currentSubject === id) return;
    this.currentSubject = id;
    while (this.subjectRoot.children.length) this.subjectRoot.remove(this.subjectRoot.children[0]);
    this.subjectRoot.add(this.getSubjectMesh(id));

    // Calibrate default camera framing per subject
    if (id === 'product') this.target.set(0, -0.05, 0);
    else if (id === 'interior') this.target.set(0, -0.08, -0.06);
    else this.target.set(0, 0.14, 0);
  }

  setBackdropTheme(themeMode) {
    // Keep neutral studio dark-slate in dark mode and refined architectural warm-slate in light mode
    // so shadows and highlights ALWAYS remain legible and calibrated.
    const hex = themeMode === 'light' ? 0x333741 : 0x22252c;
    this.scene.background = new Color(hex);
    this.requestRender();
  }

  applyState(state) {
    this.lastState = state;
    this.setSubject(state.subject);

    // Update camera orbit (portrait uses 85mm-equivalent framing distance)
    const baseDist = state.subject === 'interior' ? 6.6 : state.subject === 'product' ? 5.6 : 5.45;
    const dist = baseDist / clamp(state.cameraZoom ?? 1, 0.65, 1.8, 1);
    const yawDeg = state.subject === 'interior' && state.cameraYaw === 0 ? 18 : (state.cameraYaw || 0);
    const pitchDeg = state.subject === 'interior' && state.cameraPitch === 4 ? 14 : (state.cameraPitch ?? 4);
    const camPos = sphericalToVector(yawDeg, pitchDeg, dist);
    this.camera.position.copy(camPos).add(this.target);
    this.camera.lookAt(this.target);

    // Physical environmental diffuse bounce floor (kept honest: 0% => true studio black shadows)
    const ambNorm = clamp(state.ambient, 0, 60, 14) / 60;
    this.ambientLight.intensity = ambNorm * 0.34;
    this.hemiLight.intensity = ambNorm * 0.62;

    // Tint subtle secondary bounce toward the active key light (simulates natural room bounce)
    const lights = Array.isArray(state.lights) ? state.lights : [];
    const primary = lights.find((l) => l.enabled && l.role === 'key') || lights.find((l) => l.enabled) || lights[0];
    if (primary) {
      const keyCol = new Color(lightColorHex(primary));
      const skyTint = new Color(0xc7d4e6).lerp(keyCol, 0.32);
      const groundTint = new Color(0x282522).lerp(keyCol, 0.25);
      this.hemiLight.color.copy(skyTint);
      this.hemiLight.groundColor.copy(groundTint);
    }

    // Update up to 3 physical light rigs
    for (let i = 0; i < MAX_LIGHTS; i++) {
      const rig = this.rigs[i];
      const spec = lights[i];
      if (!spec || !spec.enabled) {
        rig.main.intensity = 0;
        rig.wrapA.intensity = 0;
        rig.wrapB.intensity = 0;
        rig.main.castShadow = false;
        continue;
      }

      const col = new Color(lightColorHex(spec));
      const totalPower = (clamp(spec.intensity, 5, 160, 100) / 100) * 3.15;
      const softNorm = clamp(spec.softness, 0, 100, 36) / 100;

      // Finite angular emitter physics:
      // softness=0 => 100% hard focused beam, tight crisp shadow (radius 0.7)
      // softness=100 => 64% core beam + 36% wide angular wrap across +-26°, soft penumbra (radius 9.5)
      const wrapShare = Math.pow(softNorm, 1.35) * 0.36;
      const mainPower = totalPower * (1 - wrapShare);
      const wrapPower = (totalPower * wrapShare) * 0.52;

      rig.main.color.copy(col);
      rig.main.intensity = mainPower;
      rig.main.castShadow = true;
      rig.main.shadow.radius = 0.7 + Math.pow(softNorm, 1.25) * 9.0;
      rig.main.position.copy(sphericalToVector(spec.azimuth, spec.elevation, LIGHT_DISTANCE));
      rig.main.target.position.copy(this.target);
      rig.main.target.updateMatrixWorld();

      const spreadDeg = 8 + softNorm * 24;
      rig.wrapA.color.copy(col);
      rig.wrapA.intensity = wrapPower;
      rig.wrapA.position.copy(sphericalToVector(spec.azimuth - spreadDeg, clamp(spec.elevation + spreadDeg * 0.45, -45, 88), LIGHT_DISTANCE));
      rig.wrapA.target.position.copy(this.target);
      rig.wrapA.target.updateMatrixWorld();

      rig.wrapB.color.copy(col);
      rig.wrapB.intensity = wrapPower;
      rig.wrapB.position.copy(sphericalToVector(spec.azimuth + spreadDeg, clamp(spec.elevation - spreadDeg * 0.35, -45, 88), LIGHT_DISTANCE));
      rig.wrapB.target.position.copy(this.target);
      rig.wrapB.target.updateMatrixWorld();
    }

    this.requestRender();
  }

  resize() {
    if (this.disposed) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect?.width || this.canvas.clientWidth || 300));
    const h = Math.max(120, Math.round(rect?.height || this.canvas.clientHeight || 300));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  requestRender() {
    if (this.disposed || this.rafId) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0;
      if (this.disposed) return;
      this.renderer.render(this.scene, this.camera);
    });
  }

  renderNow() {
    if (this.disposed) return;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Export a crisp high-resolution square 3D neutral clay light-map PNG (768x768)
   * with calibrated studio slate backdrop so downstream vision/diffusion models read
   * light direction, shadow terminator & Kelvin ratio cleanly without white-alpha bleed.
   */
  captureLightMap(size = 768) {
    const prevW = this.canvas.width;
    const prevH = this.canvas.height;
    const prevRatio = this.renderer.getPixelRatio();
    const prevAspect = this.camera.aspect;
    const prevBg = this.scene.background;

    try {
      this.scene.background = new Color(0x23262d);
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(size, size, false);
      this.camera.aspect = 1;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
      return {
        dataUrl: this.canvas.toDataURL('image/png'),
        width: size,
        height: size,
      };
    } finally {
      this.scene.background = prevBg;
      this.renderer.setPixelRatio(prevRatio);
      this.renderer.setSize(Math.max(1, Math.round(prevW / prevRatio)), Math.max(1, Math.round(prevH / prevRatio)), false);
      this.camera.aspect = prevAspect;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.subjects.forEach((group) => {
      group.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          obj.material?.dispose?.();
        }
      });
    });
    this.renderer.dispose();
  }
}
