import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from './three.bundle.js';
import { BUST_META, decodeBustMesh } from './bust-mesh.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function gauss(d, sigma) {
  const r = d / sigma;
  return Math.exp(-0.5 * r * r);
}

function gauss2(dx, sx, dy, sy) {
  const a = dx / sx;
  const b = dy / sy;
  return Math.exp(-0.5 * (a * a + b * b));
}

function enableShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return root;
}

function createClayMaterial(overrides = {}) {
  return new MeshStandardMaterial({
    color: 0xd8d5cf,
    roughness: 0.76,
    metalness: 0.0,
    ...overrides,
  });
}

/**
 * Subject 1: Museum-grade Sculpted Neutral Clay Portrait Bust (CC0 MakeHuman topology, Catmull-Clark smoothed).
 * Real anatomical brow ridges, eyelids, nose bridge/alae, lips, jawline, ears, sternocleidomastoid & clavicles.
 */
export function buildPortraitBust() {
  const group = new Group();
  const clay = createClayMaterial({ color: 0xdad5ce, roughness: 0.72, side: DoubleSide });

  const { positions, indices } = decodeBustMesh();
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setIndex(new BufferAttribute(indices, 1));
  geo.computeVertexNormals();

  const bustMesh = new Mesh(geo, clay);
  group.add(bustMesh);

  // Subtle neutral matte clay eye globes seated inside the sculpted eyelids (classical marble sculpture look)
  const eyeGeo = new SphereGeometry(BUST_META.eyeRadius, 28, 22);
  const eyeMat = createClayMaterial({ color: 0xd7d2cb, roughness: 0.62 });
  for (const [ex, ey, ez] of [BUST_META.leftEye, BUST_META.rightEye]) {
    const eye = new Mesh(eyeGeo, eyeMat);
    eye.position.set(ex, ey, ez);
    group.add(eye);
  }

  group.position.set(0, 0.08, 0);
  return enableShadows(group);
}

/**
 * Subject 2: Product Still-Life Geometry Studio Stage.
 * Showcases Lambertian matte, satin-glass/ceramic bottle, metallic Fresnel ring & grounded tabletop shadows.
 */
export function buildProductStage() {
  const group = new Group();
  const matteClay = createClayMaterial({ color: 0xd8d5cf, roughness: 0.84 });
  const stageMat = createClayMaterial({ color: 0xc8c5bf, roughness: 0.90 });
  const satinCeramic = createClayMaterial({ color: 0xe6e3dc, roughness: 0.28, metalness: 0.05 });
  const brushedMetal = createClayMaterial({ color: 0xd2d5da, roughness: 0.24, metalness: 0.78 });

  // Ground studio tabletop disc (clean circular plinth so shadows read clearly from all 360°)
  const table = new Mesh(new CylinderGeometry(2.15, 2.25, 0.18, 80), stageMat);
  table.position.set(0, -1.04, 0);
  group.add(table);

  // Elevated chamfered display pedestal
  const plinthPts = [
    new Vector2(0.0, 0.0),
    new Vector2(1.06, 0.0),
    new Vector2(1.08, 0.04),
    new Vector2(1.08, 0.24),
    new Vector2(1.03, 0.28),
    new Vector2(0.0, 0.28),
  ];
  const plinth = new Mesh(new LatheGeometry(plinthPts, 72), matteClay);
  plinth.position.set(0, -0.95, 0);
  group.add(plinth);

  // Hero Minimalist Flacon / Perfume Bottle (satin ceramic-glass material)
  const bottlePts = [
    new Vector2(0.0, 0.0),
    new Vector2(0.34, 0.0),
    new Vector2(0.39, 0.05),
    new Vector2(0.41, 0.22),
    new Vector2(0.40, 0.92),
    new Vector2(0.36, 1.06),
    new Vector2(0.22, 1.15),
    new Vector2(0.14, 1.20),
    new Vector2(0.14, 1.32),
    new Vector2(0.0, 1.32),
  ];
  const bottle = new Mesh(new LatheGeometry(bottlePts, 72), satinCeramic);
  bottle.position.set(-0.22, -0.67, 0.06);
  group.add(bottle);

  // Precision metallic collar & cap
  const collar = new Mesh(new CylinderGeometry(0.165, 0.165, 0.09, 56), brushedMetal);
  collar.position.set(-0.22, 0.67, 0.06);
  group.add(collar);

  const cap = new Mesh(new CylinderGeometry(0.21, 0.21, 0.28, 56), matteClay);
  cap.position.set(-0.22, 0.85, 0.06);
  group.add(cap);

  // Pure Lambertian Matte Reference Sphere (ideal terminator & penumbra inspection)
  const sphere = new Mesh(new SphereGeometry(0.39, 64, 48), matteClay);
  sphere.position.set(0.46, -0.28, 0.26);
  group.add(sphere);

  // Brushed Metallic Architectural Accent Torus resting tilted behind sphere (Fresnel & specular test)
  const torus = new Mesh(new TorusGeometry(0.26, 0.065, 36, 72), brushedMetal);
  torus.position.set(0.36, -0.41, -0.36);
  torus.rotation.set(0.55, -0.45, 0.18);
  group.add(torus);

  // Small stepped geometric block on foreground left (sharp edge shadow test)
  const block = new Mesh(new BoxGeometry(0.34, 0.22, 0.34), matteClay);
  block.position.set(-0.62, -0.56, 0.42);
  block.rotation.y = 0.38;
  group.add(block);

  group.position.set(0, 0.14, 0);
  return enableShadows(group);
}

