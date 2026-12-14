import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ASSESSMENT_RESULTS,
  BENCHMARK_UNITS,
  MANAGEMENT_ACTION_STATUSES,
  REVIEW_CATEGORIES,
  RISK_LEVELS,
  SOURCE_TYPES,
  type ControlParams,
  type SheetId,
  type SourceDeptRow,
} from '../types/workbook';
import type { ComputedWorkbook } from '../engine/auditEngine';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { InsightBlock, NumberCellInput, StatusPill } from './AuditPrimitives';

// ── 01_Control_Mapping ───────────────────────────────────────────────
export function ControlMappingView({
  control,
  sourceData,
  computed,
  onUpdateControl,
  onUpdateDeptDriver,
  onNavigateSheet,
}: {
  control: ControlParams;
  sourceData: SourceDeptRow[];
  computed: ComputedWorkbook;
  onUpdateControl: <K extends keyof ControlParams>(key: K, value: ControlParams[K]) => void;
  onUpdateDeptDriver: (deptId: string, driverPct: number) => void;
  onNavigateSheet: (sheet: SheetId) => void;
}) {
  const { integrity } = computed;
  const checks = [
    {
      name: 'Orphan Assessments (Unlinked Reference ID)',
      value: integrity.orphanAssessments,
      ok: integrity.orphanAssessments === 0,
      target: '0 required',
      sheet: '10_Bench_Assess' as SheetId,
    },
    {
      name: 'Budget Items Pending Benchmark Assessment',
      value: integrity.pendingBudgetItems,
      ok: integrity.pendingBudgetItems === 0,
      target: '0 for full coverage',
      sheet: '10_Bench_Assess' as SheetId,
    },
    {
      name: 'References Missing Applicability / Date / Limitations',
      value: integrity.incompleteReferences,
      ok: integrity.incompleteReferences === 0,
      target: '0 mandatory gaps',
      sheet: '09_Reference_Lib' as SheetId,
    },
    {
      name: 'Expired References (> Validity Window)',
      value: integrity.expiredReferences,
      ok: integrity.expiredReferences === 0,
      target: '0 overdue reviews',
      sheet: '09_Reference_Lib' as SheetId,
    },
    {
      name: 'Allocation Driver Pool Sum',
      value: `${integrity.allocationDriverSumPct.toFixed(1)}%`,
      ok: integrity.allocationDriverValid,
      target: 'Must equal 100.0%',
      sheet: '06_Alloc_Recon' as SheetId,
    },
    {
      name: 'Layer 1 Calculation & Reconciliation Errors',
      value: integrity.layer1ErrorCount,
      ok: integrity.layer1ErrorCount === 0,
      target: '0 errors',
      sheet: '08_Audit_Dashboard' as SheetId,
    },
  ];

  return (
    <div className="space-y-8">
      <InsightBlock title="Three-Layer Audit Governance">
        Layer 1 (Sheets 03–07) validates arithmetic integrity, allocation pools, and GL reconciliation automatically. Layer 2 (Sheets 09–10) pairs budget assumptions with scoped professional references for consultant judgment. Layer 3 (Sheet 08) separates technical fixes from executive budget decisions.
      </InsightBlock>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Control Parameters */}
        <section className="space-y-3" aria-label="Global Audit Parameters">
          <h2 className="section-title">Global Validation Thresholds &amp; Parameters</h2>
          <div className="table-shell">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th className="num">Value (Editable)</th>
                  <th>Downstream Effect</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Budget Fiscal Year</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Budget Fiscal Year"
                      value={control.fiscalYear}
                      step={1}
                      min={2020}
                      widthClass="w-24"
                      onChange={(v) => onUpdateControl('fiscalYear', Math.round(v))}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Sets FY label &amp; prior year comparison</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Reporting Currency</td>
                  <td className="num">
                    <select
                      aria-label="Reporting Currency"
                      value={control.currency}
                      onChange={(e) => onUpdateControl('currency', e.target.value)}
                      className="cell-select w-24"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </td>
                  <td className="text-[var(--muted)]">Applies across all monetary schedules</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Max Vacancy Rate Threshold (%)</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Max Vacancy Rate Threshold"
                      value={control.maxVacancyRatePct}
                      step={0.5}
                      min={0}
                      onChange={(v) => onUpdateControl('maxVacancyRatePct', v)}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Triggers Layer 1 flag in 03_Workforce_Val</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Merit Reconciliation Tolerance (%)</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Merit Reconciliation Tolerance"
                      value={control.meritVarianceTolerancePct}
                      step={0.1}
                      min={0}
                      onChange={(v) => onUpdateControl('meritVarianceTolerancePct', v)}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Checks implied vs stated pay rise in 04_Comp</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Default Statutory Benefit Rate (%)</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Default Statutory Benefit Rate"
                      value={control.defaultStatutoryRatePct}
                      step={0.5}
                      min={0}
                      onChange={(v) => onUpdateControl('defaultStatutoryRatePct', v)}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Default rate for newly added cost centers</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Default Supplemental Benefit / FTE</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Default Supplemental Benefit per FTE"
                      value={control.defaultSupplementalPerFte}
                      step={100}
                      min={0}
                      onChange={(v) => onUpdateControl('defaultSupplementalPerFte', v)}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Default annual supplemental benefit per FTE</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">GL Reconciliation Tolerance ({control.currency})</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="GL Reconciliation Tolerance"
                      value={control.allocationToleranceUsd}
                      step={50}
                      min={0}
                      onChange={(v) => onUpdateControl('allocationToleranceUsd', v)}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Controls Reconcile Diff flag in 06_Alloc_Recon</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Reference Validity Window (Days)</td>
                  <td className="num">
                    <NumberCellInput
                      ariaLabel="Reference Validity Window in Days"
                      value={control.refExpiryDays}
                      step={30}
                      min={30}
                      onChange={(v) => onUpdateControl('refExpiryDays', Math.max(1, Math.round(v)))}
                    />
                  </td>
                  <td className="text-[var(--muted)]">Flags references older than window in 09_Ref_Lib</td>
                </tr>
                <tr>
                  <td className="font-medium text-[var(--brand)]">Audit As-Of Date</td>
                  <td className="num">
                    <input
                      type="date"
                      aria-label="Audit As-Of Date"
                      value={control.asOfDate}
                      onChange={(e) => onUpdateControl('asOfDate', e.target.value)}
                      className="cell-input w-36"
                    />
                  </td>
                  <td className="text-[var(--muted)]">Anchor date for reference expiry calculation</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Audit Integrity Panel (Boundary Control #3) */}
        <section className="space-y-3" aria-label="Automated Audit Integrity Checks">
          <h2 className="section-title">Automated Audit Integrity &amp; Boundary Checks</h2>
          <div className="table-shell">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Control Check</th>
                  <th className="num">Current</th>
                  <th>Target</th>
                  <th>Status</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {checks.map((chk) => (
                  <tr key={chk.name} className={!chk.ok ? 'anomaly-row' : undefined}>
                    <td className="font-medium text-[var(--brand)]">{chk.name}</td>
                    <td className={`num font-semibold ${!chk.ok ? 'text-[var(--danger)]' : 'text-[var(--brand)]'}`}>
                      {chk.value}
                    </td>
                    <td className="text-[var(--muted)]">{chk.target}</td>
                    <td>
                      <StatusPill
                        label={chk.ok ? 'Pass' : 'Action Needed'}
                        tone={chk.ok ? 'ok' : 'danger'}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onNavigateSheet(chk.sheet)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cost Center Allocation Drivers */}
          <h2 className="section-title pt-3">Cost Center Mapping &amp; Shared HR Allocation Drivers</h2>
          <div className="table-shell">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th>Department</th>
                  <th className="num">Allocation Driver %</th>
                  <th className="num">Allocated Shared OPEX</th>
                </tr>
              </thead>
              <tbody>
                {sourceData.map((dept, idx) => (
                  <tr key={dept.deptId}>
                    <td className="font-medium text-[var(--brand)]">{dept.costCenter}</td>
                    <td>{dept.department}</td>
                    <td className="num">
                      <NumberCellInput
                        ariaLabel={`${dept.department} Allocation Driver Percent`}
                        value={dept.allocationDriverPct}
                        step={0.5}
                        min={0}
                        widthClass="w-20"
                        onChange={(v) => onUpdateDeptDriver(dept.deptId, v)}
                      />
                    </td>
                    <td className="num">
                      {formatCurrency(
                        computed.allocRows[idx]?.allocatedSharedHrPool ?? 0,
                        control.currency
                      )}
                    </td>
                  </tr>
                ))}
                <tr className={`total-row ${!integrity.allocationDriverValid ? 'anomaly-row' : ''}`}>
                  <td colSpan={2}>Total Shared Pool Allocation</td>
                  <td className={`num ${!integrity.allocationDriverValid ? 'text-[var(--danger)]' : ''}`}>
                    {formatPercent(integrity.allocationDriverSumPct, 1)}
                  </td>
                  <td className="num">
                    {formatCurrency(computed.allocTotals.allocatedSharedHrPool, control.currency)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Controlled Dictionaries */}
      <section className="space-y-3" aria-label="Controlled Dropdown Dictionaries">
        <h2 className="section-title">Controlled Dropdown Dictionaries (Data Validation Sources)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'Review Categories (09_Reference_Lib)', values: REVIEW_CATEGORIES },
            { title: 'Source Types (09_Reference_Lib)', values: SOURCE_TYPES },
            { title: 'Benchmark Units (09_Reference_Lib)', values: BENCHMARK_UNITS },
            { title: 'Assessment Results (10_Bench_Assess)', values: ASSESSMENT_RESULTS },
            { title: 'Risk Levels (10_Bench_Assess)', values: RISK_LEVELS },
            { title: 'Management Action Statuses', values: MANAGEMENT_ACTION_STATUSES },
          ].map((dict) => (
            <div key={dict.title} className="surface-card p-4">
              <div className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--brand)] mb-2">
                {dict.title}
              </div>
              <div className="text-[13px] text-[var(--body-text)] leading-relaxed">
                {dict.values.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ── 02_Source_Data ───────────────────────────────────────────────────
export function SourceDataView({
  sourceData,
  control,
  computed,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
  onOpenCsvImport,
}: {
  sourceData: SourceDeptRow[];
  control: ControlParams;
  computed: ComputedWorkbook;
  onUpdateRow: <K extends keyof SourceDeptRow>(
    deptId: string,
    field: K,
    value: SourceDeptRow[K]
  ) => void;
  onAddRow: () => void;
  onDeleteRow: (deptId: string) => void;
  onOpenCsvImport: () => void;
}) {
  const priorYear = control.fiscalYear - 1;

  return (
    <div className="space-y-6">
      <InsightBlock title="Live Calculation Engine">
        Yellow cells represent editable client inputs. Every edit propagates immediately to Workforce (03), Comp &amp; Benefits (04), HR OPEX (05), Allocation &amp; GL Recon (06), YoY Variance (07), Benchmark Assessment (10), and the Executive Dashboard (08) without clicking a submit button.
      </InsightBlock>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">
            tbl_Source_Data — FY{priorYear} Actuals &amp; FY{control.fiscalYear} Budget Inputs
          </h2>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">
            {sourceData.length} cost centers loaded. Scroll horizontally to edit compensation, HR OPEX, and GL control figures.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary" onClick={onOpenCsvImport}>
            Bulk CSV Import
          </button>
          <button type="button" className="btn-primary" onClick={onAddRow}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Cost Center
          </button>
        </div>
      </div>

      {sourceData.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="text-[var(--brand)] font-medium">No source cost center records loaded.</p>
          <p className="text-[var(--muted)]">Add a cost center manually or import a CSV template to populate all downstream sheets.</p>
          <button type="button" className="btn-primary" onClick={onAddRow}>
            Add First Cost Center
          </button>
        </div>
      ) : (
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th className="sticky-col">Cost Center</th>
                  <th>Department</th>
                  <th className="num">Driver %</th>
                  <th className="num">FY{priorYear} FTE</th>
                  <th className="num">FY{priorYear} Avg Salary</th>
                  <th className="num">FY{priorYear} Bonus</th>
                  <th className="num">FY{priorYear} Benefits</th>
                  <th className="num">FY{priorYear} OPEX</th>
                  <th className="num">Opening FTE</th>
                  <th className="num">Hires</th>
                  <th className="num">Attrition</th>
                  <th className="num">Vacancy %</th>
                  <th className="num">Backfill %</th>
                  <th className="num">Base Payroll</th>
                  <th className="num">Merit %</th>
                  <th className="num">Promo %</th>
                  <th className="num">Bonus %</th>
                  <th className="num">Stat. %</th>
                  <th className="num">Supp/FTE</th>
                  <th className="num">Recruiting</th>
                  <th className="num">Training</th>
                  <th className="num">Emp. Svc</th>
                  <th className="num">Outsourcing</th>
                  <th className="num">GL Control Total</th>
                  <th className="num">Calc Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sourceData.map((row, idx) => {
                  const allocRow = computed.allocRows[idx];
                  const hasReconDiff = allocRow && allocRow.calcStatus !== 'Pass';
                  return (
                    <tr key={row.deptId} className={hasReconDiff ? 'anomaly-row' : undefined}>
                      <td className="sticky-col">
                        <input
                          type="text"
                          aria-label={`Cost Center code for row ${idx + 1}`}
                          value={row.costCenter}
                          onChange={(e) => onUpdateRow(row.deptId, 'costCenter', e.target.value)}
                          className="cell-input w-20"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`Department name for ${row.costCenter}`}
                          value={row.department}
                          onChange={(e) => onUpdateRow(row.deptId, 'department', e.target.value)}
                          className="cell-input w-36"
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Allocation Driver %`}
                          value={row.allocationDriverPct}
                          step={0.5}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'allocationDriverPct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Prior FTE`}
                          value={row.priorFte}
                          step={1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'priorFte', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Prior Avg Salary`}
                          value={row.priorAvgSalary}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'priorAvgSalary', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Prior Bonus Total`}
                          value={row.priorBonusTotal}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'priorBonusTotal', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Prior Benefits Total`}
                          value={row.priorBenefitsTotal}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'priorBenefitsTotal', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Prior HR OPEX`}
                          value={row.priorHrOpex}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'priorHrOpex', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Opening FTE`}
                          value={row.budgetOpeningFte}
                          step={1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'budgetOpeningFte', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Planned Hires`}
                          value={row.plannedHires}
                          step={1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'plannedHires', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Planned Attrition`}
                          value={row.plannedAttrition}
                          step={1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'plannedAttrition', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Vacancy Rate %`}
                          value={row.vacancyRatePct}
                          step={0.5}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'vacancyRatePct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Backfill Ratio %`}
                          value={row.backfillRatioPct}
                          step={1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'backfillRatioPct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Budget Base Payroll`}
                          value={row.budgetBasePayroll}
                          step={10000}
                          min={0}
                          widthClass="w-28"
                          onChange={(v) => onUpdateRow(row.deptId, 'budgetBasePayroll', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Merit Increase %`}
                          value={row.meritIncreasePct}
                          step={0.1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'meritIncreasePct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Promotion Adj %`}
                          value={row.promotionAdjPct}
                          step={0.1}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'promotionAdjPct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Bonus Target %`}
                          value={row.bonusTargetPct}
                          step={0.5}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'bonusTargetPct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Statutory Benefit Rate %`}
                          value={row.statutoryRatePct}
                          step={0.5}
                          min={0}
                          widthClass="w-16"
                          onChange={(v) => onUpdateRow(row.deptId, 'statutoryRatePct', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Supplemental Benefit per FTE`}
                          value={row.supplementalPerFte}
                          step={100}
                          min={0}
                          widthClass="w-20"
                          onChange={(v) => onUpdateRow(row.deptId, 'supplementalPerFte', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Recruiting Spend`}
                          value={row.recruitingSpend}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'recruitingSpend', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Training Spend`}
                          value={row.trainingSpend}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'trainingSpend', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} Employee Services Spend`}
                          value={row.employeeServicesSpend}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'employeeServicesSpend', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} HR Outsourcing Spend`}
                          value={row.hrOutsourcingSpend}
                          step={1000}
                          min={0}
                          widthClass="w-24"
                          onChange={(v) => onUpdateRow(row.deptId, 'hrOutsourcingSpend', v)}
                        />
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.department} GL Reported HR Budget`}
                          value={row.glReportedHrBudget}
                          step={1000}
                          min={0}
                          widthClass="w-28"
                          onChange={(v) => onUpdateRow(row.deptId, 'glReportedHrBudget', v)}
                        />
                      </td>
                      <td
                        className={`num font-semibold whitespace-nowrap ${
                          hasReconDiff ? 'text-[var(--danger)]' : 'text-[var(--brand)]'
                        }`}
                      >
                        {formatCurrency(allocRow?.calcTotalHrBudget ?? 0, control.currency)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          aria-label={`Remove ${row.department}`}
                          onClick={() => onDeleteRow(row.deptId)}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
