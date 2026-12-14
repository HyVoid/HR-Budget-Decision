import React from 'react';
import type { ControlParams } from '../types/workbook';
import type { BudgetReviewItem, ComputedWorkbook } from '../engine/auditEngine';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatSignedCurrency,
  formatSignedPercent,
} from '../utils/formatters';
import {
  CalcStatusBadge,
  InlineDataBar,
  InsightBlock,
  ModuleSummaryBlock,
} from './AuditPrimitives';

interface ModuleNavProps {
  computed: ComputedWorkbook;
  control: ControlParams;
  onNavigateAssessment: (assessmentId: string) => void;
  onCreateAssessment: (item: BudgetReviewItem) => void;
}

// ── 03_Workforce_Val ─────────────────────────────────────────────────
export function WorkforceValView({
  computed,
  control,
  onNavigateAssessment,
  onCreateAssessment,
}: ModuleNavProps) {
  const { workforceRows, workforceTotals, budgetItemsByModule } = computed;
  const maxEnding = Math.max(...workforceRows.map((r) => r.endingFte), 1);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Ending Planned FTE
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatNumber(workforceTotals.endingFte)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Net {workforceTotals.netFteChange >= 0 ? '+' : ''}
            {formatNumber(workforceTotals.netFteChange)} FTE ({formatSignedPercent(workforceTotals.netGrowthPct)})
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Vacancy-Adjusted FTE
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatNumber(workforceTotals.effectiveFte, 1)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Weighted vacancy {formatPercent(workforceTotals.weightedVacancyRatePct)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Gross Hiring Plan
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatNumber(workforceTotals.plannedHires)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Includes {formatNumber(workforceTotals.backfillHiresEst, 1)} backfill hires
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Backfill Coverage
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatPercent(workforceTotals.weightedBackfillRatioPct)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Against {formatNumber(workforceTotals.plannedAttrition)} planned attrition
          </div>
        </div>
      </div>

      <section className="space-y-3" aria-label="Departmental Workforce Headcount Bridge">
        <h2 className="section-title">Departmental Headcount Bridge &amp; Vacancy Validation</h2>
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">Prior FTE</th>
                  <th className="num">Opening</th>
                  <th className="num">Hires</th>
                  <th className="num">Attrition</th>
                  <th className="num">Ending FTE</th>
                  <th className="num">Net Growth</th>
                  <th className="num">Vacancy %</th>
                  <th className="num">Effective FTE</th>
                  <th className="num">Backfill %</th>
                  <th>Calc Status</th>
                </tr>
              </thead>
              <tbody>
                {workforceRows.map((r) => (
                  <tr key={r.deptId} className={r.calcStatus !== 'Pass' ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{r.costCenter}</td>
                    <td className="font-medium text-[var(--brand)]">{r.department}</td>
                    <td className="num">{formatNumber(r.priorFte)}</td>
                    <td className="num">{formatNumber(r.openingFte)}</td>
                    <td className="num">{formatNumber(r.plannedHires)}</td>
                    <td className="num">{formatNumber(r.plannedAttrition)}</td>
                    <td className="num">
                      <InlineDataBar
                        value={r.endingFte}
                        max={maxEnding}
                        formattedLabel={formatNumber(r.endingFte)}
                      />
                    </td>
                    <td className="num">{formatSignedPercent(r.netGrowthPct)}</td>
                    <td
                      className={`num ${
                        r.vacancyRatePct > control.maxVacancyRatePct
                          ? 'text-[var(--danger)] font-semibold'
                          : ''
                      }`}
                    >
                      {formatPercent(r.vacancyRatePct)}
                    </td>
                    <td className="num">{formatNumber(r.effectiveFte, 1)}</td>
                    <td className="num">{formatPercent(r.backfillRatioPct)}</td>
                    <td>
                      <CalcStatusBadge status={r.calcStatus} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={2}>Consolidated Total</td>
                  <td className="num">{formatNumber(workforceTotals.priorFte)}</td>
                  <td className="num">{formatNumber(workforceTotals.openingFte)}</td>
                  <td className="num">{formatNumber(workforceTotals.plannedHires)}</td>
                  <td className="num">{formatNumber(workforceTotals.plannedAttrition)}</td>
                  <td className="num">{formatNumber(workforceTotals.endingFte)}</td>
                  <td className="num">{formatSignedPercent(workforceTotals.netGrowthPct)}</td>
                  <td className="num">{formatPercent(workforceTotals.weightedVacancyRatePct)}</td>
                  <td className="num">{formatNumber(workforceTotals.effectiveFte, 1)}</td>
                  <td className="num">{formatPercent(workforceTotals.weightedBackfillRatioPct)}</td>
                  <td>
                    <CalcStatusBadge
                      status={workforceRows.some((r) => r.calcStatus !== 'Pass') ? 'Error' : 'Pass'}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ModuleSummaryBlock
        moduleTitle="03_Workforce_Val"
        items={budgetItemsByModule['03_Workforce_Val']}
        currency={control.currency}
        onNavigateAssessment={onNavigateAssessment}
        onCreateAssessment={onCreateAssessment}
      />
    </div>
  );
}

// ── 04_Comp_Benefits ─────────────────────────────────────────────────
export function CompBenefitsView({
  computed,
  control,
  onNavigateAssessment,
  onCreateAssessment,
}: ModuleNavProps) {
  const { compRows, compTotals, budgetItemsByModule } = computed;
  const maxTotalComp = Math.max(...compRows.map((r) => r.totalCompBenefits), 1);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Total Comp &amp; Benefits
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(compTotals.totalCompBenefits, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Avg {formatCurrency(compTotals.avgTotalCostPerFte, control.currency)} per FTE
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Implied Pay Increase
          </div>
          <div className="kpi-value text-[var(--accent)] mt-1">
            {formatPercent(compTotals.weightedImpliedPayIncreasePct)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Stated merit + promo avg {formatPercent(compTotals.weightedStatedMeritPlusPromoPct)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Target Bonus Pool
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(compTotals.bonusAccrual, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatPercent(compTotals.blendedBonusPct)} of base payroll
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Total Benefits Load
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(compTotals.totalBenefits, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatPercent(compTotals.totalBenefitsPctOfBase)} of base payroll
          </div>
        </div>
      </div>

      <section className="space-y-3" aria-label="Compensation and Benefits Schedule">
        <h2 className="section-title">Base Payroll, Merit Increase, Bonus &amp; Benefits Validation</h2>
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">Base Payroll</th>
                  <th className="num">Implied Pay Adj %</th>
                  <th className="num">Stated Merit+Promo</th>
                  <th className="num">Bonus Accrual</th>
                  <th className="num">Statutory Ben.</th>
                  <th className="num">Supp. Ben.</th>
                  <th className="num">Total Comp &amp; Ben</th>
                  <th className="num">Cost / FTE</th>
                  <th>Calc Status</th>
                </tr>
              </thead>
              <tbody>
                {compRows.map((r) => (
                  <tr key={r.deptId} className={r.calcStatus !== 'Pass' ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{r.costCenter}</td>
                    <td className="font-medium text-[var(--brand)]">{r.department}</td>
                    <td className="num">{formatCurrency(r.budgetBasePayroll, control.currency)}</td>
                    <td className="num font-medium text-[var(--brand)]">
                      {formatPercent(r.impliedPayIncreasePct)}
                    </td>
                    <td className="num text-[var(--muted)]">
                      {formatPercent(r.statedMeritPlusPromoPct)}
                    </td>
                    <td className="num">{formatCurrency(r.bonusAccrual, control.currency)}</td>
                    <td className="num">{formatCurrency(r.statutoryBenefits, control.currency)}</td>
                    <td className="num">{formatCurrency(r.supplementalBenefits, control.currency)}</td>
                    <td className="num">
                      <InlineDataBar
                        value={r.totalCompBenefits}
                        max={maxTotalComp}
                        formattedLabel={formatCurrency(r.totalCompBenefits, control.currency)}
                      />
                    </td>
                    <td className="num">{formatCurrency(r.avgTotalCostPerFte, control.currency)}</td>
                    <td>
                      <CalcStatusBadge status={r.calcStatus} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={2}>Consolidated Total</td>
                  <td className="num">{formatCurrency(compTotals.budgetBasePayroll, control.currency)}</td>
                  <td className="num">{formatPercent(compTotals.weightedImpliedPayIncreasePct)}</td>
                  <td className="num">{formatPercent(compTotals.weightedStatedMeritPlusPromoPct)}</td>
                  <td className="num">{formatCurrency(compTotals.bonusAccrual, control.currency)}</td>
                  <td className="num">{formatCurrency(compTotals.statutoryBenefits, control.currency)}</td>
                  <td className="num">{formatCurrency(compTotals.supplementalBenefits, control.currency)}</td>
                  <td className="num">{formatCurrency(compTotals.totalCompBenefits, control.currency)}</td>
                  <td className="num">{formatCurrency(compTotals.avgTotalCostPerFte, control.currency)}</td>
                  <td>
                    <CalcStatusBadge
                      status={compRows.some((r) => r.calcStatus !== 'Pass') ? 'Reconcile Diff' : 'Pass'}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ModuleSummaryBlock
        moduleTitle="04_Comp_Benefits"
        items={budgetItemsByModule['04_Comp_Benefits']}
        currency={control.currency}
        onNavigateAssessment={onNavigateAssessment}
        onCreateAssessment={onCreateAssessment}
      />
    </div>
  );
}

// ── 05_HR_OPEX_Val ───────────────────────────────────────────────────
export function HrOpexValView({
  computed,
  control,
  onNavigateAssessment,
  onCreateAssessment,
}: ModuleNavProps) {
  const { opexRows, opexTotals, budgetItemsByModule } = computed;
  const maxOpex = Math.max(...opexRows.map((r) => r.totalHrOpex), 1);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Total HR OPEX
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(opexTotals.totalHrOpex, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatPercent(opexTotals.opexShareOfBudgetPct)} of total HR budget
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Avg Cost per Hire
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(opexTotals.avgCostPerHire, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatCurrency(opexTotals.recruitingSpend, control.currency)} recruiting pool
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Training Spend / FTE
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(opexTotals.avgTrainingPerFte, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatCurrency(opexTotals.trainingSpend, control.currency)} total L&amp;D
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            HR Outsourcing Share
          </div>
          <div className="kpi-value text-[var(--accent)] mt-1">
            {formatPercent(opexTotals.outsourcingSharePct)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatCurrency(opexTotals.hrOutsourcingSpend, control.currency)} BPO &amp; vendors
          </div>
        </div>
      </div>

      <section className="space-y-3" aria-label="Departmental HR OPEX Breakdown">
        <h2 className="section-title">Recruiting, Learning, Employee Services &amp; Outsourcing Schedule</h2>
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">Recruiting</th>
                  <th className="num">Training &amp; L&amp;D</th>
                  <th className="num">Emp. Services</th>
                  <th className="num">Outsourcing</th>
                  <th className="num">Total HR OPEX</th>
                  <th className="num">Cost / Hire</th>
                  <th className="num">Training / FTE</th>
                  <th className="num">Outsource %</th>
                  <th>Calc Status</th>
                </tr>
              </thead>
              <tbody>
                {opexRows.map((r) => (
                  <tr key={r.deptId} className={r.calcStatus !== 'Pass' ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{r.costCenter}</td>
                    <td className="font-medium text-[var(--brand)]">{r.department}</td>
                    <td className="num">{formatCurrency(r.recruitingSpend, control.currency)}</td>
                    <td className="num">{formatCurrency(r.trainingSpend, control.currency)}</td>
                    <td className="num">{formatCurrency(r.employeeServicesSpend, control.currency)}</td>
                    <td className="num">{formatCurrency(r.hrOutsourcingSpend, control.currency)}</td>
                    <td className="num">
                      <InlineDataBar
                        value={r.totalHrOpex}
                        max={maxOpex}
                        formattedLabel={formatCurrency(r.totalHrOpex, control.currency)}
                      />
                    </td>
                    <td className="num">{formatCurrency(r.costPerHire, control.currency)}</td>
                    <td className="num">{formatCurrency(r.trainingPerFte, control.currency)}</td>
                    <td className="num">{formatPercent(r.outsourcingSharePct)}</td>
                    <td>
                      <CalcStatusBadge status={r.calcStatus} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={2}>Consolidated Total</td>
                  <td className="num">{formatCurrency(opexTotals.recruitingSpend, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.trainingSpend, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.employeeServicesSpend, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.hrOutsourcingSpend, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.totalHrOpex, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.avgCostPerHire, control.currency)}</td>
                  <td className="num">{formatCurrency(opexTotals.avgTrainingPerFte, control.currency)}</td>
                  <td className="num">{formatPercent(opexTotals.outsourcingSharePct)}</td>
                  <td>
                    <CalcStatusBadge
                      status={opexRows.some((r) => r.calcStatus !== 'Pass') ? 'Error' : 'Pass'}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ModuleSummaryBlock
        moduleTitle="05_HR_OPEX_Val"
        items={budgetItemsByModule['05_HR_OPEX_Val']}
        currency={control.currency}
        onNavigateAssessment={onNavigateAssessment}
        onCreateAssessment={onCreateAssessment}
      />
    </div>
  );
}

// ── 06_Alloc_Recon ───────────────────────────────────────────────────
export function AllocReconView({
  computed,
  control,
  onNavigateAssessment,
  onCreateAssessment,
}: ModuleNavProps) {
  const { allocRows, allocTotals, budgetItemsByModule } = computed;
  const maxBudget = Math.max(...allocRows.map((r) => r.calcTotalHrBudget), 1);

  return (
    <div className="space-y-8">
      {!allocTotals.reconCheckPass && (
        <InsightBlock title="Layer 1 Reconciliation Action Required">
          Sub-ledger totals differ from GL control submissions by{' '}
          <strong>{formatCurrency(allocTotals.totalReconVariance, control.currency)}</strong> (exceeding the{' '}
          {formatCurrency(control.allocationToleranceUsd, control.currency)} tolerance). Update the GL Control Total in <strong>02_Source_Data</strong> once reconciled with Finance.
        </InsightBlock>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Calculated HR Sub-Ledger
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(allocTotals.calcTotalHrBudget, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Comp &amp; Benefits + HR OPEX
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            GL Reported HR Budget
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatCurrency(allocTotals.glReportedHrBudget, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Submitted client general ledger
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Reconciliation Variance
          </div>
          <div
            className={`kpi-value mt-1 ${
              allocTotals.reconCheckPass ? 'text-[var(--brand)]' : 'text-[var(--danger)]'
            }`}
          >
            {formatSignedCurrency(allocTotals.totalReconVariance, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Tolerance ±{formatCurrency(control.allocationToleranceUsd, control.currency)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Allocation Driver Sum
          </div>
          <div
            className={`kpi-value mt-1 ${
              allocTotals.driverCheckPass ? 'text-[var(--brand)]' : 'text-[var(--danger)]'
            }`}
          >
            {formatPercent(allocTotals.allocationDriverSumPct)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Shared OPEX pool {formatCurrency(allocTotals.allocatedSharedHrPool, control.currency)}
          </div>
        </div>
      </div>

      <section className="space-y-3" aria-label="Allocation and GL Reconciliation Schedule">
        <h2 className="section-title">Cost Center Allocation &amp; GL-to-Subledger Reconciliation</h2>
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">Driver %</th>
                  <th className="num">Allocated Pool</th>
                  <th className="num">Calc Comp &amp; Ben</th>
                  <th className="num">Calc HR OPEX</th>
                  <th className="num">Calc Total Budget</th>
                  <th className="num">GL Reported Total</th>
                  <th className="num">Recon Variance</th>
                  <th>Calc Status</th>
                </tr>
              </thead>
              <tbody>
                {allocRows.map((r) => (
                  <tr key={r.deptId} className={r.calcStatus !== 'Pass' ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{r.costCenter}</td>
                    <td className="font-medium text-[var(--brand)]">{r.department}</td>
                    <td className="num">{formatPercent(r.allocationDriverPct)}</td>
                    <td className="num">{formatCurrency(r.allocatedSharedHrPool, control.currency)}</td>
                    <td className="num">{formatCurrency(r.calcCompBenefits, control.currency)}</td>
                    <td className="num">{formatCurrency(r.calcHrOpex, control.currency)}</td>
                    <td className="num">
                      <InlineDataBar
                        value={r.calcTotalHrBudget}
                        max={maxBudget}
                        formattedLabel={formatCurrency(r.calcTotalHrBudget, control.currency)}
                      />
                    </td>
                    <td className="num">{formatCurrency(r.glReportedHrBudget, control.currency)}</td>
                    <td
                      className={`num font-semibold ${
                        r.calcStatus !== 'Pass' ? 'text-[var(--danger)]' : 'text-[var(--brand)]'
                      }`}
                    >
                      {formatSignedCurrency(r.reconVariance, control.currency)}
                    </td>
                    <td>
                      <CalcStatusBadge status={r.calcStatus} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={2}>Consolidated Total</td>
                  <td
                    className={`num ${
                      !allocTotals.driverCheckPass ? 'text-[var(--danger)]' : ''
                    }`}
                  >
                    {formatPercent(allocTotals.allocationDriverSumPct)}
                  </td>
                  <td className="num">{formatCurrency(allocTotals.allocatedSharedHrPool, control.currency)}</td>
                  <td className="num">{formatCurrency(allocTotals.calcCompBenefits, control.currency)}</td>
                  <td className="num">{formatCurrency(allocTotals.calcHrOpex, control.currency)}</td>
                  <td className="num">{formatCurrency(allocTotals.calcTotalHrBudget, control.currency)}</td>
                  <td className="num">{formatCurrency(allocTotals.glReportedHrBudget, control.currency)}</td>
                  <td
                    className={`num ${
                      !allocTotals.reconCheckPass ? 'text-[var(--danger)]' : ''
                    }`}
                  >
                    {formatSignedCurrency(allocTotals.totalReconVariance, control.currency)}
                  </td>
                  <td>
                    <CalcStatusBadge
                      status={
                        !allocTotals.driverCheckPass
                          ? 'Error'
                          : !allocTotals.reconCheckPass
                            ? 'Reconcile Diff'
                            : 'Pass'
                      }
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ModuleSummaryBlock
        moduleTitle="06_Alloc_Recon"
        items={budgetItemsByModule['06_Alloc_Recon']}
        currency={control.currency}
        onNavigateAssessment={onNavigateAssessment}
        onCreateAssessment={onCreateAssessment}
      />
    </div>
  );
}

// ── 07_YoY_Variance ──────────────────────────────────────────────────
export function YoYVarianceView({
  computed,
  control,
  onNavigateAssessment,
  onCreateAssessment,
}: ModuleNavProps) {
  const { yoyRows, yoyTotals, budgetItemsByModule } = computed;
  const maxVar = Math.max(...yoyRows.map((r) => Math.abs(r.totalYoYVariance)), 1);
  const priorYear = control.fiscalYear - 1;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Total YoY Variance
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatSignedCurrency(yoyTotals.totalYoYVariance, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatSignedPercent(yoyTotals.yoyGrowthPct)} vs FY{priorYear}
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Volume Variance (FTE)
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatSignedCurrency(yoyTotals.volumeVariance, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Headcount expansion effect
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Rate Variance (Unit Cost)
          </div>
          <div className="kpi-value text-[var(--accent)] mt-1">
            {formatSignedCurrency(yoyTotals.rateVariance, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            {formatPercent(yoyTotals.rateShareOfVariancePct)} of total increase
          </div>
        </div>
        <div className="kpi-card">
          <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
            Mix &amp; OPEX Variance
          </div>
          <div className="kpi-value text-[var(--brand)] mt-1">
            {formatSignedCurrency(yoyTotals.mixOpexVariance, control.currency)}
          </div>
          <div className="text-[12px] text-[var(--muted)] mt-1">
            Proof diff: {formatCurrency(yoyTotals.proofDiff, control.currency)}
          </div>
        </div>
      </div>

      <section className="space-y-3" aria-label="Year-over-Year Variance Decomposition">
        <h2 className="section-title">
          FY{priorYear} Actual vs FY{control.fiscalYear} Budget — Volume / Rate / Mix Decomposition
        </h2>
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">FY{priorYear} Actual</th>
                  <th className="num">FY{control.fiscalYear} Budget</th>
                  <th className="num">Total YoY Variance</th>
                  <th className="num">YoY %</th>
                  <th className="num">Volume (FTE)</th>
                  <th className="num">Rate (Comp)</th>
                  <th className="num">Mix &amp; OPEX</th>
                  <th>Proof</th>
                </tr>
              </thead>
              <tbody>
                {yoyRows.map((r) => (
                  <tr key={r.deptId} className={r.calcStatus !== 'Pass' ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{r.costCenter}</td>
                    <td className="font-medium text-[var(--brand)]">{r.department}</td>
                    <td className="num">{formatCurrency(r.priorTotalCost, control.currency)}</td>
                    <td className="num">{formatCurrency(r.budgetTotalCost, control.currency)}</td>
                    <td className="num">
                      <InlineDataBar
                        value={r.totalYoYVariance}
                        max={maxVar}
                        formattedLabel={formatSignedCurrency(r.totalYoYVariance, control.currency)}
                      />
                    </td>
                    <td className="num">{formatSignedPercent(r.yoyGrowthPct)}</td>
                    <td className="num">{formatSignedCurrency(r.volumeVariance, control.currency)}</td>
                    <td className="num">{formatSignedCurrency(r.rateVariance, control.currency)}</td>
                    <td className="num">{formatSignedCurrency(r.mixOpexVariance, control.currency)}</td>
                    <td>
                      <CalcStatusBadge status={r.calcStatus} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={2}>Consolidated Total</td>
                  <td className="num">{formatCurrency(yoyTotals.priorTotalCost, control.currency)}</td>
                  <td className="num">{formatCurrency(yoyTotals.budgetTotalCost, control.currency)}</td>
                  <td className="num">{formatSignedCurrency(yoyTotals.totalYoYVariance, control.currency)}</td>
                  <td className="num">{formatSignedPercent(yoyTotals.yoyGrowthPct)}</td>
                  <td className="num">{formatSignedCurrency(yoyTotals.volumeVariance, control.currency)}</td>
                  <td className="num">{formatSignedCurrency(yoyTotals.rateVariance, control.currency)}</td>
                  <td className="num">{formatSignedCurrency(yoyTotals.mixOpexVariance, control.currency)}</td>
                  <td>
                    <CalcStatusBadge status={Math.abs(yoyTotals.proofDiff) < 0.01 ? 'Pass' : 'Error'} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ModuleSummaryBlock
        moduleTitle="07_YoY_Variance"
        items={budgetItemsByModule['07_YoY_Variance']}
        currency={control.currency}
        onNavigateAssessment={onNavigateAssessment}
        onCreateAssessment={onCreateAssessment}
      />
    </div>
  );
}
