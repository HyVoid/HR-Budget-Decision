import React from 'react';
import type {
  AssessmentResult,
  CalcValidationStatus,
  ManagementActionStatus,
  RiskLevel,
  ValidityStatus,
} from '../types/workbook';
import type { BudgetReviewItem as EngineBudgetReviewItem } from '../engine/auditEngine';
import { formatMetricByUnit } from '../utils/formatters';

export type BadgeTone = 'neutral' | 'muted' | 'accent' | 'ok' | 'danger';

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: BadgeTone;
}) {
  return <span className={`status-pill status-${tone}`}>{label}</span>;
}

export function CalcStatusBadge({ status }: { status: CalcValidationStatus }) {
  if (status === 'Error' || status === 'Reconcile Diff') {
    return <StatusPill label={status} tone="danger" />;
  }
  return <StatusPill label={status} tone="neutral" />;
}

export function AssessmentResultBadge({
  result,
}: {
  result: AssessmentResult | 'Pending Assessment';
}) {
  if (result === 'Policy Exception') {
    return <StatusPill label={result} tone="danger" />;
  }
  if (
    result === 'Requires Context' ||
    result === 'Above Benchmark' ||
    result === 'Below Benchmark'
  ) {
    return <StatusPill label={result} tone="accent" />;
  }
  if (result === 'Pending Assessment' || result === 'Not Comparable') {
    return <StatusPill label={result} tone="muted" />;
  }
  return <StatusPill label={result} tone="neutral" />;
}

export function RiskLevelBadge({ risk }: { risk: RiskLevel }) {
  if (risk === 'High') return <StatusPill label={risk} tone="danger" />;
  if (risk === 'Medium') return <StatusPill label={risk} tone="accent" />;
  if (risk === 'Info Only') return <StatusPill label={risk} tone="muted" />;
  return <StatusPill label={risk} tone="neutral" />;
}

export function ValidityStatusBadge({ status }: { status: ValidityStatus }) {
  if (status === 'Missing Date') return <StatusPill label={status} tone="danger" />;
  if (status === 'Review Needed') return <StatusPill label={status} tone="accent" />;
  return <StatusPill label={status} tone="neutral" />;
}

export function ActionStatusBadge({ status }: { status: ManagementActionStatus }) {
  if (status === 'Open') return <StatusPill label={status} tone="accent" />;
  return <StatusPill label={status} tone="muted" />;
}

export function InlineDataBar({
  value,
  max,
  formattedLabel,
  subLabel,
}: {
  value: number;
  max: number;
  formattedLabel: string;
  subLabel?: string;
}) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, (Math.abs(value) / safeMax) * 100));
  return (
    <div className="min-w-[116px]">
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <span className="num text-[var(--brand)] font-medium">{formattedLabel}</span>
        {subLabel && <span className="text-[11px] text-[var(--muted)]">{subLabel}</span>}
      </div>
      <div className="data-bar-track" aria-hidden="true">
        <div className="data-bar-fill" style={{ width: `${pct.toFixed(1)}%` }} />
      </div>
    </div>
  );
}

export function InsightBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="insight-block" aria-label={title}>
      <div className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--accent)] mb-1">
        {title}
      </div>
      <div className="text-[13px] leading-relaxed text-[var(--brand)]">{children}</div>
    </aside>
  );
}

export function NumberCellInput({
  value,
  onChange,
  ariaLabel,
  step = 'any',
  min,
  widthClass = 'w-24',
}: {
  value: number;
  onChange: (nextVal: number) => void;
  ariaLabel: string;
  step?: string | number;
  min?: number;
  widthClass?: string;
}) {
  return (
    <input
      type="number"
      aria-label={ariaLabel}
      step={step}
      min={min}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => {
        const parsed = parseFloat(e.target.value);
        onChange(Number.isFinite(parsed) ? parsed : 0);
      }}
      className={`cell-input cell-input-num ${widthClass}`}
    />
  );
}

export function ModuleSummaryBlock({
  moduleTitle,
  items,
  currency,
  onNavigateAssessment,
  onCreateAssessment,
}: {
  moduleTitle: string;
  items: EngineBudgetReviewItem[];
  currency: string;
  onNavigateAssessment: (assessmentId: string) => void;
  onCreateAssessment: (item: EngineBudgetReviewItem) => void;
}) {
  return (
    <section className="space-y-3" aria-label={`${moduleTitle} Layer 2 Review Summary`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="section-title">Module Review Summary Block (Layer 1 &amp; Layer 2 Linkage)</h2>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">
            Automatic cross-sheet lookup from 10_Bench_Assess. Layer 1 calculation status is strictly separated from Layer 2 consultant benchmark judgment.
          </p>
        </div>
      </div>

      <div className="table-shell">
        <div className="table-scroll">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Budget Item ID</th>
                <th>Review Item</th>
                <th className="num">Actual Assumption</th>
                <th>Calculation Detail</th>
                <th>Calc Validation Status</th>
                <th>Benchmark Assessment Status</th>
                <th>Linked Assessment ID</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isAnomaly =
                  item.calcStatus !== 'Pass' ||
                  item.benchmarkStatus === 'Policy Exception' ||
                  item.linkedRiskLevel === 'High';
                const rawAsmId =
                  item.linkedAssessmentId !== '—'
                    ? item.linkedAssessmentId.split(' ')[0]
                    : null;
                return (
                  <tr key={item.budgetItemId} className={isAnomaly ? 'anomaly-row' : undefined}>
                    <td className="font-semibold text-[var(--brand)] whitespace-nowrap">
                      {item.budgetItemId}
                    </td>
                    <td className="font-medium text-[var(--brand)]">{item.reviewItem}</td>
                    <td className="num font-semibold text-[var(--accent)] whitespace-nowrap">
                      {formatMetricByUnit(item.actualValue, item.unit, currency)}
                    </td>
                    <td className="text-[var(--muted)]">{item.calcDetail}</td>
                    <td>
                      <CalcStatusBadge status={item.calcStatus} />
                    </td>
                    <td>
                      <AssessmentResultBadge result={item.benchmarkStatus} />
                    </td>
                    <td className="whitespace-nowrap">
                      {rawAsmId ? (
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => onNavigateAssessment(rawAsmId)}
                        >
                          {item.linkedAssessmentId}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => onCreateAssessment(item)}
                        >
                          Assess in Sheet 10
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
