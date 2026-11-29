import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ToothLayer, useSimStore } from '../../store/useSimStore';
import {
  applyToothVertexShading,
  buildSolidMolarAssets,
  createMicroToothTexture,
} from './solidToothGeometry';
import { simAudio } from './simAudio';

interface Op4ToothReplacementSceneProps {
  targetRef: React.MutableRefObject<THREE.Vector3>;
  normalRef: React.MutableRefObject<THREE.Vector3>;
}

type Op4TargetKind = 'healthy' | 'bad' | 'gum' | 'socket' | 'new_tooth';

const MODEL_PATH = '/models/molar_case1.glb';
const TOOTH_SCALE = 0.78;
const LEFT_TOOTH_X = -0.345;
const RIGHT_TOOTH_X = 0.345;

function buildDualSocketGumGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(1.42, 0.56, 0.74, 72, 18, 32);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    const nx = vx / 0.71;
    const ny = vy / 0.28;
    const nz = vz / 0.37;
    const baseTaper = 1 - 0.16 * Math.pow(Math.max(0, -ny), 1.35);

    const x = vx * baseTaper * (1 - 0.11 * nz * nz);
    const z = vz * baseTaper * (1 - 0.16 * nx * nx);

    // Smooth non-folding elliptical dome and rounded base
    const edgeRound = 0.095 * (nx * nx + nz * nz * 0.88);
    let y = vy * 0.92 - 0.25 - ny * edgeRound * 0.48;

    // Scalloped gingival collar, interdental papilla & dual sockets along upper crest
    if (vy > -0.15) {
      const topMix = THREE.MathUtils.smoothstep(vy, -0.15, 0.28);
      const dL = Math.hypot((x - LEFT_TOOTH_X) / 0.25, z / 0.21);
      const dR = Math.hypot((x - RIGHT_TOOTH_X) / 0.25, z / 0.21);

      // Raised coral papilla between the two closely spaced molars
      const papilla = 0.072 * Math.exp(-(x * x) / 0.0085 - (z * z) / 0.042);

      // Scalloped gum crest encircling both sockets
      const collarL = 0.038 * Math.exp(-Math.pow(dL - 1.04, 2) / 0.07);
      const collarR = 0.038 * Math.exp(-Math.pow(dR - 1.04, 2) / 0.07);

      // Left tooth neck recess
      const leftPocket = dL < 0.85 ? -0.12 * Math.pow(1 - dL / 0.85, 1.3) : 0;

      // Right extraction socket concave crater (revealed when bad tooth is extracted)
      const rightSocket = dR < 0.96 ? -0.32 * Math.pow(Math.max(0, 1 - dR * dR), 0.75) : 0;

      y += (papilla + collarL + collarR + leftPocket + rightSocket) * topMix;
    }

    pos.setXYZ(i, x, y, z);
  }

  geom.computeVertexNormals();

  // Biological coral-pink gum shading with deeper rose margins & crimson socket well
  const basePink = new THREE.Color('#de6f86');
  const crestRose = new THREE.Color('#c54d68');
  const socketCrimson = new THREE.Color('#6f1525');
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    tmp.copy(basePink);

    const dR = Math.hypot((px - RIGHT_TOOTH_X) / 0.26, pz / 0.21);
    const dL = Math.hypot((px - LEFT_TOOTH_X) / 0.26, pz / 0.21);

    if (py > -0.02) {
      const crestMix = Math.max(
        0,
        Math.min(1, Math.exp(-Math.pow(dR - 1.0, 2) / 0.16) + Math.exp(-Math.pow(dL - 1.0, 2) / 0.16)),
      );
      tmp.lerp(crestRose, crestMix * 0.45);
    }

    if (dR < 0.92 && py < 0.04) {
      const depthMix = Math.max(0, Math.min(1, (0.04 - py) / 0.26)) * (1 - dR / 0.96);
      tmp.lerp(socketCrimson, Math.min(0.95, depthMix * 1.15));
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeBoundingSphere();
  return geom;
}

