import { create } from 'zustand';
import { recordSimAttempt } from '../utils/studentProfileStorage';

export type OperationType = 'cavity_removal' | 'teeth_whitening' | 'cavity_filling';

export type DentalTool =
  | 'diamond_bur'
  | 'excavator'
  | 'suction'
  | 'syringe'
  | 'prophy_polisher'
  | 'gingival_barrier'
  | 'whitening_gel'
  | 'uv_light'
  | 'etch_bond'
  | 'composite_applicator';

export interface OperationResultSummary {
  operation: OperationType;
  totalScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'Needs Review';
  anesthesiaScore: number;
  anesthesiaLabel: string;
  procedureScore: number;
  procedureLabel: string;
  bleedingPenalty: number;
  bleedingLabel: string;
  errorPenalty: number;
  errorCount: number;
  summaryNote: string;
}
export type ToothLayer =
  | 'none'
  | 'gum'
  | 'caries'
  | 'enamel'
  | 'dentin'
  | 'cementum'
  | 'pulp'
  | 'nerve';
export type ErrorSeverity = 'warn' | 'critical';
export type PatientStatus = 'awake' | 'underdosed' | 'anesthetized' | 'waking_up' | 'coma';

export const MAX_SYRINGE_ML = 3.0;
export const MIN_SAFE_DOSE_ML = 1.2;
export const MAX_SAFE_DOSE_ML = 2.2;
// Clinical reference: 2% lidocaine (1:100,000 epi) buccal infiltration onset is 2–3 minutes
export const ANESTHESIA_ONSET_SEC = 120;
// Clinical reference: 2% lidocaine (1:100,000 epi) pulpal anesthesia lasts ~60 minutes per 1.8 mL carpule
export const BASE_PULPAL_DURATION_SEC = 3600;
const STANDARD_CARPULE_ML = 1.8;

export function computePulpalDurationSec(doseMl: number): number {
  if (doseMl <= 0.01) return 0;
  const scaled = (doseMl / STANDARD_CARPULE_ML) * BASE_PULPAL_DURATION_SEC;
  return Math.round(Math.min(4500, Math.max(1500, scaled)));
}

