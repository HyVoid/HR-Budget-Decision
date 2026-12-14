import React, { useState } from 'react';
import {
  MANAGEMENT_ACTION_STATUSES,
  REVIEW_MODULES,
  RISK_LEVELS,
  type ControlParams,
  type ManagementActionStatus,
  type ReviewModuleId,
  type RiskLevel,
  type SheetId,
} from '../types/workbook';
import type { ComputedWorkbook } from '../engine/auditEngine';
import {
  formatCompactCurrency,
  formatCurrency,
  formatMetricByUnit,
  formatNumber,
  formatSignedPercent,
} from '../utils/formatters';
import {
  AssessmentResultBadge,
  CalcStatusBadge,
  InlineDataBar,
  InsightBlock,
  RiskLevelBadge,
  StatusPill,
} from './AuditPrimitives';

const MODULE_LABELS: Record<ReviewModuleId, string> = {
  '03_Workforce_Val': '03 Workforce',
  '04_Comp_Benefits': '04 Comp & Ben',
  '05_HR_OPEX_Val': '05 HR OPEX',
  '06_Alloc_Recon': '06 Alloc & Recon',
  '07_YoY_Variance': '07 YoY Variance',
};

export function DashboardView({
  computed,
  control,
  onNavigateSheet,
  onNavigateReference,
  onNavigateAssessment,
  onUpdateActionStatus,
}: {
  computed: ComputedWorkbook;
  control: ControlParams;
  onNavigateSheet: (sheet: SheetId) => void;
  onNavigateReference: (referenceId: string) => void;
  onNavigateAssessment: (assessmentId: string) => void;
  onUpdateActionStatus: (assessmentId: string, status: ManagementActionStatus) => void;
}) {
  const { dashboard, integrity } = computed;
  const [matrixFilter, setMatrixFilter] = useState<{
    module: ReviewModuleId;
    risk: RiskLevel;
  } | null>(null);

  const maxDistCount = Math.max(
    ...dashboard.resultDistribution.map((d) => d.count),
    1
  );

  const filteredWalkthrough = matrixFilter
    ? computed.assessmentRows.filter(
        (a) => a.sourceModule === matrixFilter.module && a.riskLevel === matrixFilter.risk
      )
    : dashboard.walkthroughItems;

  const toggleMatrixCell = (module: ReviewModuleId, risk: RiskLevel) => {
    setMatrixFilter((prev) =>
      prev && prev.module === module && prev.risk === risk ? null : { module, risk }
    );
  };

  return (
    <div className="space-y-9">
      {/* Zone 1: Executive KPI Strip (All directional trends strictly --muted) */}
      <section aria-label="Executive Budget KPI Summary">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="kpi-card">
            <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              Total FY{control.fiscalYear} HR Budget
            </div>
            <div className="kpi-value text-[var(--brand)] mt-1.5">
              {formatCompactCurrency(dashboard.totalHrBudget, control.currency)}
            </div>
            <div className="text-[12px] text-[var(--muted)] mt-1.5">
              YoY {formatSignedPercent(dashboard.totalYoYGrowthPct)} vs FY{control.fiscalYear - 1}
            </div>
          </div>

          <div className="kpi-card">
            <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              Total Planned Headcount
            </div>
            <div className="kpi-value text-[var(--brand)] mt-1.5">
              {formatNumber(dashboard.totalEndingFte)} FTE
            </div>
            <div className="text-[12px] text-[var(--muted)] mt-1.5">
              Net {dashboard.totalNetFteChange >= 0 ? '+' : ''}
              {formatNumber(dashboard.totalNetFteChange)} FTE from {formatNumber(dashboard.totalPriorFte)}
            </div>
          </div>

          <div className="kpi-card">
            <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              Layer 1 Calc Health
            </div>
            <div
              className={`kpi-value mt-1.5 ${
                dashboard.layer1ErrorCount > 0 ? 'text-[var(--danger)]' : 'text-[var(--brand)]'
              }`}
            >
              {dashboard.layer1ErrorCount} {dashboard.layer1ErrorCount === 1 ? 'Error' : 'Errors'}
            </div>
            <div className="mt-1.5">
              {dashboard.layer1ErrorCount === 0 ? (
                <StatusPill label="All Sheets Reconciled" tone="ok" />
              ) : (
                <span className="text-[12px] font-medium text-[var(--danger)]">
                  Action required before lock
                </span>
              )}
            </div>
          </div>

          <div className="kpi-card">
            <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              Layer 2 Coverage
            </div>
            <div className="kpi-value text-[var(--brand)] mt-1.5">
              {dashboard.assessedBudgetItems} / {dashboard.totalBudgetItems}
            </div>
            <div className="text-[12px] text-[var(--muted)] mt-1.5">
              {dashboard.highRiskCount} High Risk · {dashboard.policyExceptionCount} Policy Exceptions
            </div>
          </div>

          <div className="kpi-card">
            <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              Layer 3 Exposure (High Risk)
            </div>
            <div className="kpi-value text-[var(--accent)] mt-1.5">
              {formatCompactCurrency(dashboard.highRiskFinancialExposure, control.currency)}
            </div>
            <div className="text-[12px] text-[var(--muted)] mt-1.5">
              {formatCompactCurrency(dashboard.totalActionableExposure, control.currency)} total High &amp; Med
            </div>
          </div>
        </div>
      </section>

      {/* Executive Insight Block */}
      <InsightBlock title="Executive Audit Takeaway">
        <strong>Strict Layer Separation:</strong>{' '}
        {dashboard.layer1ErrorCount > 0
          ? `There is currently ${dashboard.layer1ErrorCount} Layer 1 technical reconciliation issue requiring Finance/HR workpaper correction.`
          : 'All Layer 1 arithmetic and GL reconciliation checks pass with zero errors.'}{' '}
        Separately, Layer 2 consultant assessment surfaces{' '}
        <strong>{dashboard.highRiskCount} High-Risk items</strong> and{' '}
        <strong>{dashboard.requiresContextCount} Requires Context item(s)</strong> representing{' '}
        <strong>{formatCurrency(dashboard.totalActionableExposure, control.currency)}</strong> in budget assumptions requiring executive walkthrough sign-off.
        {integrity.expiredReferences > 0 &&
          ` Note: ${integrity.expiredReferences} reference(s) in 09_Reference_Lib exceed the ${control.refExpiryDays}-day validity window and are flagged for review.`}
      </InsightBlock>

      {/* Zone 2 & Zone 3: Mid Left (Benchmark Distribution + Interactive Matrix) & Mid Right (Layer 1 vs Layer 2 Radar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mid Left: Benchmark Distribution & Interactive Module x Risk Matrix */}
        <section className="lg:col-span-7 space-y-6" aria-label="Benchmark Distribution and Module Risk Matrix">
          <div className="surface-card p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="section-title">Benchmark Assessment Distribution</h2>
              <span className="text-[12px] text-[var(--muted)]">
                {computed.assessmentRows.length} consultant records in 10_Bench_Assess
              </span>
            </div>
            <div className="space-y-3">
              {dashboard.resultDistribution.map((item) => (
                <div
                  key={item.result}
                  className="grid grid-cols-12 items-center gap-3 text-[13px]"
                >
                  <div className="col-span-5 sm:col-span-4">
                    <AssessmentResultBadge result={item.result} />
                  </div>
                  <div className="col-span-7 sm:col-span-8">
                    <InlineDataBar
                      value={item.count}
                      max={maxDistCount}
                      formattedLabel={`${item.count} item${item.count === 1 ? '' : 's'}`}
                      subLabel={`${item.sharePct.toFixed(0)}%`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="section-title">Module × Risk Level Heat Matrix</h2>
                <p className="text-[12px] text-[var(--muted)] mt-0.5">
                  Click any cell to filter the Management Walkthrough table below.
                </p>
              </div>
              {matrixFilter && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setMatrixFilter(null)}
                >
                  Clear Matrix Filter
                </button>
              )}
            </div>

            <div className="table-scroll">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Audit Module</th>
                    {RISK_LEVELS.map((rk) => (
                      <th key={rk} className="num">
                        {rk}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {REVIEW_MODULES.map((mod) => (
                    <tr key={mod}>
                      <td className="font-medium text-[var(--brand)] whitespace-nowrap">
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => onNavigateSheet(mod)}
                        >
                          {MODULE_LABELS[mod]}
                        </button>
                      </td>
                      {RISK_LEVELS.map((rk) => {
                        const count = dashboard.moduleRiskMatrix[mod][rk];
                        const isSelected =
                          matrixFilter?.module === mod && matrixFilter?.risk === rk;
                        const cellBg =
                          count === 0
                            ? 'bg-[var(--brand-4)] text-[var(--muted)]'
                            : rk === 'High'
                              ? 'bg-[var(--danger-10)] text-[var(--danger)] font-semibold'
                              : rk === 'Medium'
                                ? 'bg-[var(--accent-8)] text-[var(--accent)] font-semibold'
                                : 'bg-[var(--brand-8)] text-[var(--brand)] font-semibold';
                        return (
                          <td key={rk} className="num">
                            <button
                              type="button"
                              aria-label={`Filter ${MODULE_LABELS[mod]} ${rk} risk (${count} items)`}
                              aria-pressed={isSelected}
                              onClick={() => toggleMatrixCell(mod, rk)}
                              className={`matrix-cell w-14 py-1.5 text-center num ${cellBg} ${
                                isSelected ? 'ring-2 ring-[var(--accent)]' : ''
                              }`}
                            >
                              {count}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Mid Right: Layer 1 vs Layer 2/3 Separation Radar */}
        <section className="lg:col-span-5 space-y-6" aria-label="Layer 1 vs Layer 2 Issue Separation">
          <div className="surface-card p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="section-title">Layer 1: Data &amp; Formula Corrections</h2>
              <StatusPill
                label={dashboard.layer1ErrorCount === 0 ? 'Clean' : `${dashboard.layer1ErrorCount} Open`}
                tone={dashboard.layer1ErrorCount === 0 ? 'ok' : 'danger'}
              />
            </div>
            <p className="text-[12px] text-[var(--muted)]">
              Workpaper errors requiring Finance / HR correction before management review.
            </p>
            {dashboard.layer1Issues.length === 0 ? (
              <div className="rounded-[var(--radius-sm)] bg-[var(--brand-4)] p-4 text-[13px] text-[var(--brand)]">
                Zero calculation, allocation, or GL reconciliation errors detected across Sheets 03–07.
              </div>
            ) : (
              <div className="space-y-2.5">
                {dashboard.layer1Issues.map((issue, idx) => (
                  <div
                    key={`${issue.module}-${issue.code}-${idx}`}
                    className="rounded-[var(--radius-sm)] bg-[var(--anomaly-bg)] p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--brand)]">
                        {issue.code} · {issue.label}
                      </span>
                      <CalcStatusBadge status={issue.status} />
                    </div>
                    <p className="text-[12px] text-[var(--danger)]">{issue.detail}</p>
                    <div className="pt-1 flex items-center gap-3">
                      <button
                        type="button"
                        className="link-btn text-[12px]"
                        onClick={() => onNavigateSheet(issue.module)}
                      >
                        Inspect {issue.module}
                      </button>
                      <button
                        type="button"
                        className="link-btn text-[12px]"
                        onClick={() => onNavigateSheet('02_Source_Data')}
                      >
                        Fix in 02_Source_Data
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface-card p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="section-title">Layer 2/3: Assumptions &amp; Policy Decisions</h2>
              <StatusPill
                label={`${dashboard.walkthroughItems.length} Priority`}
                tone="accent"
              />
            </div>
            <p className="text-[12px] text-[var(--muted)]">
              Commercial judgment calls requiring executive approval, context, or policy exception sign-off.
            </p>
            <div className="space-y-2.5">
              {dashboard.walkthroughItems.slice(0, 4).map((item) => (
                <div
                  key={item.assessmentId}
                  className="rounded-[var(--radius-sm)] bg-[var(--brand-4)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      className="link-btn text-left"
                      onClick={() => onNavigateAssessment(item.assessmentId)}
                    >
                      {item.budgetItemId} — {item.reviewItem}
                    </button>
                    <RiskLevelBadge risk={item.riskLevel} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--muted)]">
                    <span>
                      Actual:{' '}
                      <strong className="text-[var(--brand)]">
                        {item.actualValue !== null && item.actualUnit
                          ? formatMetricByUnit(item.actualValue, item.actualUnit, control.currency)
                          : '—'}
                      </strong>{' '}
                      · {item.assessmentResult}
                    </span>
                    <span className="num font-semibold text-[var(--accent)]">
                      {formatCurrency(item.financialImpact, control.currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Zone 4: Dynamic Management Walkthrough & End-to-End Decision Tracker */}
      <section className="space-y-3" aria-label="Management Walkthrough Decision Tracker">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="section-title">
              Management Walkthrough &amp; Decision Tracker
              {matrixFilter
                ? ` — Filtered: ${MODULE_LABELS[matrixFilter.module]} (${matrixFilter.risk})`
                : ' — High / Medium Risk & Exception Queue'}
            </h2>
            <p className="text-[12px] text-[var(--muted)] mt-0.5">
              End-to-end traceability: Budget Item → Actual Assumption → Assessment Result → Reference Source → Financial Impact → Management Action.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigateSheet('10_Bench_Assess')}
          >
            Open Full Workbench (Sheet 10)
          </button>
        </div>

        {filteredWalkthrough.length === 0 ? (
          <div className="surface-card p-8 text-center text-[var(--muted)]">
            No assessment records match the current filter. Click &ldquo;Clear Matrix Filter&rdquo; or add records in 10_Bench_Assess.
          </div>
        ) : (
          <div className="table-shell">
            <div className="table-scroll">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Budget Item</th>
                    <th className="num">Actual Assumption</th>
                    <th>Assessment Result</th>
                    <th>Risk</th>
                    <th>Reference Source</th>
                    <th className="num">Financial Impact</th>
                    <th>Consultant Recommendation</th>
                    <th>Management Action &amp; Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWalkthrough.map((row) => {
                    const isAnomaly =
                      row.riskLevel === 'High' || row.assessmentResult === 'Policy Exception';
                    return (
                      <tr key={row.assessmentId} className={isAnomaly ? 'anomaly-row' : undefined}>
                        <td className="min-w-[170px]">
                          <button
                            type="button"
                            className="link-btn text-left"
                            onClick={() => onNavigateAssessment(row.assessmentId)}
                          >
                            {row.budgetItemId}
                          </button>
                          <div className="text-[12px] font-medium text-[var(--brand)] mt-0.5">
                            {row.reviewItem}
                          </div>
                        </td>
                        <td className="num whitespace-nowrap">
                          <div className="font-semibold text-[var(--brand)]">
                            {row.actualValue !== null && row.actualUnit
                              ? formatMetricByUnit(row.actualValue, row.actualUnit, control.currency)
                              : '—'}
                          </div>
                          <div className="text-[11px] text-[var(--muted)]">
                            {row.autoVarianceFlag}
                          </div>
                        </td>
                        <td>
                          <AssessmentResultBadge result={row.assessmentResult} />
                        </td>
                        <td>
                          <RiskLevelBadge risk={row.riskLevel} />
                        </td>
                        <td className="min-w-[180px]">
                          <button
                            type="button"
                            className="link-btn text-left"
                            onClick={() => onNavigateReference(row.referenceId)}
                          >
                            {row.referenceId}
                          </button>
                          <div className="text-[12px] text-[var(--muted)] mt-0.5">
                            {row.refTopicAndSource}
                          </div>
                        </td>
                        <td className="num font-semibold text-[var(--accent)] whitespace-nowrap">
                          {formatCurrency(row.financialImpact, control.currency)}
                        </td>
                        <td className="min-w-[210px] text-[12px] leading-snug text-[var(--body-text)]">
                          {row.recommendation}
                        </td>
                        <td className="min-w-[180px] space-y-1.5">
                          <div className="text-[12px] text-[var(--brand)]">
                            {row.managementAction}
                          </div>
                          <select
                            aria-label={`Management Action Status for ${row.assessmentId}`}
                            value={row.actionStatus}
                            onChange={(e) =>
                              onUpdateActionStatus(
                                row.assessmentId,
                                e.target.value as ManagementActionStatus
                              )
                            }
                            className="cell-select text-[12px] w-full"
                          >
                            {MANAGEMENT_ACTION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