export function Op4ToothReplacementScene({
  targetRef,
  normalRef,
}: Op4ToothReplacementSceneProps) {
  const gltf = useGLTF(MODEL_PATH);

  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);
  const isFlinching = useSimStore((s) => s.isFlinching);
  const luxationPct = useSimStore((s) => s.luxationPct);
  const extractionPct = useSimStore((s) => s.extractionPct);
  const extractedToothState = useSimStore((s) => s.extractedToothState);
  const newToothPlaced = useSimStore((s) => s.newToothPlaced);
  const implantSeatPct = useSimStore((s) => s.implantSeatPct);
  const bleedingOpacity = useSimStore((s) => s.bleedingOpacity);
  const errorMarkers = useSimStore((s) => s.errorMarkers);

  const setDrilling = useSimStore((s) => s.setDrilling);
  const setToolBlocked = useSimStore((s) => s.setToolBlocked);
  const updateRaycastMetrics = useSimStore((s) => s.updateRaycastMetrics);
  const injectAnesthesia = useSimStore((s) => s.injectAnesthesia);
  const tickOperationAnesthesia = useSimStore((s) => s.tickOperationAnesthesia);
  const setAnesthesiaNotice = useSimStore((s) => s.setAnesthesiaNotice);
  const applySuction = useSimStore((s) => s.applySuction);
  const applyElevatorLuxation = useSimStore((s) => s.applyElevatorLuxation);
  const applyForcepsExtract = useSimStore((s) => s.applyForcepsExtract);
  const placeNewReplacementTooth = useSimStore((s) => s.placeNewReplacementTooth);
  const applyImplantTorque = useSimStore((s) => s.applyImplantTorque);
  const triggerGumTrauma = useSimStore((s) => s.triggerGumTrauma);

  const stageRef = useRef<THREE.Group>(null);
  const badToothRef = useRef<THREE.Group>(null);
  const newToothRef = useRef<THREE.Group>(null);
  const socketRingRef = useRef<THREE.Mesh>(null);

  const hoveredTargetRef = useRef<Op4TargetKind | null>(null);
  const lastCursorRef = useRef<THREE.Vector3 | null>(null);

  const microTex = useMemo(() => createMicroToothTexture(), []);

  const { healthyCrownGeo, badCrownGeo, newCrownGeo, rootsGeo, cariesGeo, gumGeo } =
    useMemo(() => {
      const assets = buildSolidMolarAssets(gltf.scene);
      const healthy = assets.crownGeo;
      const bad = healthy.clone();
      const fresh = healthy.clone();

      applyToothVertexShading(healthy, '#faf7ef', '#d9cbb3', '#e7d9bf', false);
      applyToothVertexShading(bad, '#8c7250', '#4b331d', '#5c4328', true);
      applyToothVertexShading(fresh, '#ffffff', '#e6dfd1', '#f3ede0', false);

      return {
        healthyCrownGeo: healthy,
        badCrownGeo: bad,
        newCrownGeo: fresh,
        rootsGeo: assets.rootsGeo,
        cariesGeo: assets.cariesGeo,
        gumGeo: buildDualSocketGumGeometry(),
      };
    }, [gltf.scene]);

  useEffect(() => {
    return () => {
      healthyCrownGeo.dispose();
      badCrownGeo.dispose();
      newCrownGeo.dispose();
      rootsGeo.dispose();
      cariesGeo.dispose();
      gumGeo.dispose();
      microTex.dispose();
    };
  }, [healthyCrownGeo, badCrownGeo, newCrownGeo, rootsGeo, cariesGeo, gumGeo, microTex]);

  useEffect(() => {
    const release = () => setDrilling(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [setDrilling]);

  useFrame((state, delta) => {
    // Flinch shake on pain/trauma
    if (stageRef.current) {
      if (isFlinching) {
        const t = state.clock.elapsedTime;
        stageRef.current.position.x = Math.sin(t * 48) * 0.04;
        stageRef.current.position.y = Math.abs(Math.sin(t * 34)) * 0.03;
        stageRef.current.rotation.z = Math.cos(t * 40) * 0.035;
      } else {
        stageRef.current.position.x = THREE.MathUtils.lerp(
          stageRef.current.position.x,
          0,
          Math.min(1, delta * 14),
        );
        stageRef.current.position.y = THREE.MathUtils.lerp(
          stageRef.current.position.y,
          0,
          Math.min(1, delta * 14),
        );
        stageRef.current.rotation.z = THREE.MathUtils.lerp(
          stageRef.current.rotation.z,
          0,
          Math.min(1, delta * 14),
        );
      }
    }

    // Animate decayed tooth luxation rock + extraction lift
    if (badToothRef.current && extractedToothState !== 'in_tray') {
      const luxNorm = luxationPct / 100;
      const extNorm = extractionPct / 100;
      const isLuxating = isDrilling && activeTool === 'elevator' && hoveredTargetRef.current === 'bad';
      const isPulling = isDrilling && activeTool === 'forceps' && hoveredTargetRef.current === 'bad';
      const t = state.clock.elapsedTime;

      const targetY =
        extractedToothState === 'in_hand'
          ? 0.58 + Math.sin(t * 3.5) * 0.015
          : 0.01 + luxNorm * 0.06 + extNorm * 0.44;
      const rockZ = isLuxating
        ? Math.sin(t * 16) * 0.09
        : isPulling
          ? Math.sin(t * 12) * 0.07
          : luxNorm * 0.045;
      const rockX = isLuxating ? Math.cos(t * 13) * 0.05 : 0;

      badToothRef.current.position.y = THREE.MathUtils.lerp(
        badToothRef.current.position.y,
        targetY,
        Math.min(1, delta * 12),
      );
      badToothRef.current.rotation.z = THREE.MathUtils.lerp(
        badToothRef.current.rotation.z,
        rockZ,
        Math.min(1, delta * 14),
      );
      badToothRef.current.rotation.x = THREE.MathUtils.lerp(
        badToothRef.current.rotation.x,
        rockX,
        Math.min(1, delta * 14),
      );
    }

    // Animate newly placed 3rd tooth settling flush as Torque Driver locks it in
    if (newToothRef.current && newToothPlaced) {
      const targetY = 0.01 + 0.065 * (1 - implantSeatPct / 100);
      newToothRef.current.position.y = THREE.MathUtils.lerp(
        newToothRef.current.position.y,
        targetY,
        Math.min(1, delta * 12),
      );
      const isTorquing =
        isDrilling && activeTool === 'implant_driver' && hoveredTargetRef.current === 'new_tooth';
      newToothRef.current.rotation.y = isTorquing
        ? Math.sin(state.clock.elapsedTime * 18) * 0.06
        : THREE.MathUtils.lerp(newToothRef.current.rotation.y, 0, Math.min(1, delta * 12));
    }

    if (socketRingRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4.5) * 0.07;
      socketRingRef.current.scale.set(pulse, 1, pulse);
    }

    if (!activeTool || !isDrilling || !hoveredTargetRef.current) return;

    const tgt = hoveredTargetRef.current;

    if (activeTool === 'syringe' && tgt === 'gum') {
      injectAnesthesia(delta);
    } else if (activeTool === 'elevator') {
      if (tgt === 'gum') {
        const pt = targetRef.current;
        const n = normalRef.current;
        triggerGumTrauma(delta, 'excavator', [pt.x, pt.y, pt.z], [n.x, n.y, n.z], []);
      } else if (tgt === 'bad' || tgt === 'healthy') {
        tickOperationAnesthesia(delta);
        applyElevatorLuxation(delta, tgt);
      }
    } else if (activeTool === 'forceps') {
      if (tgt === 'bad' || tgt === 'healthy') {
        tickOperationAnesthesia(delta);
        applyForcepsExtract(delta, tgt);
      }
    } else if (activeTool === 'suction') {
      applySuction(delta * 0.8, tgt === 'gum' ? 'gum' : 'tooth');
    } else if (activeTool === 'implant_driver') {
      if (tgt === 'new_tooth' || tgt === 'healthy') {
        tickOperationAnesthesia(delta * 0.65);
        applyImplantTorque(delta, tgt === 'new_tooth' ? 'new_tooth' : 'healthy');
      }
    }
  });

  const handleRaycast = (e: ThreeEvent<PointerEvent>) => {
    const visibleHits = e.intersections.filter(
      (hit) =>
        hit.object.visible &&
        !(extractedToothState !== 'in_socket' && hit.object.userData?.op4Target === 'bad'),
    );
    if (visibleHits.length === 0) return;

    if (e.buttons === 1) {
      e.stopPropagation();
    }

    const taggedHit =
      visibleHits.find((hit) => Boolean(hit.object.userData?.op4Target)) ?? visibleHits[0];
    let targetKind = (taggedHit.object.userData?.op4Target as Op4TargetKind) ?? 'gum';

    const point = taggedHit.point;
    const grp = stageRef.current;
    const localPt = grp ? grp.worldToLocal(point.clone()) : point.clone();

    // Treat clicking inside the empty right socket crest on the gum as targeting 'socket'
    if (
      targetKind === 'gum' &&
      extractedToothState === 'in_tray' &&
      !newToothPlaced &&
      Math.hypot((localPt.x - RIGHT_TOOTH_X) / 0.3, localPt.z / 0.25) < 1.05
    ) {
      targetKind = 'socket';
    }

    hoveredTargetRef.current = targetKind;
    setToolBlocked(false);

    targetRef.current.copy(point);
    if (taggedHit.face) {
      normalRef.current.copy(taggedHit.face.normal).normalize();
    }

    let cursorDelta = 0;
    if (lastCursorRef.current) {
      cursorDelta = point.distanceTo(lastCursorRef.current);
    } else {
      lastCursorRef.current = new THREE.Vector3();
    }
    lastCursorRef.current.copy(point);

    const layer: ToothLayer =
      targetKind === 'gum'
        ? 'gum'
        : targetKind === 'socket'
          ? 'dentin'
          : targetKind === 'bad'
            ? 'caries'
            : 'enamel';

    const depth = Math.min(4.5, Math.max(0, (0.85 - localPt.y) * 4.0));
    updateRaycastMetrics(depth, layer, cursorDelta);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    simAudio.unlock();
    if (!activeTool || e.button !== 0) return;

    const visibleHits = e.intersections.filter(
      (hit) =>
        hit.object.visible &&
        !(extractedToothState !== 'in_socket' && hit.object.userData?.op4Target === 'bad'),
    );
    if (visibleHits.length === 0) return;

    e.stopPropagation();
    setDrilling(true);
    handleRaycast(e);

    const tgt = hoveredTargetRef.current;
    if (!tgt) return;

    if (activeTool === 'syringe') {
      if (tgt !== 'gum') {
        setAnesthesiaNotice('Aim and hold on the pink front gum to inject anesthesia.');
      } else {
        injectAnesthesia(0.01);
      }
    } else if (activeTool === 'new_tooth') {
      tickOperationAnesthesia(0.01);
      placeNewReplacementTooth(tgt === 'socket' ? 'socket' : tgt === 'healthy' ? 'healthy' : 'gum');
    } else if (activeTool === 'elevator' && (tgt === 'bad' || tgt === 'healthy')) {
      tickOperationAnesthesia(0.01);
      applyElevatorLuxation(0.04, tgt);
    } else if (activeTool === 'forceps' && (tgt === 'bad' || tgt === 'healthy')) {
      tickOperationAnesthesia(0.01);
      applyForcepsExtract(0.04, tgt);
    } else if (activeTool === 'implant_driver' && (tgt === 'new_tooth' || tgt === 'healthy')) {
      tickOperationAnesthesia(0.01);
      applyImplantTorque(0.04, tgt === 'new_tooth' ? 'new_tooth' : 'healthy');
    } else if (activeTool === 'suction') {
      applySuction(0.05, tgt === 'gum' ? 'gum' : 'tooth');
    }
  };

  const handlePointerUp = () => setDrilling(false);

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!activeTool) return;
    handleRaycast(e);
  };

  const handlePointerOut = () => {
    hoveredTargetRef.current = null;
    lastCursorRef.current = null;
    updateRaycastMetrics(0, 'none', 0);
  };

  const showOpenSocket = extractedToothState !== 'in_socket' && !newToothPlaced;
  const socketReadyForPlacement =
    extractedToothState === 'in_tray' && !newToothPlaced && bleedingOpacity <= 0.25;

  return (
    <group
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
    >
      {/* Dual-Socket Coral Pink Gingival Ridge */}
      <mesh
        geometry={gumGeo}
        userData={{ op4Target: 'gum' }}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#ffffff"
          vertexColors
          roughness={0.34}
          roughnessMap={microTex}
          bumpMap={microTex}
          bumpScale={0.005}
          clearcoat={0.58}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Tooth 1 (Left): Healthy Adjacent Molar */}
      <group position={[LEFT_TOOTH_X, 0.01, 0]} scale={TOOTH_SCALE}>
        <mesh
          geometry={healthyCrownGeo}
          userData={{ op4Target: 'healthy' }}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#ffffff"
            vertexColors
            roughness={0.22}
            roughnessMap={microTex}
            bumpMap={microTex}
            bumpScale={0.004}
            clearcoat={0.85}
            clearcoatRoughness={0.14}
            ior={1.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={rootsGeo} userData={{ op4Target: 'healthy' }} castShadow receiveShadow>
          <meshStandardMaterial
            color="#c2ccb4"
            roughness={0.52}
            roughnessMap={microTex}
            bumpMap={microTex}
            bumpScale={0.004}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Tooth 2 (Right): Decayed / Bad Molar to Extract -> Steel Tray */}
      {extractedToothState !== 'in_tray' && (
        <group ref={badToothRef} position={[RIGHT_TOOTH_X, 0.01, 0]} scale={TOOTH_SCALE}>
          <mesh
            geometry={badCrownGeo}
            userData={{ op4Target: 'bad' }}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#ffffff"
              vertexColors
              roughness={0.36}
              roughnessMap={microTex}
              bumpMap={microTex}
              bumpScale={0.005}
              clearcoat={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={rootsGeo} userData={{ op4Target: 'bad' }} castShadow receiveShadow>
            <meshStandardMaterial
              color="#b6a98b"
              roughness={0.55}
              roughnessMap={microTex}
              bumpMap={microTex}
              bumpScale={0.005}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={cariesGeo} userData={{ op4Target: 'bad' }} castShadow>
            <meshStandardMaterial color="#2f1c11" roughness={0.9} metalness={0} />
          </mesh>
        </group>
      )}

      {/* Open Extraction Socket Target + Socket Bleeding Pool */}
      {showOpenSocket && (
        <group position={[RIGHT_TOOTH_X, 0.02, 0]}>
          {/* Invisible generous hit cushion over the empty socket */}
          <mesh
            position={[0, 0.03, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            userData={{ op4Target: 'socket' }}
          >
            <circleGeometry args={[0.25, 24]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {/* Glossy crimson blood pool inside the open extraction socket */}
          {bleedingOpacity > 0.02 && (
            <mesh
              position={[0, -0.02, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[1, 0.85, 1]}
              userData={{ op4Target: 'socket' }}
              renderOrder={6}
            >
              <circleGeometry args={[0.17 + bleedingOpacity * 0.07, 24]} />
              <meshPhysicalMaterial
                color="#7f1d1d"
                roughness={0.05}
                clearcoat={1.0}
                clearcoatRoughness={0.03}
                transparent
                opacity={Math.min(0.95, 0.3 + bleedingOpacity * 0.65)}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Subtle sky-blue placement ring once socket is dry & ready for New Tooth */}
          {socketReadyForPlacement && (
            <mesh
              ref={socketRingRef}
              position={[0, 0.06, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              raycast={() => null}
            >
              <ringGeometry args={[0.15, 0.19, 28]} />
              <meshBasicMaterial
                color={activeTool === 'new_tooth' ? '#38bdf8' : '#64748b'}
                transparent
                opacity={activeTool === 'new_tooth' ? 0.9 : 0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Tooth 3 (Right): New Pristine Replacement Tooth + Titanium Fixture */}
      {newToothPlaced && (
        <group ref={newToothRef} position={[RIGHT_TOOTH_X, 0.075, 0]} scale={TOOTH_SCALE}>
          <mesh
            geometry={newCrownGeo}
            userData={{ op4Target: 'new_tooth' }}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#ffffff"
              vertexColors
              roughness={0.16}
              roughnessMap={microTex}
              bumpMap={microTex}
              bumpScale={0.003}
              clearcoat={0.94}
              clearcoatRoughness={0.1}
              ior={1.55}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Titanium implant fixture root collar seating into socket */}
          <mesh position={[0, -0.22, 0]} userData={{ op4Target: 'new_tooth' }} castShadow>
            <cylinderGeometry args={[0.15, 0.09, 0.42, 20]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.26} />
          </mesh>
          {implantSeatPct < 99.9 && (
            <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
              <ringGeometry args={[0.25, 0.29, 28]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      )}

      {/* 3D Error Markers */}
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