/**
 * Subject 3: Architectural Interior Miniature Cutaway Window Box.
 * Designed with open cutaway viewing & real window/louver apertures so directional light from ANY azimuth
 * casts dramatic architectural light shafts, wall bounce, and Contact AO across minimalist gallery furniture.
 */
export function buildInteriorBox() {
  const group = new Group();
  const plaster = createClayMaterial({ color: 0xdad7d0, roughness: 0.86 });
  const floorMat = createClayMaterial({ color: 0xc9c5bc, roughness: 0.78 });
  const ceramic = createClayMaterial({ color: 0xe7e4dd, roughness: 0.36, metalness: 0.04 });
  const woodTone = createClayMaterial({ color: 0xbfb8ac, roughness: 0.68 });
  const metalMat = createClayMaterial({ color: 0xcfd3d8, roughness: 0.28, metalness: 0.72 });

  // Architectural floor slab
  const floor = new Mesh(new BoxGeometry(3.2, 0.14, 2.7), floorMat);
  floor.position.set(0, -1.04, 0);
  group.add(floor);

  // Recessed woven rug pad
  const rug = new Mesh(new BoxGeometry(1.95, 0.025, 1.55), createClayMaterial({ color: 0xd0ccc4, roughness: 0.95 }));
  rug.position.set(0.15, -0.96, 0.12);
  group.add(rug);

  // Rear architectural wall with tall recessed arched window opening (extruded shape with clean cutout!)
  const wallShape = new Shape();
  wallShape.moveTo(-1.6, 0);
  wallShape.lineTo(1.6, 0);
  wallShape.lineTo(1.6, 2.2);
  wallShape.lineTo(-1.6, 2.2);
  wallShape.closePath();

  const winHole = new Shape();
  winHole.moveTo(-0.56, 0.32);
  winHole.lineTo(0.56, 0.32);
  winHole.lineTo(0.56, 1.48);
  winHole.absarc(0, 1.48, 0.56, 0, Math.PI, false);
  winHole.lineTo(-0.56, 0.32);
  wallShape.holes.push(winHole);

  const rearWallGeo = new ExtrudeGeometry(wallShape, { depth: 0.16, bevelEnabled: false, curveSegments: 32 });
  const rearWall = new Mesh(rearWallGeo, plaster);
  rearWall.position.set(0, -0.97, -1.35);
  group.add(rearWall);

  // Subtle architectural window mullions inside the arched aperture (casts crisp light-shaft patterns!)
  const mullionV = new Mesh(new BoxGeometry(0.036, 1.72, 0.05), woodTone);
  mullionV.position.set(0, 0.20, -1.27);
  group.add(mullionV);
  const mullionH = new Mesh(new BoxGeometry(1.12, 0.036, 0.05), woodTone);
  mullionH.position.set(0, 0.04, -1.27);
  group.add(mullionH);
  const sill = new Mesh(new BoxGeometry(1.24, 0.05, 0.24), plaster);
  sill.position.set(0, -0.65, -1.25);
  group.add(sill);

  // Left architectural louvered colonnade wall (open vertical bays let left-side sunlight cast slatted shafts!)
  const leftBase = new Mesh(new BoxGeometry(0.16, 0.42, 2.7), plaster);
  leftBase.position.set(-1.52, -0.76, 0);
  group.add(leftBase);
  const leftHeader = new Mesh(new BoxGeometry(0.16, 0.34, 2.7), plaster);
  leftHeader.position.set(-1.52, 1.06, 0);
  group.add(leftHeader);
  for (let i = 0; i < 4; i++) {
    const zPos = -0.95 + i * 0.65;
    const fin = new Mesh(new BoxGeometry(0.14, 1.44, 0.12), plaster);
    fin.position.set(-1.52, 0.17, zPos);
    group.add(fin);
  }

  // Right low gallery wing wall (keeps right-side light unobstructed while anchoring space)
  const rightWing = new Mesh(new BoxGeometry(0.14, 0.72, 1.15), plaster);
  rightWing.position.set(1.53, -0.61, -0.77);
  group.add(rightWing);

  // Minimalist round plinth coffee table
  const tableTop = new Mesh(new CylinderGeometry(0.62, 0.60, 0.07, 64), woodTone);
  tableTop.position.set(0.05, -0.48, 0.12);
  group.add(tableTop);
  const tableBase = new Mesh(new CylinderGeometry(0.24, 0.28, 0.46, 48), plaster);
  tableBase.position.set(0.05, -0.74, 0.12);
  group.add(tableBase);

  // Sculptural lathed amphora vase on table (catches directional window sheen & shadow wrap)
  const vasePts = [
    new Vector2(0.0, 0.0),
    new Vector2(0.12, 0.0),
    new Vector2(0.19, 0.12),
    new Vector2(0.22, 0.28),
    new Vector2(0.15, 0.44),
    new Vector2(0.08, 0.54),
    new Vector2(0.105, 0.62),
    new Vector2(0.085, 0.62),
    new Vector2(0.06, 0.52),
  ];
  const vase = new Mesh(new LatheGeometry(vasePts, 56), ceramic);
  vase.position.set(-0.08, -0.445, 0.04);
  group.add(vase);

  // Small metallic sculptural sphere accent on table
  const orb = new Mesh(new SphereGeometry(0.11, 36, 28), metalMat);
  orb.position.set(0.28, -0.34, 0.26);
  group.add(orb);

  // Modernist minimalist gallery lounge chair on the right
  const chairGroup = new Group();
  const seat = new Mesh(new BoxGeometry(0.62, 0.10, 0.56), plaster);
  seat.position.set(0, -0.56, 0);
  chairGroup.add(seat);
  const back = new Mesh(new BoxGeometry(0.62, 0.54, 0.10), plaster);
  back.position.set(0, -0.30, -0.25);
  back.rotation.x = -0.14;
  chairGroup.add(back);
  for (const [lx, lz] of [[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]]) {
    const leg = new Mesh(new CylinderGeometry(0.022, 0.022, 0.36, 16), metalMat);
    leg.position.set(lx, -0.78, lz);
    chairGroup.add(leg);
  }
  chairGroup.position.set(0.86, 0, -0.18);
  chairGroup.rotation.y = -0.42;
  group.add(chairGroup);

  // Floating gallery ledge + minimal frame on rear-right wall
  const shelf = new Mesh(new BoxGeometry(0.68, 0.05, 0.20), woodTone);
  shelf.position.set(1.02, 0.32, -1.10);
  group.add(shelf);
  const miniCyl = new Mesh(new CylinderGeometry(0.06, 0.06, 0.24, 32), ceramic);
  miniCyl.position.set(0.92, 0.46, -1.10);
  group.add(miniCyl);

  group.scale.setScalar(0.88);
  group.position.set(0, 0.12, 0.05);
  return enableShadows(group);
}

/**
 * Subtle studio floor shadow catcher / horizon disc for portrait & product continuity.
 */
export function buildSubtleFloorRing() {
  const geo = new RingGeometry(0.01, 2.8, 64);
  geo.rotateX(-Math.PI / 2);
  const mat = new MeshStandardMaterial({
    color: 0x20232a,
    roughness: 0.96,
    metalness: 0.0,
    side: DoubleSide,
    transparent: true,
    opacity: 0.0,
  });
  const mesh = new Mesh(geo, mat);
  mesh.position.y = -1.6;
  mesh.receiveShadow = true;
  return mesh;
}
