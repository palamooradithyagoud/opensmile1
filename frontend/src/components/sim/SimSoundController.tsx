import { useEffect, useRef } from 'react';
import { MAX_SYRINGE_ML, useSimStore } from '../../store/useSimStore';
import { simAudio } from './simAudio';

export function SimSoundController() {
  const operationType = useSimStore((s) => s.operationType);
  const activeTool = useSimStore((s) => s.activeTool);
  const isDrilling = useSimStore((s) => s.isDrilling);
  const hoveredLayer = useSimStore((s) => s.hoveredLayer);
  const hasAnesthesiaBottle = useSimStore((s) => s.hasAnesthesiaBottle);
  const isDrawingAnesthesia = useSimStore((s) => s.isDrawingAnesthesia);
  const bottleRemainingMl = useSimStore((s) => s.bottleRemainingMl);
  const syringeDoseMl = useSimStore((s) => s.syringeDoseMl);
  const cariesRemainingPct = useSimStore((s) => s.cariesRemainingPct);
  const bleedingOpacity = useSimStore((s) => s.bleedingOpacity);
  const gumBleedingOpacity = useSimStore((s) => s.gumBleedingOpacity);
  const pusOpacity = useSimStore((s) => s.pusOpacity);
  const isFlinching = useSimStore((s) => s.isFlinching);
  const patientStatus = useSimStore((s) => s.patientStatus);
  const hasAnesthesiaOnsetCompleted = useSimStore((s) => s.hasAnesthesiaOnsetCompleted);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const gumBarrierApplied = useSimStore((s) => s.gumBarrierApplied);
  const whiteningGelPct = useSimStore((s) => s.whiteningGelPct);
  const whiteningProgressPct = useSimStore((s) => s.whiteningProgressPct);
  const bondPrepPct = useSimStore((s) => s.bondPrepPct);
  const fillPct = useSimStore((s) => s.fillPct);
  const curePct = useSimStore((s) => s.curePct);
  const luxationPct = useSimStore((s) => s.luxationPct);
  const extractionPct = useSimStore((s) => s.extractionPct);
  const extractedToothState = useSimStore((s) => s.extractedToothState);
  const newToothPlaced = useSimStore((s) => s.newToothPlaced);
  const implantSeatPct = useSimStore((s) => s.implantSeatPct);
  const orthoPastedTeeth = useSimStore((s) => s.orthoPastedTeeth);
  const orthoLocksTeeth = useSimStore((s) => s.orthoLocksTeeth);
  const orthoCurePct = useSimStore((s) => s.orthoCurePct);
  const orthoWireInstalled = useSimStore((s) => s.orthoWireInstalled);
  const orthoSpringSpans = useSimStore((s) => s.orthoSpringSpans);
  const bracesElapsedMonths = useSimStore((s) => s.bracesElapsedMonths);
  const bracesTotalMonths = useSimStore((s) => s.bracesTotalMonths);
  const operationCompleted = useSimStore((s) => s.operationCompleted);
  const errorLogs = useSimStore((s) => s.errorLogs);

  const prevBottleRef = useRef(hasAnesthesiaBottle);
  const prevToolRef = useRef(activeTool);
  const prevCariesRef = useRef(cariesRemainingPct);
  const prevToothBleedRef = useRef(bleedingOpacity);
  const prevGumBleedRef = useRef(gumBleedingOpacity);
  const prevFlinchRef = useRef(isFlinching);
  const prevOnsetDoneRef = useRef(hasAnesthesiaOnsetCompleted);
  const prevBarrierRef = useRef(gumBarrierApplied);
  const prevWhiteningDoneRef = useRef(whiteningProgressPct >= 100);
  const prevFillRef = useRef(fillPct);
  const prevFillCuredRef = useRef(curePct >= 100);
  const prevToothStateRef = useRef(extractedToothState);
  const prevNewToothPlacedRef = useRef(newToothPlaced);
  const prevImplantSeatedRef = useRef(implantSeatPct >= 100);
  const prevOrthoLocksRef = useRef(orthoLocksTeeth.filter(Boolean).length);
  const prevOrthoCureDoneRef = useRef(orthoCurePct >= 100);
  const prevOrthoWireRef = useRef(orthoWireInstalled);
  const prevOrthoSpringsRef = useRef(orthoSpringSpans.filter(Boolean).length);
  const prevOrthoMonthFloorRef = useRef(Math.floor(bracesElapsedMonths));
  const prevBracesDoneRef = useRef(bracesElapsedMonths >= bracesTotalMonths);
  const prevOpCompletedRef = useRef(operationCompleted);
  const prevErrorCountRef = useRef(errorLogs.length);

  // Unlock & preload ElevenLabs audio clips cleanly on first user interaction
  useEffect(() => {
    simAudio.preloadAll();
    const unlock = () => simAudio.unlock();
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      simAudio.stopAllLoops();
    };
  }, []);

  // Continuous loop sound effects synchronized to simulator state
  useEffect(() => {
    const cuttingTooth =
      isDrilling &&
      activeTool === 'diamond_bur' &&
      hoveredLayer !== 'none';
    const burPitch =
      hoveredLayer === 'pulp' || hoveredLayer === 'nerve'
        ? 1.12
        : hoveredLayer === 'dentin' || hoveredLayer === 'cementum'
          ? 0.92
          : hoveredLayer === 'gum'
            ? 0.9
            : 1.04;
    simAudio.setLoop('diamond_bur', cuttingTooth, {
      volume: hoveredLayer === 'gum' ? 0.54 : 0.52,
      playbackRate: burPitch,
    });

    const scraping =
      isDrilling &&
      activeTool === 'excavator' &&
      hoveredLayer !== 'none';
    simAudio.setLoop('excavator', scraping, {
      volume: 0.54,
      playbackRate: hoveredLayer === 'gum' ? 0.88 : 1.02,
    });

    const hasFluids = bleedingOpacity > 0.02 || gumBleedingOpacity > 0.02 || pusOpacity > 0.02;
    const suctioning = isDrilling && activeTool === 'suction' && hoveredLayer !== 'none';
    simAudio.setLoop('suction', suctioning, {
      volume: hasFluids ? 0.56 : 0.25,
      playbackRate: hasFluids ? 1.0 : 1.08,
    });

    const drawing =
      isDrawingAnesthesia &&
      activeTool === 'syringe' &&
      hasAnesthesiaBottle &&
      bottleRemainingMl > 0.01 &&
      syringeDoseMl < MAX_SYRINGE_ML - 0.001;
    simAudio.setLoop('syringe_draw', drawing, { volume: 0.52, playbackRate: 1.0 });

    const injecting =
      isDrilling &&
      activeTool === 'syringe' &&
      hoveredLayer === 'gum' &&
      syringeDoseMl > 0.01;
    simAudio.setLoop('syringe_inject', injecting, { volume: 0.48, playbackRate: 1.0 });

    const polishing =
      isDrilling &&
      activeTool === 'prophy_polisher' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      plaqueCleanedPct < 100;
    simAudio.setLoop('prophy_polish', polishing, { volume: 0.46, playbackRate: 1.0 });

    const dispensingBarrier =
      isDrilling &&
      activeTool === 'gingival_barrier' &&
      !gumBarrierApplied &&
      hoveredLayer === 'gum';
    const applyingGel =
      isDrilling &&
      activeTool === 'whitening_gel' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      gumBarrierApplied &&
      plaqueCleanedPct >= 55 &&
      whiteningGelPct < 100;
    simAudio.setLoop('whitening_gel', applyingGel || dispensingBarrier, {
      volume: dispensingBarrier ? 0.34 : 0.48,
      playbackRate: dispensingBarrier ? 0.88 : 1.0,
    });

    const orthoLocksCount = orthoLocksTeeth.filter(Boolean).length;
    const orthoPastedCount = orthoPastedTeeth.filter(Boolean).length;
    const uvActivating =
      isDrilling &&
      activeTool === 'uv_light' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      ((operationType === 'teeth_whitening' && gumBarrierApplied && whiteningGelPct >= 35) ||
        (operationType === 'cavity_filling' && fillPct >= 75) ||
        (operationType === 'braces_alignment' && orthoLocksCount > 0 && orthoCurePct < 100));
    simAudio.setLoop('uv_light', uvActivating, {
      volume: 0.44,
      playbackRate: operationType === 'cavity_filling' ? 1.08 : 1.0,
    });

    const brushingOrthoPaste =
      operationType === 'braces_alignment' &&
      isDrilling &&
      activeTool === 'ortho_paste' &&
      hoveredLayer !== 'none' &&
      orthoPastedCount < orthoPastedTeeth.length;
    simAudio.setLoop('ortho_paste_brush', brushingOrthoPaste, {
      volume: 0.48,
      playbackRate: 1.0,
    });

    const etching =
      isDrilling &&
      activeTool === 'etch_bond' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      bondPrepPct < 100;
    simAudio.setLoop('etch_bond', etching, { volume: 0.48, playbackRate: 1.0 });

    const packingComposite =
      isDrilling &&
      activeTool === 'composite_applicator' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      bondPrepPct >= 80 &&
      fillPct < 100;
    simAudio.setLoop('composite_pack', packingComposite, { volume: 0.5, playbackRate: 1.0 });

    const luxatingTooth =
      operationType === 'tooth_replacement' &&
      isDrilling &&
      activeTool === 'elevator' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      extractedToothState === 'in_socket' &&
      luxationPct < 100;
    simAudio.setLoop('elevator_luxate', luxatingTooth, { volume: 0.56, playbackRate: 1.0 });

    const extractingTooth =
      operationType === 'tooth_replacement' &&
      isDrilling &&
      activeTool === 'forceps' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      luxationPct >= 60 &&
      extractedToothState === 'in_socket' &&
      extractionPct < 100;
    simAudio.setLoop('forceps_extract', extractingTooth, { volume: 0.58, playbackRate: 1.0 });

    const torquingImplant =
      operationType === 'tooth_replacement' &&
      isDrilling &&
      activeTool === 'implant_driver' &&
      hoveredLayer !== 'none' &&
      hoveredLayer !== 'gum' &&
      newToothPlaced &&
      implantSeatPct < 100;
    simAudio.setLoop('implant_torque', torquingImplant, { volume: 0.55, playbackRate: 1.0 });

    simAudio.setLoop('coma_alarm', patientStatus === 'coma', {
      volume: 0.36,
      playbackRate: 1.0,
    });
  }, [
    operationType,
    isDrilling,
    activeTool,
    hoveredLayer,
    isDrawingAnesthesia,
    hasAnesthesiaBottle,
    bottleRemainingMl,
    syringeDoseMl,
    bleedingOpacity,
    gumBleedingOpacity,
    pusOpacity,
    patientStatus,
    plaqueCleanedPct,
    gumBarrierApplied,
    whiteningGelPct,
    bondPrepPct,
    fillPct,
    luxationPct,
    extractionPct,
    extractedToothState,
    newToothPlaced,
    implantSeatPct,
    orthoPastedTeeth,
    orthoLocksTeeth,
    orthoCurePct,
  ]);

  // One-shot surgical and clinical cue effects
  useEffect(() => {
    if (!prevBottleRef.current && hasAnesthesiaBottle) {
      simAudio.playOnce('bottle_place', { volume: 0.55, cooldownMs: 150 });
    }
    prevBottleRef.current = hasAnesthesiaBottle;
  }, [hasAnesthesiaBottle]);

  useEffect(() => {
    if (activeTool && activeTool !== prevToolRef.current) {
      simAudio.playOnce('tool_select', { volume: 0.5, cooldownMs: 100 });
    }
    prevToolRef.current = activeTool;
  }, [activeTool]);

  useEffect(() => {
    if (cariesRemainingPct < prevCariesRef.current - 0.1) {
      simAudio.playOnce('caries_pop', {
        volume: 0.55,
        playbackRate: 0.94 + Math.random() * 0.14,
        cooldownMs: 110,
      });
    }
    prevCariesRef.current = cariesRemainingPct;
  }, [cariesRemainingPct]);

  useEffect(() => {
    if (
      operationType === 'cavity_filling' &&
      activeTool === 'excavator' &&
      fillPct < prevFillRef.current - 0.5
    ) {
      simAudio.playOnce('caries_pop', {
        volume: 0.48,
        playbackRate: 0.84 + Math.random() * 0.14,
        cooldownMs: 160,
      });
    }
    prevFillRef.current = fillPct;
  }, [fillPct, activeTool, operationType]);

  useEffect(() => {
    const toothIncreased = bleedingOpacity > prevToothBleedRef.current + 0.001;
    const gumIncreased = gumBleedingOpacity > prevGumBleedRef.current + 0.001;
    if (toothIncreased || gumIncreased) {
      simAudio.playOnce('bleed_ooze', {
        volume: 0.62,
        playbackRate: 0.95 + Math.random() * 0.12,
        cooldownMs: 850,
      });
    }
    prevToothBleedRef.current = bleedingOpacity;
    prevGumBleedRef.current = gumBleedingOpacity;
  }, [bleedingOpacity, gumBleedingOpacity]);

  useEffect(() => {
    if (isFlinching && !prevFlinchRef.current) {
      simAudio.playOnce('flinch_pain', { volume: 0.78, cooldownMs: 700 });
      const s = useSimStore.getState();
      if (
        s.bleedingOpacity > 0.1 &&
        s.isDrilling &&
        (s.activeTool === 'excavator' || s.activeTool === 'diamond_bur') &&
        s.hoveredLayer !== 'none' &&
        s.hoveredLayer !== 'gum'
      ) {
        simAudio.playOnce('bleed_ooze', {
          volume: 0.6,
          playbackRate: 0.95 + Math.random() * 0.1,
          cooldownMs: 850,
        });
      }
    }
    prevFlinchRef.current = isFlinching;
  }, [isFlinching]);

  useEffect(() => {
    if (hasAnesthesiaOnsetCompleted && !prevOnsetDoneRef.current) {
      simAudio.playOnce('anesthesia_ready', { volume: 0.58, cooldownMs: 500 });
    }
    prevOnsetDoneRef.current = hasAnesthesiaOnsetCompleted;
  }, [hasAnesthesiaOnsetCompleted]);

  useEffect(() => {
    if (gumBarrierApplied && !prevBarrierRef.current) {
      simAudio.playOnce('barrier_place', { volume: 0.58, cooldownMs: 200 });
    }
    prevBarrierRef.current = gumBarrierApplied;
  }, [gumBarrierApplied]);

  useEffect(() => {
    if (prevToothStateRef.current === 'in_socket' && extractedToothState === 'in_hand') {
      simAudio.playOnce('tooth_extract_pop', { volume: 0.68, cooldownMs: 250 });
    } else if (prevToothStateRef.current === 'in_hand' && extractedToothState === 'in_tray') {
      simAudio.playOnce('tray_drop', { volume: 0.72, cooldownMs: 200 });
    }
    prevToothStateRef.current = extractedToothState;
  }, [extractedToothState]);

  useEffect(() => {
    if (!prevNewToothPlacedRef.current && newToothPlaced) {
      simAudio.playOnce('tooth_place', { volume: 0.65, cooldownMs: 250 });
    }
    prevNewToothPlacedRef.current = newToothPlaced;
  }, [newToothPlaced]);

  useEffect(() => {
    const locksCount = orthoLocksTeeth.filter(Boolean).length;
    if (locksCount > prevOrthoLocksRef.current) {
      simAudio.playOnce('bracket_snap', {
        volume: 0.68,
        playbackRate: 0.96 + Math.random() * 0.08,
        cooldownMs: 75,
      });
    }
    prevOrthoLocksRef.current = locksCount;
  }, [orthoLocksTeeth]);

  useEffect(() => {
    if (orthoWireInstalled && !prevOrthoWireRef.current) {
      simAudio.playOnce('wire_thread', { volume: 0.68, cooldownMs: 250 });
    }
    prevOrthoWireRef.current = orthoWireInstalled;
  }, [orthoWireInstalled]);

  useEffect(() => {
    const springsCount = orthoSpringSpans.filter(Boolean).length;
    if (springsCount > prevOrthoSpringsRef.current) {
      simAudio.playOnce('spring_attach', {
        volume: 0.68,
        playbackRate: 0.96 + Math.random() * 0.08,
        cooldownMs: 90,
      });
    }
    prevOrthoSpringsRef.current = springsCount;
  }, [orthoSpringSpans]);

  useEffect(() => {
    const monthFloor = Math.floor(bracesElapsedMonths);
    if (
      operationType === 'braces_alignment' &&
      monthFloor > 0 &&
      monthFloor !== prevOrthoMonthFloorRef.current
    ) {
      simAudio.playOnce('ortho_timelapse_tick', { volume: 0.36, cooldownMs: 140 });
    }
    prevOrthoMonthFloorRef.current = monthFloor;
  }, [operationType, bracesElapsedMonths]);

  useEffect(() => {
    const whiteDone = whiteningProgressPct >= 100;
    const cureDone = curePct >= 100;
    const implantDone = operationType === 'tooth_replacement' && implantSeatPct >= 100;
    const orthoCureDone = operationType === 'braces_alignment' && orthoCurePct >= 100;
    const bracesDone =
      operationType === 'braces_alignment' && bracesElapsedMonths >= bracesTotalMonths;
    if (
      (whiteDone && !prevWhiteningDoneRef.current) ||
      (cureDone && !prevFillCuredRef.current) ||
      (implantDone && !prevImplantSeatedRef.current) ||
      (orthoCureDone && !prevOrthoCureDoneRef.current) ||
      (bracesDone && !prevBracesDoneRef.current)
    ) {
      simAudio.playOnce('cure_complete', { volume: 0.6, cooldownMs: 400 });
    }
    prevWhiteningDoneRef.current = whiteDone;
    prevFillCuredRef.current = cureDone;
    prevImplantSeatedRef.current = implantDone;
    prevOrthoCureDoneRef.current = orthoCureDone;
    prevBracesDoneRef.current = bracesDone;
  }, [
    operationType,
    whiteningProgressPct,
    curePct,
    implantSeatPct,
    orthoCurePct,
    bracesElapsedMonths,
    bracesTotalMonths,
  ]);

  useEffect(() => {
    if (operationCompleted && !prevOpCompletedRef.current) {
      simAudio.playOnce('op_complete', { volume: 0.62, cooldownMs: 500 });
    }
    prevOpCompletedRef.current = operationCompleted;
  }, [operationCompleted]);

  useEffect(() => {
    if (errorLogs.length > prevErrorCountRef.current) {
      const latest = errorLogs[errorLogs.length - 1];
      if (latest?.code === 'NERVE_CONTACT') {
        simAudio.playOnce('nerve_shock', { volume: 0.72, cooldownMs: 1000 });
      } else if (latest?.code === 'GUM_TRAUMA' || latest?.code === 'CHEMICAL_BURN') {
        simAudio.playOnce('flinch_pain', { volume: 0.72, cooldownMs: 1200 });
      }
    }
    prevErrorCountRef.current = errorLogs.length;
  }, [errorLogs]);

  return null;
}
