import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { PaintStamp, useSimStore } from '../../store/useSimStore';

const MODEL_PATH = '/models/molar_case1.glb';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeSmoothPositionNormals(geom: THREE.BufferGeometry): void {
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;
  const accum = new Map<string, THREE.Vector3>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const faceN = new THREE.Vector3();

  const keyFor = (x: number, y: number, z: number) =>
    `${Math.round(x * 10000)},${Math.round(y * 10000)},${Math.round(z * 10000)}`;

  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    faceN.crossVectors(ab, ac);

    for (const v of [a, b, c]) {
      const k = keyFor(v.x, v.y, v.z);
      const entry = accum.get(k);
      if (entry) {
        entry.add(faceN);
      } else {
        accum.set(k, faceN.clone());
      }
    }
  }

  const normals = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = accum.get(keyFor(x, y, z));
    if (n && n.lengthSq() > 1e-10) {
      const len = n.length();
      normals[i * 3] = n.x / len;
      normals[i * 3 + 1] = n.y / len;
      normals[i * 3 + 2] = n.z / len;
    } else {
      normals[i * 3] = 0;
      normals[i * 3 + 1] = 1;
      normals[i * 3 + 2] = 0;
    }
  }
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
}

function extractSurfaceOverlay(
  sourceGeom: THREE.BufferGeometry,
  filterTri: (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    center: THREE.Vector3,
    normal: THREE.Vector3,
  ) => boolean,
  edgeWeightFn: (v: THREE.Vector3) => number,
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

  const keptPositions: number[] = [];
  const keptWeights: number[] = [];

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

    if (!filterTri(a, b, c, center, faceN)) continue;

    for (const v of [a, b, c]) {
      keptPositions.push(v.x, v.y, v.z);
      keptWeights.push(edgeWeightFn(v));
    }
  }

  const vertCount = keptPositions.length / 3;
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(keptPositions, 3));
  computeSmoothPositionNormals(geom);
  geom.setAttribute('aEdgeWeight', new THREE.Float32BufferAttribute(keptWeights, 1));

  const covAttr = new THREE.Float32BufferAttribute(new Float32Array(vertCount), 1);
  covAttr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute('aCoverage', covAttr);
  geom.computeBoundingSphere();
  return geom;
}

function extractCervicalRimPoints(
  gingivaGeom: THREE.BufferGeometry,
  enamelGeom: THREE.BufferGeometry,
): THREE.Vector3[] {
  const gPos = gingivaGeom.getAttribute('position') as THREE.BufferAttribute;
  const ePos = enamelGeom.getAttribute('position') as THREE.BufferAttribute;

  const neckEnamel: THREE.Vector3[] = [];
  for (let i = 0; i < ePos.count; i++) {
    const y = ePos.getY(i);
    if (y >= -0.02 && y <= 0.16) {
      neckEnamel.push(new THREE.Vector3(ePos.getX(i), y, ePos.getZ(i)));
    }
  }

  const rimVerts: THREE.Vector3[] = [];
  const maxD2 = 0.048 * 0.048;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const y = gPos.getY(i);
    const z = gPos.getZ(i);
    if (y <= 0.02 || z < 0.012) continue;

    for (let j = 0; j < neckEnamel.length; j += 2) {
      const e = neckEnamel[j];
      const dx = x - e.x;
      const dy = y - e.y;
      const dz = z - e.z;
      if (dx * dx + dy * dy + dz * dz < maxD2) {
        rimVerts.push(new THREE.Vector3(x, y, z));
        break;
      }
    }
  }

  const binCount = 17;
  const sampled: THREE.Vector3[] = [];
  for (let b = 0; b < binCount; b++) {
    const targetAng = -1.5 + (b / (binCount - 1)) * 3.0;
    const candidates = rimVerts.filter((v) => Math.abs(Math.atan2(v.x, v.z) - targetAng) < 0.17);
    if (candidates.length === 0) continue;

    candidates.sort((u, v) => u.y - v.y);
    const topSlice = candidates.slice(-3);
    const avg = new THREE.Vector3();
    for (const p of topSlice) avg.add(p);
    avg.divideScalar(topSlice.length);
    sampled.push(avg);
  }

  if (sampled.length >= 5) {
    return sampled;
  }

  return [
    new THREE.Vector3(-0.33, 0.115, 0.015),
    new THREE.Vector3(-0.24, 0.096, 0.16),
    new THREE.Vector3(-0.12, 0.071, 0.232),
    new THREE.Vector3(0.0, 0.06, 0.255),
    new THREE.Vector3(0.12, 0.071, 0.232),
    new THREE.Vector3(0.24, 0.096, 0.16),
    new THREE.Vector3(0.305, 0.115, 0.02),
  ];
}

