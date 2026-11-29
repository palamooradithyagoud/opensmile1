import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function createMicroToothTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      const band = Math.sin(y * 0.45) * 14;
      for (let x = 0; x < 128; x++) {
        const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 28;
        const val = Math.max(0, Math.min(255, Math.round(180 + band + grain)));
        const idx = (y * 128 + x) * 4;
        img.data[idx] = val;
        img.data[idx + 1] = val;
        img.data[idx + 2] = val;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function applyToothVertexShading(
  geom: THREE.BufferGeometry,
  baseHex: string,
  grooveHex: string,
  cejHex: string,
  decayPatch = false,
): void {
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;
  if (!pos) return;
  const base = new THREE.Color(baseHex);
  const groove = new THREE.Color(grooveHex);
  const cej = new THREE.Color(cejHex);
  const decayDark = new THREE.Color('#2d1b10');
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    tmp.copy(base);

    if (py > 0.68) {
      const r = Math.hypot(px, pz);
      const fossa = Math.max(0, 1 - r / 0.34);
      tmp.lerp(groove, fossa * (decayPatch ? 0.78 : 0.45));
    }

    if (py < 0.25 && py > -0.15) {
      const cejBand = Math.max(0, 1 - Math.abs(py - 0.04) / 0.22);
      tmp.lerp(cej, cejBand * (decayPatch ? 0.68 : 0.42));
    }

    if (decayPatch) {
      // Buccal & mesio-occlusal carious staining on the decayed molar
      const buccalDecay = Math.exp(
        -(Math.pow(px - 0.06, 2) / 0.028 + Math.pow(py - 0.48, 2) / 0.045 + Math.pow(pz - 0.24, 2) / 0.03),
      );
      const occDecay = py > 0.7 ? Math.max(0, 1 - Math.hypot(px, pz) / 0.24) : 0;
      tmp.lerp(decayDark, Math.min(0.88, buccalDecay * 0.85 + occDecay * 0.72));
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

function mirrorFrontHalfToSolid(
  sourceGeom: THREE.BufferGeometry,
  filterTri: (center: THREE.Vector3, normal: THREE.Vector3) => boolean,
): THREE.BufferGeometry {
  const pos = sourceGeom.getAttribute('position') as THREE.BufferAttribute;
  const idx = sourceGeom.getIndex();
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const center = new THREE.Vector3();
  const faceN = new THREE.Vector3();

  const outPositions: number[] = [];

  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);

    center.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    faceN.crossVectors(ab, ac);
    if (faceN.lengthSq() < 1e-12) continue;
    faceN.normalize();

    if (!filterTri(center, faceN)) continue;

    // Front (+Z) triangle clamped cleanly at z=0 seam
    const az = Math.max(0, a.z);
    const bz = Math.max(0, b.z);
    const cz = Math.max(0, c.z);
    outPositions.push(a.x, a.y, az, b.x, b.y, bz, c.x, c.y, cz);

    // Mirrored (-Z) triangle with reversed winding so normals point outward
    outPositions.push(a.x, a.y, -az, c.x, c.y, -cz, b.x, b.y, -bz);
  }

  const raw = new THREE.BufferGeometry();
  raw.setAttribute('position', new THREE.Float32BufferAttribute(outPositions, 3));
  const creased = toCreasedNormals(raw, (34 * Math.PI) / 180);
  raw.dispose();
  creased.computeBoundingSphere();
  return creased;
}

function appendGeometryPositions(dest: number[], src: THREE.BufferGeometry): void {
  const nonIdx = src.index ? src.toNonIndexed() : src;
  const pos = nonIdx.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    dest.push(pos.getX(i), pos.getY(i), pos.getZ(i));
  }
  if (nonIdx !== src) nonIdx.dispose();
}

function buildSolidRootsGeometry(cementumGeom: THREE.BufferGeometry): THREE.BufferGeometry {
  const mirroredRoots = mirrorFrontHalfToSolid(cementumGeom, (center, normal) => {
    if (center.z < -0.01 || center.y >= -0.015) return false;
    const radialDot = center.x * normal.x + center.z * normal.z;
    return radialDot > -0.08;
  });

  const positions: number[] = [];
  appendGeometryPositions(positions, mirroredRoots);
  mirroredRoots.dispose();

  // Two clean tapered apical root cones extending to y = -0.80 so extracted roots look complete
  for (const [rx, rz, tiltZ] of [
    [-0.19, 0.02, -0.14],
    [0.19, 0.02, 0.14],
  ]) {
    const tip = new THREE.CylinderGeometry(0.082, 0.014, 0.38, 16);
    tip.rotateZ(tiltZ);
    tip.translate(rx, -0.61, rz);
    appendGeometryPositions(positions, tip);
    tip.dispose();
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMergedCariesGeometry(gltfScene: THREE.Object3D): THREE.BufferGeometry {
  const positions: number[] = [];
  gltfScene.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.name.startsWith('Caries_')) return;
    appendGeometryPositions(positions, child.geometry);
  });

  // Add visible buccal & occlusal decay nodules so decayed molar reads clearly from front view
  const extraSpots: Array<[number, number, number, number]> = [
    [0.05, 0.52, 0.285, 0.058],
    [0.09, 0.44, 0.275, 0.046],
    [-0.02, 0.47, 0.28, 0.042],
    [0.02, 0.84, 0.11, 0.055],
  ];
  for (const [x, y, z, r] of extraSpots) {
    const blob = new THREE.SphereGeometry(r, 12, 10);
    blob.scale(1.15, 0.85, 0.65);
    blob.translate(x, y, z);
    appendGeometryPositions(positions, blob);
    blob.dispose();
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

export interface SolidMolarAssets {
  crownGeo: THREE.BufferGeometry;
  rootsGeo: THREE.BufferGeometry;
  cariesGeo: THREE.BufferGeometry;
}

export function buildSolidMolarAssets(gltfScene: THREE.Object3D): SolidMolarAssets {
  let enamelMesh: THREE.Mesh | null = null;
  let cementumMesh: THREE.Mesh | null = null;

  gltfScene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (child.name === 'Enamel_Layer') enamelMesh = child;
    if (child.name === 'Cementum_Layer') cementumMesh = child;
  });

  if (!enamelMesh || !cementumMesh) {
    const fallbackCrown = new THREE.BoxGeometry(0.65, 0.75, 0.55);
    fallbackCrown.translate(0, 0.45, 0);
    const fallbackRoots = new THREE.CylinderGeometry(0.18, 0.05, 0.7, 14);
    fallbackRoots.translate(0, -0.35, 0);
    return {
      crownGeo: fallbackCrown,
      rootsGeo: fallbackRoots,
      cariesGeo: new THREE.SphereGeometry(0.08, 10, 10),
    };
  }

  const crownGeo = mirrorFrontHalfToSolid((enamelMesh as THREE.Mesh).geometry, (center, normal) => {
    if (center.z < -0.01) return false;
    const radialDot = center.x * normal.x + center.z * normal.z;
    const isInnerWall = center.y < 0.68 && radialDot < 0 && normal.y < 0.3;
    const isInnerRoof =
      center.y > 0.55 && normal.y < -0.25 && Math.hypot(center.x, center.z) < 0.32;
    const isBotCut = center.y < 0.03 && normal.y < -0.45;
    return !isInnerWall && !isInnerRoof && !isBotCut;
  });

  const rootsGeo = buildSolidRootsGeometry((cementumMesh as THREE.Mesh).geometry);
  const cariesGeo = buildMergedCariesGeometry(gltfScene);

  return { crownGeo, rootsGeo, cariesGeo };
}
