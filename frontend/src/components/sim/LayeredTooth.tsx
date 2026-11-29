import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ToothLayer, useSimStore } from '../../store/useSimStore';
import { RealisticBleedEffects } from './RealisticBleedEffects';
import { OperationVisuals } from './OperationVisuals';
import { simAudio } from './simAudio';

interface LayeredToothProps {
  targetRef: React.MutableRefObject<THREE.Vector3>;
  normalRef: React.MutableRefObject<THREE.Vector3>;
}

const MODEL_PATH = '/models/molar_case1.glb';
const OCCLUSAL_TOP_Y = 0.95;
const CARIES_BRUSH_RADIUS = 0.13;

function isInOcclusalFillZone(pt: THREE.Vector3): boolean {
  return pt.y >= 0.58 && Math.hypot(pt.x, pt.z - 0.01) <= 0.36;
}

function isBacksideCutawayZone(
  meshName: string,
  localPt: THREE.Vector3,
  localNormal: THREE.Vector3,
): boolean {
  if (
    meshName === 'Nerve_Bundle' ||
    meshName === 'Pulp_Chamber' ||
    meshName === 'Pulp_Vessels' ||
    meshName === 'Pulp_Veins'
  ) {
    return true;
  }
  if (meshName === 'Dentin_Layer') {
    return localPt.z < 0.02 || localNormal.z < -0.2;
  }
  if (meshName === 'Enamel_Layer') {
    const isCutawayWall = localPt.y < 0.625 && localPt.z < -0.072 && localNormal.z < -0.2;
    const isCutawayCeiling = localPt.z < -0.072 && localNormal.y < -0.25;
    return isCutawayWall || isCutawayCeiling;
  }
  if (meshName === 'Cementum_Layer') {
    const isCutawayWall =
      localPt.z < -0.05 && (localNormal.z < -0.2 || Math.abs(localPt.x) < 0.24);
    const isCutawayCeiling = localPt.z < -0.05 && localNormal.y < -0.25;
    return isCutawayWall || isCutawayCeiling;
  }
  return false;
}

function classifyMeshName(name: string): ToothLayer {
  if (name === 'Gingiva_Collar') return 'gum';
  if (name.startsWith('Caries_')) return 'caries';
  if (name === 'Nerve_Bundle') return 'nerve';
  if (name === 'Pulp_Chamber') return 'pulp';
  if (name === 'Cementum_Layer') return 'cementum';
  if (name === 'Dentin_Layer') return 'dentin';
  if (name === 'Enamel_Layer') return 'enamel';
  return 'none';
}

function createMicroSurfaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      // Subtle horizontal perikymata enamel bands + fine organic micro-grain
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

