import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ToothLayer, useSimStore } from '../../store/useSimStore';
import { createMicroToothTexture } from './solidToothGeometry';
import { simAudio } from './simAudio';
import {
  UPPER_ARCH_TEETH,
  UPPER_SPRING_SPAN_PAIRS,
  UPPER_TOOTH_COUNT,
  computeToothPoseAtMonth,
} from './orthoBiometrics';
import {
  buildAnatomicalUpperToothGeometry,
  buildHelicalSpringGeometry,
  buildNiTiArchwireGeometry,
  buildUpperMaxillaryGumGeometry,
  computeBracketSlotWorldPoints,
} from './upperJawGeometry';

interface Op5UpperJawBracesSceneProps {
  targetRef: React.MutableRefObject<THREE.Vector3>;
  normalRef: React.MutableRefObject<THREE.Vector3>;
}

const UPPER_JAW_SCALE = 0.78;
const UPPER_JAW_POS: [number, number, number] = [0, 0.06, 0];

interface HoverHitMeta {
  target: 'tooth' | 'gum' | 'bracket' | 'spring';
  toothIdx?: number;
  spanIdx?: number;
  localPt: THREE.Vector3;
}

function findNearestToothIndex(localPt: THREE.Vector3, poses: Array<[number, number, number]>): number {
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < poses.length; i++) {
    const [px, py, pz] = poses[i];
    const d = Math.hypot(localPt.x - px, (localPt.y - py) * 0.65, localPt.z - pz);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestDist < 0.38 ? bestIdx : -1;
}

function findNearestSpringSpan(
  localPt: THREE.Vector3,
  slotPoints: THREE.Vector3[],
  springAttached: boolean[],
): number {
  let bestSpan = -1;
  let bestDist = Infinity;
  for (let s = 0; s < UPPER_SPRING_SPAN_PAIRS.length; s++) {
    const [a, b] = UPPER_SPRING_SPAN_PAIRS[s];
    const mid = slotPoints[a].clone().add(slotPoints[b]).multiplyScalar(0.5);
    const d = localPt.distanceTo(mid);
    // Prefer unattached spans when brushing across brackets
    const weighted = springAttached[s] ? d + 0.14 : d;
    if (weighted < bestDist) {
      bestDist = weighted;
      bestSpan = s;
    }
  }
  return bestDist < 0.42 ? bestSpan : -1;
}

