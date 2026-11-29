import { useEffect, useId, useState } from 'react';
import {
  type ExtractedToothState,
  type OperationType,
  useSimStore,
} from '../../store/useSimStore';
import {
  UPPER_SPRING_SPAN_COUNT,
  UPPER_TOOTH_COUNT,
  computeOverallAlignmentPct,
} from '../sim/orthoBiometrics';
import {
  getSavedVideos,
  getSimAttempts,
  removeSavedVideo,
  type SavedLectureVideo,
  type SimAttemptRecord,
} from '../../utils/studentProfileStorage';

interface ProfileDashboardPanelProps {
  onNavigateTab: (tab: string) => void;
}

const OP_META: Array<{ id: OperationType; label: string }> = [
  { id: 'cavity_removal', label: 'Cavity Removal' },
  { id: 'teeth_whitening', label: 'Teeth Whitening' },
  { id: 'cavity_filling', label: 'Cavity Filling' },
  { id: 'tooth_replacement', label: 'Tooth Replacement' },
  { id: 'braces_alignment', label: 'Braces & Alignment' },
];

const GRADE_PRIORITY: Record<SimAttemptRecord['grade'], number> = {
  'A+': 5,
  A: 4,
  B: 3,
  C: 2,
  'Needs Review': 1,
};

interface OpProgressMetrics {
  cariesRemainingPct: number;
  whiteningProgressPct: number;
  curePct: number;
  luxationPct: number;
  extractionPct: number;
  extractedToothState: ExtractedToothState;
  newToothPlaced: boolean;
  implantSeatPct: number;
  orthoPastedCount: number;
  orthoLocksCount: number;
  orthoCurePct: number;
  orthoWireInstalled: boolean;
  orthoSpringCount: number;
  bracesInstalled: boolean;
  bracesElapsedMonths: number;
  bracesTotalMonths: number;
}

function getOpProgressPct(op: OperationType, m: OpProgressMetrics): number {
  if (op === 'cavity_removal') {
    return Math.round(Math.max(0, Math.min(100, 100 - m.cariesRemainingPct)));
  }
  if (op === 'teeth_whitening') {
    return Math.round(Math.max(0, Math.min(100, m.whiteningProgressPct)));
  }
  if (op === 'cavity_filling') {
    return Math.round(Math.max(0, Math.min(100, m.curePct)));
  }
  if (op === 'tooth_replacement') {
    const pct =
      (m.luxationPct / 100) * 20 +
      (m.extractionPct / 100) * 25 +
      (m.extractedToothState === 'in_tray' ? 15 : 0) +
      (m.newToothPlaced ? 15 : 0) +
      (m.implantSeatPct / 100) * 25;
    return Math.round(Math.max(0, Math.min(100, pct)));
  }
  const alignPct = m.bracesInstalled
    ? computeOverallAlignmentPct(m.bracesElapsedMonths, m.bracesTotalMonths)
    : 0;
  const orthoPct =
    (m.orthoPastedCount / UPPER_TOOTH_COUNT) * 15 +
    (m.orthoLocksCount / UPPER_TOOTH_COUNT) * 20 +
    (m.orthoCurePct / 100) * 10 +
    (m.orthoWireInstalled ? 15 : 0) +
    (m.orthoSpringCount / UPPER_SPRING_SPAN_COUNT) * 10 +
    (alignPct / 100) * 30;
  return Math.round(Math.max(0, Math.min(100, orthoPct)));
}

function getOpLabel(op: OperationType): string {
  return OP_META.find((m) => m.id === op)?.label ?? 'Procedure';
}

