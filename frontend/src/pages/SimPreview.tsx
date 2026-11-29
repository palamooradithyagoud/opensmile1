import { useEffect, useRef, useState } from 'react';
import {
  DentalCanvas,
  InstrumentArcDock,
  OperationResultModal,
  SHORT_TOOL_LABELS,
  type ArcInstrumentItem,
} from '../components/sim';
import { SimSoundController } from '../components/sim/SimSoundController';
import { simAudio } from '../components/sim/simAudio';
import {
  ORTHO_CASE_STATS,
  UPPER_SPRING_SPAN_COUNT,
  UPPER_TOOTH_COUNT,
  computeOverallAlignmentPct,
  getOrthodonticPhaseLabel,
} from '../components/sim/orthoBiometrics';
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

const SIM_CARD_CLASS =
  'rounded-2xl border border-[#2a2a2e] bg-[#161618] p-2.5 shadow-xl flex flex-col';
const SIM_TILE_CLASS = 'rounded-xl border border-[#2e2e33] bg-[#202024] px-2 py-1 text-center';
const SIM_ANESTHESIA_TILE_CLASS = 'rounded-xl border border-[#2e2e33] bg-[#202024] px-2 py-1';
const SIM_BADGE_CLASS =
  'shrink-0 rounded-full border border-[#323238] bg-[#222226] px-2 py-0.5 text-[10px] font-semibold text-white';

function getSimButtonClass(isActive: boolean, disabled = false): string {
  if (disabled) {
    return 'border border-[#26262a] bg-[#1a1a1d] text-neutral-500 cursor-not-allowed';
  }
  if (isActive) {
    return 'border border-[#3b82f6] bg-[#3b82f6] text-black font-semibold';
  }
  return 'border border-[#303036] bg-[#202024] text-white hover:bg-[#2a2a30] active:border-[#3b82f6] active:bg-[#3b82f6] active:text-black';
}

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
  {
    id: 'tooth_replacement',
    code: 'Op 4',
    label: 'Tooth Replacement',
    subtitle: 'Luxate + Extract + Tray + Replace',
  },
  {
    id: 'braces_alignment',
    code: 'Op 5',
    label: 'Braces & Alignment',
    subtitle: 'Paste + Locks + Wire + Springs',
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
  tooth_replacement: [
    { id: 'syringe', label: 'Syringe' },
    { id: 'elevator', label: 'Elevator' },
    { id: 'forceps', label: 'Forceps' },
    { id: 'suction', label: 'Suction' },
    { id: 'new_tooth', label: 'New Tooth' },
    { id: 'implant_driver', label: 'Torque Driver' },
  ],
  braces_alignment: [
    { id: 'suction', label: 'Suction' },
    { id: 'ortho_paste', label: 'Bond Paste' },
    { id: 'bracket_lock', label: 'Bracket Locks' },
    { id: 'uv_light', label: 'UV Cure' },
    { id: 'archwire', label: 'Archwire' },
    { id: 'ortho_spring', label: 'Coil Springs' },
  ],
};

