import { OperationType, useSimStore } from '../../store/useSimStore';

const OP_TITLES: Record<OperationType, string> = {
  cavity_removal: 'Operation 1: Caries Excavation & Anesthesia',
  teeth_whitening: 'Operation 2: Clinical Teeth Whitening',
  cavity_filling: 'Operation 3: Composite Cavity Restoration',
};

const NEXT_OP: Record<OperationType, { id: OperationType; label: string }> = {
  cavity_removal: { id: 'teeth_whitening', label: 'Next: Teeth Whitening →' },
  teeth_whitening: { id: 'cavity_filling', label: 'Next: Cavity Filling →' },
  cavity_filling: { id: 'cavity_removal', label: 'Back to Op 1 →' },
};

export function OperationResultModal() {
  const operationResult = useSimStore((s) => s.operationResult);
  const resetTooth = useSimStore((s) => s.resetTooth);
  const setOperationType = useSimStore((s) => s.setOperationType);
  const dismissOperationResult = useSimStore((s) => s.dismissOperationResult);

  if (!operationResult) return null;

  const isPass = operationResult.totalScore >= 65;
  const gradeColor =
    operationResult.grade === 'A+' || operationResult.grade === 'A'
      ? 'text-emerald-400 border-emerald-500/50 bg-emerald-500/15'
      : operationResult.grade === 'B'
        ? 'text-sky-300 border-sky-500/50 bg-sky-500/15'
        : operationResult.grade === 'C'
          ? 'text-amber-300 border-amber-500/50 bg-amber-500/15'
          : 'text-rose-400 border-rose-500/50 bg-rose-500/15';

  const next = NEXT_OP[operationResult.operation];

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 text-slate-100 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-400">
              Clinical Evaluation Complete
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">
              {OP_TITLES[operationResult.operation]}
            </h2>
          </div>

          <div className={`rounded-2xl border px-4 py-2 text-center shrink-0 ${gradeColor}`}>
            <div className="text-2xl font-extrabold leading-none tabular-nums">
              {operationResult.totalScore}
              <span className="text-xs font-semibold opacity-75">/100</span>
            </div>
            <div className="text-[11px] font-bold mt-1">Grade {operationResult.grade}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Anesthesia Control</span>
              <span className="text-cyan-300 tabular-nums">
                +{operationResult.anesthesiaScore} / 35
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
              {operationResult.anesthesiaLabel}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Procedure Execution</span>
              <span className="text-emerald-400 tabular-nums">
                +{operationResult.procedureScore} / 35
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
              {operationResult.procedureLabel}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Bleeding &amp; Hemostasis</span>
              <span
                className={`tabular-nums ${
                  operationResult.bleedingPenalty === 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {operationResult.bleedingPenalty} pts
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
              {operationResult.bleedingLabel}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Surgical Errors ({operationResult.errorCount})</span>
              <span
                className={`tabular-nums ${
                  operationResult.errorPenalty === 0 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {operationResult.errorPenalty} pts
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
              {operationResult.errorCount === 0
                ? 'Zero safety violations logged'
                : `${operationResult.errorCount} clinical alert(s) triggered during case`}
            </p>
          </div>
        </div>

        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            isPass
              ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200'
              : 'border-amber-500/40 bg-amber-950/40 text-amber-200'
          }`}
        >
          {operationResult.summaryNote}
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => dismissOperationResult()}
            className="rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
          >
            Inspect Tooth
          </button>
          <button
            type="button"
            onClick={() => resetTooth()}
            className="rounded-xl border border-sky-500/40 bg-sky-950/60 py-2.5 text-xs font-semibold text-sky-300 hover:bg-sky-900/70 transition"
          >
            Retry Operation
          </button>
          <button
            type="button"
            onClick={() => setOperationType(next.id)}
            className="rounded-xl bg-sky-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition"
          >
            {next.label}
          </button>
        </div>
      </div>
    </div>
  );
}
