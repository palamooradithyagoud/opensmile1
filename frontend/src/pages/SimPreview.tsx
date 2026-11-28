import { useEffect, useState } from 'react';
import { DentalCanvas, OperationResultModal } from '../components/sim';
import { SimSoundController } from '../components/sim/SimSoundController';
import { simAudio } from '../components/sim/simAudio';
import {
  ANESTHESIA_ONSET_SEC,
  DentalTool,
  formatCountdown,
  MAX_SAFE_DOSE_ML,
  MAX_SYRINGE_ML,
  MIN_SAFE_DOSE_ML,
  OperationType,
  PatientStatus,
  useSimStore,
} from '../store/useSimStore';

const OPERATIONS: Array<{ id: OperationType; code: string; label: string; subtitle: string }> = [
  {
    id: 'cavity_removal',
    code: 'Op 1',
    label: 'Cavity Removal',
    subtitle: 'Anesthesia + Decay Excavation',
  },
  {
    id: 'teeth_whitening',
    code: 'Op 2',
    label: 'Teeth Whitening',
    subtitle: 'Polish + Barrier + Gel + UV',
  },
  {
    id: 'cavity_filling',
    code: 'Op 3',
    label: 'Cavity Filling',
    subtitle: 'Dry + Etch/Bond + Composite',
  },
];

const TOOLS_BY_OP: Record<OperationType, Array<{ id: DentalTool; label: string }>> = {
  cavity_removal: [
    { id: 'syringe', label: 'Syringe' },
    { id: 'diamond_bur', label: 'Diamond Bur' },
    { id: 'excavator', label: 'Excavator' },
    { id: 'suction', label: 'Suction' },
  ],
  teeth_whitening: [
    { id: 'syringe', label: 'Syringe' },
    { id: 'prophy_polisher', label: 'Prophy Polisher' },
    { id: 'gingival_barrier', label: 'Gum Barrier' },
    { id: 'whitening_gel', label: 'Whitening Gel' },
    { id: 'uv_light', label: 'UV Light' },
    { id: 'suction', label: 'Suction' },
  ],
  cavity_filling: [
    { id: 'syringe', label: 'Syringe' },
    { id: 'etch_bond', label: 'Etch & Bond' },
    { id: 'composite_applicator', label: 'Composite Fill' },
    { id: 'uv_light', label: 'Curing Light' },
    { id: 'excavator', label: 'Excavator' },
    { id: 'suction', label: 'Suction' },
  ],
};

function getStatusBadge(status: PatientStatus): { label: string; className: string } {
  switch (status) {
    case 'underdosed':
      return { label: 'Under-Dosed', className: 'text-amber-300' };
    case 'anesthetized':
      return { label: 'Anesthetized', className: 'text-emerald-400' };
    case 'waking_up':
      return { label: 'WAKING UP!', className: 'text-orange-400 animate-pulse' };
    case 'coma':
      return { label: 'COMA (OVERDOSE)', className: 'text-red-500 animate-pulse' };
    case 'awake':
    default:
      return { label: 'Awake', className: 'text-slate-300' };
  }
}

interface ChecklistStep {
  title: string;
  tool: string;
  detail: string;
  done: boolean;
}

interface SimPreviewProps {
  embedded?: boolean;
}