function getStatusBadge(status: PatientStatus): { label: string; className: string } {
  switch (status) {
    case 'underdosed':
      return { label: 'Under-Dosed', className: 'text-white' };
    case 'anesthetized':
      return { label: 'Anesthetized', className: 'text-white' };
    case 'waking_up':
      return { label: 'WAKING UP!', className: 'text-white animate-pulse' };
    case 'coma':
      return { label: 'COMA (OVERDOSE)', className: 'text-white animate-pulse' };
    case 'awake':
    default:
      return { label: 'Awake', className: 'text-white' };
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
  onBack?: () => void;
}

export function SimPreview({ onBack }: SimPreviewProps) {
  const [isMuted, setIsMuted] = useState(() => simAudio.isMuted());
  const [pressedUtility, setPressedUtility] = useState<'wait' | 'flinch' | 'reset' | null>(null);
  const utilityTimerRef = useRef<number | null>(null);
  const operationType = useSimStore((s) => s.operationType);
  const activeTool = useSimStore((s) => s.activeTool);
  const currentDepthMm = useSimStore((s) => s.currentDepthMm);
  const hoveredLayer = useSimStore((s) => s.hoveredLayer);
  const isToolBlocked = useSimStore((s) => s.isToolBlocked);
  const cariesRemainingPct = useSimStore((s) => s.cariesRemainingPct);
  const plaqueCleanedPct = useSimStore((s) => s.plaqueCleanedPct);
  const gumBarrierPct = useSimStore((s) => s.gumBarrierPct);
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
  const bracesInstalled = useSimStore((s) => s.bracesInstalled);
  const bracesTotalMonths = useSimStore((s) => s.bracesTotalMonths);
  const bracesElapsedMonths = useSimStore((s) => s.bracesElapsedMonths);
  const bracesPlaying = useSimStore((s) => s.bracesPlaying);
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
  const advanceBracesTime = useSimStore((s) => s.advanceBracesTime);
  const setBracesElapsedMonths = useSimStore((s) => s.setBracesElapsedMonths);
  const toggleBracesPlaying = useSimStore((s) => s.toggleBracesPlaying);
  const resetTooth = useSimStore((s) => s.resetTooth);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTool(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (utilityTimerRef.current !== null) {
        window.clearTimeout(utilityTimerRef.current);
      }
    };
  }, [setActiveTool]);

  const flashUtility = (kind: 'wait' | 'flinch' | 'reset') => {
    setPressedUtility(kind);
    if (utilityTimerRef.current !== null) {
      window.clearTimeout(utilityTimerRef.current);
    }
    utilityTimerRef.current = window.setTimeout(() => {
      setPressedUtility(null);
      utilityTimerRef.current = null;
    }, 900);
  };

  const isWearingOff =
    anesthesiaOnsetRemainingSec === 0 &&
    anesthesiaDurationRemainingSec > 0 &&
    anesthesiaDurationRemainingSec <= 300;

  const statusBadge =
    patientStatus === 'coma'
      ? getStatusBadge('coma')
      : isFlinching && anesthesiaOnsetRemainingSec > 0
        ? { label: 'IN PAIN', className: 'text-white animate-pulse' }
        : isFlinching
          ? { label: getStatusBadge(patientStatus).label, className: 'text-white animate-pulse' }
          : anesthesiaOnsetRemainingSec > 0
            ? {
                label: `Numbing ${formatCountdown(anesthesiaOnsetRemainingSec)}`,
                className: 'text-white',
              }
            : isWearingOff && patientStatus === 'anesthetized'
              ? { label: 'Wearing Off', className: 'text-white animate-pulse' }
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

  const orthoPastedCount = orthoPastedTeeth.filter(Boolean).length;
  const orthoLocksCount = orthoLocksTeeth.filter(Boolean).length;
  const orthoSpringsCount = orthoSpringSpans.filter(Boolean).length;
  const orthoAlignPct = computeOverallAlignmentPct(bracesElapsedMonths, bracesTotalMonths);
  const orthoPhaseLabel = getOrthodonticPhaseLabel(bracesElapsedMonths, bracesTotalMonths);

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
              detail:
                gumBarrierPct > 0 && !gumBarrierApplied
                  ? `Polish plaque, then sweep Gum Barrier across left, front & right gum (${Math.round(gumBarrierPct)}%).`
                  : 'Polish yellow plaque, then sweep Gum Barrier along left, front & right gumline.',
              done: plaqueCleanedPct >= 80 && gumBarrierApplied,
            },
            {
              title: 'Brush Whitening Gel',
              tool: 'Whitening Gel',
              detail: 'Coat left, front, right & top yellow enamel evenly with 35% peroxide gel.',
              done: whiteningGelPct >= 80,
            },
            {
              title: 'UV Bleaching to White',
              tool: 'UV Light',
              detail: 'Activate gel with UV Light on enamel until 100% pearly white.',
              done: whiteningProgressPct >= 99.9,
            },
          ]
        : operationType === 'cavity_filling'
          ? [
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
            ]
          : operationType === 'tooth_replacement'
            ? [
                {
                  title: 'Anesthesia & Onset',
                  tool: 'Bottle + Syringe',
                  detail: 'Numb front gingiva (1.2–2.2 mL) and finish 02:00 onset.',
                  done: anesthesiaReady,
                },
                {
                  title: 'Luxate & Extract to Tray',
                  tool: 'Elevator + Forceps',
                  detail:
                    extractedToothState === 'in_hand'
                      ? 'Click the glowing stainless Steel Tray on the right to drop the extracted bad tooth.'
                      : luxationPct < 85
                        ? `Loosen decayed right molar with Elevator (${Math.round(luxationPct)}%).`
                        : `Lift loosened tooth with Forceps (${Math.round(extractionPct)}%) and place in Steel Tray.`,
                  done: extractedToothState === 'in_tray',
                },
                {
                  title: 'Clean Extraction Socket',
                  tool: 'Suction',
                  detail: 'Vacuum bleeding from the open extraction socket until clear & dry.',
                  done: extractedToothState === 'in_tray' && fieldClean,
                },
                {
                  title: 'Place & Lock New Tooth',
                  tool: 'New Tooth + Driver',
                  detail: !newToothPlaced
                    ? 'Select New Tooth and click the empty gum socket to seat the 3rd tooth.'
                    : `Use Torque Driver on the new tooth to lock it flush (${Math.round(implantSeatPct)}%).`,
                  done: newToothPlaced && implantSeatPct >= 99.9,
                },
              ]
            : [
                {
                  title: 'Paste Gum & Teeth Margin',
                  tool: 'Bond Paste',
                  detail: `Brush adhesive bonding paste onto all 10 upper teeth/gum margins (${orthoPastedCount}/10).`,
                  done: orthoPastedCount === UPPER_TOOTH_COUNT,
                },
                {
                  title: 'Mount Bracket Locks',
                  tool: 'Bracket Locks',
                  detail: `Place stainless bracket locks onto every pasted tooth (${orthoLocksCount}/10).`,
                  done: orthoLocksCount === UPPER_TOOTH_COUNT,
                },
                {
                  title: 'UV Cure & Archwire',
                  tool: 'UV Cure + Wire',
                  detail: `Light-cure locks (${Math.round(orthoCurePct)}%) then thread the NiTi Archwire across all slots.`,
                  done: orthoCurePct >= 95 && orthoWireInstalled,
                },
                {
                  title: 'Springs & Final Align',
                  tool: 'Springs + Time',
                  detail: !bracesInstalled
                    ? `Attach Coil Springs (${orthoSpringsCount}/${UPPER_SPRING_SPAN_COUNT}) across crowded & gapped spans.`
                    : bracesElapsedMonths < bracesTotalMonths
                      ? `Fast-forward or scrub timeline to Month ${bracesTotalMonths} (${Math.round(orthoAlignPct)}% aligned).`
                      : `Ideal maxillary alignment completed (${bracesTotalMonths}/${bracesTotalMonths} Months)!`,
                  done: bracesInstalled && bracesElapsedMonths >= bracesTotalMonths - 0.05,
                },
              ];

  const completedStepsCount = checklistSteps.filter((step) => step.done).length;
  const firstPendingIdx = checklistSteps.findIndex((step) => !step.done);
  const currentOpMeta = OPERATIONS.find((op) => op.id === operationType) ?? OPERATIONS[0];

  const activeTools = TOOLS_BY_OP[operationType];
  const mappedTools: ArcInstrumentItem[] = activeTools.map((tool) => ({
    id: tool.id,
    label: tool.label,
    shortLabel: SHORT_TOOL_LABELS[tool.id],
    isActive: activeTool === tool.id,
    onClick: () => toggleTool(tool.id),
  }));
  const arcInstruments: ArcInstrumentItem[] =
    operationType === 'braces_alignment'
      ? mappedTools
      : [
          {
            id: 'bottle',
            label: hasAnesthesiaBottle ? 'Anesthesia Bottle (On)' : 'Anesthesia Bottle',
            shortLabel: SHORT_TOOL_LABELS.bottle,
            isActive: hasAnesthesiaBottle,
            onClick: () => toggleAnesthesiaBottle(),
          },
          ...mappedTools,
        ];

  const dynamicMetric =
    operationType === 'cavity_removal'
      ? {
          title: 'Caries',
          value: `${cariesRemainingPct.toFixed(1)}%`,
        }
      : operationType === 'teeth_whitening'
        ? {
            title: 'Whitened',
            value: `${Math.round(whiteningProgressPct)}%`,
          }
        : operationType === 'cavity_filling'
          ? {
              title: 'Fill / Cure',
              value: `${Math.round(fillPct)}% / ${Math.round(curePct)}%`,
            }
          : operationType === 'tooth_replacement'
            ? {
                title: 'Replaced',
                value: newToothPlaced
                  ? `${Math.round(implantSeatPct)}%`
                  : extractedToothState === 'in_tray'
                    ? 'Tray ✓'
                    : extractedToothState === 'in_hand'
                      ? 'To Tray'
                      : luxationPct < 85
                        ? `Lux ${Math.round(luxationPct)}%`
                        : `Ext ${Math.round(extractionPct)}%`,
              }
            : {
                title: bracesInstalled ? 'Aligned' : 'Locks',
                value: bracesInstalled ? `${Math.round(orthoAlignPct)}%` : `${orthoLocksCount}/10`,
              };

  const bleedPct = Math.round(Math.max(bleedingOpacity, gumBleedingOpacity) * 100);
  const pusPct = Math.round(pusOpacity * 100);
  const sidebarTopClass = 'top-[58px]';
  const sidebarMaxHeightClass = 'max-h-[calc(100vh-70px)]';
  const sidebarChromeClass =
    'w-[264px] lg:w-[288px] xl:w-[306px] overflow-y-auto flex flex-col gap-1.5 [scrollbar-width:thin] [scrollbar-color:#3a3a3f_transparent] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#34343a]';
  const latestError = errorLogs[errorLogs.length - 1] ?? null;
  const waitDisabled =
    patientStatus === 'coma' ||
    (anesthesiaOnsetRemainingSec <= 0 && anesthesiaDurationRemainingSec <= 0);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== 'undefined') {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = '/';
      }
    }
  };

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-[#18181b] text-white select-none"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 68% 60% at 50% 44%, #525259 0%, #323237 36%, #1f1f23 68%, #0c0c0e 100%)',
      }}
    >
      <SimSoundController />
      <div className="relative z-0 h-full w-full">
        <DentalCanvas />
      </div>

      {/* TOP LEFT: Back Button */}
      <button
        type="button"
        onClick={handleBack}
        aria-label="Back from simulator"
        className={`pointer-events-auto absolute left-3.5 top-3.5 z-20 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold shadow-lg transition-colors ${getSimButtonClass(
          false,
        )}`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span>Back</span>
      </button>

      {/* TOP RIGHT: Sound Toggle Button */}
      <button
        type="button"
        onClick={() => {
          const next = !isMuted;
          simAudio.setMuted(next);
          setIsMuted(next);
        }}
        className={`pointer-events-auto absolute right-3.5 top-3.5 z-20 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold shadow-lg transition-colors ${getSimButtonClass(
          isMuted,
        )}`}
        title={isMuted ? 'Unmute dental SFX' : 'Mute dental SFX'}
        aria-label={isMuted ? 'Unmute dental SFX' : 'Mute dental SFX'}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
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

      {/* TOP CENTER: Utility Actions Pill Navbar (contextual for Orthodontic Time-Lapse in Op 5) */}
      <div className="pointer-events-auto absolute top-3.5 left-1/2 z-20 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] max-w-[calc(100vw-14rem)]">
        {operationType === 'braces_alignment' ? (
          <>
            <button
              type="button"
              disabled={!bracesInstalled}
              onClick={() => toggleBracesPlaying()}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                bracesPlaying,
                !bracesInstalled,
              )}`}
            >
              {bracesPlaying
                ? 'Pause Time-Lapse'
                : bracesElapsedMonths >= bracesTotalMonths
                  ? `Replay ${bracesTotalMonths}m Alignment`
                  : 'Play Time-Lapse'}
            </button>
            <button
              type="button"
              disabled={!bracesInstalled || bracesElapsedMonths >= bracesTotalMonths}
              onClick={() => advanceBracesTime(1)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                false,
                !bracesInstalled || bracesElapsedMonths >= bracesTotalMonths,
              )}`}
            >
              +1 Mo
            </button>
            <button
              type="button"
              disabled={!bracesInstalled || bracesElapsedMonths >= bracesTotalMonths}
              onClick={() => advanceBracesTime(3)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                false,
                !bracesInstalled || bracesElapsedMonths >= bracesTotalMonths,
              )}`}
            >
              +3 Mo
            </button>
            <button
              type="button"
              disabled={!bracesInstalled || bracesElapsedMonths >= bracesTotalMonths}
              onClick={() => advanceBracesTime(6)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                false,
                !bracesInstalled || bracesElapsedMonths >= bracesTotalMonths,
              )}`}
            >
              +6 Mo
            </button>
            <button
              type="button"
              disabled={!bracesInstalled}
              onClick={() => setBracesElapsedMonths(bracesTotalMonths)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                bracesInstalled && bracesElapsedMonths >= bracesTotalMonths,
                !bracesInstalled,
              )}`}
            >
              Final ({bracesTotalMonths} Mo)
            </button>
            <button
              type="button"
              onClick={() => {
                resetTooth();
                flashUtility('reset');
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                pressedUtility === 'reset',
              )}`}
            >
              Reset Jaw
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => triggerBleeding(0.85)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                bleedPct > 5,
              )}`}
            >
              Trigger Bleeding (85%)
            </button>
            <button
              type="button"
              onClick={() => triggerPusAbscess()}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                hasPusAbscess,
              )}`}
            >
              {hasPusAbscess ? 'Pus Abscess (On)' : 'Simulate Pus Abscess'}
            </button>
            <button
              type="button"
              onClick={() => {
                advanceAnesthesiaTimer();
                flashUtility('wait');
              }}
              disabled={waitDisabled}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                pressedUtility === 'wait',
                waitDisabled,
              )}`}
            >
              {anesthesiaOnsetRemainingSec > 0
                ? 'Wait +30s (Onset)'
                : anesthesiaDurationRemainingSec > 0
                  ? 'Wait +15m (Decay)'
                  : 'Fast-Forward Wait'}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerFlinch();
                flashUtility('flinch');
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                isFlinching || pressedUtility === 'flinch',
              )}`}
            >
              Trigger Flinch
            </button>
            <button
              type="button"
              onClick={() => {
                resetTooth();
                flashUtility('reset');
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${getSimButtonClass(
                pressedUtility === 'reset',
              )}`}
            >
              Reset Tooth / Clear Errors
            </button>
          </>
        )}
      </div>

      {/* LEFT SIDEBAR: Operations Switcher, Live Telemetry & Anesthesia / Orthodontic Monitor */}
      <aside
        className={`pointer-events-auto absolute left-3.5 ${sidebarTopClass} ${sidebarMaxHeightClass} z-10 pr-0.5 ${sidebarChromeClass}`}
      >
        {/* Card 1: Procedure Switcher */}
        <section className={`${SIM_CARD_CLASS} gap-1`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
              Select Operation
            </span>
            <span className={SIM_BADGE_CLASS}>
              {currentOpMeta.code} Active
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            {OPERATIONS.map((op) => {
              const isSelected = operationType === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setOperationType(op.id)}
                  className={`w-full rounded-xl px-2 py-1 text-left transition-colors flex items-center gap-2 ${getSimButtonClass(
                    isSelected,
                  )}`}
                >
                  <span
                    className={`shrink-0 rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      isSelected ? 'bg-black/15 text-black' : 'bg-[#2c2c32] text-white'
                    }`}
                  >
                    {op.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold leading-tight truncate">{op.label}</div>
                    <div
                      className={`text-[10px] leading-tight truncate ${
                        isSelected ? 'text-black/80 font-medium' : 'text-neutral-300'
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
        <section className={`${SIM_CARD_CLASS} gap-1.5`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
              Live Telemetry
            </span>
            <span className="text-[10px] font-semibold tabular-nums text-white">
              {errorLogs.length} Alerts
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1">
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">Layer</div>
              <div
                className={`text-[11px] font-semibold capitalize truncate ${
                  isToolBlocked ? 'text-amber-300' : 'text-white'
                }`}
              >
                {isToolBlocked ? 'View Only' : hoveredLayer}
              </div>
            </div>
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">Depth</div>
              <div className="text-[11px] font-semibold tabular-nums text-white">
                {currentDepthMm.toFixed(2)} mm
              </div>
            </div>
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">
                {dynamicMetric.title}
              </div>
              <div className="text-[11px] font-semibold tabular-nums text-white">
                {dynamicMetric.value}
              </div>
            </div>
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">Bleed / Pus</div>
              <div className="text-[11px] font-semibold tabular-nums text-white">
                <span>{bleedPct}%</span>
                <span className="text-neutral-400 mx-1">·</span>
                <span>{pusPct}%</span>
              </div>
            </div>
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">Patient</div>
              <div className={`text-[11px] font-semibold truncate ${statusBadge.className}`}>
                {statusBadge.label}
                {isFlinching ? '!' : ''}
              </div>
            </div>
            <div className={SIM_TILE_CLASS}>
              <div className="text-[9px] uppercase tracking-wider text-neutral-300">Errors</div>
              <div className="text-[11px] font-semibold tabular-nums text-white">
                {errorMarkers.length}
              </div>
            </div>
          </div>
        </section>

        {/* Card 3: Orthodontic Biomechanical Timeline (Op 5) OR Anesthesia Safety Monitor (Op 1–4) */}
        {operationType === 'braces_alignment' ? (
          <section className={`${SIM_CARD_CLASS} gap-1.5 text-white`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
                Orthodontic Timeline
              </span>
              <span className="text-[10px] font-semibold text-white">
                Est. {bracesTotalMonths} Mo (~{bracesTotalMonths * 30}d)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 text-center text-[11px]">
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Irregularity</div>
                <div className="font-semibold tabular-nums text-white">
                  {ORTHO_CASE_STATS.initialIrregularityMm} mm · {ORTHO_CASE_STATS.maxInitialRotationDeg}°
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Elapsed</div>
                <div className="font-semibold tabular-nums text-white">
                  {bracesElapsedMonths.toFixed(1)} / {bracesTotalMonths} mo
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Braces Fit</div>
                <div className="font-semibold tabular-nums text-white">
                  {orthoPastedCount}/10 · {orthoLocksCount}/10 · {orthoSpringsCount}/{UPPER_SPRING_SPAN_COUNT}
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Clinical Phase</div>
                <div className="font-semibold truncate text-white">{orthoPhaseLabel}</div>
              </div>
            </div>

            {/* Interactive Timeline Scrubber + Quick Month Milestones */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[10px] text-neutral-300">
                <span>Month Scrubber</span>
                <span className="font-semibold text-white tabular-nums">
                  {Math.round(orthoAlignPct)}% Aligned
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={bracesTotalMonths}
                step={0.1}
                disabled={!bracesInstalled}
                value={bracesElapsedMonths}
                onChange={(e) => setBracesElapsedMonths(Number(e.target.value))}
                aria-label="Orthodontic alignment month scrubber"
                className="w-full h-1.5 cursor-pointer accent-[#3b82f6] rounded-lg bg-[#26262a] disabled:cursor-not-allowed disabled:opacity-40"
              />
              {(() => {
                const milestones = [0, 3, 6, 9, 12, 15, bracesTotalMonths].filter(
                  (m, idx, arr) => m <= bracesTotalMonths && arr.indexOf(m) === idx,
                );
                return (
                  <div className="flex items-center gap-1">
                    {milestones.map((m) => (
                      <button
                        key={m}
                        type="button"
                        disabled={!bracesInstalled}
                        onClick={() => setBracesElapsedMonths(m)}
                        className={`flex-1 rounded-lg py-0.5 text-[10px] font-semibold tabular-nums transition-colors ${getSimButtonClass(
                          bracesInstalled && Math.abs(bracesElapsedMonths - m) < 0.25,
                          !bracesInstalled,
                        )}`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="rounded-xl border border-[#2e2e33] bg-[#202024] px-2.5 py-1.5 text-center text-[11px] leading-snug font-medium text-white">
              {anesthesiaNotice ??
                'Brush Bond Paste along gumline & teeth, mount Locks, UV Cure, Wire & Coil Springs.'}
            </div>
          </section>
        ) : (
          <section className={`${SIM_CARD_CLASS} gap-1.5 text-white`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
                Anesthesia Threshold
              </span>
              <span className="text-[10px] font-semibold text-white">
                Safe {MIN_SAFE_DOSE_ML.toFixed(1)}–{MAX_SAFE_DOSE_ML.toFixed(1)} mL
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 text-center text-[11px]">
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Bottle</div>
                <div className="font-semibold tabular-nums text-white">
                  {bottleRemainingMl.toFixed(2)} mL
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Syringe</div>
                <div className="font-semibold tabular-nums text-white">
                  {syringeDoseMl.toFixed(2)} / {MAX_SYRINGE_ML.toFixed(1)} mL
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">Injected</div>
                <div className="font-semibold tabular-nums text-white">
                  {administeredDoseMl.toFixed(2)} mL
                </div>
              </div>
              <div className={SIM_ANESTHESIA_TILE_CLASS}>
                <div className="text-[9px] uppercase tracking-wider text-neutral-300">
                  {anesthesiaOnsetRemainingSec > 0 ? 'Onset' : 'Numb Left'}
                </div>
                {patientStatus === 'coma' ? (
                  <div className="font-semibold text-white">COMA</div>
                ) : anesthesiaOnsetRemainingSec > 0 ? (
                  <div className="font-semibold tabular-nums text-white">
                    {formatCountdown(anesthesiaOnsetRemainingSec)}
                  </div>
                ) : anesthesiaDurationRemainingSec > 0 ? (
                  <div
                    className={`font-semibold tabular-nums text-white ${
                      isWearingOff ? 'animate-pulse' : ''
                    }`}
                  >
                    {formatCountdown(anesthesiaDurationRemainingSec)}
                  </div>
                ) : (
                  <div className="font-semibold tabular-nums text-neutral-300">
                    {formatCountdown(ANESTHESIA_ONSET_SEC)} wait
                  </div>
                )}
              </div>
            </div>

            {/* 3-Zone Clinical Threshold Gauge (0.0 -> 3.0 mL) */}
            <div className="space-y-1">
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#26262a] flex">
                <div
                  className="h-full bg-[#52525b] border-r border-[#161618]"
                  style={{ width: `${(MIN_SAFE_DOSE_ML / MAX_SYRINGE_ML) * 100}%` }}
                  title="Under-dose (< 1.2 mL): Wake-up risk"
                />
                <div
                  className="h-full bg-[#3b82f6] border-r border-[#161618]"
                  style={{ width: `${((MAX_SAFE_DOSE_ML - MIN_SAFE_DOSE_ML) / MAX_SYRINGE_ML) * 100}%` }}
                  title="Safe anesthesia window (1.2–2.2 mL)"
                />
                <div
                  className="h-full bg-[#3f3f46] flex-1"
                  title="Overdose (> 2.2 mL): Coma risk"
                />
                <div
                  className="absolute top-0 bottom-0 w-1 -translate-x-1/2 bg-white transition-all duration-75"
                  style={{
                    left: `${Math.min(100, Math.max(0, (administeredDoseMl / MAX_SYRINGE_ML) * 100))}%`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 text-[9px] text-neutral-300 text-center">
                <span>&lt;{MIN_SAFE_DOSE_ML.toFixed(1)} Under</span>
                <span className="text-white font-medium">
                  {MIN_SAFE_DOSE_ML.toFixed(1)}–{MAX_SAFE_DOSE_ML.toFixed(1)} Safe
                </span>
                <span>&gt;{MAX_SAFE_DOSE_ML.toFixed(1)} Coma</span>
              </div>
            </div>

            {anesthesiaOnsetRemainingSec > 0 ? (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-white">
                  <span className="uppercase tracking-wider text-neutral-300">Lidocaine Onset</span>
                  <span className="tabular-nums font-semibold">
                    {formatCountdown(anesthesiaOnsetRemainingSec)} left
                  </span>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#26262a]">
                  <div
                    className="h-full bg-[#3b82f6] transition-all duration-300"
                    style={{ width: `${onsetProgressPct}%` }}
                  />
                </div>
              </div>
            ) : (
              anesthesiaDurationRemainingSec > 0 &&
              patientStatus !== 'coma' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-white">
                    <span className="uppercase tracking-wider text-neutral-300">Numbing Left</span>
                    <span className="tabular-nums font-semibold">
                      {formatCountdown(anesthesiaDurationRemainingSec)}
                    </span>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#26262a]">
                    <div
                      className="h-full bg-[#3b82f6] transition-all duration-300"
                      style={{ width: `${durationRemainingPct}%` }}
                    />
                  </div>
                </div>
              )
            )}

            <div className="rounded-xl border border-[#2e2e33] bg-[#202024] px-2.5 py-1.5 text-center text-[11px] leading-snug font-medium text-white">
              {anesthesiaNotice ??
                'Click Anesthesia Bottle, draw with Syringe, then inject front pink gum.'}
            </div>
          </section>
        )}
      </aside>

      {/* RIGHT SIDEBAR: Clinical Protocol Checklist (Top) & Evaluation Status (Bottom-Right Corner) */}
      <aside
        className={`pointer-events-none absolute right-3.5 ${sidebarTopClass} bottom-3.5 z-10 pl-0.5 justify-between ${sidebarChromeClass}`}
      >
        <section className={`pointer-events-auto shrink-0 ${SIM_CARD_CLASS} gap-2`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
                Clinical Checklist
              </div>
              <div className="text-xs font-bold text-white mt-0.5">{currentOpMeta.label}</div>
            </div>
            <span className={`${SIM_BADGE_CLASS} font-bold tabular-nums`}>
              {completedStepsCount} / 4
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#26262a]">
            <div
              className="h-full bg-[#3b82f6] transition-all duration-300"
              style={{ width: `${(completedStepsCount / 4) * 100}%` }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            {checklistSteps.map((step, idx) => {
              const isCurrent = idx === firstPendingIdx;
              return (
                <div
                  key={step.title}
                  className={`rounded-xl border p-2 transition-colors flex items-start gap-2 bg-[#202024] ${
                    isCurrent ? 'border-[#3b82f6]' : 'border-[#2e2e33]'
                  }`}
                >
                  <div
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                      step.done
                        ? 'border-[#3b82f6] bg-[#3b82f6] text-black'
                        : 'border-[#3a3a40] bg-[#2a2a30] text-white'
                    }`}
                  >
                    {step.done ? '✓' : idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold leading-tight text-white">
                        {step.title}
                      </span>
                      <span className="shrink-0 rounded border border-[#34343a] bg-[#2a2a30] px-1.5 py-0.5 text-[9px] font-medium text-white">
                        {step.tool}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] leading-snug text-neutral-300">{step.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Safety Status & Evaluation Card (Bottom-Right Corner Anchor) */}
        <section className={`pointer-events-auto shrink-0 ${SIM_CARD_CLASS} gap-1.5`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">
              Evaluation Status
            </span>
            <span className="text-[10px] font-semibold text-white">
              {errorLogs.length === 0 ? 'Clean Record' : `${errorLogs.length} Penalty Log(s)`}
            </span>
          </div>

          <div className="rounded-xl border border-[#2e2e33] bg-[#202024] px-2.5 py-2 text-[11px] leading-snug text-white">
            {latestError
              ? `${latestError.code}: ${latestError.message}`
              : 'No anesthesia, nerve, or soft-tissue errors recorded yet.'}
          </div>

          <button
            type="button"
            onClick={() => completeOperation()}
            className={`w-full rounded-xl px-3 py-2 text-xs font-bold transition-colors ${getSimButtonClass(
              operationCompleted,
            )}`}
          >
            {operationCompleted ? 'View Clinical Scorecard' : 'Finish & Evaluate Score'}
          </button>
        </section>
      </aside>

      {/* BOTTOM CENTER: Curved Surgical Instrument Arc */}
      <InstrumentArcDock items={arcInstruments} />

      <OperationResultModal />
    </div>
  );
}