export function formatCountdown(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface SimErrorMarker {
  id: string;
  position: [number, number, number];
  severity: ErrorSeverity;
}

export interface BleedSite {
  id: string;
  position: [number, number, number];
  normal: [number, number, number];
  dripPoints: [number, number, number][];
  intensity: number;
  rotation: number;
}

export interface SimErrorLog {
  id: string;
  code: string;
  message: string;
  penalty: number;
  severity: ErrorSeverity;
  timestamp: number;
}

export interface SimState {
  operationType: OperationType;
  activeTool: DentalTool | null;
  isDrilling: boolean;
  currentDepthMm: number;
  hoveredLayer: ToothLayer;
  tremorIndex: number;
  bleedingOpacity: number;
  gumBleedingOpacity: number;
  peakToothBleedPct: number;
  peakGumBleedPct: number;
  pusOpacity: number;
  hasPusAbscess: boolean;
  isFlinching: boolean;
  cariesRemainingPct: number;
  errorMarkers: SimErrorMarker[];
  errorLogs: SimErrorLog[];
  toothBleedSites: BleedSite[];
  gumBleedSites: BleedSite[];
  resetCounter: number;

  // Anesthesia workflow & audit state
  hasAnesthesiaBottle: boolean;
  isDrawingAnesthesia: boolean;
  bottleRemainingMl: number;
  syringeDoseMl: number;
  administeredDoseMl: number;
  maxAnesthesiaDoseMl: number;
  didOperatePrematurely: boolean;
  patientStatus: PatientStatus;
  anesthesiaNotice: string | null;
  operationDrillSec: number;
  anesthesiaOnsetRemainingSec: number;
  anesthesiaDurationRemainingSec: number;
  anesthesiaDurationTotalSec: number;
  hasAnesthesiaOnsetCompleted: boolean;

  // Op 2: Teeth whitening state
  plaqueCleanedPct: number;
  gumBarrierApplied: boolean;
  whiteningGelPct: number;
  whiteningProgressPct: number;

  // Op 3: Cavity filling state
  bondPrepPct: number;
  fillPct: number;
  curePct: number;

  // Completion & grading state
  operationCompleted: boolean;
  operationResult: OperationResultSummary | null;

  setOperationType: (op: OperationType) => void;
  setTool: (tool: DentalTool | null) => void;
  setActiveTool: (tool: DentalTool | null) => void;
  toggleTool: (tool: DentalTool) => void;
  toggleAnesthesiaBottle: () => void;
  setDrilling: (drilling: boolean) => void;
  setDrawingAnesthesia: (drawing: boolean) => void;
  updateRaycastMetrics: (depthMm: number, layer: ToothLayer, cursorDelta: number) => void;
  erodeCaries: (pctRemoved: number) => void;
  setCariesProgress: (remainingCount: number, totalCount: number) => void;
  applySuction: (deltaSec: number, area?: 'tooth' | 'gum') => void;
  applyProphyPolish: (deltaSec: number) => void;
  applyGingivalBarrier: () => void;
  applyWhiteningGel: (deltaSec: number) => void;
  applyUvLight: (deltaSec: number, targetLayer: ToothLayer) => void;
  applyEtchBond: (deltaSec: number) => void;
  applyCompositeFill: (deltaSec: number) => void;
  completeOperation: () => void;
  dismissOperationResult: () => void;
  triggerGumTrauma: (
    deltaSec: number,
    tool: 'diamond_bur' | 'excavator',
    point: [number, number, number],
    normal: [number, number, number],
    dripPoints?: [number, number, number][],
  ) => void;
  addToothBleedSite: (
    point: [number, number, number],
    normal: [number, number, number],
    dripPoints?: [number, number, number][],
  ) => void;
  triggerToothTrauma: (
    deltaSec: number,
    tool: 'diamond_bur' | 'excavator',
    point: [number, number, number],
    normal: [number, number, number],
    dripPoints?: [number, number, number][],
  ) => void;
  drawAnesthesia: (deltaSec: number) => void;
  injectAnesthesia: (deltaSec: number) => void;
  tickOperationAnesthesia: (deltaSec: number) => void;
  advanceAnesthesiaTimer: (seconds?: number) => void;
  setAnesthesiaNotice: (notice: string | null) => void;
  administerTopUpBlock: () => void;
  triggerBleeding: (opacity?: number) => void;
  triggerPusAbscess: () => void;
  triggerFlinch: () => void;
  resetTooth: () => void;
  logError: (
    code: string,
    message: string,
    penalty: number,
    severity: ErrorSeverity,
    position?: [number, number, number],
  ) => void;
}

let flinchTimeoutId: ReturnType<typeof setTimeout> | null = null;
let anesthesiaIntervalId: ReturnType<typeof setInterval> | null = null;
let completionTimeoutId: ReturnType<typeof setTimeout> | null = null;
let lastPrematurePainLogTime = 0;
let lastGumTraumaLogTime = 0;
let lastWorkflowWarnTime = 0;

function stopCompletionTimeout() {
  if (completionTimeoutId) {
    clearTimeout(completionTimeoutId);
    completionTimeoutId = null;
  }
}

function scheduleCompletionResult() {
  if (completionTimeoutId) return;
  completionTimeoutId = setTimeout(() => {
    completionTimeoutId = null;
    const s = useSimStore.getState();
    if (!s.operationCompleted) {
      s.completeOperation();
    }
  }, 650);
}

function evaluateOperationResult(state: SimState): OperationResultSummary {
  const dose = Math.max(state.maxAnesthesiaDoseMl, state.administeredDoseMl);
  let anesthesiaScore = 0;
  let anesthesiaLabel = '';

  if (state.patientStatus === 'coma' || dose > MAX_SAFE_DOSE_ML) {
    anesthesiaScore = 0;
    anesthesiaLabel = `Critical Overdose (${dose.toFixed(2)} mL > ${MAX_SAFE_DOSE_ML.toFixed(1)} mL) — Patient Coma`;
  } else if (dose <= 0.01) {
    anesthesiaScore = 0;
    anesthesiaLabel = 'No anesthesia given before procedure';
  } else if (dose < MIN_SAFE_DOSE_ML) {
    anesthesiaScore = 12;
    anesthesiaLabel = `Under-dosed (${dose.toFixed(2)} mL < ${MIN_SAFE_DOSE_ML.toFixed(1)} mL) — patient felt pain`;
  } else if (state.didOperatePrematurely) {
    anesthesiaScore = 22;
    anesthesiaLabel = `Safe dose (${dose.toFixed(2)} mL), but began operating before 02:00 onset ended`;
  } else {
    anesthesiaScore = 35;
    anesthesiaLabel = `Optimal dosage (${dose.toFixed(2)} mL) & waited for full numbness`;
  }

  let procedureScore = 0;
  let procedureLabel = '';
  if (state.operationType === 'cavity_removal') {
    const cleaned = Math.max(0, Math.min(100, 100 - state.cariesRemainingPct));
    procedureScore = Math.round((cleaned / 100) * 35);
    procedureLabel = `Caries Removed: ${cleaned.toFixed(0)}%`;
  } else if (state.operationType === 'teeth_whitening') {
    const polishPts = (state.plaqueCleanedPct / 100) * 7;
    const barrierPts = state.gumBarrierApplied ? 6 : 0;
    const gelPts = (state.whiteningGelPct / 100) * 7;
    const whitePts = (state.whiteningProgressPct / 100) * 15;
    procedureScore = Math.round(polishPts + barrierPts + gelPts + whitePts);
    procedureLabel = `Whitening Achieved: ${Math.round(state.whiteningProgressPct)}%`;
  } else {
    const bondPts = (state.bondPrepPct / 100) * 10;
    const fillPts = (state.fillPct / 100) * 13;
    const curePts = (state.curePct / 100) * 12;
    procedureScore = Math.round(bondPts + fillPts + curePts);
    procedureLabel = `Fill: ${Math.round(state.fillPct)}% · Cured: ${Math.round(state.curePct)}%`;
  }

  const peakBleed = Math.max(state.peakToothBleedPct, state.peakGumBleedPct);
  const currentBleed = Math.max(state.bleedingOpacity, state.gumBleedingOpacity) * 100;
  let bleedingPenalty = 0;
  let bleedingLabel = 'No bleeding occurred (+0 penalty)';

  if (peakBleed > 2) {
    if (currentBleed <= 5) {
      bleedingPenalty = -Math.min(15, Math.max(3, Math.round(peakBleed * 0.14)));
      bleedingLabel = `Peak bleeding ${Math.round(peakBleed)}% (cleared with Suction)`;
    } else {
      bleedingPenalty = -Math.min(25, Math.max(8, Math.round(peakBleed * 0.2) + 5));
      bleedingLabel = `Active bleeding ${Math.round(currentBleed)}% left unmanaged (Peak ${Math.round(peakBleed)}%)`;
    }
  }

  const rawErrorPenalty = state.errorLogs.reduce(
    (sum, log) => sum + (log.severity === 'critical' ? 10 : 5),
    0,
  );
  const errorPenalty = -Math.min(30, rawErrorPenalty);

  const rawTotal = anesthesiaScore + procedureScore + 30 + bleedingPenalty + errorPenalty;
  const totalScore =
    state.patientStatus === 'coma' ? Math.min(25, Math.max(0, rawTotal)) : Math.max(0, Math.min(100, rawTotal));

  const grade: OperationResultSummary['grade'] =
    totalScore >= 92
      ? 'A+'
      : totalScore >= 80
        ? 'A'
        : totalScore >= 65
          ? 'B'
          : totalScore >= 50
            ? 'C'
            : 'Needs Review';

  const summaryNote =
    state.patientStatus === 'coma'
      ? 'Patient suffered anesthesia overdose. Strictly stay within 1.20–2.20 mL.'
      : totalScore >= 90
        ? 'Outstanding surgical control, accurate anesthesia dosing, and minimal trauma!'
        : totalScore >= 70
          ? 'Solid procedure. Monitor bleeding control, pre-op steps, and error avoidance for an A+.'
          : 'Needs clinical improvement: verify full anesthesia & pre-op setup before operating.';

  return {
    operation: state.operationType,
    totalScore,
    grade,
    anesthesiaScore,
    anesthesiaLabel,
    procedureScore,
    procedureLabel,
    bleedingPenalty,
    bleedingLabel,
    errorPenalty,
    errorCount: state.errorLogs.length,
    summaryNote,
  };
}

function upsertBleedSite(
  sites: BleedSite[],
  point: [number, number, number],
  normal: [number, number, number],
  dripPoints: [number, number, number][],
  intensityStep: number,
  maxSites: number,
): BleedSite[] {
  const existingIdx = sites.findIndex(
    (s) =>
      Math.hypot(
        s.position[0] - point[0],
        s.position[1] - point[1],
        s.position[2] - point[2],
      ) < 0.06,
  );
  if (existingIdx >= 0) {
    const existing = sites[existingIdx];
    const updated: BleedSite = {
      ...existing,
      dripPoints: existing.dripPoints.length >= 2 ? existing.dripPoints : dripPoints,
      intensity: Math.min(1, Number((existing.intensity + intensityStep).toFixed(3))),
    };
    return sites.map((s, idx) => (idx === existingIdx ? updated : s));
  }
  const nextSite: BleedSite = {
    id: `bleed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    position: point,
    normal,
    dripPoints,
    intensity: Math.min(1, Math.max(0.28, intensityStep)),
    rotation: ((sites.length * 1.37 + Math.abs(point[0] * 17 + point[1] * 23)) % (Math.PI * 2)),
  };
  return [...sites.slice(-(maxSites - 1)), nextSite];
}

function scheduleFlinchReset() {
  if (flinchTimeoutId) clearTimeout(flinchTimeoutId);
  flinchTimeoutId = setTimeout(() => {
    useSimStore.setState({ isFlinching: false });
    flinchTimeoutId = null;
  }, 900);
}

function stopAnesthesiaInterval() {
  if (anesthesiaIntervalId) {
    clearInterval(anesthesiaIntervalId);
    anesthesiaIntervalId = null;
  }
}

function resolveOnsetCompletionNotice(doseMl: number, durationRemainingSec: number): string {
  const resolvedStatus = evaluatePatientStatus(doseMl);
  const durationLabel = formatCountdown(durationRemainingSec);
  if (resolvedStatus === 'anesthetized') {
    return `Anesthesia active (2% Lidocaine onset complete) — numb for ${durationLabel} before wearing off!`;
  }
  if (resolvedStatus === 'underdosed') {
    return `Onset finished (${durationLabel} left), but dose is low (${doseMl.toFixed(2)} mL < ${MIN_SAFE_DOSE_ML.toFixed(1)} mL) — wake-up risk!`;
  }
  return 'Anesthesia onset timer finished.';
}

function startAnesthesiaInterval() {
  if (anesthesiaIntervalId) return;
  anesthesiaIntervalId = setInterval(() => {
    const state = useSimStore.getState();
    if (
      state.patientStatus === 'coma' ||
      (state.anesthesiaOnsetRemainingSec <= 0 && state.anesthesiaDurationRemainingSec <= 0)
    ) {
      stopAnesthesiaInterval();
      return;
    }

    if (state.anesthesiaOnsetRemainingSec > 0) {
      const nextOnset = Math.max(0, state.anesthesiaOnsetRemainingSec - 1);
      if (nextOnset === 0) {
        useSimStore.setState({
          anesthesiaOnsetRemainingSec: 0,
          hasAnesthesiaOnsetCompleted: true,
          patientStatus: evaluatePatientStatus(state.administeredDoseMl),
          anesthesiaNotice: resolveOnsetCompletionNotice(
            state.administeredDoseMl,
            state.anesthesiaDurationRemainingSec,
          ),
        });
      } else {
        useSimStore.setState({ anesthesiaOnsetRemainingSec: nextOnset });
      }
      return;
    }

    const nextDuration = Math.max(0, state.anesthesiaDurationRemainingSec - 1);
    if (nextDuration === 0) {
      stopAnesthesiaInterval();
      useSimStore.setState({
        anesthesiaDurationRemainingSec: 0,
        anesthesiaDurationTotalSec: 0,
        administeredDoseMl: 0,
        patientStatus: 'awake',
        hasAnesthesiaOnsetCompleted: false,
        operationDrillSec: 0,
        anesthesiaNotice:
          'Anesthesia wore off! Tooth feeling has returned — inject anesthesia before operating.',
      });
    } else if (nextDuration === 300) {
      useSimStore.setState({
        anesthesiaDurationRemainingSec: nextDuration,
        anesthesiaNotice:
          'Anesthesia wearing off (05:00 left) — consider topping up before numbing ends.',
      });
    } else {
      useSimStore.setState({ anesthesiaDurationRemainingSec: nextDuration });
    }
  }, 1000);
}

function evaluatePatientStatus(doseMl: number): PatientStatus {
  if (doseMl <= 0.01) return 'awake';
  if (doseMl < MIN_SAFE_DOSE_ML) return 'underdosed';
  if (doseMl <= MAX_SAFE_DOSE_ML) return 'anesthetized';
  return 'coma';
}

export const useSimStore = create<SimState>((set) => ({
  operationType: 'cavity_removal',
  activeTool: null,
  isDrilling: false,
  currentDepthMm: 0,
  hoveredLayer: 'none',
  tremorIndex: 0,
  bleedingOpacity: 0,
  gumBleedingOpacity: 0,
  peakToothBleedPct: 0,
  peakGumBleedPct: 0,
  pusOpacity: 0,
  hasPusAbscess: false,
  isFlinching: false,
  cariesRemainingPct: 100,
  errorMarkers: [],
  errorLogs: [],
  toothBleedSites: [],
  gumBleedSites: [],
  resetCounter: 0,

  hasAnesthesiaBottle: false,
  isDrawingAnesthesia: false,
  bottleRemainingMl: 10.0,
  syringeDoseMl: 0.0,
  administeredDoseMl: 0.0,
  maxAnesthesiaDoseMl: 0.0,
  didOperatePrematurely: false,
  patientStatus: 'awake',
  anesthesiaNotice: null,
  operationDrillSec: 0,
  anesthesiaOnsetRemainingSec: 0,
  anesthesiaDurationRemainingSec: 0,
  anesthesiaDurationTotalSec: 0,
  hasAnesthesiaOnsetCompleted: false,

  plaqueCleanedPct: 0,
  gumBarrierApplied: false,
  whiteningGelPct: 0,
  whiteningProgressPct: 0,

  bondPrepPct: 0,
  fillPct: 0,
  curePct: 0,

  operationCompleted: false,
  operationResult: null,

  setOperationType: (op) => {
    if (flinchTimeoutId) {
      clearTimeout(flinchTimeoutId);
      flinchTimeoutId = null;
    }
    stopAnesthesiaInterval();
    stopCompletionTimeout();
    lastPrematurePainLogTime = 0;
    lastGumTraumaLogTime = 0;
    lastWorkflowWarnTime = 0;
    const noticeByOp: Record<OperationType, string> = {
      cavity_removal:
        'Op 1: Administer 1.20–2.20 mL anesthesia, wait 02:00 onset, then excavate all caries.',
      teeth_whitening:
        'Op 2: Anesthetize gum, polish yellow plaque (Prophy), apply Gingival Barrier, brush Gel & cure with UV Light.',
      cavity_filling:
        'Op 3: Anesthetize & ensure dry cavity (Suction if bleeding), Etch & Bond, pack Composite Fill, then cure with LED Light.',
    };
    set((state) => ({
      operationType: op,
      activeTool: null,
      isDrilling: false,
      isDrawingAnesthesia: false,
      currentDepthMm: 0,
      hoveredLayer: 'none',
      tremorIndex: 0,
      bleedingOpacity: 0,
      gumBleedingOpacity: 0,
      peakToothBleedPct: 0,
      peakGumBleedPct: 0,
      pusOpacity: 0,
      hasPusAbscess: false,
      isFlinching: false,
      cariesRemainingPct: op === 'cavity_removal' ? 100 : 0,
      errorMarkers: [],
      errorLogs: [],
      toothBleedSites: [],
      gumBleedSites: [],
      bottleRemainingMl: 10.0,
      syringeDoseMl: 0.0,
      administeredDoseMl: 0.0,
      maxAnesthesiaDoseMl: 0.0,
      didOperatePrematurely: false,
      patientStatus: 'awake',
      anesthesiaNotice: noticeByOp[op],
      operationDrillSec: 0,
      anesthesiaOnsetRemainingSec: 0,
      anesthesiaDurationRemainingSec: 0,
      anesthesiaDurationTotalSec: 0,
      hasAnesthesiaOnsetCompleted: false,
      plaqueCleanedPct: 0,
      gumBarrierApplied: false,
      whiteningGelPct: 0,
      whiteningProgressPct: 0,
      bondPrepPct: 0,
      fillPct: 0,
      curePct: 0,
      operationCompleted: false,
      operationResult: null,
      resetCounter: state.resetCounter + 1,
    }));
  },

  setTool: (tool) =>
    set((state) => ({
      activeTool: tool === null ? null : state.activeTool === tool ? null : tool,
      isDrilling: false,
      isDrawingAnesthesia: false,
      anesthesiaNotice:
        tool === 'syringe' && !state.hasAnesthesiaBottle && state.syringeDoseMl <= 0.01
          ? 'Take the Anesthesia Bottle first to fill the syringe.'
          : null,
    })),

  setActiveTool: (tool) =>
    set((state) => ({
      activeTool: tool === null ? null : state.activeTool === tool ? null : tool,
      isDrilling: false,
      isDrawingAnesthesia: false,
      anesthesiaNotice:
        tool === 'syringe' && !state.hasAnesthesiaBottle && state.syringeDoseMl <= 0.01
          ? 'Take the Anesthesia Bottle first to fill the syringe.'
          : null,
    })),

  toggleTool: (tool) =>
    set((state) => {
      const nextTool = state.activeTool === tool ? null : tool;
      return {
        activeTool: nextTool,
        isDrilling: false,
        isDrawingAnesthesia: false,
        anesthesiaNotice:
          nextTool === 'syringe' && !state.hasAnesthesiaBottle && state.syringeDoseMl <= 0.01
            ? 'Take the Anesthesia Bottle first to fill the syringe.'
            : null,
      };
    }),

  toggleAnesthesiaBottle: () =>
    set((state) => ({
      hasAnesthesiaBottle: !state.hasAnesthesiaBottle,
      isDrawingAnesthesia: false,
      anesthesiaNotice: !state.hasAnesthesiaBottle
        ? 'Anesthesia Bottle placed — select Syringe and hold on bottle cap to draw.'
        : null,
    })),

  setDrilling: (drilling) => set({ isDrilling: drilling }),

  setDrawingAnesthesia: (drawing) => set({ isDrawingAnesthesia: drawing }),

  updateRaycastMetrics: (depthMm, layer, cursorDelta) =>
    set((state) => {
      const clampedDepth = Math.max(0, Number(depthMm.toFixed(2)));
      const instantTremor = Math.min(1, Math.max(0, cursorDelta * 18));
      const nextTremor = Number((state.tremorIndex * 0.8 + instantTremor * 0.2).toFixed(3));
      return {
        currentDepthMm: clampedDepth,
        hoveredLayer: layer,
        tremorIndex: nextTremor,
      };
    }),

  erodeCaries: (pctRemoved) =>
    set((state) => {
      if (state.operationType !== 'cavity_removal') return {};
      const nextPct = Math.max(0, Number((state.cariesRemainingPct - pctRemoved).toFixed(1)));
      if (nextPct <= 0.1 && !state.operationCompleted) {
        scheduleCompletionResult();
      }
      return { cariesRemainingPct: nextPct <= 0.1 ? 0 : nextPct };
    }),

  setCariesProgress: (remainingCount, totalCount) =>
    set((state) => {
      if (state.operationType !== 'cavity_removal' || totalCount <= 0) return {};
      const nextPct =
        remainingCount <= 0
          ? 0
          : Math.max(0, Number(((remainingCount / totalCount) * 100).toFixed(1)));
      if (nextPct <= 0.1 && !state.operationCompleted) {
        scheduleCompletionResult();
      }
      return {
        cariesRemainingPct: nextPct <= 0.1 ? 0 : nextPct,
        anesthesiaNotice:
          nextPct <= 0.1
            ? 'All caries excavated (0%)! Generating your clinical evaluation score...'
            : state.anesthesiaNotice,
      };
    }),

  applySuction: (deltaSec, area) =>
    set((state) => {
      const toothRate = area === 'gum' ? 0.35 : 0.95;
      const gumRate = area === 'gum' ? 0.95 : 0.35;
      const nextToothBleed = Math.max(
        0,
        Number((state.bleedingOpacity - deltaSec * toothRate).toFixed(3)),
      );
      const nextGumBleed = Math.max(
        0,
        Number((state.gumBleedingOpacity - deltaSec * gumRate).toFixed(3)),
      );
      const nextPus = Math.max(0, Number((state.pusOpacity - deltaSec * 0.85).toFixed(3)));
      const clearedGumNotice =
        nextGumBleed <= 0.02 && state.anesthesiaNotice?.startsWith('Gingival')
          ? null
          : state.anesthesiaNotice;

      return {
        bleedingOpacity: nextToothBleed <= 0.015 ? 0 : nextToothBleed,
        gumBleedingOpacity: nextGumBleed <= 0.015 ? 0 : nextGumBleed,
        pusOpacity: nextPus <= 0.015 ? 0 : nextPus,
        toothBleedSites: nextToothBleed <= 0.015 ? [] : state.toothBleedSites,
        gumBleedSites: nextGumBleed <= 0.015 ? [] : state.gumBleedSites,
        anesthesiaNotice: clearedGumNotice,
      };
    }),

  triggerGumTrauma: (deltaSec, tool, point, normal, dripPoints = []) =>
    set((state) => {
      const rate = tool === 'diamond_bur' ? 0.56 : 0.38;
      const nextGumOpacity = Math.min(
        1,
        Number((state.gumBleedingOpacity + deltaSec * rate).toFixed(3)),
      );
      const nextSites = upsertBleedSite(
        state.gumBleedSites,
        point,
        normal,
        dripPoints,
        deltaSec * 1.15,
        8,
      );

      const isNumb =
        state.patientStatus === 'anesthetized' && state.anesthesiaOnsetRemainingSec <= 0;
      const shouldFlinch = state.patientStatus !== 'coma';
      if (shouldFlinch) {
        scheduleFlinchReset();
      }

      const now = Date.now();
      let nextLogs = state.errorLogs;
      if (now - lastGumTraumaLogTime > 2500) {
        lastGumTraumaLogTime = now;
        const toolName = tool === 'diamond_bur' ? 'Diamond Bur' : 'Excavator';
        nextLogs = [
          ...state.errorLogs,
          {
            id: `GUM_TRAUMA-${now}`,
            code: 'GUM_TRAUMA',
            message: `Gingival bleeding caused by ${toolName} on front gum — apply Suction.`,
            penalty: 10,
            severity: 'warn',
            timestamp: now,
          },
        ];
      }

      return {
        gumBleedingOpacity: nextGumOpacity,
        peakGumBleedPct: Math.max(state.peakGumBleedPct, nextGumOpacity * 100),
        gumBleedSites: nextSites,
        isFlinching: shouldFlinch ? true : state.isFlinching,
        anesthesiaNotice:
          state.patientStatus === 'coma'
            ? state.anesthesiaNotice
            : !isNumb
              ? 'Gingival laceration & pain! Keep tool off the gum and use Suction.'
              : 'Gingival laceration! Soft-tissue reflex flinch & bleeding — use Suction.',
        errorLogs: nextLogs,
      };
    }),

  addToothBleedSite: (point, normal, dripPoints = []) =>
    set((state) => ({
      toothBleedSites: upsertBleedSite(state.toothBleedSites, point, normal, dripPoints, 0.78, 6),
    })),

  triggerToothTrauma: (deltaSec, tool, point, normal, dripPoints = []) =>
    set((state) => {
      const rate = tool === 'diamond_bur' ? 0.45 : 0.34;
      const nextBleed = Math.min(1, Number((state.bleedingOpacity + deltaSec * rate).toFixed(3)));
      const nextSites = upsertBleedSite(
        state.toothBleedSites,
        point,
        normal,
        dripPoints,
        deltaSec * 1.15,
        6,
      );
      return {
        bleedingOpacity: nextBleed,
        peakToothBleedPct: Math.max(state.peakToothBleedPct, nextBleed * 100),
        toothBleedSites: nextSites,
      };
    }),

  applyProphyPolish: (deltaSec) =>
    set((state) => {
      if (state.operationType !== 'teeth_whitening') return {};
      const next = Math.min(100, Number((state.plaqueCleanedPct + deltaSec * 42).toFixed(1)));
      return {
        plaqueCleanedPct: next,
        anesthesiaNotice:
          next >= 100
            ? 'Enamel polished cleanly — next apply Gingival Barrier along the pink gumline.'
            : `Polishing yellow plaque off enamel (${Math.round(next)}%)...`,
      };
    }),

  applyGingivalBarrier: () =>
    set((state) => {
      if (state.operationType !== 'teeth_whitening' || state.gumBarrierApplied) return {};
      return {
        gumBarrierApplied: true,
        anesthesiaNotice:
          'Gingival Barrier placed along gum margin! Brush Whitening Gel onto the yellow enamel.',
      };
    }),

  applyWhiteningGel: (deltaSec) =>
    set((state) => {
      if (state.operationType !== 'teeth_whitening') return {};
      if (!state.gumBarrierApplied) {
        const now = Date.now();
        scheduleFlinchReset();
        const nextGumBleed = Math.min(
          1,
          Number((state.gumBleedingOpacity + deltaSec * 0.42).toFixed(3)),
        );
        let nextLogs = state.errorLogs;
        if (now - lastWorkflowWarnTime > 2500) {
          lastWorkflowWarnTime = now;
          nextLogs = [
            ...state.errorLogs,
            {
              id: `CHEMICAL_BURN-${now}`,
              code: 'CHEMICAL_BURN',
              message: 'Peroxide whitening gel burned unprotected pink gum — apply Gingival Barrier first!',
              penalty: 15,
              severity: 'warn',
              timestamp: now,
            },
          ];
        }
        return {
          gumBleedingOpacity: nextGumBleed,
          peakGumBleedPct: Math.max(state.peakGumBleedPct, nextGumBleed * 100),
          isFlinching: true,
          anesthesiaNotice:
            'CHEMICAL BURN! Protect the gum with Gingival Barrier before applying Whitening Gel!',
          errorLogs: nextLogs,
        };
      }

      if (state.plaqueCleanedPct < 55) {
        return {
          anesthesiaNotice: 'Polish yellow plaque first using Prophy Polisher for even bleaching!',
        };
      }

      const next = Math.min(100, Number((state.whiteningGelPct + deltaSec * 46).toFixed(1)));
      return {
        whiteningGelPct: next,
        anesthesiaNotice:
          next >= 100
            ? 'Whitening Gel coated (100%) — activate with UV Light to turn teeth white!'
            : `Brushing 35% peroxide Whitening Gel (${Math.round(next)}%)...`,
      };
    }),

  applyUvLight: (deltaSec, targetLayer) =>
    set((state) => {
      if (state.operationType === 'teeth_whitening') {
        if (!state.gumBarrierApplied || targetLayer === 'gum') {
          const now = Date.now();
          scheduleFlinchReset();
          const nextGumBleed = Math.min(
            1,
            Number((state.gumBleedingOpacity + deltaSec * 0.35).toFixed(3)),
          );
          let nextLogs = state.errorLogs;
          if (now - lastWorkflowWarnTime > 2500) {
            lastWorkflowWarnTime = now;
            nextLogs = [
              ...state.errorLogs,
              {
                id: `CHEMICAL_BURN-${now}`,
                code: 'CHEMICAL_BURN',
                message: 'UV whitening exposure without Gingival Barrier irritated the gum!',
                penalty: 15,
                severity: 'warn',
                timestamp: now,
              },
            ];
          }
          return {
            gumBleedingOpacity: nextGumBleed,
            peakGumBleedPct: Math.max(state.peakGumBleedPct, nextGumBleed * 100),
            isFlinching: true,
            anesthesiaNotice:
              'Unprotected gum exposed to UV & bleach — apply Gingival Barrier first!',
            errorLogs: nextLogs,
          };
        }

        if (state.whiteningGelPct < 35) {
          return {
            anesthesiaNotice: 'Brush Whitening Gel onto the enamel first before using UV Light!',
          };
        }

        const next = Math.min(100, Number((state.whiteningProgressPct + deltaSec * 24).toFixed(1)));
        if (next >= 99.9 && !state.operationCompleted) {
          scheduleCompletionResult();
        }
        return {
          whiteningProgressPct: next >= 99.9 ? 100 : next,
          anesthesiaNotice:
            next >= 99.9
              ? 'Whitening complete (Shade B1 Pearly White)! Generating your clinical score...'
              : `Photo-activating peroxide gel (${Math.round(next)}% brightened)...`,
        };
      }

      if (state.operationType === 'cavity_filling') {
        if (state.fillPct < 75) {
          return {
            anesthesiaNotice: 'Pack Composite Fill into the prepared cavity before light curing!',
          };
        }
        const nextCure = Math.min(100, Number((state.curePct + deltaSec * 36).toFixed(1)));
        if (nextCure >= 99.9 && !state.operationCompleted) {
          scheduleCompletionResult();
        }
        return {
          curePct: nextCure >= 99.9 ? 100 : nextCure,
          anesthesiaNotice:
            nextCure >= 99.9
              ? 'Composite restoration hardened & sealed (100%)! Generating result...'
              : `Blue LED curing composite resin (${Math.round(nextCure)}%)...`,
        };
      }

      return {};
    }),

  applyEtchBond: (deltaSec) =>
    set((state) => {
      if (state.operationType !== 'cavity_filling') return {};
      if (state.bleedingOpacity > 0.05 || state.gumBleedingOpacity > 0.05 || state.pusOpacity > 0.05) {
        const now = Date.now();
        let nextLogs = state.errorLogs;
        if (now - lastWorkflowWarnTime > 2500) {
          lastWorkflowWarnTime = now;
          nextLogs = [
            ...state.errorLogs,
            {
              id: `CONTAMINATED_BOND-${now}`,
              code: 'CONTAMINATED_BOND',
              message: 'Attempted bonding inside wet/bleeding cavity — dry with Suction first!',
              penalty: 10,
              severity: 'warn',
              timestamp: now,
            },
          ];
        }
        return {
          anesthesiaNotice: 'Cavity contaminated with blood/fluid — dry with Suction before Etchant & Bond!',
          errorLogs: nextLogs,
        };
      }

      const next = Math.min(100, Number((state.bondPrepPct + deltaSec * 44).toFixed(1)));
      return {
        bondPrepPct: next,
        anesthesiaNotice:
          next >= 100
            ? 'Etch & Adhesive Bond ready (100%) — now pack Composite Fill into the cavity.'
            : next >= 55
              ? `Applying golden adhesive bonding resin (${Math.round(next)}%)...`
              : `Acid etching enamel cavity walls (${Math.round(next)}%)...`,
      };
    }),

  applyCompositeFill: (deltaSec) =>
    set((state) => {
      if (state.operationType !== 'cavity_filling') return {};
      if (state.bondPrepPct < 80) {
        const now = Date.now();
        let nextLogs = state.errorLogs;
        if (now - lastWorkflowWarnTime > 2500) {
          lastWorkflowWarnTime = now;
          nextLogs = [
            ...state.errorLogs,
            {
              id: `UNBONDED_FILLING-${now}`,
              code: 'UNBONDED_FILLING',
              message: 'Composite packed without prior Etchant & Bond prep!',
              penalty: 15,
              severity: 'warn',
              timestamp: now,
            },
          ];
        }
        return {
          anesthesiaNotice: 'Apply Etchant & Bond inside the cavity first so composite adheres!',
          errorLogs: nextLogs,
        };
      }

      const nextFill = Math.min(100, Number((state.fillPct + deltaSec * 36).toFixed(1)));
      return {
        fillPct: nextFill,
        anesthesiaNotice:
          nextFill >= 100
            ? 'Composite Fill sculpted cleanly (100%) — use UV Light to cure & harden!'
            : `Packing sculpted composite resin (${Math.round(nextFill)}%)...`,
      };
    }),

  completeOperation: () =>
    set((state) => {
      stopCompletionTimeout();
      const summary = evaluateOperationResult(state);
      if (!state.operationCompleted) {
        recordSimAttempt(summary);
      }
      return {
        operationCompleted: true,
        operationResult: summary,
      };
    }),

  dismissOperationResult: () => set({ operationResult: null }),

  drawAnesthesia: (deltaSec) =>
    set((state) => {
      if (!state.hasAnesthesiaBottle) {
        return { anesthesiaNotice: 'Place the Anesthesia Bottle first.' };
      }
      if (state.syringeDoseMl >= MAX_SYRINGE_ML) {
        return {
          syringeDoseMl: MAX_SYRINGE_ML,
          anesthesiaNotice: `Maximum syringe capacity (${MAX_SYRINGE_ML.toFixed(1)} mL) reached!`,
        };
      }
      if (state.bottleRemainingMl <= 0.01) {
        return {
          bottleRemainingMl: 0,
          anesthesiaNotice: 'Anesthesia bottle is empty.',
        };
      }
      const requested = deltaSec * 0.85;
      const roomLeft = MAX_SYRINGE_ML - state.syringeDoseMl;
      const drawn = Math.min(requested, roomLeft, state.bottleRemainingMl);
      const nextSyringe = Number((state.syringeDoseMl + drawn).toFixed(3));
      const nextBottle = Number((state.bottleRemainingMl - drawn).toFixed(3));
      const atMax = nextSyringe >= MAX_SYRINGE_ML - 0.001;

      return {
        syringeDoseMl: Math.min(MAX_SYRINGE_ML, nextSyringe),
        bottleRemainingMl: Math.max(0, nextBottle),
        anesthesiaNotice: atMax
          ? `Syringe full at ${MAX_SYRINGE_ML.toFixed(2)} mL limit — inject onto the front gum.`
          : `Drawing anesthesia into syringe (${nextSyringe.toFixed(2)} / ${MAX_SYRINGE_ML.toFixed(1)} mL)...`,
      };
    }),

  injectAnesthesia: (deltaSec) =>
    set((state) => {
      if (state.syringeDoseMl <= 0.005) {
        return {
          syringeDoseMl: 0,
          anesthesiaNotice: 'Syringe is empty! Draw anesthesia from the bottle first.',
        };
      }

      const injected = Math.min(deltaSec * 0.65, state.syringeDoseMl);
      const nextSyringe = Number(Math.max(0, state.syringeDoseMl - injected).toFixed(3));
      const nextAdministered = Number((state.administeredDoseMl + injected).toFixed(3));
      const nextStatus = evaluatePatientStatus(nextAdministered);

      const shouldStartTimer =
        !state.hasAnesthesiaOnsetCompleted && state.anesthesiaOnsetRemainingSec <= 0;
      let nextOnsetRemaining = shouldStartTimer
        ? ANESTHESIA_ONSET_SEC
        : state.anesthesiaOnsetRemainingSec;

      const fullDurationForNextDose = computePulpalDurationSec(nextAdministered);
      const oldDurationForPrevDose = computePulpalDurationSec(state.administeredDoseMl);
      let nextDurationRemaining = state.hasAnesthesiaOnsetCompleted
        ? Math.min(
            4500,
            state.anesthesiaDurationRemainingSec +
              Math.max(0, fullDurationForNextDose - oldDurationForPrevDose),
          )
        : fullDurationForNextDose;
      let nextDurationTotal = state.hasAnesthesiaOnsetCompleted
        ? Math.max(state.anesthesiaDurationTotalSec, nextDurationRemaining)
        : fullDurationForNextDose;

      if (nextStatus === 'coma') {
        stopAnesthesiaInterval();
        nextOnsetRemaining = 0;
        nextDurationRemaining = 0;
        nextDurationTotal = 0;
      } else {
        startAnesthesiaInterval();
      }

      let notice = `Injected ${nextAdministered.toFixed(2)} mL`;
      let nextLogs = state.errorLogs;

      if (nextStatus === 'coma') {
        notice = `OVERDOSE (${nextAdministered.toFixed(2)} mL > ${MAX_SAFE_DOSE_ML.toFixed(1)} mL) — Patient went into a COMA!`;
        if (state.patientStatus !== 'coma') {
          nextLogs = [
            ...state.errorLogs,
            {
              id: `ANESTHESIA_COMA-${Date.now()}`,
              code: 'ANESTHESIA_COMA',
              message: `Anesthesia overdose (${nextAdministered.toFixed(2)} mL > ${MAX_SAFE_DOSE_ML.toFixed(1)} mL): Patient entered coma.`,
              penalty: 40,
              severity: 'critical',
              timestamp: Date.now(),
            },
          ];
        }
      } else if (nextOnsetRemaining > 0) {
        notice =
          nextStatus === 'anesthetized'
            ? `Dose reached (${nextAdministered.toFixed(2)} mL) — wait ${formatCountdown(nextOnsetRemaining)} until numb (lasts ${formatCountdown(nextDurationRemaining)}).`
            : `Injecting (${nextAdministered.toFixed(2)} mL < ${MIN_SAFE_DOSE_ML.toFixed(1)} mL) — onset ${formatCountdown(nextOnsetRemaining)} (est. duration ${formatCountdown(nextDurationRemaining)}).`;
      } else if (nextStatus === 'underdosed') {
        notice = `Under-dosed (${nextAdministered.toFixed(2)} mL) — numbing fades in ${formatCountdown(nextDurationRemaining)} (wake-up risk!).`;
      } else if (nextStatus === 'anesthetized') {
        notice = `Optimal anesthesia (${nextAdministered.toFixed(2)} mL) — numb for ${formatCountdown(nextDurationRemaining)} before wearing off.`;
      }

      return {
        syringeDoseMl: nextSyringe,
        administeredDoseMl: nextAdministered,
        maxAnesthesiaDoseMl: Math.max(state.maxAnesthesiaDoseMl, nextAdministered),
        patientStatus: nextStatus,
        anesthesiaOnsetRemainingSec: nextOnsetRemaining,
        anesthesiaDurationRemainingSec: nextDurationRemaining,
        anesthesiaDurationTotalSec: nextDurationTotal,
        isFlinching: nextStatus === 'coma' ? false : state.isFlinching,
        anesthesiaNotice: notice,
        errorLogs: nextLogs,
      };
    }),

  tickOperationAnesthesia: (deltaSec) =>
    set((state) => {
      if (state.patientStatus === 'coma') {
        return {};
      }

      // If operating before the 2-minute onset timer finishes, the tooth is not yet numb and flinches in pain
      if (state.anesthesiaOnsetRemainingSec > 0) {
        scheduleFlinchReset();
        const now = Date.now();
        let nextLogs = state.errorLogs;
        if (now - lastPrematurePainLogTime > 2500) {
          lastPrematurePainLogTime = now;
          nextLogs = [
            ...state.errorLogs,
            {
              id: `PREMATURE_OPERATION-${now}`,
              code: 'PREMATURE_OPERATION',
              message: `Operated before anesthesia took effect (${formatCountdown(state.anesthesiaOnsetRemainingSec)} left).`,
              penalty: 15,
              severity: 'warn',
              timestamp: now,
            },
          ];
        }

        return {
          isFlinching: true,
          didOperatePrematurely: true,
          anesthesiaNotice: `PAIN! Anesthesia still taking effect (${formatCountdown(state.anesthesiaOnsetRemainingSec)} left) — stop and wait until 00:00!`,
          errorLogs: nextLogs,
        };
      }

      if (state.patientStatus === 'anesthetized') {
        return {};
      }

      const nextDrillSec = state.operationDrillSec + deltaSec;

      // If patient is awake or under-anesthetized (< 1.2 mL), patient wakes up / reacts in pain
      const wakeThresholdSec = state.patientStatus === 'awake' ? 0.15 : 2.2;
      if (nextDrillSec >= wakeThresholdSec && state.patientStatus !== 'waking_up') {
        scheduleFlinchReset();
        return {
          operationDrillSec: nextDrillSec,
          patientStatus: 'waking_up',
          isFlinching: true,
          anesthesiaNotice:
            state.administeredDoseMl <= 0.01
              ? 'No anesthesia! Patient reacted in pain — inject 1.20–2.20 mL on the gum.'
              : `Insufficient anesthesia (${state.administeredDoseMl.toFixed(2)} mL < ${MIN_SAFE_DOSE_ML.toFixed(1)} mL)! Patient woke up mid-operation!`,
          errorLogs: [
            ...state.errorLogs,
            {
              id: `PATIENT_WOKE_UP-${Date.now()}`,
              code: 'PATIENT_WOKE_UP',
              message: 'Patient woke up mid-operation due to insufficient anesthesia.',
              penalty: 20,
              severity: 'warn',
              timestamp: Date.now(),
            },
          ],
        };
      }

      // Periodic flinch spasms while operating on an unanesthetized / waking-up patient
      if (
        state.patientStatus === 'waking_up' &&
        Math.floor(nextDrillSec * 1.5) > Math.floor(state.operationDrillSec * 1.5)
      ) {
        scheduleFlinchReset();
        return { operationDrillSec: nextDrillSec, isFlinching: true };
      }

      return { operationDrillSec: nextDrillSec };
    }),

  advanceAnesthesiaTimer: (seconds) =>
    set((state) => {
      if (state.patientStatus === 'coma') {
        return {};
      }
      if (state.anesthesiaOnsetRemainingSec > 0) {
        const step = seconds ?? 30;
        const nextRemaining = Math.max(0, state.anesthesiaOnsetRemainingSec - step);
        if (nextRemaining === 0) {
          return {
            anesthesiaOnsetRemainingSec: 0,
            hasAnesthesiaOnsetCompleted: true,
            patientStatus: evaluatePatientStatus(state.administeredDoseMl),
            anesthesiaNotice: resolveOnsetCompletionNotice(
              state.administeredDoseMl,
              state.anesthesiaDurationRemainingSec,
            ),
          };
        }
        return {
          anesthesiaOnsetRemainingSec: nextRemaining,
          anesthesiaNotice: `Simulated wait (+${step}s) — ${formatCountdown(nextRemaining)} remaining until numb.`,
        };
      }

      if (state.anesthesiaDurationRemainingSec > 0) {
        const step = seconds ?? 900;
        const nextDuration = Math.max(0, state.anesthesiaDurationRemainingSec - step);
        if (nextDuration === 0) {
          stopAnesthesiaInterval();
          return {
            anesthesiaDurationRemainingSec: 0,
            anesthesiaDurationTotalSec: 0,
            administeredDoseMl: 0,
            patientStatus: 'awake',
            hasAnesthesiaOnsetCompleted: false,
            operationDrillSec: 0,
            anesthesiaNotice:
              'Anesthesia wore off! Tooth sensation returned — inject anesthesia again before operating.',
          };
        }
        return {
          anesthesiaDurationRemainingSec: nextDuration,
          anesthesiaNotice:
            nextDuration <= 300
              ? `Anesthesia wearing off (${formatCountdown(nextDuration)} left) — consider topping up.`
              : `Simulated elapsed time (+${Math.round(step / 60)}m) — ${formatCountdown(nextDuration)} of numbing left.`,
        };
      }

      return {};
    }),

  setAnesthesiaNotice: (notice) => set({ anesthesiaNotice: notice }),

  administerTopUpBlock: () => {
    if (flinchTimeoutId) {
      clearTimeout(flinchTimeoutId);
      flinchTimeoutId = null;
    }
    set({ isFlinching: false });
  },

  triggerBleeding: (opacity = 0.85) =>
    set((state) => {
      const clamped = Math.min(1, Math.max(0, opacity));
      return {
        bleedingOpacity: clamped,
        peakToothBleedPct: Math.max(state.peakToothBleedPct, clamped * 100),
        toothBleedSites: opacity <= 0.01 ? [] : state.toothBleedSites,
      };
    }),

  triggerPusAbscess: () =>
    set((state) => ({
      hasPusAbscess: !state.hasPusAbscess,
      pusOpacity: !state.hasPusAbscess ? 0.9 : 0,
    })),

  triggerFlinch: () => {
    scheduleFlinchReset();
    set({ isFlinching: true });
  },

  resetTooth: () => {
    if (flinchTimeoutId) {
      clearTimeout(flinchTimeoutId);
      flinchTimeoutId = null;
    }
    stopAnesthesiaInterval();
    stopCompletionTimeout();
    lastPrematurePainLogTime = 0;
    lastGumTraumaLogTime = 0;
    lastWorkflowWarnTime = 0;
    set((state) => ({
      isDrilling: false,
      isDrawingAnesthesia: false,
      currentDepthMm: 0,
      hoveredLayer: 'none',
      tremorIndex: 0,
      bleedingOpacity: 0,
      gumBleedingOpacity: 0,
      peakToothBleedPct: 0,
      peakGumBleedPct: 0,
      pusOpacity: 0,
      hasPusAbscess: false,
      isFlinching: false,
      cariesRemainingPct: state.operationType === 'cavity_removal' ? 100 : 0,
      errorMarkers: [],
      errorLogs: [],
      toothBleedSites: [],
      gumBleedSites: [],
      bottleRemainingMl: 10.0,
      syringeDoseMl: 0.0,
      administeredDoseMl: 0.0,
      maxAnesthesiaDoseMl: 0.0,
      didOperatePrematurely: false,
      patientStatus: 'awake',
      anesthesiaNotice: null,
      operationDrillSec: 0,
      anesthesiaOnsetRemainingSec: 0,
      anesthesiaDurationRemainingSec: 0,
      anesthesiaDurationTotalSec: 0,
      hasAnesthesiaOnsetCompleted: false,
      plaqueCleanedPct: 0,
      gumBarrierApplied: false,
      whiteningGelPct: 0,
      whiteningProgressPct: 0,
      bondPrepPct: 0,
      fillPct: 0,
      curePct: 0,
      operationCompleted: false,
      operationResult: null,
      resetCounter: state.resetCounter + 1,
    }));
  },

  logError: (code, message, penalty, severity, position) => {
    const id = `${code}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (severity === 'critical') {
      scheduleFlinchReset();
    }

    set((state) => {
      const nextBleed =
        severity === 'critical'
          ? Math.min(0.95, Number((state.bleedingOpacity + 0.5).toFixed(3)))
          : state.bleedingOpacity;
      return {
        isFlinching: severity === 'critical' ? true : state.isFlinching,
        bleedingOpacity: nextBleed,
        peakToothBleedPct: Math.max(state.peakToothBleedPct, nextBleed * 100),
        pusOpacity:
          severity === 'critical' && state.hasPusAbscess
            ? Math.min(0.95, Number((state.pusOpacity + 0.45).toFixed(3)))
            : state.pusOpacity,
        errorMarkers: position
          ? [...state.errorMarkers, { id, position, severity }]
          : state.errorMarkers,
        errorLogs: [
          ...state.errorLogs,
          {
            id,
            code,
            message,
            penalty,
            severity,
            timestamp: Date.now(),
          },
        ],
      };
    });
  },
}));