function buildCervicalBeadGeometry(rimPoints: THREE.Vector3[]): THREE.BufferGeometry {
  const beadPts = rimPoints.map((p) => {
    const rLen = Math.hypot(p.x, p.z) || 1;
    return new THREE.Vector3(p.x + (p.x / rLen) * 0.006, p.y + 0.006, p.z + (p.z / rLen) * 0.006);
  });

  const segments = 52;
  const radialSegs = 12;
  const curve = new THREE.CatmullRomCurve3(beadPts);
  const tube = new THREE.TubeGeometry(curve, segments, 0.02, radialSegs, false);

  const pos = tube.getAttribute('position') as THREE.BufferAttribute;
  const weights = new Float32Array(pos.count);
  const ringVerts = radialSegs + 1;
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / ringVerts);
    const t = Math.min(1, ringIdx / segments);
    weights[i] = smoothstep(0, 0.07, t) * smoothstep(1, 0.93, t);
  }
  tube.setAttribute('aEdgeWeight', new THREE.BufferAttribute(weights, 1));

  const covAttr = new THREE.Float32BufferAttribute(new Float32Array(pos.count), 1);
  covAttr.setUsage(THREE.DynamicDrawUsage);
  tube.setAttribute('aCoverage', covAttr);
  return tube;
}

function minDistanceToPoints(v: THREE.Vector3, pts: THREE.Vector3[]): number {
  let bestSq = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const dx = v.x - p.x;
    const dy = v.y - p.y;
    const dz = v.z - p.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestSq) bestSq = d2;
  }
  return Math.sqrt(bestSq);
}

function createPaintedCoatMaterial(opts: {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
  baseOffset: number;
  extrudeOffset: number;
  discardCutoff: number;
  softStart: number;
  softEnd: number;
  cacheKey: string;
}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: opts.color,
    emissive: opts.emissive,
    emissiveIntensity: opts.emissiveIntensity,
    roughness: opts.roughness,
    metalness: 0.0,
    clearcoat: opts.clearcoat,
    clearcoatRoughness: opts.clearcoatRoughness,
    transparent: opts.transparent,
    opacity: opts.opacity,
    depthWrite: opts.depthWrite,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  mat.customProgramCacheKey = () => opts.cacheKey;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aCoverage;
attribute float aEdgeWeight;
varying float vCoverage;
varying float vEdgeWeight;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vCoverage = aCoverage;
vEdgeWeight = aEdgeWeight;
float coatDisp = smoothstep(${opts.softStart.toFixed(3)}, ${opts.softEnd.toFixed(3)}, aCoverage) * aEdgeWeight;
vec3 safeNorm = length(normal) > 0.0001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
transformed += safeNorm * (${opts.baseOffset.toFixed(4)} + ${opts.extrudeOffset.toFixed(4)} * coatDisp);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vCoverage;
varying float vEdgeWeight;`,
      )
      .replace(
        '#include <alphamap_fragment>',
        `#include <alphamap_fragment>
float coatMask = smoothstep(${opts.softStart.toFixed(3)}, ${opts.softEnd.toFixed(3)}, vCoverage) * vEdgeWeight;
if (coatMask < ${opts.discardCutoff.toFixed(3)}) discard;
diffuseColor.a *= coatMask;`,
      );
  };
  return mat;
}

function createPlaqueBiofilmMaterial(
  plaqueUniform: { value: number },
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#9a6b24',
    roughness: 0.84,
    metalness: 0.0,
    clearcoat: 0.12,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  mat.customProgramCacheKey = () => 'opensmile-plaque-biofilm-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPlaqueRatio = plaqueUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPlaqueLocalPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPlaqueLocalPos = position;
vec3 pNorm = length(normal) > 0.0001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
transformed += pNorm * 0.0025;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPlaqueLocalPos;
uniform float uPlaqueRatio;`,
      )
      .replace(
        '#include <alphamap_fragment>',
        `#include <alphamap_fragment>
float cervBand = smoothstep(0.07, 0.13, vPlaqueLocalPos.y)
  * (1.0 - smoothstep(0.24, 0.36, vPlaqueLocalPos.y))
  * smoothstep(-0.08, 0.14, vPlaqueLocalPos.z);
float occFossa = smoothstep(0.68, 0.79, vPlaqueLocalPos.y)
  * (1.0 - smoothstep(0.14, 0.28, length(vPlaqueLocalPos.xz)));
float waveA = sin(vPlaqueLocalPos.x * 24.0 + vPlaqueLocalPos.z * 16.0)
  * cos(vPlaqueLocalPos.y * 22.0 - vPlaqueLocalPos.x * 11.0);
float waveB = sin(vPlaqueLocalPos.z * 31.0 - vPlaqueLocalPos.x * 19.0) * 0.5 + 0.5;
float blotch = smoothstep(0.18, 0.72, (cervBand * 0.95 + occFossa * 0.85) * (0.55 + 0.25 * waveA + 0.35 * waveB));
float pMask = blotch * uPlaqueRatio;
if (pMask < 0.02) discard;
diffuseColor.a *= pMask;`,
      );
  };
  return mat;
}

