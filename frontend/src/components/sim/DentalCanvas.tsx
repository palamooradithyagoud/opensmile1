import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';
import { LayeredTooth } from './LayeredTooth';
import { Op4ToothReplacementScene } from './Op4ToothReplacementScene';
import { Op5UpperJawBracesScene } from './Op5UpperJawBracesScene';
import { SurgicalTray } from './SurgicalTray';
import { Handpiece } from './Handpiece';
import { ParticleEffects } from './ParticleEffects';
import { AnesthesiaBottle } from './AnesthesiaBottle';

function ControlsRig() {
  const { camera, gl } = useThree();
  const activeTool = useSimStore((s) => s.activeTool);
  const operationType = useSimStore((s) => s.operationType);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const canOrbit = activeTool === null;

  useEffect(() => {
    const controls = controlsRef.current;
    if (operationType === 'braces_alignment') {
      camera.position.set(0, 0.22, 3.18);
      if (controls) {
        controls.target.set(0, 0.08, 0);
        controls.update();
      }
    } else {
      camera.position.set(0.24, 1.66, 2.95);
      if (controls) {
        controls.target.set(0, -0.02, 0);
        controls.update();
      }
    }
  }, [operationType, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      args={[camera, gl.domElement]}
      domElement={gl.domElement}
      target={[0, -0.02, 0]}
      enabled={canOrbit}
      enableDamping={true}
      dampingFactor={0.08}
      enableRotate={canOrbit}
      enableZoom={canOrbit}
      enablePan={canOrbit}
      minDistance={1.4}
      maxDistance={6.0}
      maxPolarAngle={Math.PI / 1.65}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
    />
  );
}

export function DentalCanvas() {
  const operationType = useSimStore((s) => s.operationType);
  const targetRef = useRef(new THREE.Vector3(0, 0.55, 0));
  const normalRef = useRef(new THREE.Vector3(0, 1, 0));

  return (
    <div
      className="relative z-0 h-full w-full touch-none select-none bg-[#18181b]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 60% at 50% 44%, #525259 0%, #323237 36%, #1f1f23 68%, #0c0c0e 100%)',
      }}
    >
      <Canvas
        shadows
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0.24, 1.66, 2.95], fov: 40 }}
      >
        {/* Crisp clinical studio lighting */}
        <hemisphereLight args={['#ffffff', '#18181b', 1.15]} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[3.2, 5.2, 3.6]}
          intensity={2.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-camera-left={-2}
          shadow-camera-right={2}
          shadow-camera-top={2}
          shadow-camera-bottom={-2}
        />
        <directionalLight position={[-3.2, 2.2, 2.5]} intensity={1.0} color="#e0f2fe" />
        <pointLight position={[0, 0.2, 1.8]} intensity={0.7} distance={5} color="#fff1f2" />

        {/* 100% offline procedural studio environment */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#ffffff"
              scale={[6, 3, 1]}
              position={[0, 4, 2]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#e0f2fe"
              scale={[4, 2, 1]}
              position={[-4, 2, -2]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.4}
              color="#fef9c3"
              scale={3}
              position={[3, 2, 2]}
              target={[0, 0, 0]}
            />
          </group>
        </Environment>

        <Suspense fallback={null}>
          {operationType === 'tooth_replacement' ? (
            <>
              <Op4ToothReplacementScene targetRef={targetRef} normalRef={normalRef} />
              <SurgicalTray targetRef={targetRef} normalRef={normalRef} />
            </>
          ) : operationType === 'braces_alignment' ? (
            <Op5UpperJawBracesScene targetRef={targetRef} normalRef={normalRef} />
          ) : (
            <LayeredTooth targetRef={targetRef} normalRef={normalRef} />
          )}
          {operationType !== 'braces_alignment' && (
            <AnesthesiaBottle targetRef={targetRef} normalRef={normalRef} />
          )}
          <Handpiece targetRef={targetRef} normalRef={normalRef} />
          <ParticleEffects targetRef={targetRef} />
          <ContactShadows
            position={[0, -1.05, 0]}
            opacity={0.45}
            scale={4}
            blur={2.2}
            far={2.5}
          />
        </Suspense>

        <ControlsRig />
      </Canvas>
    </div>
  );
}
