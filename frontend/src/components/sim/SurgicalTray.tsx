import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';
import {
  applyToothVertexShading,
  buildSolidMolarAssets,
  createMicroToothTexture,
} from './solidToothGeometry';
import { simAudio } from './simAudio';

interface SurgicalTrayProps {
  targetRef: React.MutableRefObject<THREE.Vector3>;
  normalRef: React.MutableRefObject<THREE.Vector3>;
}

const MODEL_PATH = '/models/molar_case1.glb';
const TRAY_POS: [number, number, number] = [1.06, -0.34, 0.28];

function createRoundedTrayShape(width: number, depth: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

export function SurgicalTray({ targetRef, normalRef }: SurgicalTrayProps) {
  const gltf = useGLTF(MODEL_PATH);
  const operationType = useSimStore((s) => s.operationType);
  const extractedToothState = useSimStore((s) => s.extractedToothState);
  const placeBadToothInTray = useSimStore((s) => s.placeBadToothInTray);
  const updateRaycastMetrics = useSimStore((s) => s.updateRaycastMetrics);

  const ringRef = useRef<THREE.Mesh>(null);
  const toothDropRef = useRef<THREE.Group>(null);

  const microTex = useMemo(() => createMicroToothTexture(), []);

  const { outerRimGeo, innerFloorGeo, padGeo, guideRingGeo } = useMemo(() => {
    const outerShape = createRoundedTrayShape(0.56, 0.38, 0.11);
    const innerHole = createRoundedTrayShape(0.46, 0.28, 0.08);
    outerShape.holes.push(innerHole);

    const rim = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.013,
      bevelSegments: 4,
    });
    rim.rotateX(-Math.PI / 2);

    const floorShape = createRoundedTrayShape(0.51, 0.33, 0.09);
    const floor = new THREE.ExtrudeGeometry(floorShape, {
      depth: 0.016,
      bevelEnabled: false,
    });
    floor.rotateX(-Math.PI / 2);

    const padShape = createRoundedTrayShape(0.43, 0.25, 0.07);
    const pad = new THREE.ExtrudeGeometry(padShape, {
      depth: 0.008,
      bevelEnabled: false,
    });
    pad.rotateX(-Math.PI / 2);

    const ring = new THREE.RingGeometry(0.18, 0.22, 36);
    ring.rotateX(-Math.PI / 2);

    return { outerRimGeo: rim, innerFloorGeo: floor, padGeo: pad, guideRingGeo: ring };
  }, []);

  const { badCrownGeo, rootsGeo, cariesGeo } = useMemo(() => {
    const assets = buildSolidMolarAssets(gltf.scene);
    applyToothVertexShading(assets.crownGeo, '#8c7250', '#4b331d', '#5c4328', true);
    return {
      badCrownGeo: assets.crownGeo,
      rootsGeo: assets.rootsGeo,
      cariesGeo: assets.cariesGeo,
    };
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      outerRimGeo.dispose();
      innerFloorGeo.dispose();
      padGeo.dispose();
      guideRingGeo.dispose();
      badCrownGeo.dispose();
      rootsGeo.dispose();
      cariesGeo.dispose();
      microTex.dispose();
    };
  }, [
    outerRimGeo,
    innerFloorGeo,
    padGeo,
    guideRingGeo,
    badCrownGeo,
    rootsGeo,
    cariesGeo,
    microTex,
  ]);

  useFrame((state, delta) => {
    if (operationType !== 'tooth_replacement') return;

    if (ringRef.current && extractedToothState === 'in_hand') {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.07;
      ringRef.current.scale.set(pulse, 1, pulse);
    }

    if (toothDropRef.current && extractedToothState === 'in_tray') {
      toothDropRef.current.position.y = THREE.MathUtils.lerp(
        toothDropRef.current.position.y,
        0.095,
        Math.min(1, delta * 16),
      );
    }
  });

  if (operationType !== 'tooth_replacement') return null;

  const updateTrayTarget = (e: ThreeEvent<PointerEvent>) => {
    targetRef.current.set(TRAY_POS[0], TRAY_POS[1] + 0.14, TRAY_POS[2]);
    normalRef.current.set(0, 1, 0);
    updateRaycastMetrics(0, 'none', 0);
    if (e.buttons === 1) e.stopPropagation();
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    simAudio.unlock();
    e.stopPropagation();
    updateTrayTarget(e);
    if (extractedToothState === 'in_hand') {
      placeBadToothInTray();
    }
  };

  return (
    <group
      position={TRAY_POS}
      rotation={[0.24, -0.26, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={updateTrayTarget}
    >
      {/* Brushed stainless steel surgical tray base & raised rolled lip */}
      <mesh geometry={innerFloorGeo} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh geometry={outerRimGeo} position={[0, 0.008, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#e2e8f0"
          metalness={0.94}
          roughness={0.18}
          clearcoat={0.45}
        />
      </mesh>

      {/* Sterile dark surgical gauze liner inside tray */}
      <mesh geometry={padGeo} position={[0, 0.018, 0]} receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Pulsing target ring when bad tooth is extracted and awaiting tray placement */}
      {extractedToothState === 'in_hand' && (
        <mesh ref={ringRef} geometry={guideRingGeo} position={[0, 0.085, 0]}>
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Extracted decayed molar resting horizontally on the stainless steel tray */}
      {extractedToothState === 'in_tray' && (
        <group
          ref={toothDropRef}
          position={[0.02, 0.24, 0.01]}
          rotation={[0.22, 0.42, Math.PI / 2]}
          scale={0.28}
        >
          <mesh geometry={badCrownGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#ffffff"
              vertexColors
              roughness={0.34}
              roughnessMap={microTex}
              bumpMap={microTex}
              bumpScale={0.004}
              clearcoat={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={rootsGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color="#b6a98b"
              roughness={0.55}
              roughnessMap={microTex}
              bumpMap={microTex}
              bumpScale={0.005}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={cariesGeo} castShadow>
            <meshStandardMaterial color="#2f1c11" roughness={0.9} metalness={0} />
          </mesh>
        </group>
      )}
    </group>
  );
}