function updateTargetCoverageFromStamps(
  geom: THREE.BufferGeometry,
  stamps: PaintStamp[],
  forceFull: boolean,
  fullRadius: number,
  falloffRadius: number,
  targetOut: Float32Array,
): void {
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;
  if (forceFull) {
    targetOut.fill(1);
    return;
  }
  if (stamps.length === 0) {
    targetOut.fill(0);
    return;
  }

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    let maxCov = 0;
    for (let s = 0; s < stamps.length; s++) {
      const stamp = stamps[s];
      const dist = Math.hypot(vx - stamp.pos[0], vy - stamp.pos[1], vz - stamp.pos[2]);
      if (dist >= falloffRadius) continue;
      const w = (1 - smoothstep(fullRadius, falloffRadius, dist)) * stamp.strength;
      if (w > maxCov) maxCov = w;
      if (maxCov >= 0.999) break;
    }
    targetOut[i] = maxCov;
  }
}

function lerpCoverageStep(
  geom: THREE.BufferGeometry,
  target: Float32Array,
  delta: number,
): boolean {
  const covAttr = geom.getAttribute('aCoverage') as THREE.BufferAttribute;
  const arr = covAttr.array as Float32Array;
  const alpha = Math.min(1, delta * 14);
  let maxDiff = 0;

  for (let i = 0; i < arr.length; i++) {
    const diff = target[i] - arr[i];
    if (Math.abs(diff) > 0.001) {
      arr[i] += diff * alpha;
      if (Math.abs(diff) > maxDiff) maxDiff = Math.abs(diff);
    } else {
      arr[i] = target[i];
    }
  }

  covAttr.needsUpdate = true;
  return maxDiff > 0.002;
}

function zeroCoverageGeometry(geom: THREE.BufferGeometry, target: Float32Array): void {
  target.fill(0);
  const covAttr = geom.getAttribute('aCoverage') as THREE.BufferAttribute;
  (covAttr.array as Float32Array).fill(0);
  covAttr.needsUpdate = true;
}