function buildSmoothCurve(points: Array<{ x: number; y: number }>, baselineY: number) {
  if (points.length === 0) return { line: '', area: '' };
  if (points.length === 1) {
    const p = points[0];
    return {
      line: `M ${p.x} ${p.y}`,
      area: `M ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  let line = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = ((points[i].x + points[i + 1].x) / 2).toFixed(1);
    const midY = ((points[i].y + points[i + 1].y) / 2).toFixed(1);
    line += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}, ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  line += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

  const area = `${line} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return { line, area };
}

function ScoreTrajectoryChart({ attempts }: { attempts: SimAttemptRecord[] }) {
  const gradId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = [...attempts].slice(0, 10).reverse();
  const W = 420;
  const H = 148;
  const padX = 18;
  const padTop = 16;
  const padBottom = 18;
  const chartW = W - padX * 2;
  const chartH = H - padTop - padBottom;
  const baselineY = padTop + chartH;

  const toY = (score: number) =>
    padTop + chartH - (Math.max(0, Math.min(100, score)) / 100) * chartH;

  const points = series.map((item, idx) => ({
    x:
      series.length === 1
        ? W / 2
        : padX + (idx / Math.max(1, series.length - 1)) * chartW,
    y: toY(item.totalScore),
    item,
  }));

  const { line, area } = buildSmoothCurve(points, baselineY);
  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1] ?? null;

  const delta =
    series.length >= 2
      ? series[series.length - 1].totalScore - series[series.length - 2].totalScore
      : null;

  return (
    <div className="rounded-2xl bg-white border border-neutral-200/80 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-bold text-slate-900">Score Trend</h3>
          {delta !== null && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                delta >= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {delta >= 0 ? `+${delta}` : delta} pts
            </span>
          )}
        </div>

        {activePoint ? (
          <div className="flex items-center gap-1.5 text-xs tabular-nums shrink-0">
            <span className="text-slate-400 truncate max-w-[120px]">
              {getOpLabel(activePoint.item.operation)}
            </span>
            <span className="font-bold text-slate-900">
              {activePoint.item.totalScore}%
            </span>
            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-[#1447E6]">
              {activePoint.item.grade}
            </span>
          </div>
        ) : (
          <span className="text-[11px] font-medium text-slate-400">No runs yet</span>
        )}
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-[142px] overflow-visible"
          role="img"
          aria-label="Simulation score trajectory chart"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1447E6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1447E6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[100, 80, 50].map((mark) => {
            const y = toY(mark);
            const isTarget = mark === 80;
            return (
              <g key={mark}>
                <line
                  x1={padX}
                  x2={W - padX}
                  y1={y}
                  y2={y}
                  stroke={isTarget ? '#93C5FD' : '#E2E8F0'}
                  strokeWidth={1}
                  strokeDasharray={isTarget ? '4 4' : '2 3'}
                />
                <text
                  x={2}
                  y={y + 3}
                  fontSize="9"
                  fill={isTarget ? '#1447E6' : '#94A3B8'}
                  fontWeight={isTarget ? 700 : 500}
                >
                  {mark}
                </text>
              </g>
            );
          })}

          <line
            x1={padX}
            x2={W - padX}
            y1={baselineY}
            y2={baselineY}
            stroke="#E2E8F0"
            strokeWidth={1}
          />

          {points.length >= 2 && (
            <>
              <path d={area} fill={`url(#${gradId})`} />
              <path
                d={line}
                fill="none"
                stroke="#1447E6"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {points.length === 1 && (
            <line
              x1={padX}
              x2={W - padX}
              y1={points[0].y}
              y2={points[0].y}
              stroke="#BFDBFE"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          )}

          {points.map((pt, idx) => {
            const isActive = activePoint?.item.id === pt.item.id;
            return (
              <g
                key={pt.item.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={7}
                    fill="#1447E6"
                    fillOpacity={0.16}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 4.5 : 3.5}
                  fill="#FFFFFF"
                  stroke="#1447E6"
                  strokeWidth={2.5}
                />
              </g>
            );
          })}
        </svg>

        {points.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-500">
              Complete a simulation to plot progress
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function RadialProgressRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="#EFF6FF"
          strokeWidth="7"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="#1447E6"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-bold text-slate-900 tabular-nums leading-none">
          {clamped}%
        </span>
      </div>
    </div>
  );
}

export function ProfileDashboardPanel({ onNavigateTab }: ProfileDashboardPanelProps) {
  const [attempts, setAttempts] = useState<SimAttemptRecord[]>(() => getSimAttempts());
  const [savedVideos, setSavedVideos] = useState<SavedLectureVideo[]>(() => getSavedVideos());
  const [playingVideo, setPlayingVideo] = useState<SavedLectureVideo | null>(null);

  const operationType = useSimStore((s) => s.operationType);
  const patientStatus = useSimStore((s) => s.patientStatus);
  const administeredDoseMl = useSimStore((s) => s.administeredDoseMl);
  const cariesRemainingPct = useSimStore((s) => s.cariesRemainingPct);
  const whiteningProgressPct = useSimStore((s) => s.whiteningProgressPct);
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
  const bracesElapsedMonths = useSimStore((s) => s.bracesElapsedMonths);
  const bracesTotalMonths = useSimStore((s) => s.bracesTotalMonths);
  const errorLogs = useSimStore((s) => s.errorLogs);

  useEffect(() => {
    setAttempts(getSimAttempts());
    setSavedVideos(getSavedVideos());
  }, []);

  useEffect(() => {
    if (!playingVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setPlayingVideo(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [playingVideo]);

  const totalAttempts = attempts.length;
  const avgScore =
    totalAttempts > 0
      ? Math.round(attempts.reduce((sum, item) => sum + item.totalScore, 0) / totalAttempts)
      : null;

  const bestGrade =
    totalAttempts > 0
      ? attempts.reduce(
          (best, cur) =>
            GRADE_PRIORITY[cur.grade] > GRADE_PRIORITY[best] ? cur.grade : best,
          attempts[0].grade,
        )
      : '—';

  const errorFreeCount = attempts.filter((item) => item.errorCount === 0).length;
  const safetyRate =
    totalAttempts > 0 ? `${Math.round((errorFreeCount / totalAttempts) * 100)}%` : '—';

  const avgAnesthesiaPct =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + (a.anesthesiaScore / 35) * 100, 0) /
            totalAttempts,
        )
      : 0;
  const avgTechniquePct =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + (a.procedureScore / 35) * 100, 0) /
            totalAttempts,
        )
      : 0;
  const avgHygienePct =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce(
            (sum, a) =>
              sum + (Math.max(0, 30 + a.bleedingPenalty + a.errorPenalty) / 30) * 100,
            0,
          ) / totalAttempts,
        )
      : 0;

  const activeOpLabel = getOpLabel(operationType);
  const liveProgressPct = getOpProgressPct(operationType, {
    cariesRemainingPct,
    whiteningProgressPct,
    curePct,
    luxationPct,
    extractionPct,
    extractedToothState,
    newToothPlaced,
    implantSeatPct,
    orthoPastedCount: orthoPastedTeeth.filter(Boolean).length,
    orthoLocksCount: orthoLocksTeeth.filter(Boolean).length,
    orthoCurePct,
    orthoWireInstalled,
    orthoSpringCount: orthoSpringSpans.filter(Boolean).length,
    bracesInstalled,
    bracesElapsedMonths,
    bracesTotalMonths,
  });
  const dosePct = Math.max(0, Math.min(100, (administeredDoseMl / 2.5) * 100));

  return (
    <>
      <div className="relative z-10 w-full max-w-[1440px] pl-3 sm:pl-5 pr-4 lg:pr-[330px] pt-4 lg:pt-[72px] pb-10 space-y-5">
        {/* TOP LEFT: Modern Student Simulation Analytics */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Simulation Analytics
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('Simulators')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1447E6] hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
            >
              <span>3D Simulator</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* Compact Minimalist KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white border border-neutral-200/80 px-4 py-3.5 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Runs
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                {totalAttempts}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-neutral-200/80 px-4 py-3.5 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Avg Score
              </div>
              <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                <span className="text-2xl font-bold text-[#1447E6]">
                  {avgScore !== null ? avgScore : '—'}
                </span>
                {avgScore !== null && (
                  <span className="text-xs font-semibold text-slate-400">/100</span>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-neutral-200/80 px-4 py-3.5 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Best Grade
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">{bestGrade}</div>
            </div>

            <div className="rounded-2xl bg-white border border-neutral-200/80 px-4 py-3.5 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Safety
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {safetyRate}
                </span>
                {errorLogs.length > 0 && (
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700 tabular-nums">
                    {errorLogs.length} alert{errorLogs.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Modern Visual Analytics Bento Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3.5">
            {/* Score Trend SVG Chart */}
            <div className="md:col-span-2 xl:col-span-5">
              <ScoreTrajectoryChart attempts={attempts} />
            </div>

            {/* Module Mastery & Skill Pillars */}
            <div className="xl:col-span-4 rounded-2xl bg-white border border-neutral-200/80 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Module Mastery</h3>

                <div className="space-y-2">
                  {OP_META.map((op) => {
                    const opRuns = attempts.filter((a) => a.operation === op.id);
                    const bestRun =
                      opRuns.length > 0
                        ? opRuns.reduce((best, cur) =>
                            cur.totalScore > best.totalScore ? cur : best,
                          )
                        : null;
                    const bestScore = bestRun?.totalScore ?? 0;

                    return (
                      <div key={op.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{op.label}</span>
                          {bestRun ? (
                            <span className="font-bold text-slate-900 tabular-nums">
                              {bestScore}%{' '}
                              <span className="ml-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-[#1447E6]">
                                {bestRun.grade}
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-400 tabular-nums">—</span>
                          )}
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#1447E6] to-[#3B82F6] transition-all duration-300"
                            style={{ width: `${bestScore}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Clinical Pillar Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100">
                <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">
                    Anesthesia
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                    {totalAttempts > 0 ? `${avgAnesthesiaPct}%` : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">
                    Technique
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                    {totalAttempts > 0 ? `${avgTechniquePct}%` : '—'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 px-2.5 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">
                    Hygiene
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                    {totalAttempts > 0 ? `${avgHygienePct}%` : '—'}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Simulator Ring Telemetry */}
            <div className="xl:col-span-3 rounded-2xl bg-white border border-neutral-200/80 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Live Session</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1447E6]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1447E6] animate-pulse" />
                  Live
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <RadialProgressRing value={liveProgressPct} />
                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Procedure
                    </div>
                    <div className="font-bold text-slate-900 leading-tight">
                      {activeOpLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Patient
                    </div>
                    <div className="font-bold text-slate-800 capitalize leading-tight">
                      {patientStatus.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                    Lidocaine
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {administeredDoseMl.toFixed(2)} mL
                  </span>
                </div>
                <div className="relative h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  {/* Optimal window (1.2-2.2 mL out of 2.5 mL) subtle band */}
                  <div
                    className="absolute inset-y-0 bg-blue-100"
                    style={{ left: '48%', width: '40%' }}
                  />
                  <div
                    className="relative h-full rounded-full bg-[#1447E6] transition-all duration-300"
                    style={{ width: `${dosePct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM LEFT: Saved Videos */}
        <section className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Saved Videos
              </h2>
              <span className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 tabular-nums shadow-sm">
                {savedVideos.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('Free Courses')}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-colors"
            >
              <span>Browse Courses</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {savedVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {savedVideos.map((video) => (
                <div
                  key={video.video_id}
                  onClick={() => setPlayingVideo(video)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPlayingVideo(video);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group cursor-pointer rounded-2xl bg-white border border-neutral-200/80 overflow-hidden shadow-sm hover:shadow-md hover:border-blue-300 flex flex-col transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="relative aspect-video w-full bg-neutral-900 overflow-hidden">
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                      <span className="w-9 h-9 rounded-full bg-white/95 text-[#1447E6] flex items-center justify-center shadow-md">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
                          <path d="M8 5.5v13l11-6.5z" />
                        </svg>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSavedVideos(removeSavedVideo(video.video_id));
                      }}
                      title="Remove from saved"
                      aria-label="Remove video from saved"
                      className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/95 hover:bg-red-50 text-slate-600 hover:text-red-600 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                    {video.duration && (
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-semibold tabular-nums">
                        {video.duration}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-[#1447E6] text-[10px] font-bold uppercase tracking-wider mb-1">
                        {video.subject_label}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#1447E6] transition-colors">
                        {video.title}
                      </h3>
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 truncate">
                      {video.channel}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/90 px-4 py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-500">
                No saved videos yet. Bookmark any lecture in Free Courses to pin it here.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('Free Courses')}
                className="shrink-0 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3.5 py-1.5 text-xs font-semibold text-[#1447E6] transition-colors"
              >
                Explore Courses
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Inline Video Player Modal for Saved Videos */}
      {playingVideo && (
        <div
          onClick={() => setPlayingVideo(null)}
          className="fixed inset-0 z-[140] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={playingVideo.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl bg-white border border-neutral-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-black aspect-video w-full">
              <iframe
                src={`${playingVideo.embed_url}&autoplay=1`}
                title={playingVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {playingVideo.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{playingVideo.channel}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={playingVideo.watch_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-slate-700"
                >
                  Open on YouTube ↗
                </a>
                <button
                  type="button"
                  onClick={() => setPlayingVideo(null)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1447E6] hover:bg-blue-700 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
