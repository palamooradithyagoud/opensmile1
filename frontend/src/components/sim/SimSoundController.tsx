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
  const prevFillCuredRef = useRef(curePct >= 100);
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

    const applyingGel =
      isDrilling &&
      activeTool === 'whitening_gel' &&
      hoveredLayer !== 'none' &&
      gumBarrierApplied &&
      plaqueCleanedPct >= 55 &&
      whiteningGelPct < 100;
    simAudio.setLoop('whitening_gel', applyingGel, { volume: 0.48, playbackRate: 1.0 });

    const uvActivating =
      isDrilling &&
      activeTool === 'uv_light' &&
      hoveredLayer !== 'none' &&
      ((operationType === 'teeth_whitening' && gumBarrierApplied && whiteningGelPct >= 35) ||
        (operationType === 'cavity_filling' && fillPct >= 75));
    simAudio.setLoop('uv_light', uvActivating, {
      volume: 0.44,
      playbackRate: operationType === 'cavity_filling' ? 1.08 : 1.0,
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
    const whiteDone = whiteningProgressPct >= 100;
    const cureDone = curePct >= 100;
    if ((whiteDone && !prevWhiteningDoneRef.current) || (cureDone && !prevFillCuredRef.current)) {
      simAudio.playOnce('cure_complete', { volume: 0.6, cooldownMs: 400 });
    }
    prevWhiteningDoneRef.current = whiteDone;
    prevFillCuredRef.current = cureDone;
  }, [whiteningProgressPct, curePct]);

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