function applyBiologicalVertexShading(
  geom: THREE.BufferGeometry,
  baseHex: string,
  grooveHex: string,
  cejHex: string,
): void {
  const pos = geom.attributes.position;
  if (!pos) return;
  const base = new THREE.Color(baseHex);
  const groove = new THREE.Color(grooveHex);
  const cej = new THREE.Color(cejHex);
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    tmp.copy(base);

    // Subtle occlusal fossa warming on top chewing surface
    if (py > 0.68) {
      const r = Math.hypot(px, pz);
      const fossa = Math.max(0, 1 - r / 0.34);
      tmp.lerp(groove, fossa * 0.45);
    }

    // Warm biological cervical tint near CEJ gumline
    if (py < 0.25 && py > -0.15) {
      const cejBand = Math.max(0, 1 - Math.abs(py - 0.04) / 0.22);
      tmp.lerp(cej, cejBand * 0.42);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

const YELLOW_STAINED_ENAMEL = new THREE.Color('#d9ac4b');
const NATURAL_WHITE_ENAMEL = new THREE.Color('#ffffff');

export function LayeredTooth({ targetRef, normalRef }: LayeredToothProps) {
  const gltf = useGLTF(MODEL_PATH);

  const operationType = useSimStore((s) => s.operationType);
  const whiteningProgressPct = useSimStore((s) => s.whiteningProgressPct);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);
  const isFlinching = useSimStore((s) => s.isFlinching);
  const pusOpacity = useSimStore((s) => s.pusOpacity);
  const errorMarkers = useSimStore((s) => s.errorMarkers);
  const resetCounter = useSimStore((s) => s.resetCounter);

  const setDrilling = useSimStore((s) => s.setDrilling);
  const setToolBlocked = useSimStore((s) => s.setToolBlocked);
  const updateRaycastMetrics = useSimStore((s) => s.updateRaycastMetrics);
  const setCariesProgress = useSimStore((s) => s.setCariesProgress);
  const applySuction = useSimStore((s) => s.applySuction);
  const applyProphyPolish = useSimStore((s) => s.applyProphyPolish);
  const applyGingivalBarrier = useSimStore((s) => s.applyGingivalBarrier);
  const applyWhiteningGel = useSimStore((s) => s.applyWhiteningGel);
  const applyUvLight = useSimStore((s) => s.applyUvLight);
  const applyEtchBond = useSimStore((s) => s.applyEtchBond);
  const applyCompositeFill = useSimStore((s) => s.applyCompositeFill);
  const removeCompositeFill = useSimStore((s) => s.removeCompositeFill);
  const triggerGumTrauma = useSimStore((s) => s.triggerGumTrauma);
  const triggerToothTrauma = useSimStore((s) => s.triggerToothTrauma);
  const addToothBleedSite = useSimStore((s) => s.addToothBleedSite);
  const injectAnesthesia = useSimStore((s) => s.injectAnesthesia);
  const tickOperationAnesthesia = useSimStore((s) => s.tickOperationAnesthesia);
  const setAnesthesiaNotice = useSimStore((s) => s.setAnesthesiaNotice);
  const logError = useSimStore((s) => s.logError);

  const toothGroupRef = useRef<THREE.Group>(null);
  const enamelMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const gingivaMeshRef = useRef<THREE.Mesh | null>(null);
  const toothMeshesRef = useRef<THREE.Object3D[]>([]);
  const pusPoolRef = useRef<THREE.Mesh | null>(null);
  const pusPoolBaseYRef = useRef<number>(0.73);
  const cariesMeshesRef = useRef<THREE.Mesh[]>([]);
  const cariesCentersRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const removedCariesRef = useRef<Set<string>>(new Set());

  const lastCursorRef = useRef<THREE.Vector3 | null>(null);
  const lastGumBleedSampleRef = useRef<THREE.Vector3 | null>(null);
  const lastToothBleedSampleRef = useRef<THREE.Vector3 | null>(null);
  const excavateHoldSecRef = useRef<number>(0);
  const dripRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const drillPenetrationMmRef = useRef<number>(0);
  const lastNerveErrorTimeRef = useRef<number>(0);
  const rayHasNerveRef = useRef<boolean>(false);
  const isOverFluidRef = useRef<boolean>(false);
  const surfaceDepthMmRef = useRef<number>(0);
  const hoveredLayerRef = useRef<ToothLayer>('none');

  const toLocalPointNormal = (worldPt: THREE.Vector3, localFaceN: THREE.Vector3) => {
    const grp = toothGroupRef.current;
    const nVec = localFaceN.clone().normalize();
    if (!grp) {
      return {
        pt: [worldPt.x, worldPt.y, worldPt.z] as [number, number, number],
        norm: [nVec.x, nVec.y, nVec.z] as [number, number, number],
        ptVec: worldPt.clone(),
        nVec,
      };
    }
    const ptVec = grp.worldToLocal(worldPt.clone());
    return {
      pt: [ptVec.x, ptVec.y, ptVec.z] as [number, number, number],
      norm: [nVec.x, nVec.y, nVec.z] as [number, number, number],
      ptVec,
      nVec,
    };
  };

  const traceSurfaceDripPoints = (
    targets: THREE.Object3D[],
    worldPt: THREE.Vector3,
    localFaceN: THREE.Vector3,
  ): [number, number, number][] => {
    const grp = toothGroupRef.current;
    if (targets.length === 0 || !grp) return [];

    const { ptVec, nVec } = toLocalPointNormal(worldPt, localFaceN);
    const outX = nVec.x;
    const outZ = Math.abs(nVec.z) >= 0.2 ? nVec.z : ptVec.z >= 0 ? 0.45 : -0.45;
    const dirLocal = new THREE.Vector3(-outX, -0.04, -outZ).normalize();
    const dirWorld = dirLocal.clone().transformDirection(grp.matrixWorld).normalize();
    const dripPts: [number, number, number][] = [
      [
        ptVec.x + nVec.x * 0.006,
        ptVec.y + nVec.y * 0.006,
        ptVec.z + nVec.z * 0.006,
      ],
    ];

    for (let step = 1; step < 6; step++) {
      const stepY = ptVec.y - step * 0.044;
      const originLocal = new THREE.Vector3(
        ptVec.x + outX * 0.44,
        stepY,
        ptVec.z + outZ * 0.44,
      );
      const originWorld = originLocal.clone().applyMatrix4(grp.matrixWorld);
      dripRaycaster.set(originWorld, dirWorld);
      const hits = dripRaycaster.intersectObjects(targets, false);
      if (hits.length === 0) break;

      const hit = hits[0];
      const hitLocal = grp.worldToLocal(hit.point.clone());
      if (hit.face) {
        const hitNLocal = hit.face.normal.clone().normalize();
        hitLocal.addScaledVector(hitNLocal, 0.006);
      } else {
        hitLocal.z += 0.006;
      }
      dripPts.push([hitLocal.x, hitLocal.y, hitLocal.z]);
    }
    return dripPts;
  };

  const microTex = useMemo(() => createMicroSurfaceTexture(), []);

  const clonedScene = useMemo(() => {
    const root = gltf.scene.clone(true);
    const cariesList: THREE.Mesh[] = [];
    const cariesCenterMap = new Map<string, THREE.Vector3>();
    const toothMeshes: THREE.Object3D[] = [];

    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;

      if (
        child.name === 'Enamel_Layer' ||
        child.name === 'Cementum_Layer' ||
        child.name === 'Dentin_Layer' ||
        child.name === 'Pulp_Chamber'
      ) {
        toothMeshes.push(child);
      }

      if (
        child.name === 'Enamel_Layer' ||
        child.name === 'Dentin_Layer' ||
        child.name === 'Cementum_Layer' ||
        child.name === 'Pulp_Chamber' ||
        child.name === 'Gingiva_Collar'
      ) {
        // Keep organic exterior smooth while preserving crisp 90-degree CSG cut edges
        child.geometry = toCreasedNormals(child.geometry, (34 * Math.PI) / 180);
      }

      if (child.name === 'Enamel_Layer') {
        applyBiologicalVertexShading(child.geometry, '#faf7ef', '#d9cbb3', '#e7d9bf');
        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#ffffff'),
          vertexColors: true,
          roughness: 0.22,
          roughnessMap: microTex,
          bumpMap: microTex,
          bumpScale: 0.004,
          metalness: 0.0,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
          ior: 1.55,
          side: THREE.DoubleSide,
        });
        child.material = mat;
        enamelMatRef.current = mat;
      } else if (child.name === 'Dentin_Layer') {
        applyBiologicalVertexShading(child.geometry, '#e2c17f', '#cfa85f', '#d5b26b');
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#ffffff'),
          vertexColors: true,
          roughness: 0.42,
          roughnessMap: microTex,
          bumpMap: microTex,
          bumpScale: 0.005,
          metalness: 0.0,
          clearcoat: 0.18,
          side: THREE.DoubleSide,
        });
      } else if (child.name === 'Cementum_Layer') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#c2ccb4'),
          roughness: 0.52,
          roughnessMap: microTex,
          bumpMap: microTex,
          bumpScale: 0.005,
          metalness: 0.0,
          side: THREE.DoubleSide,
        });
      } else if (child.name === 'Pulp_Chamber') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#9e2336'),
          emissive: new THREE.Color('#3b0712'),
          emissiveIntensity: 0.18,
          roughness: 0.28,
          metalness: 0.0,
          clearcoat: 0.55,
          side: THREE.DoubleSide,
        });
      } else if (child.name === 'Nerve_Bundle') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#f5d076'),
          emissive: new THREE.Color('#78350f'),
          emissiveIntensity: 0.14,
          roughness: 0.32,
          metalness: 0.0,
          clearcoat: 0.35,
        });
      } else if (child.name === 'Pulp_Vessels') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#dc2626'),
          roughness: 0.2,
          metalness: 0.0,
          clearcoat: 0.7,
        });
      } else if (child.name === 'Pulp_Veins') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#2563eb'),
          roughness: 0.22,
          metalness: 0.0,
          clearcoat: 0.65,
        });
      } else if (child.name === 'Gingiva_Collar') {
        applyBiologicalVertexShading(child.geometry, '#de6f86', '#b84962', '#cf5c74');
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#ffffff'),
          vertexColors: true,
          roughness: 0.34,
          roughnessMap: microTex,
          bumpMap: microTex,
          bumpScale: 0.006,
          metalness: 0.0,
          clearcoat: 0.6,
          clearcoatRoughness: 0.22,
          side: THREE.FrontSide,
        });
        gingivaMeshRef.current = child;
      } else if (child.name === 'Blood_Pool') {
        // Replaced by RealisticBleedEffects (contoured occlusal, pulp cutaway & surface drip bleeds)
        child.visible = false;
        child.raycast = () => {};
      } else if (child.name === 'Pus_Pool') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#facc15'),
          emissive: new THREE.Color('#ca8a04'),
          emissiveIntensity: 0.28,
          roughness: 0.2,
          metalness: 0.0,
          clearcoat: 0.75,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        child.visible = false;
        child.renderOrder = 6;
        pusPoolRef.current = child;
        pusPoolBaseYRef.current = child.position.y;
      } else if (child.name.startsWith('Caries_')) {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#3e2719'),
          roughness: 0.88,
          metalness: 0.0,
        });
        child.geometry.computeBoundingBox();
        const center = new THREE.Vector3();
        child.geometry.boundingBox?.getCenter(center);
        cariesCenterMap.set(child.name, center);
        cariesList.push(child);
      }
    });

    cariesMeshesRef.current = cariesList;
    cariesCentersRef.current = cariesCenterMap;
    toothMeshesRef.current = toothMeshes;
    return root;
  }, [gltf.scene, microTex]);

  useEffect(() => {
    removedCariesRef.current.clear();
    const showCaries = operationType === 'cavity_removal';
    for (const mesh of cariesMeshesRef.current) {
      mesh.visible = showCaries;
    }
    drillPenetrationMmRef.current = 0;
  }, [resetCounter, operationType]);

  useEffect(() => {
    const handleGlobalPointerRelease = () => {
      setDrilling(false);
      drillPenetrationMmRef.current = 0;
    };
    window.addEventListener('pointerup', handleGlobalPointerRelease);
    window.addEventListener('pointercancel', handleGlobalPointerRelease);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerRelease);
      window.removeEventListener('pointercancel', handleGlobalPointerRelease);
    };
  }, [setDrilling]);

  const erodeCariesAtPoint = (worldPoint: THREE.Vector3, hitMeshName?: string) => {
    if (operationType !== 'cavity_removal') return;
    const total = cariesMeshesRef.current.length;
    if (total === 0) return;

    const grp = toothGroupRef.current;
    const localPt = grp ? grp.worldToLocal(worldPoint.clone()) : worldPoint.clone();
    let changed = false;

    for (const mesh of cariesMeshesRef.current) {
      if (!mesh.visible || removedCariesRef.current.has(mesh.name)) continue;
      const directHit = hitMeshName !== undefined && mesh.name === hitMeshName;
      const center = cariesCentersRef.current.get(mesh.name);
      const nearTip = center !== undefined && localPt.distanceTo(center) <= CARIES_BRUSH_RADIUS;
      if (directHit || nearTip) {
        removedCariesRef.current.add(mesh.name);
        mesh.visible = false;
        changed = true;
      }
    }

    if (changed) {
      const remaining = total - removedCariesRef.current.size;
      setCariesProgress(remaining, total);
    }
  };

  useFrame((state, delta) => {
    if (toothGroupRef.current) {
      if (isFlinching) {
        const t = state.clock.elapsedTime;
        toothGroupRef.current.position.x = Math.sin(t * 48) * 0.045;
        toothGroupRef.current.position.y = Math.abs(Math.sin(t * 34)) * 0.035;
        toothGroupRef.current.rotation.z = Math.cos(t * 40) * 0.04;
      } else {
        toothGroupRef.current.position.x = THREE.MathUtils.lerp(
          toothGroupRef.current.position.x,
          0,
          Math.min(1, delta * 14),
        );
        toothGroupRef.current.position.y = THREE.MathUtils.lerp(
          toothGroupRef.current.position.y,
          0,
          Math.min(1, delta * 14),
        );
        toothGroupRef.current.rotation.z = THREE.MathUtils.lerp(
          toothGroupRef.current.rotation.z,
          0,
          Math.min(1, delta * 14),
        );
      }
    }

    const pusPool = pusPoolRef.current;
    if (pusPool) {
      const isVisible = pusOpacity > 0.01;
      pusPool.visible = isVisible;
      if (isVisible) {
        const mat = pusPool.material as THREE.MeshPhysicalMaterial;
        mat.opacity = pusOpacity;
        const swell = 0.65 + pusOpacity * 0.55;
        pusPool.scale.set(swell, 0.4 + pusOpacity * 0.85, swell);
        pusPool.position.y = pusPoolBaseYRef.current + pusOpacity * 0.045;
      }
    }

    if (enamelMatRef.current) {
      const w = operationType === 'teeth_whitening' ? whiteningProgressPct / 100 : 1;
      enamelMatRef.current.color.copy(YELLOW_STAINED_ENAMEL).lerp(NATURAL_WHITE_ENAMEL, w);
      const targetRough =
        operationType === 'teeth_whitening'
          ? 0.36 - (plaqueCleanedPct / 100) * 0.1 - w * 0.1
          : 0.22;
      enamelMatRef.current.roughness = THREE.MathUtils.lerp(
        enamelMatRef.current.roughness,
        targetRough,
        Math.min(1, delta * 8),
      );
    }

    if (!activeTool) return;

    if (isDrilling && activeTool === 'syringe' && hoveredLayerRef.current === 'gum') {
      injectAnesthesia(delta);
    }

    if (
      isDrilling &&
      (activeTool === 'diamond_bur' || activeTool === 'excavator') &&
      hoveredLayerRef.current === 'gum'
    ) {
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      const movedFar =
        !lastGumBleedSampleRef.current ||
        localData.ptVec.distanceTo(lastGumBleedSampleRef.current) >= 0.045;
      const gumTargets = gingivaMeshRef.current ? [gingivaMeshRef.current] : [];
      let dripPts: [number, number, number][] = [];
      if (movedFar && gumTargets.length > 0) {
        dripPts = traceSurfaceDripPoints(gumTargets, targetRef.current, normalRef.current);
        lastGumBleedSampleRef.current = localData.ptVec.clone();
      }
      triggerGumTrauma(delta, activeTool, localData.pt, localData.norm, dripPts);
    }

    if (
      isDrilling &&
      (activeTool === 'diamond_bur' || activeTool === 'excavator') &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(delta);
      erodeCariesAtPoint(targetRef.current);
    }

    if (
      isDrilling &&
      activeTool === 'suction' &&
      (hoveredLayerRef.current !== 'none' || isOverFluidRef.current)
    ) {
      applySuction(delta * 0.65, hoveredLayerRef.current === 'gum' ? 'gum' : 'tooth');
    }

    if (
      isDrilling &&
      activeTool === 'excavator' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      const isOverCompositeFill =
        operationType === 'cavity_filling' &&
        useSimStore.getState().fillPct > 0 &&
        isInOcclusalFillZone(localData.ptVec);

      if (isOverCompositeFill) {
        excavateHoldSecRef.current = 0;
        removeCompositeFill(delta);
      } else {
        excavateHoldSecRef.current += delta;
        const isPulpOrNerve =
          hoveredLayerRef.current === 'pulp' || hoveredLayerRef.current === 'nerve';
        const holdThreshold =
          operationType === 'cavity_filling'
            ? 0.16
            : hoveredLayerRef.current === 'dentin' || hoveredLayerRef.current === 'cementum'
              ? 0.28
              : 0.42;
        const isExposedTissueTrauma =
          isPulpOrNerve ||
          (hoveredLayerRef.current !== 'caries' && excavateHoldSecRef.current >= holdThreshold);

        if (isExposedTissueTrauma) {
          const movedFar =
            !lastToothBleedSampleRef.current ||
            localData.ptVec.distanceTo(lastToothBleedSampleRef.current) >= 0.045;
          let dripPts: [number, number, number][] = [];
          if (movedFar) {
            dripPts = traceSurfaceDripPoints(
              toothMeshesRef.current,
              targetRef.current,
              normalRef.current,
            );
            lastToothBleedSampleRef.current = localData.ptVec.clone();
          }
          triggerToothTrauma(delta, 'excavator', localData.pt, localData.norm, dripPts);
        }

        if (isPulpOrNerve) {
          const now = performance.now();
          if (now - lastNerveErrorTimeRef.current > 1500) {
            lastNerveErrorTimeRef.current = now;
            const p = targetRef.current;
            logError(
              'NERVE_CONTACT',
              'Excavator scraped exposed nerve/pulp! Automatic flinch and bleeding triggered.',
              25,
              'critical',
              [p.x, p.y, p.z],
            );
          }
        }
      }
    }

    if (
      isDrilling &&
      activeTool === 'diamond_bur' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      drillPenetrationMmRef.current = Math.min(5.2, drillPenetrationMmRef.current + delta * 1.65);
      const totalDepth = Math.min(6.0, surfaceDepthMmRef.current + drillPenetrationMmRef.current);

      let effectiveLayer: ToothLayer = hoveredLayerRef.current;
      if (effectiveLayer !== 'caries') {
        if (totalDepth > 3.6 && rayHasNerveRef.current) {
          effectiveLayer = 'nerve';
        } else if (totalDepth > 2.8) {
          effectiveLayer = 'pulp';
        } else if (totalDepth >= 1.4) {
          effectiveLayer = 'dentin';
        }
      }

      updateRaycastMetrics(totalDepth, effectiveLayer, 0);

      const reachesVascularZone =
        totalDepth >= 1.55 ||
        effectiveLayer === 'dentin' ||
        effectiveLayer === 'cementum' ||
        effectiveLayer === 'pulp' ||
        effectiveLayer === 'nerve';

      if (reachesVascularZone) {
        const localData = toLocalPointNormal(targetRef.current, normalRef.current);
        const movedFar =
          !lastToothBleedSampleRef.current ||
          localData.ptVec.distanceTo(lastToothBleedSampleRef.current) >= 0.045;
        let dripPts: [number, number, number][] = [];
        if (movedFar) {
          dripPts = traceSurfaceDripPoints(
            toothMeshesRef.current,
            targetRef.current,
            normalRef.current,
          );
          lastToothBleedSampleRef.current = localData.ptVec.clone();
        }
        triggerToothTrauma(delta, 'diamond_bur', localData.pt, localData.norm, dripPts);
      }

      if (effectiveLayer === 'nerve' || effectiveLayer === 'pulp' || totalDepth > 3.6) {
        const now = performance.now();
        if (now - lastNerveErrorTimeRef.current > 1500) {
          lastNerveErrorTimeRef.current = now;
          const p = targetRef.current;
          const localData = toLocalPointNormal(p, normalRef.current);
          const dripPts = traceSurfaceDripPoints(
            toothMeshesRef.current,
            p,
            normalRef.current,
          );
          addToothBleedSite(localData.pt, localData.norm, dripPts);
          logError(
            'NERVE_CONTACT',
            'Drill touched nerve/pulp! Automatic flinch and bleeding triggered.',
            25,
            'critical',
            [p.x, p.y, p.z],
          );
        }
      }
    }

    if (
      isDrilling &&
      activeTool === 'prophy_polisher' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(delta * 0.65);
      applyProphyPolish(delta);
    }

    if (isDrilling && activeTool === 'gingival_barrier' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(delta * 0.45);
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      applyGingivalBarrier(localData.pt, hoveredLayerRef.current, delta);
    }

    if (isDrilling && activeTool === 'whitening_gel' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(delta * 0.65);
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      applyWhiteningGel(localData.pt, hoveredLayerRef.current, delta);
    }

    if (isDrilling && activeTool === 'uv_light' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(delta * 0.65);
      applyUvLight(delta, hoveredLayerRef.current);
    }

    if (
      isDrilling &&
      activeTool === 'etch_bond' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(delta * 0.65);
      applyEtchBond(delta);
    }

    if (
      isDrilling &&
      activeTool === 'composite_applicator' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(delta * 0.65);
      applyCompositeFill(delta);
    }
  });

  const handleRaycast = (e: ThreeEvent<PointerEvent>, allowErode: boolean): boolean => {
    const visibleHits = e.intersections.filter((hit) => hit.object.visible);
    if (visibleHits.length === 0) return false;

    if (e.buttons === 1) {
      e.stopPropagation();
    }

    const frontDist = visibleHits[0].distance;
    const cariesHit = visibleHits.find(
      (hit) => hit.object.name.startsWith('Caries_') && hit.distance - frontDist < 0.65,
    );
    const nonFluidHit = visibleHits.find(
      (hit) => hit.object.name !== 'Blood_Pool' && hit.object.name !== 'Pus_Pool',
    );
    const primaryHit = cariesHit ?? nonFluidHit ?? visibleHits[0];

    const point = primaryHit.point;
    const grp = toothGroupRef.current;
    const localPt = grp ? grp.worldToLocal(point.clone()) : point.clone();
    const localNormal = primaryHit.face
      ? primaryHit.face.normal.clone().normalize()
      : new THREE.Vector3(0, 1, 0);

    if (isBacksideCutawayZone(primaryHit.object.name, localPt, localNormal)) {
      hoveredLayerRef.current = 'none';
      isOverFluidRef.current = false;
      rayHasNerveRef.current = false;
      lastCursorRef.current = null;
      drillPenetrationMmRef.current = 0;
      excavateHoldSecRef.current = 0;
      setToolBlocked(true);
      updateRaycastMetrics(0, 'none', 0);
      return true;
    }

    setToolBlocked(false);

    isOverFluidRef.current = visibleHits.some(
      (hit) => hit.object.name === 'Blood_Pool' || hit.object.name === 'Pus_Pool',
    );
    rayHasNerveRef.current = visibleHits.some(
      (hit) => hit.object.name === 'Nerve_Bundle' || hit.object.name === 'Pulp_Chamber',
    );

    targetRef.current.copy(point);
    if (primaryHit.face) {
      normalRef.current.copy(localNormal);
    }

    let cursorDelta = 0;
    if (lastCursorRef.current) {
      cursorDelta = point.distanceTo(lastCursorRef.current);
    } else {
      lastCursorRef.current = new THREE.Vector3();
    }
    lastCursorRef.current.copy(point);

    const surfaceDepth = Math.min(6.0, Math.max(0, (OCCLUSAL_TOP_Y - point.y) * 5.0));
    surfaceDepthMmRef.current = surfaceDepth;

    const baseLayer = classifyMeshName(primaryHit.object.name);
    hoveredLayerRef.current =
      baseLayer === 'none' && isOverFluidRef.current ? 'enamel' : baseLayer;

    const totalDepth = Math.min(
      6.0,
      surfaceDepth +
        (isDrilling && activeTool === 'diamond_bur' ? drillPenetrationMmRef.current : 0),
    );
    updateRaycastMetrics(totalDepth, hoveredLayerRef.current, cursorDelta);

    if (
      allowErode &&
      operationType === 'cavity_removal' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum' &&
      (activeTool === 'diamond_bur' || activeTool === 'excavator')
    ) {
      erodeCariesAtPoint(point, baseLayer === 'caries' ? primaryHit.object.name : undefined);
    }
    return false;
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    simAudio.unlock();
    if (!activeTool) return;
    if (e.button !== 0) return;

    const visibleHits = e.intersections.filter((hit) => hit.object.visible);
    if (visibleHits.length === 0) return;

    e.stopPropagation();
    const isBlocked = handleRaycast(e, true);
    if (isBlocked) {
      setDrilling(false);
      setToolBlocked(true, 'Anatomical nerve & pulp cutaway is view-only — tools cannot be used here.');
      return;
    }

    setDrilling(true);
    excavateHoldSecRef.current = 0;

    if (activeTool === 'syringe') {
      const hitGum = visibleHits.some((hit) => hit.object.name === 'Gingiva_Collar');
      if (!hitGum) {
        setAnesthesiaNotice('Aim and hold on the pink front gum to inject anesthesia.');
      } else {
        injectAnesthesia(0.01);
      }
    } else if (
      (activeTool === 'diamond_bur' || activeTool === 'excavator') &&
      hoveredLayerRef.current === 'gum'
    ) {
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      const gumTargets = gingivaMeshRef.current ? [gingivaMeshRef.current] : [];
      const dripPts =
        gumTargets.length > 0
          ? traceSurfaceDripPoints(gumTargets, targetRef.current, normalRef.current)
          : [];
      lastGumBleedSampleRef.current = localData.ptVec.clone();
      triggerGumTrauma(0.14, activeTool, localData.pt, localData.norm, dripPts);
    } else if (
      (activeTool === 'diamond_bur' || activeTool === 'excavator') &&
      hoveredLayerRef.current !== 'none'
    ) {
      tickOperationAnesthesia(0.01);
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      const isOverCompositeFill =
        activeTool === 'excavator' &&
        operationType === 'cavity_filling' &&
        useSimStore.getState().fillPct > 0 &&
        isInOcclusalFillZone(localData.ptVec);

      if (isOverCompositeFill) {
        removeCompositeFill(0.06);
      } else if (hoveredLayerRef.current === 'pulp' || hoveredLayerRef.current === 'nerve') {
        const dripPts = traceSurfaceDripPoints(
          toothMeshesRef.current,
          targetRef.current,
          normalRef.current,
        );
        lastToothBleedSampleRef.current = localData.ptVec.clone();
        triggerToothTrauma(0.22, activeTool, localData.pt, localData.norm, dripPts);
      }
    } else if (
      activeTool === 'prophy_polisher' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(0.01);
      applyProphyPolish(0.02);
    } else if (activeTool === 'gingival_barrier' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(0.01);
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      applyGingivalBarrier(localData.pt, hoveredLayerRef.current, 0.06);
    } else if (activeTool === 'whitening_gel' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(0.01);
      const localData = toLocalPointNormal(targetRef.current, normalRef.current);
      applyWhiteningGel(localData.pt, hoveredLayerRef.current, 0.04);
    } else if (activeTool === 'uv_light' && hoveredLayerRef.current !== 'none') {
      tickOperationAnesthesia(0.01);
      applyUvLight(0.02, hoveredLayerRef.current);
    } else if (
      activeTool === 'etch_bond' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(0.01);
      applyEtchBond(0.02);
    } else if (
      activeTool === 'composite_applicator' &&
      hoveredLayerRef.current !== 'none' &&
      hoveredLayerRef.current !== 'gum'
    ) {
      tickOperationAnesthesia(0.01);
      applyCompositeFill(0.02);
    }
  };

  const handlePointerUp = () => {
    setDrilling(false);
    drillPenetrationMmRef.current = 0;
    excavateHoldSecRef.current = 0;
    lastGumBleedSampleRef.current = null;
    lastToothBleedSampleRef.current = null;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!activeTool) return;
    const isBlocked = handleRaycast(e, isDrilling);
    if (isBlocked && isDrilling) {
      setDrilling(false);
    }
  };

  const handlePointerOut = () => {
    hoveredLayerRef.current = 'none';
    isOverFluidRef.current = false;
    lastCursorRef.current = null;
    drillPenetrationMmRef.current = 0;
    excavateHoldSecRef.current = 0;
    lastGumBleedSampleRef.current = null;
    lastToothBleedSampleRef.current = null;
    setToolBlocked(false);
    updateRaycastMetrics(0, 'none', 0);
  };

  return (
    <group ref={toothGroupRef}>
      <primitive
        object={clonedScene}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
      />

      <RealisticBleedEffects />
      <OperationVisuals />

      {/* 3D Crimson Error Markers */}
      {errorMarkers.map((marker) => (
        <mesh key={marker.id} position={marker.position}>
          <sphereGeometry args={[0.028, 16, 16]} />
          <meshStandardMaterial
            color={marker.severity === 'critical' ? '#ef4444' : '#f59e0b'}
            emissive={marker.severity === 'critical' ? '#dc2626' : '#d97706'}
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
