import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MAX_SYRINGE_ML, useSimStore } from '../../store/useSimStore';

interface HandpieceProps {
  targetRef: React.MutableRefObject<THREE.Vector3>;
  normalRef: React.MutableRefObject<THREE.Vector3>;
}

const DEFAULT_UP = new THREE.Vector3(0, 1, 0);

export function Handpiece({ targetRef, normalRef }: HandpieceProps) {
  const operationType = useSimStore((s) => s.operationType);
  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);
  const syringeDoseMl = useSimStore((s) => s.syringeDoseMl);

  const groupRef = useRef<THREE.Group>(null);
  const burRef = useRef<THREE.Mesh>(null);
  const prophyCupRef = useRef<THREE.Mesh>(null);
  const desiredQuat = useRef(new THREE.Quaternion());
  const desiredPos = useRef(new THREE.Vector3());
  const ledTarget = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    // Prevent the active instrument mesh under the cursor from stealing tooth raycasts
    group.traverse((obj) => {
      obj.raycast = () => {};
    });
  }, [activeTool, operationType]);

  useFrame((state, delta) => {
    if (!activeTool) return;
    const group = groupRef.current;
    if (!group) return;

    const target = targetRef.current;
    const normal = normalRef.current.clone().normalize();

    const vibX =
      isDrilling && activeTool === 'diamond_bur'
        ? Math.sin(state.clock.elapsedTime * 95) * 0.006
        : 0;
    const vibZ =
      isDrilling && activeTool === 'diamond_bur'
        ? Math.cos(state.clock.elapsedTime * 88) * 0.006
        : 0;

    desiredPos.current.set(target.x + vibX, target.y + (isDrilling ? 0.01 : 0.06), target.z + vibZ);
    group.position.lerp(desiredPos.current, Math.min(1, delta * 22));

    const tiltedNormal = normal
      .lerp(new THREE.Vector3(0.18, 0.94, 0.28).normalize(), 0.55)
      .normalize();
    desiredQuat.current.setFromUnitVectors(DEFAULT_UP, tiltedNormal);
    group.quaternion.slerp(desiredQuat.current, Math.min(1, delta * 18));

    if (burRef.current && activeTool === 'diamond_bur') {
      const spinSpeed = isDrilling ? 48 : 6;
      burRef.current.rotation.y += delta * spinSpeed;
    }

    if (prophyCupRef.current && activeTool === 'prophy_polisher') {
      const spinSpeed = isDrilling ? 22 : 3;
      prophyCupRef.current.rotation.y += delta * spinSpeed;
    }
  });

  if (!activeTool) return null;

  const fillRatio = Math.max(0, Math.min(1, syringeDoseMl / MAX_SYRINGE_ML));
  const liquidHeight = 0.44 * fillRatio;

  return (
    <group ref={groupRef} position={[0, 0.72, 0]} scale={0.78}>
      <primitive object={ledTarget} position={[0, 0, 0]} />
      <spotLight
        position={[0.12, 0.36, 0.06]}
        target={ledTarget}
        angle={0.42}
        penumbra={0.5}
        distance={2.2}
        intensity={isDrilling ? 3.0 : 1.0}
        color="#e0f2fe"
      />

      {activeTool === 'diamond_bur' && (
        <group>
          <mesh ref={burRef} position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.008, 0.28, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.064, 0.062, 0.15, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.38, 0.44, 0]} rotation={[0, 0, -Math.PI / 2.25]} castShadow>
            <cylinderGeometry args={[0.044, 0.064, 0.84, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      )}

      {activeTool === 'excavator' && (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow>
            <sphereGeometry args={[0.028, 16, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.05, 0.18, 0]} rotation={[0, 0, -0.32]} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.3, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.32, 0.54, 0]} rotation={[0, 0, -0.68]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 0.72, 18]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.4} roughness={0.35} />
          </mesh>
        </group>
      )}

      {activeTool === 'suction' && (
        <group>
          <mesh position={[0.06, 0.22, 0]} rotation={[0, 0, -0.25]} castShadow>
            <cylinderGeometry args={[0.032, 0.028, 0.44, 18]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              metalness={0.1}
              roughness={0.18}
              clearcoat={0.8}
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh position={[0.32, 0.56, 0]} rotation={[0, 0, -0.75]} castShadow>
            <cylinderGeometry args={[0.046, 0.042, 0.6, 18]} />
            <meshStandardMaterial color="#0284c7" metalness={0.35} roughness={0.3} />
          </mesh>
        </group>
      )}

      {activeTool === 'syringe' && (
        <group>
          {/* Fine anesthetic needle */}
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.007, 0.004, 0.32, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          {/* Transparent carpule barrel */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.52, 20]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              metalness={0.05}
              roughness={0.1}
              clearcoat={0.9}
              transparent
              opacity={0.36}
              depthWrite={false}
            />
          </mesh>
          {/* Dynamic anesthesia liquid inside syringe barrel */}
          {fillRatio > 0.005 && (
            <mesh position={[0, 0.33 + liquidHeight / 2, 0]}>
              <cylinderGeometry args={[0.044, 0.044, liquidHeight, 18]} />
              <meshPhysicalMaterial
                color="#38bdf8"
                emissive="#0284c7"
                emissiveIntensity={0.25}
                transparent
                opacity={0.85}
                roughness={0.14}
              />
            </mesh>
          )}
          {/* Moving plunger stopper & rod */}
          <mesh position={[0, 0.34 + liquidHeight, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.03, 18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.58 + liquidHeight, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.44, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.81 + liquidHeight, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.052, 0.024, 18]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      )}

      {activeTool === 'prophy_polisher' && (
        <group>
          <mesh ref={prophyCupRef} position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.062, 0.1, 16]} />
            <meshStandardMaterial color="#14b8a6" roughness={0.45} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.05, 0.18, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.36, 0.44, 0]} rotation={[0, 0, -Math.PI / 2.25]} castShadow>
            <cylinderGeometry args={[0.044, 0.062, 0.84, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {activeTool === 'gingival_barrier' && (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.008, 0.24, 12]} />
            <meshStandardMaterial color="#0284c7" metalness={0.45} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.046, 0.5, 18]} />
            <meshPhysicalMaterial color="#38bdf8" roughness={0.22} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.26, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>
      )}

      {activeTool === 'whitening_gel' && (
        <group>
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.036, 0.16, 14]} />
            <meshPhysicalMaterial color="#a5f3fc" roughness={0.18} clearcoat={0.8} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.052, 0.56, 18]} />
            <meshPhysicalMaterial color="#ecfeff" roughness={0.25} clearcoat={0.6} />
          </mesh>
          <mesh position={[0, 0.44, 0.02]}>
            <cylinderGeometry args={[0.057, 0.057, 0.12, 18]} />
            <meshStandardMaterial color="#06b6d4" roughness={0.35} />
          </mesh>
        </group>
      )}

      {activeTool === 'uv_light' && (
        <group>
          {/* Optical LED wand tip + protective amber shield + active glowing light cone */}
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, -0.18]} castShadow>
            <cylinderGeometry args={[0.038, 0.03, 0.28, 18]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.03, 18]} />
            <meshBasicMaterial color={operationType === 'teeth_whitening' ? '#22d3ee' : '#3b82f6'} />
          </mesh>
          <mesh position={[0.03, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.012, 24]} />
            <meshPhysicalMaterial
              color="#f97316"
              transparent
              opacity={0.78}
              roughness={0.15}
              clearcoat={0.8}
            />
          </mesh>
          <mesh position={[0.3, 0.48, 0]} rotation={[0, 0, -0.78]} castShadow>
            <cylinderGeometry args={[0.046, 0.052, 0.68, 20]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.32} />
          </mesh>
          {isDrilling && (
            <>
              <mesh position={[0, -0.16, 0]}>
                <cylinderGeometry args={[0.04, 0.22, 0.34, 24, 1, true]} />
                <meshBasicMaterial
                  color={operationType === 'teeth_whitening' ? '#38bdf8' : '#2563eb'}
                  transparent
                  opacity={0.32}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              <pointLight
                position={[0, -0.08, 0]}
                color={operationType === 'teeth_whitening' ? '#38bdf8' : '#3b82f6'}
                intensity={3.5}
                distance={1.6}
              />
            </>
          )}
        </group>
      )}

      {activeTool === 'etch_bond' && (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.7} />
          </mesh>
          <mesh position={[0.04, 0.22, 0]} rotation={[0, 0, -0.22]} castShadow>
            <cylinderGeometry args={[0.012, 0.014, 0.34, 12]} />
            <meshStandardMaterial color="#0284c7" roughness={0.35} />
          </mesh>
          <mesh position={[0.24, 0.56, 0]} rotation={[0, 0, -0.62]} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.62, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
        </group>
      )}

      {activeTool === 'composite_applicator' && (
        <group>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.022, 0.1, 14]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.94} roughness={0.14} />
          </mesh>
          <mesh position={[0.04, 0.22, 0]} rotation={[0, 0, -0.25]} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.3, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.3, 0.54, 0]} rotation={[0, 0, -0.68]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 0.7, 18]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.45} roughness={0.35} />
          </mesh>
        </group>
      )}
    </group>
  );
}