export function Op5UpperJawBracesScene({
  targetRef,
  normalRef,
}: Op5UpperJawBracesSceneProps) {
  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);
  const orthoPastedTeeth = useSimStore((s) => s.orthoPastedTeeth);
  const orthoLocksTeeth = useSimStore((s) => s.orthoLocksTeeth);
  const orthoCurePct = useSimStore((s) => s.orthoCurePct);
  const orthoWireInstalled = useSimStore((s) => s.orthoWireInstalled);
  const orthoSpringSpans = useSimStore((s) => s.orthoSpringSpans);
  const bracesInstalled = useSimStore((s) => s.bracesInstalled);
  const bracesTotalMonths = useSimStore((s) => s.bracesTotalMonths);
  const bracesElapsedMonths = useSimStore((s) => s.bracesElapsedMonths);
  const bracesPlaying = useSimStore((s) => s.bracesPlaying);
  const bleedingOpacity = useSimStore((s) => s.bleedingOpacity);
  const pusOpacity = useSimStore((s) => s.pusOpacity);
  const errorMarkers = useSimStore((s) => s.errorMarkers);

  const setDrilling = useSimStore((s) => s.setDrilling);
  const setToolBlocked = useSimStore((s) => s.setToolBlocked);
  const updateRaycastMetrics = useSimStore((s) => s.updateRaycastMetrics);
  const applySuction = useSimStore((s) => s.applySuction);
  const applyOrthoPasteTooth = useSimStore((s) => s.applyOrthoPasteTooth);
  const applyOrthoBracketTooth = useSimStore((s) => s.applyOrthoBracketTooth);
  const applyOrthoUvCure = useSimStore((s) => s.applyOrthoUvCure);
  const installOrthoWire = useSimStore((s) => s.installOrthoWire);
  const applyOrthoSpringSpan = useSimStore((s) => s.applyOrthoSpringSpan);
  const advanceBracesTime = useSimStore((s) => s.advanceBracesTime);

  const stageRef = useRef<THREE.Group>(null);
  const hoverMetaRef = useRef<HoverHitMeta | null>(null);
  const lastCursorRef = useRef<THREE.Vector3 | null>(null);
  const guidePulseRef = useRef(1);

  const microTex = useMemo(() => createMicroToothTexture(), []);

  const { gumGeo, toothGeos } = useMemo(() => {
    const gum = buildUpperMaxillaryGumGeometry();
    const geos = UPPER_ARCH_TEETH.map((t) =>
      buildAnatomicalUpperToothGeometry(t.kind, t.crownWidth, t.crownHeight, t.crownDepth),
    );
    return { gumGeo: gum, toothGeos: geos };
  }, []);

  useEffect(() => {
    return () => {
      gumGeo.dispose();
      toothGeos.forEach((g) => g.dispose());
      microTex.dispose();
    };
  }, [gumGeo, toothGeos, microTex]);

  useEffect(() => {
    const release = () => setDrilling(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [setDrilling]);

  // Compute tooth poses & bracket slot coordinates along current treatment month
  const toothPoses = useMemo(
    () => UPPER_ARCH_TEETH.map((spec) => computeToothPoseAtMonth(spec, bracesElapsedMonths, bracesTotalMonths)),
    [bracesElapsedMonths, bracesTotalMonths],
  );

  const slotPoints = useMemo(
    () => computeBracketSlotWorldPoints(bracesElapsedMonths, bracesTotalMonths),
    [bracesElapsedMonths, bracesTotalMonths],
  );

  // Dynamically rebuild flexible NiTi archwire & coil springs cleanly on tooth movement
  const { wireGeo, springGeos, guideSpringGeos } = useMemo(() => {
    const nextWire =
      orthoWireInstalled ||
      (activeTool === 'archwire' && orthoLocksTeeth.filter(Boolean).length === UPPER_TOOTH_COUNT)
        ? buildNiTiArchwireGeometry(slotPoints)
        : null;

    const nextSprings = UPPER_SPRING_SPAN_PAIRS.map(([a, b], idx) =>
      orthoSpringSpans[idx]
        ? buildHelicalSpringGeometry(slotPoints[a], slotPoints[b], 11, 0.0155)
        : null,
    );

    const nextGuides =
      activeTool === 'ortho_spring' && orthoWireInstalled
        ? UPPER_SPRING_SPAN_PAIRS.map(([a, b], idx) =>
            !orthoSpringSpans[idx]
              ? new THREE.TubeGeometry(new THREE.LineCurve3(slotPoints[a], slotPoints[b]), 8, 0.017, 8, false)
              : null,
          )
        : [];

    return { wireGeo: nextWire, springGeos: nextSprings, guideSpringGeos: nextGuides };
  }, [slotPoints, orthoWireInstalled, orthoSpringSpans, activeTool, orthoLocksTeeth]);

  useEffect(() => {
    return () => {
      wireGeo?.dispose();
      springGeos.forEach((g) => g?.dispose());
      guideSpringGeos.forEach((g) => g?.dispose());
    };
  }, [wireGeo, springGeos, guideSpringGeos]);

  useFrame((state, delta) => {
    // Advance real-time orthodontic time-lapse when playing (~1.85 months / sec -> ~10s full 18 mo)
    if (bracesPlaying && bracesInstalled) {
      advanceBracesTime(delta * 1.85);
    }

    guidePulseRef.current = 0.55 + Math.sin(state.clock.elapsedTime * 5) * 0.25;

    if (!activeTool || !isDrilling || !hoverMetaRef.current) return;

    const hit = hoverMetaRef.current;
    const posePositions = toothPoses.map((p) => p.position);
    const toothIdx =
      hit.toothIdx !== undefined ? hit.toothIdx : findNearestToothIndex(hit.localPt, posePositions);

    if (activeTool === 'suction') {
      applySuction(delta * 0.85, hit.target === 'gum' ? 'gum' : 'tooth');
    } else if (activeTool === 'ortho_paste') {
      if (toothIdx >= 0) {
        applyOrthoPasteTooth(toothIdx);
      }
    } else if (activeTool === 'bracket_lock') {
      if (
        toothIdx >= 0 &&
        (hit.target === 'tooth' || hit.target === 'bracket' || orthoPastedTeeth[toothIdx])
      ) {
        applyOrthoBracketTooth(toothIdx);
      }
    } else if (activeTool === 'uv_light') {
      if (hit.target !== 'gum') {
        applyOrthoUvCure(delta);
      }
    } else if (activeTool === 'ortho_spring') {
      const spanIdx =
        hit.spanIdx !== undefined
          ? hit.spanIdx
          : findNearestSpringSpan(hit.localPt, slotPoints, orthoSpringSpans);
      if (spanIdx >= 0) {
        applyOrthoSpringSpan(spanIdx);
      }
    }
  });

  const handleRaycast = (e: ThreeEvent<PointerEvent>) => {
    const visibleHits = e.intersections.filter((hit) => hit.object.visible);
    if (visibleHits.length === 0) return;

    if (e.buttons === 1) {
      e.stopPropagation();
    }

    const tagged =
      visibleHits.find((hit) => Boolean(hit.object.userData?.op5Target)) ?? visibleHits[0];
    const targetKind =
      (tagged.object.userData?.op5Target as HoverHitMeta['target']) ?? 'gum';
    const toothIdx = tagged.object.userData?.toothIdx as number | undefined;
    const spanIdx = tagged.object.userData?.spanIdx as number | undefined;

    const point = tagged.point;
    const grp = stageRef.current;
    const localPt = grp ? grp.worldToLocal(point.clone()) : point.clone();

    hoverMetaRef.current = {
      target: targetKind,
      toothIdx,
      spanIdx,
      localPt,
    };
    setToolBlocked(false);

    targetRef.current.copy(point);
    if (tagged.face) {
      normalRef.current.copy(tagged.face.normal).normalize();
    }

    let cursorDelta = 0;
    if (lastCursorRef.current) {
      cursorDelta = point.distanceTo(lastCursorRef.current);
    } else {
      lastCursorRef.current = new THREE.Vector3();
    }
    lastCursorRef.current.copy(point);

    const layer: ToothLayer = targetKind === 'gum' ? 'gum' : 'enamel';
    updateRaycastMetrics(0.1, layer, cursorDelta);
  };

  const applyHoverInteractionStep = () => {
    const hit = hoverMetaRef.current;
    if (!hit || !activeTool) return;
    const posePositions = toothPoses.map((p) => p.position);
    const resolvedTooth =
      hit.toothIdx !== undefined ? hit.toothIdx : findNearestToothIndex(hit.localPt, posePositions);

    if (activeTool === 'ortho_paste') {
      if (resolvedTooth >= 0) applyOrthoPasteTooth(resolvedTooth);
    } else if (activeTool === 'bracket_lock') {
      if (resolvedTooth >= 0) applyOrthoBracketTooth(resolvedTooth);
    } else if (activeTool === 'uv_light') {
      if (hit.target !== 'gum') applyOrthoUvCure(0.08);
    } else if (activeTool === 'ortho_spring') {
      const spanIdx =
        hit.spanIdx !== undefined
          ? hit.spanIdx
          : findNearestSpringSpan(hit.localPt, slotPoints, orthoSpringSpans);
      if (spanIdx >= 0) applyOrthoSpringSpan(spanIdx);
    }
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    simAudio.unlock();
    if (!activeTool || e.button !== 0) return;

    const visibleHits = e.intersections.filter((hit) => hit.object.visible);
    if (visibleHits.length === 0) return;

    e.stopPropagation();
    setDrilling(true);
    handleRaycast(e);

    const hit = hoverMetaRef.current;
    if (!hit) return;

    if (activeTool === 'archwire') {
      installOrthoWire();
    } else if (activeTool === 'suction') {
      applySuction(0.08, hit.target === 'gum' ? 'gum' : 'tooth');
    } else {
      applyHoverInteractionStep();
    }
  };

  const handlePointerUp = () => setDrilling(false);
  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!activeTool) return;
    handleRaycast(e);
    if (e.buttons === 1 || isDrilling) {
      applyHoverInteractionStep();
    }
  };
  const handlePointerOut = () => {
    hoverMetaRef.current = null;
    lastCursorRef.current = null;
    updateRaycastMetrics(0, 'none', 0);
  };

  const locksCount = orthoLocksTeeth.filter(Boolean).length;
  const wireReadyToThread =
    activeTool === 'archwire' && !orthoWireInstalled && locksCount === UPPER_TOOTH_COUNT && orthoCurePct >= 80;

  return (
    <group
      ref={stageRef}
      position={UPPER_JAW_POS}
      scale={UPPER_JAW_SCALE}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
    >
      {/* Realistic Upper Maxillary Gingival Arch & Palatal Shelf */}
      <mesh
        geometry={gumGeo}
        userData={{ op5Target: 'gum' }}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#ffffff"
          vertexColors
          roughness={0.33}
          roughnessMap={microTex}
          bumpMap={microTex}
          bumpScale={0.004}
          clearcoat={0.62}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* 10 Anatomically Sculpted Upper Maxillary Teeth + Per-Tooth Adhesive & Bracket Locks */}
      {UPPER_ARCH_TEETH.map((spec, idx) => {
        const pose = toothPoses[idx];
        const isPasted = orthoPastedTeeth[idx];
        const hasLock = orthoLocksTeeth[idx];
        const showPasteCue = activeTool === 'ortho_paste' && !isPasted;
        const showLockCue = activeTool === 'bracket_lock' && isPasted && !hasLock;
        const curedLook = orthoCurePct >= 80;

        return (
          <group key={spec.fdi} position={pose.position} rotation={pose.rotation}>
            {/* Anatomical Upper Tooth Crown */}
            <mesh
              geometry={toothGeos[idx]}
              userData={{ op5Target: 'tooth', toothIdx: idx }}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                color="#ffffff"
                vertexColors
                roughness={0.18}
                roughnessMap={microTex}
                bumpMap={microTex}
                bumpScale={0.0028}
                clearcoat={0.9}
                clearcoatRoughness={0.12}
                ior={1.55}
              />
            </mesh>

            {/* Target Cue for Bond Paste / Bracket Placement */}
            {(showPasteCue || showLockCue) && (
              <mesh
                position={[0, spec.bracketY, spec.bracketZ + 0.005]}
                raycast={() => null}
              >
                <ringGeometry args={[0.028, 0.04, 20]} />
                <meshBasicMaterial
                  color={showPasteCue ? '#38bdf8' : '#22d3ee'}
                  transparent
                  opacity={0.78}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Step 1: Orthodontic Adhesive Paste Wafer at Gumline/Labial Face */}
            {isPasted && (
              <mesh
                position={[0, spec.bracketY + 0.008, spec.bracketZ - 0.003]}
                userData={{ op5Target: 'tooth', toothIdx: idx }}
                castShadow
              >
                <boxGeometry args={[0.072, 0.068, 0.014]} />
                <meshPhysicalMaterial
                  color={curedLook ? '#e0f2fe' : '#f1f5f9'}
                  roughness={curedLook ? 0.14 : 0.42}
                  clearcoat={curedLook ? 0.92 : 0.35}
                  transparent
                  opacity={curedLook ? 0.72 : 0.9}
                />
              </mesh>
            )}

            {/* Step 2: Stainless Steel Orthodontic Bracket Lock (Base Plate + 4 Tie-Wings + Slot + O-Ring) */}
            {hasLock && (
              <group position={[0, spec.bracketY, spec.bracketZ + 0.008]}>
                {/* Bracket Mesh Pad Base */}
                <mesh userData={{ op5Target: 'bracket', toothIdx: idx }} castShadow>
                  <boxGeometry args={[0.056, 0.05, 0.012]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.2} />
                </mesh>
                {/* Upper & Lower Horizontal Tie-Wing Rails leaving Central Archwire Slot */}
                <mesh position={[0, 0.014, 0.008]} userData={{ op5Target: 'bracket', toothIdx: idx }} castShadow>
                  <boxGeometry args={[0.046, 0.014, 0.016]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.14} />
                </mesh>
                <mesh position={[0, -0.014, 0.008]} userData={{ op5Target: 'bracket', toothIdx: idx }} castShadow>
                  <boxGeometry args={[0.046, 0.014, 0.016]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.14} />
                </mesh>
                {/* Central Vertical Tie Bar */}
                <mesh position={[0, 0, 0.004]} userData={{ op5Target: 'bracket', toothIdx: idx }}>
                  <boxGeometry args={[0.018, 0.036, 0.008]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.24} />
                </mesh>
                {/* Elastic Ligature O-Ring (glows bright surgical blue once springs are active) */}
                {(orthoWireInstalled || bracesInstalled) && (
                  <mesh position={[0, 0, 0.009]} raycast={() => null}>
                    <torusGeometry args={[0.022, 0.004, 8, 20]} />
                    <meshStandardMaterial
                      color={bracesInstalled ? '#0284c7' : '#38bdf8'}
                      roughness={0.35}
                      metalness={0.15}
                    />
                  </mesh>
                )}
              </group>
            )}
          </group>
        );
      })}

      {/* Step 3/4: Superelastic NiTi Archwire Threading Dynamically Through Every Bracket Slot */}
      {wireGeo && (
        <mesh
          geometry={wireGeo}
          userData={{ op5Target: 'bracket' }}
          castShadow
        >
          {orthoWireInstalled ? (
            <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
          ) : (
            <meshBasicMaterial
              color={wireReadyToThread ? '#38bdf8' : '#64748b'}
              transparent
              opacity={wireReadyToThread ? 0.65 : 0.25}
            />
          )}
        </mesh>
      )}

      {/* Step 5: Dynamic Helical NiTi Coil Springs Across Crowded / Gapped Spans */}
      {springGeos.map((sGeo, idx) =>
        sGeo ? (
          <mesh key={`spring-${idx}`} geometry={sGeo} castShadow>
            <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.16} />
          </mesh>
        ) : null,
      )}

      {/* Clickable Target Guides for Unhooked Coil Spring Spans */}
      {guideSpringGeos.map((gGeo, idx) =>
        gGeo ? (
          <mesh
            key={`spring-guide-${idx}`}
            geometry={gGeo}
            userData={{ op5Target: 'spring', spanIdx: idx }}
          >
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
          </mesh>
        ) : null,
      )}

      {/* Utility / Saliva Bleeding Overlay (if triggered via top testing controls) */}
      {(bleedingOpacity > 0.05 || pusOpacity > 0.05) && (
        <mesh position={[0, 0.14, 0.42]} raycast={() => null}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial
            color={bleedingOpacity > 0.05 ? '#991b1b' : '#eab308'}
            transparent
            opacity={Math.min(0.65, Math.max(bleedingOpacity, pusOpacity) * 0.6)}
          />
        </mesh>
      )}

      {/* Error Markers */}
      {errorMarkers.map((marker) => (
        <mesh key={marker.id} position={marker.position}>
          <sphereGeometry args={[0.024, 14, 14]} />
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
