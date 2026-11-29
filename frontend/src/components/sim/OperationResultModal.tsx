import { OperationType, useSimStore } from '../../store/useSimStore';

const OP_TITLES: Record<OperationType, string> = {
  cavity_removal: 'Operation 1: Caries Excavation & Anesthesia',
  teeth_whitening: 'Operation 2: Clinical Teeth Whitening',
  cavity_filling: 'Operation 3: Composite Cavity Restoration',
  tooth_replacement: 'Operation 4: Tooth Extraction & Replacement',
  braces_alignment: 'Operation 5: Upper Jaw Braces & Alignment',
};

const NEXT_OP: Record<OperationType, { id: OperationType; label: string }> = {
  cavity_removal: { id: 'teeth_whitening', label: 'Next: Teeth Whitening →' },
  teeth_whitening: { id: 'cavity_filling', label: 'Next: Cavity Filling →' },
  cavity_filling: { id: 'tooth_replacement', label: 'Next: Tooth Replacement →' },
  tooth_replacement: { id: 'braces_alignment', label: 'Next: Braces & Alignment →' },
  braces_alignment: { id: 'cavity_removal', label: 'Back to Op 1 →' },
};

export function OperationResultModal() {
  const operationResult = useSimStore((s) => s.operationResult);
  const resetTooth = useSimStore((s) => s.resetTooth);
  const setOperationType = useSimStore((s) => s.setOperationType);
  const dismissOperationResult = useSimStore((s) => s.dismissOperationResult);

  if (!operationResult) return null;

  const isPass = operationResult.totalScore >= 65;
  const next = NEXT_OP[operationResult.operation];
  const cardSurface = 'rounded-2xl border border-[#2e2e33] bg-[#202024] p-3.5';
  const modalBtnClass =
    'rounded-xl border border-[#303036] bg-[#202024] py-2.5 text-xs font-semibold text-white hover:bg-[#2a2a30] active:border-[#3b82f6] active:bg-[#3b82f6] active:text-black transition';

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#2a2a2e] bg-[#161618] p-6 text-white shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-300">
              Clinical Evaluation Complete
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">
              {OP_TITLES[operationResult.operation]}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#2e2e33] bg-[#202024] px-4 py-2 text-center shrink-0 text-white">
            <div className="text-2xl font-extrabold leading-none tabular-nums">
              {operationResult.totalScore}
              <span className="text-xs font-semibold text-neutral-300">/100</span>
            </div>
            <div className="text-[11px] font-bold mt-1">Grade {operationResult.grade}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={cardSurface}>
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
              <span>Anesthesia Control</span>
              <span className="text-white tabular-nums">
                +{operationResult.anesthesiaScore} / 35
              </span>
            </div>
            <p className="text-xs text-white mt-1.5 leading-relaxed">
              {operationResult.anesthesiaLabel}
            </p>
          </div>

          <div className={cardSurface}>
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
              <span>Procedure Execution</span>
              <span className="text-white tabular-nums">
                +{operationResult.procedureScore} / 35
              </span>
            </div>
            <p className="text-xs text-white mt-1.5 leading-relaxed">
              {operationResult.procedureLabel}
            </p>
          </div>

          <div className={cardSurface}>
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
              <span>Bleeding &amp; Hemostasis</span>
              <span className="text-white tabular-nums">
                {operationResult.bleedingPenalty} pts
              </span>
            </div>
            <p className="text-xs text-white mt-1.5 leading-relaxed">
              {operationResult.bleedingLabel}
            </p>
          </div>

          <div className={cardSurface}>
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
              <span>Surgical Errors ({operationResult.errorCount})</span>
              <span className="text-white tabular-nums">
                {operationResult.errorPenalty} pts
              </span>
            </div>
            <p className="text-xs text-white mt-1.5 leading-relaxed">
              {operationResult.errorCount === 0
                ? 'Zero safety violations logged'
                : `${operationResult.errorCount} clinical alert(s) triggered during case`}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#2e2e33] bg-[#202024] px-4 py-2.5 text-xs font-medium text-white">
          {isPass ? 'Pass — ' : 'Needs Review — '}
          {operationResult.summaryNote}
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => dismissOperationResult()}
            className={modalBtnClass}
          >
            Inspect Tooth
          </button>
          <button
            type="button"
            onClick={() => resetTooth()}
            className={modalBtnClass}
          >
            Retry Operation
          </button>
          <button
            type="button"
            onClick={() => setOperationType(next.id)}
            className={modalBtnClass}
          >
            {next.label}
          </button>
        </div>
      </div>
    </div>
  );
}
