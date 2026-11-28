import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';

const PLAQUE_SPOTS: Array<{ pos: [number, number, number]; rot: [number, number, number]; s: [number, number] }> = [
  { pos: [-0.14, 0.14, 0.255], rot: [-0.22, -0.35, 0.1], s: [0.16, 0.09] },
  { pos: [0.14, 0.15, 0.255], rot: [-0.22, 0.35, -0.1], s: [0.16, 0.09] },
  { pos: [0.0, 0.18, 0.27], rot: [-0.18, 0, 0], s: [0.19, 0.09] },
  { pos: [-0.08, 0.56, 0.31], rot: [-0.05, -0.18, 0.2], s: [0.13, 0.15] },
  { pos: [0.09, 0.54, 0.31], rot: [-0.05, 0.18, -0.2], s: [0.12, 0.14] },
];

export function OperationVisuals() {
  const operationType = useSimStore((s) => s.operationType);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const gumBarrierApplied = useSimStore((s) => s.gumBarrierApplied);
  const whiteningGelPct = useSimStore((s) => s.whiteningGelPct);
  const whiteningProgressPct = useSimStore((s) => s.whiteningProgressPct);
  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);

  const bondPrepPct = useSimStore((s) => s.bondPrepPct);
  const fillPct = useSimStore((s) => s.fillPct);
  const curePct = useSimStore((s) => s.curePct);

  const gelGlowRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const barrierGeo = useMemo(() => {
    // Contoured teal protective liquid dam ribbon hugging front gingival margin
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.015, 0.16),
      new THREE.Vector3(-0.24, 0.025, 0.245),
      new THREE.Vector3(-0.11, 0.035, 0.285),
      new THREE.Vector3(0.0, 0.042, 0.295),
      new THREE.Vector3(0.11, 0.035, 0.285),
      new THREE.Vector3(0.24, 0.025, 0.245),
      new THREE.Vector3(0.36, 0.015, 0.16),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.024, 10, false);
  }, []);

  useFrame((state) => {
    if (!gelGlowRef.current || operationType !== 'teeth_whitening') return;
    const isPhotoActivating = isDrilling && activeTool === 'uv_light' && whiteningGelPct > 5;
    gelGlowRef.current.emissiveIntensity = isPhotoActivating
      ? 0.45 + Math.sin(state.clock.elapsedTime * 9) * 0.15
      : 0.14;
  });

  if (operationType === 'teeth_whitening') {
    const plaqueRemainingRatio = Math.max(0, 1 - plaqueCleanedPct / 100);
    const gelRatio = Math.min(1, whiteningGelPct / 100);
    const activeGelAlpha = gelRatio * (1 - (whiteningProgressPct / 100) * 0.45);

    return (
      <group>
        {/* Biofilm & tartar stains fading during Prophy Polishing */}
        {plaqueRemainingRatio > 0.02 &&
          PLAQUE_SPOTS.map((spot, idx) => (
            <mesh
              key={idx}
              position={spot.pos}
              rotation={spot.rot}
              scale={[spot.s[0], spot.s[1], 1]}
              renderOrder={4}
              raycast={() => null}
            >
              <circleGeometry args={[0.5, 20]} />
              <meshStandardMaterial
                color="#9a6b24"
                roughness={0.85}
                transparent
                opacity={plaqueRemainingRatio * 0.58}
                depthWrite={false}
              />
            </mesh>
          ))}

        {/* Blue light-cured Liquid Dam Gingival Barrier along cervical gumline */}
        {gumBarrierApplied && (
          <mesh geometry={barrierGeo} renderOrder={5} raycast={() => null}>
            <meshPhysicalMaterial
              color="#0ea5e9"
              emissive="#0369a1"
              emissiveIntensity={0.22}
              roughness={0.18}
              clearcoat={0.95}
            />
          </mesh>
        )}

        {/* Translucent 35% Hydrogen Peroxide Whitening Gel Coat */}
        {gelRatio > 0.02 && (
          <mesh
            position={[0, 0.5, 0.314]}
            scale={[0.42, 0.52, 0.1]}
            renderOrder={5}
            raycast={() => null}
          >
            <sphereGeometry args={[0.5, 24, 18]} />
            <meshPhysicalMaterial
              ref={gelGlowRef}
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={0.15}
              roughness={0.08}
              clearcoat={1.0}
              transparent
              opacity={Math.max(0.12, activeGelAlpha * 0.46)}
              depthWrite={false}
            />
          </mesh>
        )}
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
                roughness={0.44 - cureRatio * 0.30}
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
                roughness={0.44 - cureRatio * 0.30}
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