export function OperationVisuals() {
  const gltf = useGLTF(MODEL_PATH);

  const operationType = useSimStore((s) => s.operationType);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const hasBarrierVisual = useSimStore((s) => s.barrierStamps.length > 0 || s.gumBarrierApplied);
  const hasGelVisual = useSimStore((s) => s.gelStamps.length > 0 || s.whiteningGelPct >= 99.5);
  const resetCounter = useSimStore((s) => s.resetCounter);

  const bondPrepPct = useSimStore((s) => s.bondPrepPct);
  const fillPct = useSimStore((s) => s.fillPct);
  const curePct = useSimStore((s) => s.curePct);

  const plaqueUniformRef = useRef<{ value: number }>({ value: 1 });

  const lastBarrierStampsRef = useRef<PaintStamp[] | null>(null);
  const lastBarrierDoneRef = useRef<boolean>(false);
  const barrierSettlingRef = useRef<boolean>(false);

  const lastGelStampsRef = useRef<PaintStamp[] | null>(null);
  const lastGelDoneRef = useRef<boolean>(false);
  const gelSettlingRef = useRef<boolean>(false);

  const { barrierApronGeo, cervicalBeadGeo, gelCoatGeo, plaqueShellGeo } = useMemo(() => {
    let gingivaMesh: THREE.Mesh | null = null;
    let enamelMesh: THREE.Mesh | null = null;

    gltf.scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (child.name === 'Gingiva_Collar') gingivaMesh = child;
      if (child.name === 'Enamel_Layer') enamelMesh = child;
    });

    if (!gingivaMesh || !enamelMesh) {
      const empty = new THREE.BufferGeometry();
      empty.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
      empty.setAttribute('normal', new THREE.Float32BufferAttribute([], 3));
      empty.setAttribute('aEdgeWeight', new THREE.Float32BufferAttribute([], 1));
      empty.setAttribute('aCoverage', new THREE.Float32BufferAttribute([], 1));
      return {
        barrierApronGeo: empty,
        cervicalBeadGeo: empty.clone(),
        gelCoatGeo: empty.clone(),
        plaqueShellGeo: empty.clone(),
      };
    }

    const gingivaGeom = (gingivaMesh as THREE.Mesh).geometry;
    const enamelGeom = (enamelMesh as THREE.Mesh).geometry;
    const rimPoints = extractCervicalRimPoints(gingivaGeom, enamelGeom);

    const apron = extractSurfaceOverlay(
      gingivaGeom,
      (a, b, c, center, normal) => {
        if (center.z <= 0.014) return false;
        if (normal.y <= -0.22 && normal.z <= 0.2) return false;
        const avgDist =
          (minDistanceToPoints(a, rimPoints) +
            minDistanceToPoints(b, rimPoints) +
            minDistanceToPoints(c, rimPoints)) /
          3;
        return avgDist < 0.23;
      },
      (v) => {
        const d = minDistanceToPoints(v, rimPoints);
        return 1 - smoothstep(0.13, 0.23, d);
      },
    );

    const bead = buildCervicalBeadGeometry(rimPoints);

    const filterOuterEnamel = (
      _a: THREE.Vector3,
      _b: THREE.Vector3,
      _c: THREE.Vector3,
      center: THREE.Vector3,
      normal: THREE.Vector3,
    ) => {
      const radialDot = center.x * normal.x + center.z * normal.z;
      const isCutFace = center.y < 0.63 && center.z < -0.07 && normal.z < -0.45;
      const isCeilCut = center.y > 0.58 && center.y < 0.66 && center.z < -0.08 && normal.y < -0.4;
      const isBottomCut = center.y < 0.03 && normal.y < -0.45;
      const isInnerWall = center.y < 0.68 && radialDot < 0 && normal.y < 0.3;
      const isInnerRoof =
        center.y > 0.55 && normal.y < -0.25 && Math.hypot(center.x, center.z) < 0.32;
      const isSubgingival = center.y < 0.055;
      return (
        !isCutFace &&
        !isCeilCut &&
        !isBottomCut &&
        !isInnerWall &&
        !isInnerRoof &&
        !isSubgingival
      );
    };

    const gel = extractSurfaceOverlay(enamelGeom, filterOuterEnamel, (v) => {
      if (v.y < 0.12 && v.z > -0.05) {
        return smoothstep(0.055, 0.098, v.y);
      }
      return 1;
    });

    const plaque = extractSurfaceOverlay(enamelGeom, filterOuterEnamel, () => 1);

    return {
      barrierApronGeo: apron,
      cervicalBeadGeo: bead,
      gelCoatGeo: gel,
      plaqueShellGeo: plaque,
    };
  }, [gltf.scene]);

  const { apronTarget, beadTarget, gelTarget } = useMemo(() => {
    const apronCount = (barrierApronGeo.getAttribute('position') as THREE.BufferAttribute).count;
    const beadCount = (cervicalBeadGeo.getAttribute('position') as THREE.BufferAttribute).count;
    const gelCount = (gelCoatGeo.getAttribute('position') as THREE.BufferAttribute).count;
    return {
      apronTarget: new Float32Array(apronCount),
      beadTarget: new Float32Array(beadCount),
      gelTarget: new Float32Array(gelCount),
    };
  }, [barrierApronGeo, cervicalBeadGeo, gelCoatGeo]);

  const { barrierMat, gelMat, plaqueMat } = useMemo(() => {
    return {
      barrierMat: createPaintedCoatMaterial({
        color: '#0ea5e9',
        emissive: '#0369a1',
        emissiveIntensity: 0.18,
        roughness: 0.16,
        clearcoat: 0.96,
        clearcoatRoughness: 0.08,
        opacity: 0.95,
        transparent: true,
        depthWrite: true,
        baseOffset: 0.003,
        extrudeOffset: 0.015,
        discardCutoff: 0.15,
        softStart: 0.05,
        softEnd: 0.52,
        cacheKey: 'opensmile-barrier-coat-v1',
      }),
      gelMat: createPaintedCoatMaterial({
        color: '#67e8f9',
        emissive: '#22d3ee',
        emissiveIntensity: 0.16,
        roughness: 0.07,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        opacity: 0.44,
        transparent: true,
        depthWrite: false,
        baseOffset: 0.0022,
        extrudeOffset: 0.0055,
        discardCutoff: 0.015,
        softStart: 0.04,
        softEnd: 0.55,
        cacheKey: 'opensmile-gel-coat-v1',
      }),
      plaqueMat: createPlaqueBiofilmMaterial(plaqueUniformRef.current),
    };
  }, []);

  useEffect(() => {
    return () => {
      barrierApronGeo.dispose();
      cervicalBeadGeo.dispose();
      gelCoatGeo.dispose();
      plaqueShellGeo.dispose();
      barrierMat.dispose();
      gelMat.dispose();
      plaqueMat.dispose();
    };
  }, [barrierApronGeo, cervicalBeadGeo, gelCoatGeo, plaqueShellGeo, barrierMat, gelMat, plaqueMat]);

  useEffect(() => {
    zeroCoverageGeometry(barrierApronGeo, apronTarget);
    zeroCoverageGeometry(cervicalBeadGeo, beadTarget);
    zeroCoverageGeometry(gelCoatGeo, gelTarget);
    lastBarrierStampsRef.current = null;
    lastBarrierDoneRef.current = false;
    barrierSettlingRef.current = false;
    lastGelStampsRef.current = null;
    lastGelDoneRef.current = false;
    gelSettlingRef.current = false;
  }, [resetCounter, operationType, barrierApronGeo, cervicalBeadGeo, gelCoatGeo, apronTarget, beadTarget, gelTarget]);

  useFrame((state, delta) => {
    if (operationType !== 'teeth_whitening') return;

    const s = useSimStore.getState();
    plaqueUniformRef.current.value = Math.max(0, 1 - s.plaqueCleanedPct / 100);

    // Sync barrier stamp target buffers only when stamps or completion change
    if (
      s.barrierStamps !== lastBarrierStampsRef.current ||
      s.gumBarrierApplied !== lastBarrierDoneRef.current
    ) {
      lastBarrierStampsRef.current = s.barrierStamps;
      lastBarrierDoneRef.current = s.gumBarrierApplied;
      updateTargetCoverageFromStamps(
        barrierApronGeo,
        s.barrierStamps,
        s.gumBarrierApplied,
        0.13,
        0.27,
        apronTarget,
      );
      updateTargetCoverageFromStamps(
        cervicalBeadGeo,
        s.barrierStamps,
        s.gumBarrierApplied,
        0.12,
        0.26,
        beadTarget,
      );
      barrierSettlingRef.current = true;
    }

    if (barrierSettlingRef.current) {
      const apronSettling = lerpCoverageStep(barrierApronGeo, apronTarget, delta);
      const beadSettling = lerpCoverageStep(cervicalBeadGeo, beadTarget, delta);
      barrierSettlingRef.current = apronSettling || beadSettling;
    }

    // Sync whitening gel stamp target buffers only when stamps or 100% fill change
    const gelFull = s.whiteningGelPct >= 99.5;
    if (s.gelStamps !== lastGelStampsRef.current || gelFull !== lastGelDoneRef.current) {
      lastGelStampsRef.current = s.gelStamps;
      lastGelDoneRef.current = gelFull;
      updateTargetCoverageFromStamps(gelCoatGeo, s.gelStamps, gelFull, 0.16, 0.34, gelTarget);
      gelSettlingRef.current = true;
    }

    if (gelSettlingRef.current) {
      gelSettlingRef.current = lerpCoverageStep(gelCoatGeo, gelTarget, delta);
    }

    const isPhotoActivating = s.isDrilling && s.activeTool === 'uv_light' && s.whiteningGelPct > 5;
    gelMat.emissiveIntensity = isPhotoActivating
      ? 0.45 + Math.sin(state.clock.elapsedTime * 9) * 0.15
      : 0.15;
    const gelFade = 1 - (s.whiteningProgressPct / 100) * 0.42;
    gelMat.opacity = Math.max(0.16, gelFade * 0.46);

    barrierMat.emissiveIntensity =
      s.isDrilling && s.activeTool === 'uv_light' && s.gumBarrierApplied
        ? 0.28 + Math.sin(state.clock.elapsedTime * 6) * 0.06
        : 0.18;
  });

  if (operationType === 'teeth_whitening') {
    const plaqueRemainingRatio = Math.max(0, 1 - plaqueCleanedPct / 100);

    return (
      <group>
        {/* Surface-conforming tartar & biofilm islands across cervical & occlusal enamel */}
        {plaqueRemainingRatio > 0.02 && (
          <mesh
            geometry={plaqueShellGeo}
            material={plaqueMat}
            renderOrder={4}
            raycast={() => null}
          />
        )}

        {/* Contoured OpalDam-style Liquid Gingival Barrier Shield across exposed gum collar */}
        <mesh
          geometry={barrierApronGeo}
          material={barrierMat}
          visible={hasBarrierVisual}
          renderOrder={5}
          raycast={() => null}
        />

        {/* Raised cervical sealing bead straddling exact scalloped tooth-gum junction */}
        <mesh
          geometry={cervicalBeadGeo}
          material={barrierMat}
          visible={hasBarrierVisual}
          renderOrder={5}
          raycast={() => null}
        />

        {/* Full-crown surface-conforming 35% Hydrogen Peroxide Whitening Gel Coat */}
        <mesh
          geometry={gelCoatGeo}
          material={gelMat}
          visible={hasGelVisual}
          renderOrder={6}
          raycast={() => null}
        />
      </group>
    );
  }

  if (operationType === 'cavity_filling') {
    const etchRatio = Math.min(1, bondPrepPct / 100);
    const fillRatio = Math.min(1, fillPct / 100);
    const cureRatio = Math.min(1, curePct / 100);

    // Acid-etch blue (< 55%) transitions cleanly to warm amber bonding primer (>= 55%)
    const bondColor = etchRatio < 0.55 ? '#0284c7' : '#f59e0b';

    return (
      <group>
        {/* Prepared cavity floor shadow waiting to be filled */}
        {fillRatio < 0.85 && (
          <mesh
            position={[0, 0.904, 0.01]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[0.24, 0.2, 1]}
            renderOrder={4}
            raycast={() => null}
          >
            <circleGeometry args={[0.5, 24]} />
            <meshStandardMaterial
              color="#5c4938"
              roughness={0.92}
              transparent
              opacity={Math.max(0, 0.78 * (1 - fillRatio))}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Blue phosphoric Etch -> Gold Adhesive Bond layer inside cavity */}
        {etchRatio > 0.02 && fillRatio < 0.92 && (
          <mesh
            position={[0, 0.908, 0.01]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[0.14 + etchRatio * 0.09, 0.12 + etchRatio * 0.07, 1]}
            renderOrder={5}
            raycast={() => null}
          >
            <circleGeometry args={[0.5, 24]} />
            <meshPhysicalMaterial
              color={bondColor}
              emissive={bondColor}
              emissiveIntensity={0.18}
              roughness={0.08}
              clearcoat={1.0}
              transparent
              opacity={Math.min(0.8, 0.25 + etchRatio * 0.55) * (1 - fillRatio * 0.75)}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Packed tooth-colored Composite Resin Restoration rising flush into occlusal fossa */}
        {fillRatio > 0.02 && (
          <group position={[0, 0.896 + fillRatio * 0.022, 0.01]}>
            <mesh
              scale={[
                0.15 + fillRatio * 0.11,
                0.032 + fillRatio * 0.034,
                0.13 + fillRatio * 0.09,
              ]}
              renderOrder={6}
              raycast={() => null}
            >
              <sphereGeometry args={[0.5, 24, 18]} />
              <meshPhysicalMaterial
                color={cureRatio >= 0.9 ? '#faf6ec' : '#efe7d2'}
                roughness={0.44 - cureRatio * 0.3}
                metalness={0.0}
                clearcoat={0.18 + cureRatio * 0.78}
                clearcoatRoughness={0.12}
              />
            </mesh>
            {/* Secondary fissure lobe matching molar anatomical ridges */}
            <mesh
              position={[-0.035, 0.002, 0.025]}
              scale={[0.09 + fillRatio * 0.06, 0.026 + fillRatio * 0.024, 0.08 + fillRatio * 0.05]}
              renderOrder={6}
              raycast={() => null}
            >
              <sphereGeometry args={[0.5, 18, 14]} />
              <meshPhysicalMaterial
                color={cureRatio >= 0.9 ? '#faf6ec' : '#efe7d2'}
                roughness={0.44 - cureRatio * 0.3}
                clearcoat={0.18 + cureRatio * 0.78}
              />
            </mesh>
          </group>
        )}
      </group>
    );
  }

  return null;
}