export function SimPreview({ embedded = false }: SimPreviewProps) {
  const [isMuted, setIsMuted] = useState(() => simAudio.isMuted());
  const operationType = useSimStore((s) => s.operationType);
  const activeTool = useSimStore((s) => s.activeTool);
  const currentDepthMm = useSimStore((s) => s.currentDepthMm);
  const hoveredLayer = useSimStore((s) => s.hoveredLayer);
  const cariesRemainingPct = useSimStore((s) => s.cariesRemainingPct);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const gumBarrierApplied = useSimStore((s) => s.gumBarrierApplied);
  const whiteningGelPct = useSimStore((s) => s.whiteningGelPct);
  const whiteningProgressPct = useSimStore((s) => s.whiteningProgressPct);
  const bondPrepPct = useSimStore((s) => s.bondPrepPct);
  const fillPct = useSimStore((s) => s.fillPct);
  const curePct = useSimStore((s) => s.curePct);
  const operationCompleted = useSimStore((s) => s.operationCompleted);
  const bleedingOpacity = useSimStore((s) => s.bleedingOpacity);
  const gumBleedingOpacity = useSimStore((s) => s.gumBleedingOpacity);
  const pusOpacity = useSimStore((s) => s.pusOpacity);
  const hasPusAbscess = useSimStore((s) => s.hasPusAbscess);
  const isFlinching = useSimStore((s) => s.isFlinching);
  const errorMarkers = useSimStore((s) => s.errorMarkers);
  const errorLogs = useSimStore((s) => s.errorLogs);

  const hasAnesthesiaBottle = useSimStore((s) => s.hasAnesthesiaBottle);
  const bottleRemainingMl = useSimStore((s) => s.bottleRemainingMl);
  const syringeDoseMl = useSimStore((s) => s.syringeDoseMl);
  const administeredDoseMl = useSimStore((s) => s.administeredDoseMl);
  const patientStatus = useSimStore((s) => s.patientStatus);
  const anesthesiaNotice = useSimStore((s) => s.anesthesiaNotice);
  const anesthesiaOnsetRemainingSec = useSimStore((s) => s.anesthesiaOnsetRemainingSec);
  const anesthesiaDurationRemainingSec = useSimStore((s) => s.anesthesiaDurationRemainingSec);
  const anesthesiaDurationTotalSec = useSimStore((s) => s.anesthesiaDurationTotalSec);
  const hasAnesthesiaOnsetCompleted = useSimStore((s) => s.hasAnesthesiaOnsetCompleted);

  const setOperationType = useSimStore((s) => s.setOperationType);
  const completeOperation = useSimStore((s) => s.completeOperation);
  const toggleTool = useSimStore((s) => s.toggleTool);
  const toggleAnesthesiaBottle = useSimStore((s) => s.toggleAnesthesiaBottle);
  const advanceAnesthesiaTimer = useSimStore((s) => s.advanceAnesthesiaTimer);
  const setActiveTool = useSimStore((s) => s.setActiveTool);
  const triggerBleeding = useSimStore((s) => s.triggerBleeding);
  const triggerPusAbscess = useSimStore((s) => s.triggerPusAbscess);
  const triggerFlinch = useSimStore((s) => s.triggerFlinch);
  const resetTooth = useSimStore((s) => s.resetTooth);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTool(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveTool]);

  const isWearingOff =
    anesthesiaOnsetRemainingSec === 0 &&
    anesthesiaDurationRemainingSec > 0 &&
    anesthesiaDurationRemainingSec <= 300;

  const statusBadge =
    patientStatus === 'coma'
      ? getStatusBadge('coma')
      : isFlinching && anesthesiaOnsetRemainingSec > 0
        ? { label: 'IN PAIN', className: 'text-rose-400 animate-pulse' }
        : isFlinching
          ? { label: getStatusBadge(patientStatus).label, className: 'text-rose-400 animate-pulse' }
          : anesthesiaOnsetRemainingSec > 0
            ? {
                label: `Numbing ${formatCountdown(anesthesiaOnsetRemainingSec)}`,
                className: 'text-sky-300',
              }
            : isWearingOff && patientStatus === 'anesthetized'
              ? { label: 'Wearing Off', className: 'text-amber-300 animate-pulse' }
              : getStatusBadge(patientStatus);

  const onsetProgressPct =
    anesthesiaOnsetRemainingSec > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((ANESTHESIA_ONSET_SEC - anesthesiaOnsetRemainingSec) / ANESTHESIA_ONSET_SEC) * 100,
          ),
        )
      : hasAnesthesiaOnsetCompleted
        ? 100
        : 0;
  const durationRemainingPct =
    anesthesiaDurationTotalSec > 0
      ? Math.min(100, Math.max(0, (anesthesiaDurationRemainingSec / anesthesiaDurationTotalSec) * 100))
      : 0;

  const doseInSafeWindow =
    administeredDoseMl >= MIN_SAFE_DOSE_ML && administeredDoseMl <= MAX_SAFE_DOSE_ML;
  const anesthesiaReady =
    patientStatus === 'anesthetized' &&
    hasAnesthesiaOnsetCompleted &&
    anesthesiaOnsetRemainingSec === 0;
  const fieldClean =
    bleedingOpacity < 0.08 && gumBleedingOpacity < 0.08 && pusOpacity < 0.08;

  const checklistSteps: ChecklistStep[] =
    operationType === 'cavity_removal'
      ? [
          {
            title: 'Administer Anesthesia',
            tool: 'Bottle + Syringe',
            detail: 'Draw lidocaine and inject 1.2–2.2 mL on the front pink gum.',
            done: doseInSafeWindow,
          },
          {
            title: 'Complete Onset Wait',
            tool: 'Wait 02:00 / +30s',
            detail: 'Wait until Patient status turns Anesthetized before drilling.',
            done: anesthesiaReady,
          },
          {
            title: 'Keep Field Clean & Dry',
            tool: 'Suction',
            detail: 'Vacuum blood or pus immediately to keep visibility clear.',
            done: fieldClean,
          },
          {
            title: 'Excavate All Caries',
            tool: 'Diamond Bur / Excavator',
            detail: 'Brush across all dark occlusal decay until Caries reaches 0%.',
            done: cariesRemainingPct <= 0.1,
          },
        ]
      : operationType === 'teeth_whitening'
        ? [
            {
              title: 'Anesthesia & Onset',
              tool: 'Bottle + Syringe',
              detail: 'Numb front gingiva (1.2–2.2 mL) and finish 02:00 onset.',
              done: anesthesiaReady,
            },
            {
              title: 'Polish & Gum Barrier',
              tool: 'Prophy + Barrier',
              detail: 'Polish yellow plaque, then seal pink gumline with Gum Barrier.',
              done: plaqueCleanedPct >= 80 && gumBarrierApplied,
            },
            {
              title: 'Brush Whitening Gel',
              tool: 'Whitening Gel',
              detail: 'Coat the polished yellow enamel evenly with 35% peroxide gel.',
              done: whiteningGelPct >= 80,
            },
            {
              title: 'UV Bleaching to White',
              tool: 'UV Light',
              detail: 'Activate gel with UV Light on enamel until 100% pearly white.',
              done: whiteningProgressPct >= 99.9,
            },
          ]
        : [
            {
              title: 'Anesthesia & Dry Field',
              tool: 'Syringe + Suction',
              detail: 'Confirm full anesthesia onset and suction the cavity dry.',
              done: anesthesiaReady && fieldClean,
            },
            {
              title: 'Etch & Adhesive Bond',
              tool: 'Etch & Bond',
              detail: 'Condition cavity walls and apply adhesive resin to 100%.',
              done: bondPrepPct >= 95,
            },
            {
              title: 'Pack Composite Resin',
              tool: 'Composite Fill',
              detail: 'Condense sculpted tooth-colored composite to 100%.',
              done: fillPct >= 95,
            },
            {
              title: 'LED Light Cure',
              tool: 'Curing Light',
              detail: 'Polymerize filled cavity with blue LED light until cured.',
              done: curePct >= 99.9,
            },
          ];

  const completedStepsCount = checklistSteps.filter((step) => step.done).length;
  const firstPendingIdx = checklistSteps.findIndex((step) => !step.done);
  const currentOpMeta = OPERATIONS.find((op) => op.id === operationType) ?? OPERATIONS[0];

  const activeTools = TOOLS_BY_OP[operationType];
  const dynamicMetric =
    operationType === 'cavity_removal'
      ? {
          title: 'Caries',
          value: `${cariesRemainingPct.toFixed(1)}%`,
          className: cariesRemainingPct <= 0.1 ? 'text-emerald-400' : 'text-amber-300',
        }
      : operationType === 'teeth_whitening'
        ? {
            title: 'Whitened',
            value: `${Math.round(whiteningProgressPct)}%`,
            className: whiteningProgressPct >= 99 ? 'text-emerald-400' : 'text-sky-300',
          }
        : {
            title: 'Fill / Cure',
            value: `${Math.round(fillPct)}% / ${Math.round(curePct)}%`,
            className: curePct >= 99 ? 'text-emerald-400' : 'text-cyan-300',
          };

  const bleedPct = Math.round(Math.max(bleedingOpacity, gumBleedingOpacity) * 100);
  const pusPct = Math.round(pusOpacity * 100);
  const sidebarTopClass = embedded ? 'top-[72px]' : 'top-3.5';
  const sidebarMaxHeightClass = embedded
    ? 'max-h-[calc(100vh-88px)]'
    : 'max-h-[calc(100vh-28px)]';
  const sidebarChromeClass =
    'w-[264px] lg:w-[288px] xl:w-[306px] overflow-y-auto flex flex-col gap-2 [scrollbar-width:thin] [scrollbar-color:rgba(100,116,139,0.5)_transparent] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/70';
  const latestError = errorLogs[errorLogs.length - 1] ?? null;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-950 text-slate-100 select-none">
      <SimSoundController />
      <div className="relative z-0 h-full w-full">
        <DentalCanvas />
      </div>

      {/* LEFT SIDEBAR: Operations Switcher, Live Telemetry & Anesthesia Monitor */}
      <aside
        className={`pointer-events-auto absolute left-3.5 ${sidebarTopClass} ${sidebarMaxHeightClass} z-10 pr-0.5 ${sidebarChromeClass}`}
      >
        {/* Card 1: Procedure Switcher */}
        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/85 p-2.5 backdrop-blur-md shadow-xl flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Select Operation
            </span>
            <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
              {currentOpMeta.code} Active
            </span>
          </div>

          <div className="flex flex-col gap-1">
            {OPERATIONS.map((op) => {
              const isSelected = operationType === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setOperationType(op.id)}
                  className={`w-full rounded-xl px-2.5 py-1.5 text-left transition-all flex items-center gap-2 border ${
                    isSelected
                      ? 'border-sky-400/60 bg-sky-500 text-slate-950 shadow-md shadow-sky-500/25'
                      : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:bg-slate-800/85 hover:text-white'
                  }`}
                >
                  <span
                    className={`shrink-0 rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      isSelected ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-sky-400'
                    }`}
                  >
                    {op.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold leading-tight truncate">{op.label}</div>
                    <div
                      className={`text-[10px] leading-tight truncate ${
                        isSelected ? 'text-slate-900/80 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {op.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 2: Symmetric 2x3 Live Telemetry */}
        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/85 p-2.5 backdrop-blur-md shadow-xl flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Live Telemetry
            </span>
            <span className="text-[10px] font-semibold tabular-nums text-slate-400">
              {errorLogs.length} Alerts
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1">
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Layer</div>
              <div className="text-[11px] font-semibold capitalize text-sky-300 truncate">
                {hoveredLayer}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Depth</div>
              <div className="text-[11px] font-semibold tabular-nums">{currentDepthMm.toFixed(2)} mm</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">
                {dynamicMetric.title}
              </div>
              <div className={`text-[11px] font-semibold tabular-nums ${dynamicMetric.className}`}>
                {dynamicMetric.value}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Bleed / Pus</div>
              <div className="text-[11px] font-semibold tabular-nums">
                <span className={bleedPct > 5 ? 'text-rose-400' : 'text-slate-200'}>{bleedPct}%</span>
                <span className="text-slate-500 mx-1">·</span>
                <span className={pusPct > 5 ? 'text-yellow-300' : 'text-slate-200'}>{pusPct}%</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Patient</div>
              <div className={`text-[11px] font-semibold truncate ${statusBadge.className}`}>
                {statusBadge.label}
                {isFlinching ? '!' : ''}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 px-2 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Errors</div>
              <div
                className={`text-[11px] font-semibold tabular-nums ${
                  errorMarkers.length > 0 || errorLogs.length > 0 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {errorMarkers.length}
              </div>
            </div>
          </div>
        </section>

        {/* Card 3: Anesthesia & Safety Threshold Monitor */}
        <section
          className={`rounded-2xl border p-2.5 backdrop-blur-md shadow-xl flex flex-col gap-1.5 ${
            patientStatus === 'coma' || (isFlinching && anesthesiaOnsetRemainingSec > 0)
              ? 'border-red-500/70 bg-red-950/85 text-red-100'
              : anesthesiaOnsetRemainingSec > 0
                ? 'border-sky-500/60 bg-slate-900/85 text-slate-100'
                : patientStatus === 'waking_up' || patientStatus === 'underdosed' || isWearingOff
                  ? 'border-amber-500/60 bg-amber-950/80 text-amber-100'
                  : 'border-slate-700/60 bg-slate-900/85 text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Anesthesia Threshold
            </span>
            <span className="text-[10px] font-semibold text-emerald-300">
              Safe {MIN_SAFE_DOSE_ML.toFixed(1)}–{MAX_SAFE_DOSE_ML.toFixed(1)} mL
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1 text-center text-[11px]">
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 px-2 py-1">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Bottle</div>
              <div className="font-semibold tabular-nums text-sky-300">
                {bottleRemainingMl.toFixed(2)} mL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 px-2 py-1">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Syringe</div>
              <div className="font-semibold tabular-nums text-cyan-300">
                {syringeDoseMl.toFixed(2)} / {MAX_SYRINGE_ML.toFixed(1)} mL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 px-2 py-1">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Injected</div>
              <div
                className={`font-semibold tabular-nums ${
                  patientStatus === 'coma'
                    ? 'text-red-400'
                    : patientStatus === 'anesthetized' && anesthesiaOnsetRemainingSec === 0
                      ? 'text-emerald-400'
                      : patientStatus === 'underdosed' || patientStatus === 'waking_up'
                        ? 'text-amber-300'
                        : 'text-sky-300'
                }`}
              >
                {administeredDoseMl.toFixed(2)} mL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 px-2 py-1">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">
                {anesthesiaOnsetRemainingSec > 0 ? 'Onset' : 'Numb Left'}
              </div>
              {patientStatus === 'coma' ? (
                <div className="font-semibold text-red-400">COMA</div>
              ) : anesthesiaOnsetRemainingSec > 0 ? (
                <div className="font-semibold tabular-nums text-amber-300">
                  {formatCountdown(anesthesiaOnsetRemainingSec)}
                </div>
              ) : anesthesiaDurationRemainingSec > 0 ? (
                <div
                  className={`font-semibold tabular-nums ${
                    isWearingOff ? 'text-amber-300 animate-pulse' : 'text-emerald-400'
                  }`}
                >
                  {formatCountdown(anesthesiaDurationRemainingSec)}
                </div>
              ) : (
                <div className="font-semibold tabular-nums text-slate-400">
                  {formatCountdown(ANESTHESIA_ONSET_SEC)} wait
                </div>
              )}
            </div>
          </div>

          {/* 3-Zone Clinical Threshold Gauge (0.0 -> 3.0 mL) */}
          <div className="space-y-1">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800/90 flex">
              <div
                className="h-full bg-amber-500/40 border-r border-slate-950/70"
                style={{ width: `${(MIN_SAFE_DOSE_ML / MAX_SYRINGE_ML) * 100}%` }}
                title="Under-dose (< 1.2 mL): Wake-up risk"
              />
              <div
                className="h-full bg-emerald-500/50 border-r border-slate-950/70"
                style={{ width: `${((MAX_SAFE_DOSE_ML - MIN_SAFE_DOSE_ML) / MAX_SYRINGE_ML) * 100}%` }}
                title="Safe anesthesia window (1.2–2.2 mL)"
              />
              <div
                className="h-full bg-red-500/50 flex-1"
                title="Overdose (> 2.2 mL): Coma risk"
              />
              <div
                className="absolute top-0 bottom-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] transition-all duration-75"
                style={{
                  left: `${Math.min(100, Math.max(0, (administeredDoseMl / MAX_SYRINGE_ML) * 100))}%`,
                }}
              />
            </div>
            <div className="grid grid-cols-3 text-[9px] text-slate-400 text-center">
              <span>&lt;{MIN_SAFE_DOSE_ML.toFixed(1)} Under</span>
              <span className="text-emerald-300/90 font-medium">
                {MIN_SAFE_DOSE_ML.toFixed(1)}–{MAX_SAFE_DOSE_ML.toFixed(1)} Safe
              </span>
              <span className="text-rose-300/90">&gt;{MAX_SAFE_DOSE_ML.toFixed(1)} Coma</span>
            </div>
          </div>

          {anesthesiaOnsetRemainingSec > 0 ? (
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-sky-200">
                <span className="uppercase tracking-wider text-sky-400">Lidocaine Onset</span>
                <span className="tabular-nums font-semibold text-amber-300">
                  {formatCountdown(anesthesiaOnsetRemainingSec)} left
                </span>
              </div>
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${onsetProgressPct}%` }}
                />
              </div>
            </div>
          ) : (
            anesthesiaDurationRemainingSec > 0 &&
            patientStatus !== 'coma' && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-emerald-200">
                  <span className="uppercase tracking-wider text-emerald-400">Numbing Left</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      isWearingOff ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {formatCountdown(anesthesiaDurationRemainingSec)}
                  </span>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isWearingOff
                        ? 'bg-gradient-to-r from-amber-500 to-rose-400'
                        : 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                    }`}
                    style={{ width: `${durationRemainingPct}%` }}
                  />
                </div>
              </div>
            )
          )}

          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-2.5 py-1.5 text-center text-[11px] leading-snug font-medium opacity-95">
            {anesthesiaNotice ??
              'Click Anesthesia Bottle, draw with Syringe, then inject front pink gum.'}
          </div>
        </section>
      </aside>

      {/* RIGHT SIDEBAR: Clean Clinical Protocol Checklist & Readiness Summary */}
      <aside
        className={`pointer-events-auto absolute right-3.5 ${sidebarTopClass} ${sidebarMaxHeightClass} z-10 pl-0.5 ${sidebarChromeClass}`}
      >
        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/85 p-2.5 backdrop-blur-md shadow-xl flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Clinical Checklist
              </div>
              <div className="text-xs font-bold text-white mt-0.5">{currentOpMeta.label}</div>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                completedStepsCount === 4
                  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
              }`}
            >
              {completedStepsCount} / 4
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${(completedStepsCount / 4) * 100}%` }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            {checklistSteps.map((step, idx) => {
              const isCurrent = idx === firstPendingIdx;
              return (
                <div
                  key={step.title}
                  className={`rounded-xl border p-2 transition-all flex items-start gap-2 ${
                    step.done
                      ? 'border-emerald-500/40 bg-emerald-950/35'
                      : isCurrent
                        ? 'border-sky-400/60 bg-sky-950/40 shadow-sm shadow-sky-500/15'
                        : 'border-slate-800/90 bg-slate-950/60 opacity-85'
                  }`}
                >
                  <div
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                      step.done
                        ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-300'
                        : isCurrent
                          ? 'border-sky-400/80 bg-sky-500/20 text-sky-300'
                          : 'border-slate-700 bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {step.done ? '✓' : idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[11px] font-semibold leading-tight ${
                          step.done
                            ? 'text-emerald-300'
                            : isCurrent
                              ? 'text-white'
                              : 'text-slate-300'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="shrink-0 rounded bg-slate-800/90 px-1.5 py-0.5 text-[9px] font-medium text-sky-300">
                        {step.tool}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{step.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Safety Status & Evaluation Card (Symmetric Footer Anchor on Right) */}
        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/85 p-2.5 backdrop-blur-md shadow-xl flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Evaluation Status
            </span>
            <span
              className={`text-[10px] font-semibold ${
                errorLogs.length === 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {errorLogs.length === 0 ? 'Clean Record' : `${errorLogs.length} Penalty Log(s)`}
            </span>
          </div>

          <div
            className={`rounded-xl border px-2.5 py-2 text-[11px] leading-snug ${
              latestError
                ? 'border-rose-500/40 bg-rose-950/45 text-rose-200'
                : 'border-emerald-500/35 bg-emerald-950/35 text-emerald-200'
            }`}
          >
            {latestError
              ? `${latestError.code}: ${latestError.message}`
              : 'No anesthesia, nerve, or soft-tissue errors recorded yet.'}
          </div>

          <button
            type="button"
            onClick={() => completeOperation()}
            className="w-full rounded-xl bg-emerald-500/95 px-3 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/25 transition-all hover:bg-emerald-400"
          >
            {operationCompleted ? 'View Clinical Scorecard' : 'Finish & Evaluate Score'}
          </button>
        </section>
      </aside>

      {/* BOTTOM CENTER: Compact Instrument Dock & Utilities (Unobstructed Crown Above) */}
      <div className="pointer-events-none absolute bottom-3.5 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-1.5 max-w-[96vw]">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-900/85 p-1.5 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => toggleAnesthesiaBottle()}
            className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              hasAnesthesiaBottle
                ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30'
                : 'bg-slate-800/90 text-cyan-300 hover:bg-slate-700'
            }`}
          >
            {hasAnesthesiaBottle ? 'Anesthesia Bottle (On)' : 'Anesthesia Bottle'}
          </button>

          <div className="h-5 w-px bg-slate-700/70" />

          {activeTools.map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => toggleTool(tool.id)}
                className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {tool.label}
              </button>
            );
          })}

          <div className="h-5 w-px bg-slate-700/70" />

          <button
            type="button"
            onClick={() => {
              const next = !isMuted;
              simAudio.setMuted(next);
              setIsMuted(next);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
              isMuted
                ? 'bg-slate-800/90 text-slate-400 hover:bg-slate-700'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
            title={isMuted ? 'Unmute dental SFX' : 'Mute dental SFX'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {isMuted ? (
                <>
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </>
              ) : (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              )}
            </svg>
            <span>{isMuted ? 'Muted' : 'Sound'}</span>
          </button>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-700/60 bg-slate-900/80 px-2.5 py-1.5 backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => triggerBleeding(0.85)}
            className="rounded-lg bg-rose-950/80 px-2.5 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-900/80"
          >
            Trigger Bleeding (85%)
          </button>
          <button
            type="button"
            onClick={() => triggerPusAbscess()}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              hasPusAbscess
                ? 'bg-yellow-400 text-slate-950 shadow-sm shadow-yellow-400/30'
                : 'bg-yellow-950/80 text-yellow-300 hover:bg-yellow-900/80'
            }`}
          >
            {hasPusAbscess ? 'Pus Abscess (On)' : 'Simulate Pus Abscess'}
          </button>
          <button
            type="button"
            onClick={() => advanceAnesthesiaTimer()}
            disabled={
              patientStatus === 'coma' ||
              (anesthesiaOnsetRemainingSec <= 0 && anesthesiaDurationRemainingSec <= 0)
            }
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              patientStatus !== 'coma' &&
              (anesthesiaOnsetRemainingSec > 0 || anesthesiaDurationRemainingSec > 0)
                ? 'bg-sky-950/90 text-sky-300 hover:bg-sky-900/90'
                : 'bg-slate-800/60 text-slate-500 cursor-not-allowed'
            }`}
          >
            {anesthesiaOnsetRemainingSec > 0
              ? 'Wait +30s (Onset)'
              : anesthesiaDurationRemainingSec > 0
                ? 'Wait +15m (Decay)'
                : 'Fast-Forward Wait'}
          </button>
          <button
            type="button"
            onClick={() => triggerFlinch()}
            className="rounded-lg bg-amber-950/80 px-2.5 py-1 text-xs font-medium text-amber-300 transition hover:bg-amber-900/80"
          >
            Trigger Flinch
          </button>
          <button
            type="button"
            onClick={() => resetTooth()}
            className="rounded-lg bg-emerald-950/80 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-900/80"
          >
            Reset Tooth / Clear Errors
          </button>
        </div>
      </div>

      <OperationResultModal />
    </div>
  );
}
