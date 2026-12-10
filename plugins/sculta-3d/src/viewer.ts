import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ViewerDisplayMode = 'material' | 'white' | 'wire';
export type ViewerCameraPreset = 'iso' | 'front' | 'top' | 'fit';

export interface Sculta3DViewer {
  loadGlbBytes(bytes: Uint8Array): Promise<void>;
  setDisplay(mode: ViewerDisplayMode): void;
  setView(preset?: ViewerCameraPreset): void;
  resizeNow(): void;
  dispose(): void;
}

export function createSculta3DViewer(host: HTMLElement): Sculta3DViewer {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  if ('environmentIntensity' in scene) {
    (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.85;
  }
  roomEnv.dispose();
  pmremGenerator.dispose();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.001, 10000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;

  let animFrame = 0;
  const renderOnce = () => renderer.render(scene, camera);
  const scheduleRender = () => {
    if (animFrame) return;
    animFrame = requestAnimationFrame(() => {
      animFrame = 0;
      controls.update();
      renderOnce();
    });
  };
  controls.addEventListener('change', renderOnce);
  renderer.domElement.addEventListener('wheel', (event) => event.stopPropagation(), { passive: true });
  renderer.domElement.addEventListener('pointerdown', (event) => event.stopPropagation());

  scene.add(new THREE.HemisphereLight(0xffffff, 0x627383, 1.25));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(5, 9, 6);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xd4e9ff, 0.9);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  const originalMaterials = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xe6eae8, roughness: 0.72, metalness: 0.05, side: THREE.DoubleSide });
  const wireMaterial = new THREE.MeshBasicMaterial({ color: 0x3b8a75, wireframe: true });

  let displayMode: ViewerDisplayMode = 'material';
  let object: THREE.Object3D | null = null;
  let grid: THREE.GridHelper | null = null;
  let generation = 0;
  let frame = 1;
  let span = 1;
  let center = new THREE.Vector3();
  const loader = new GLTFLoader();

  const restoreMaterials = (obj: THREE.Object3D | null) => {
    obj?.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const orig = originalMaterials.get(mesh);
        if (orig) mesh.material = orig;
      }
    });
  };

  const applyDisplay = (mode: ViewerDisplayMode) => {
    displayMode = mode;
    object?.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      if (!originalMaterials.has(mesh)) originalMaterials.set(mesh, mesh.material);
      mesh.material = mode === 'white' ? whiteMaterial : mode === 'wire' ? wireMaterial : originalMaterials.get(mesh)!;
    });
    host.dataset.displayMode = mode;
    renderOnce();
  };

  const themeGrid = () => {
    if (!grid) return;
    const css = getComputedStyle(document.documentElement);
    const tone = css.getPropertyValue('--hios-text-muted').trim() || css.getPropertyValue('--hios-text-secondary').trim() || '#7a8a85';
    const mat = grid.material as THREE.LineBasicMaterial;
    if (mat?.color) mat.color.set(tone);
    renderOnce();
  };

  const themeObserver = new MutationObserver(themeGrid);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-theme'] });

  const resizeNow = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.left = -frame * aspect;
    camera.right = frame * aspect;
    camera.top = frame;
    camera.bottom = -frame;
    camera.updateProjectionMatrix();
    renderOnce();
  };

  const resizeObserver = new ResizeObserver(resizeNow);
  resizeObserver.observe(host);

  const setView = (preset: ViewerCameraPreset = 'iso') => {
    const direction =
      preset === 'fit'
        ? camera.position.clone().sub(controls.target)
        : preset === 'front'
          ? new THREE.Vector3(0, 0.06, 1)
          : preset === 'top'
            ? new THREE.Vector3(0, 1, 0.001)
            : new THREE.Vector3(1.15, 0.85, 1.25);
    if (direction.lengthSq() < 1e-6) direction.set(1.15, 0.85, 1.25);
    controls.target.copy(center);
    camera.position.copy(center).add(direction.normalize().multiplyScalar(span * 2.1));
    const aspect = Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1);
    frame = (span * 0.62) / Math.min(1, aspect);
    camera.left = -frame * aspect;
    camera.right = frame * aspect;
    camera.top = frame;
    camera.bottom = -frame;
    camera.zoom = 1;
    camera.far = Math.max(span * 40, 200);
    camera.near = Math.max(span / 10000, 0.0001);
    camera.updateProjectionMatrix();
    controls.update();
    scheduleRender();
  };

  const releaseObject = (obj: THREE.Object3D | null) => {
    obj?.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const val of Object.values(mat)) {
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    });
  };

  return {
    async loadGlbBytes(bytes: Uint8Array) {
      const ticket = ++generation;
      const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
        loader.parse(copy, '', (parsed) => resolve(parsed), (err) => reject(err));
      });
      if (ticket !== generation) {
        releaseObject(gltf.scene);
        return;
      }
      if (object) {
        scene.remove(object);
        restoreMaterials(object);
        releaseObject(object);
      }
      object = gltf.scene;
      scene.add(object);

      const bounds = new THREE.Box3().setFromObject(object);
      center = bounds.getCenter(new THREE.Vector3());
      const dims = bounds.getSize(new THREE.Vector3());
      span = Math.max(dims.length(), 0.05);

      if (grid) {
        scene.remove(grid);
        grid.geometry.dispose();
        (grid.material as THREE.Material).dispose();
      }
      grid = new THREE.GridHelper(span * 4.2, 32, 0x6f8b82, 0x8ea39c);
      grid.position.set(center.x, bounds.min.y - span * 0.003, center.z);
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.22;
      scene.add(grid);

      themeGrid();
      applyDisplay(displayMode);
      setView('iso');
    },
    setDisplay: applyDisplay,
    setView,
    resizeNow,
    dispose() {
      cancelAnimationFrame(animFrame);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      generation += 1;
      if (grid) {
        grid.geometry.dispose();
        (grid.material as THREE.Material).dispose();
      }
      controls.dispose();
      restoreMaterials(object);
      releaseObject(object);
      whiteMaterial.dispose();
      wireMaterial.dispose();
      scene.environment = null;
      envTarget.dispose();
      renderer.dispose();
      host.replaceChildren();
    },
  };
}
