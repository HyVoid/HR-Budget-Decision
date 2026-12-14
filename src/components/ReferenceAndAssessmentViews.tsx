import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ASSESSMENT_RESULTS,
  BENCHMARK_UNITS,
  MANAGEMENT_ACTION_STATUSES,
  REVIEW_CATEGORIES,
  REVIEW_MODULES,
  RISK_LEVELS,
  SOURCE_TYPES,
  type AssessmentResult,
  type BenchmarkAssessment,
  type BenchmarkUnit,
  type ControlParams,
  type ManagementActionStatus,
  type ReferenceItem,
  type ReviewCategory,
  type ReviewModuleId,
  type RiskLevel,
  type SourceType,
} from '../types/workbook';
import type { ComputedWorkbook } from '../engine/auditEngine';
import { formatMetricByUnit } from '../utils/formatters';
import {
  AssessmentResultBadge,
  InsightBlock,
  NumberCellInput,
  RiskLevelBadge,
  ValidityStatusBadge,
} from './AuditPrimitives';

// ── 09_Reference_Lib ─────────────────────────────────────────────────
export function ReferenceLibView({
  computed,
  control,
  highlightedRefId,
  onUpdateRef,
  onAddRef,
  onDeleteRef,
  onOpenCsvImport,
}: {
  computed: ComputedWorkbook;
  control: ControlParams;
  highlightedRefId: string | null;
  onUpdateRef: <K extends keyof ReferenceItem>(
    referenceId: string,
    field: K,
    value: ReferenceItem[K]
  ) => void;
  onAddRef: () => void;
  onDeleteRef: (referenceId: string) => void;
  onOpenCsvImport: () => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchText, setSearchText] = useState('');

  const filtered = computed.referenceRows.filter((row) => {
    if (categoryFilter !== 'ALL' && row.reviewCategory !== categoryFilter) return false;
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      const hay = `${row.referenceId} ${row.benchmarkTopic} ${row.referenceSource} ${row.applicability}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <InsightBlock title="Boundary Control #1 — Reference Is Not a Universal Standard">
        Every reference record requires explicit <strong>Applicability</strong>, <strong>Effective Date</strong>, and <strong>Limitations</strong>. Rows missing mandatory scope fields or carrying an invalid Min/Max range are highlighted in red; references older than {control.refExpiryDays} days automatically switch to <strong>Review Needed</strong>.
      </InsightBlock>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="Search Reference Library"
            placeholder="Search ID, topic, source, or applicability..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="cell-input w-64"
          />
          <select
            aria-label="Filter Reference Library by Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="cell-select"
          >
            <option value="ALL">All Categories ({computed.referenceRows.length})</option>
            {REVIEW_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary" onClick={onOpenCsvImport}>
            Bulk CSV Import
          </button>
          <button type="button" className="btn-primary" onClick={onAddRef}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Reference
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="text-[var(--brand)] font-medium">No reference records match the current filter.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setCategoryFilter('ALL');
              setSearchText('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th className="sticky-col">Reference ID</th>
                  <th>Review Category</th>
                  <th>Benchmark Topic</th>
                  <th>Reference Source</th>
                  <th>Source Type</th>
                  <th>Benchmark / Guidance</th>
                  <th className="num">Ref_Min</th>
                  <th className="num">Ref_Max</th>
                  <th>Unit</th>
                  <th>Applicability *</th>
                  <th>Effective Date *</th>
                  <th>Validity Status</th>
                  <th>Source URL</th>
                  <th>Limitations *</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ref) => {
                  const isHighlighted = highlightedRefId === ref.referenceId;
                  return (
                    <tr
                      key={ref.referenceId}
                      className={`${ref.hasAnomaly ? 'anomaly-row' : ''} ${
                        isHighlighted ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
                      }`}
                    >
                      <td className="sticky-col font-semibold text-[var(--brand)] whitespace-nowrap">
                        <div>{ref.referenceId}</div>
                        {ref.isDuplicateId && (
                          <div className="text-[11px] text-[var(--danger)]">Duplicate ID</div>
                        )}
                      </td>
                      <td>
                        <select
                          aria-label={`${ref.referenceId} Review Category`}
                          value={ref.reviewCategory}
                          onChange={(e) =>
                            onUpdateRef(
                              ref.referenceId,
                              'reviewCategory',
                              e.target.value as ReviewCategory
                            )
                          }
                          className="cell-select w-32"
                        >
                          {REVIEW_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`${ref.referenceId} Benchmark Topic`}
                          value={ref.benchmarkTopic}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'benchmarkTopic', e.target.value)
                          }
                          className="cell-input w-48"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`${ref.referenceId} Reference Source`}
                          value={ref.referenceSource}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'referenceSource', e.target.value)
                          }
                          className="cell-input w-52"
                        />
                      </td>
                      <td>
                        <select
                          aria-label={`${ref.referenceId} Source Type`}
                          value={ref.sourceType}
                          onChange={(e) =>
                            onUpdateRef(
                              ref.referenceId,
                              'sourceType',
                              e.target.value as SourceType
                            )
                          }
                          className="cell-select w-40"
                        >
                          {SOURCE_TYPES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <textarea
                          rows={2}
                          aria-label={`${ref.referenceId} Benchmark Guidance`}
                          value={ref.benchmarkGuidance}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'benchmarkGuidance', e.target.value)
                          }
                          className="cell-textarea w-64"
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          step="any"
                          aria-label={`${ref.referenceId} Reference Min`}
                          placeholder="—"
                          value={ref.refMin ?? ''}
                          onChange={(e) =>
                            onUpdateRef(
                              ref.referenceId,
                              'refMin',
                              e.target.value === '' ? null : parseFloat(e.target.value)
                            )
                          }
                          className="cell-input cell-input-num w-20"
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          step="any"
                          aria-label={`${ref.referenceId} Reference Max`}
                          placeholder="—"
                          value={ref.refMax ?? ''}
                          onChange={(e) =>
                            onUpdateRef(
                              ref.referenceId,
                              'refMax',
                              e.target.value === '' ? null : parseFloat(e.target.value)
                            )
                          }
                          className="cell-input cell-input-num w-20"
                        />
                        {ref.hasRangeError && (
                          <div className="text-[11px] text-[var(--danger)] mt-0.5">
                            Max &lt; Min
                          </div>
                        )}
                      </td>
                      <td>
                        <select
                          aria-label={`${ref.referenceId} Unit`}
                          value={ref.unit}
                          onChange={(e) =>
                            onUpdateRef(
                              ref.referenceId,
                              'unit',
                              e.target.value as BenchmarkUnit
                            )
                          }
                          className="cell-select w-28"
                        >
                          {BENCHMARK_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`${ref.referenceId} Applicability`}
                          placeholder="Required scope..."
                          value={ref.applicability}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'applicability', e.target.value)
                          }
                          className="cell-input w-48"
                        />
                        {!ref.applicability.trim() && (
                          <div className="text-[11px] text-[var(--danger)] mt-0.5">
                            Mandatory field missing
                          </div>
                        )}
                      </td>
                      <td>
                        <input
                          type="date"
                          aria-label={`${ref.referenceId} Effective Date`}
                          value={ref.effectiveDate}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'effectiveDate', e.target.value)
                          }
                          className="cell-input w-36"
                        />
                      </td>
                      <td className="whitespace-nowrap">
                        <ValidityStatusBadge status={ref.validityStatus} />
                        {ref.ageDays !== null && (
                          <div className="text-[11px] text-[var(--muted)] mt-0.5">
                            {ref.ageDays.toLocaleString('en-US')}d old
                          </div>
                        )}
                      </td>
                      <td>
                        <input
                          type="url"
                          aria-label={`${ref.referenceId} Source URL`}
                          placeholder="https://..."
                          value={ref.sourceUrl}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'sourceUrl', e.target.value)
                          }
                          className="cell-input w-44"
                        />
                      </td>
                      <td>
                        <textarea
                          rows={2}
                          aria-label={`${ref.referenceId} Limitations`}
                          placeholder="Required limitations..."
                          value={ref.limitations}
                          onChange={(e) =>
                            onUpdateRef(ref.referenceId, 'limitations', e.target.value)
                          }
                          className="cell-textarea w-56"
                        />
                        {!ref.limitations.trim() && (
                          <div className="text-[11px] text-[var(--danger)] mt-0.5">
                            Mandatory field missing
                          </div>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          aria-label={`Delete ${ref.referenceId}`}
                          onClick={() => onDeleteRef(ref.referenceId)}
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

// ── 10_Bench_Assess ──────────────────────────────────────────────────
export function BenchAssessView({
  computed,
  control,
  highlightedAssessmentId,
  onUpdateAssessment,
  onAddAssessment,
  onDeleteAssessment,
  onNavigateReference,
  onOpenCsvImport,
}: {
  computed: ComputedWorkbook;
  control: ControlParams;
  highlightedAssessmentId: string | null;
  onUpdateAssessment: <K extends keyof BenchmarkAssessment>(
    assessmentId: string,
    field: K,
    value: BenchmarkAssessment[K]
  ) => void;
  onAddAssessment: () => void;
  onDeleteAssessment: (assessmentId: string) => void;
  onNavigateReference: (referenceId: string) => void;
  onOpenCsvImport: () => void;
}) {
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');

  const filtered = computed.assessmentRows.filter((row) => {
    if (moduleFilter !== 'ALL' && row.sourceModule !== moduleFilter) return false;
    if (riskFilter !== 'ALL' && row.riskLevel !== riskFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <InsightBlock title="Boundary Control #2 — Consultant Judgment Is Never Automated">
        <strong>Above or below benchmark does not automatically equate to a budget error.</strong> The read-only <strong>Auto Variance Flag</strong> column provides an analytical prompt based on numeric bounds, while <strong>Assessment Result</strong> and <strong>Risk Level</strong> are physically separated manual dropdowns requiring consultant sign-off. Every change here writes back immediately to Sheets 03–07 and the Executive Dashboard.
      </InsightBlock>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter Assessments by Source Module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="cell-select"
          >
            <option value="ALL">All Modules ({computed.assessmentRows.length})</option>
            {REVIEW_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Assessments by Risk Level"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="cell-select"
          >
            <option value="ALL">All Risk Levels</option>
            {RISK_LEVELS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary" onClick={onOpenCsvImport}>
            Bulk CSV Import
          </button>
          <button type="button" className="btn-primary" onClick={onAddAssessment}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Assessment
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="text-[var(--brand)] font-medium">No benchmark assessments match the selected filters.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setModuleFilter('ALL');
              setRiskFilter('ALL');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="table-shell">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th className="sticky-col">Assessment ID</th>
                  <th>Source Module</th>
                  <th>Budget Item ID</th>
                  <th>Review Item</th>
                  <th>Reference ID</th>
                  <th>Ref Topic &amp; Source</th>
                  <th className="num">Actual (Live)</th>
                  <th>Auto Variance Flag</th>
                  <th>Guidance &amp; Applicability</th>
                  <th>Benchmark Assessment (Consultant)</th>
                  <th>Assessment Result (Manual)</th>
                  <th>Risk Level (Manual)</th>
                  <th className="num">Financial Impact ({control.currency})</th>
                  <th>Recommendation</th>
                  <th>Management Action &amp; Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const isHighlighted = highlightedAssessmentId === row.assessmentId;
                  const isAnomaly =
                    !row.refFound ||
                    row.riskLevel === 'High' ||
                    row.assessmentResult === 'Policy Exception';
                  return (
                    <tr
                      key={row.assessmentId}
                      className={`${isAnomaly ? 'anomaly-row' : ''} ${
                        isHighlighted ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
                      }`}
                    >
                      <td className="sticky-col font-semibold text-[var(--brand)] whitespace-nowrap">
                        {row.assessmentId}
                      </td>
                      <td>
                        <select
                          aria-label={`${row.assessmentId} Source Module`}
                          value={row.sourceModule}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'sourceModule',
                              e.target.value as ReviewModuleId
                            )
                          }
                          className="cell-select w-32"
                        >
                          {REVIEW_MODULES.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          aria-label={`${row.assessmentId} Budget Item ID`}
                          value={row.budgetItemId}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            const match = computed.budgetItems.find(
                              (b) => b.budgetItemId === nextId
                            );
                            onUpdateAssessment(row.assessmentId, 'budgetItemId', nextId);
                            if (match) {
                              onUpdateAssessment(row.assessmentId, 'sourceModule', match.sourceModule);
                              onUpdateAssessment(row.assessmentId, 'reviewItem', match.reviewItem);
                            }
                          }}
                          className="cell-select w-24"
                        >
                          {computed.budgetItems.map((bi) => (
                            <option key={bi.budgetItemId} value={bi.budgetItemId}>
                              {bi.budgetItemId}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`${row.assessmentId} Review Item`}
                          value={row.reviewItem}
                          onChange={(e) =>
                            onUpdateAssessment(row.assessmentId, 'reviewItem', e.target.value)
                          }
                          className="cell-input w-44"
                        />
                      </td>
                      <td>
                        <select
                          aria-label={`${row.assessmentId} Reference ID`}
                          value={row.referenceId}
                          onChange={(e) =>
                            onUpdateAssessment(row.assessmentId, 'referenceId', e.target.value)
                          }
                          className="cell-select w-24"
                        >
                          {!row.refFound && (
                            <option value={row.referenceId}>{row.referenceId} (Invalid)</option>
                          )}
                          {computed.referenceRows.map((ref) => (
                            <option key={ref.referenceId} value={ref.referenceId}>
                              {ref.referenceId}
                            </option>
                          ))}
                        </select>
                        {row.refFound && (
                          <div className="mt-1">
                            <button
                              type="button"
                              className="link-btn text-[11px]"
                              onClick={() => onNavigateReference(row.referenceId)}
                            >
                              Sheet 09
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="min-w-[170px] text-[12px]">
                        <div
                          className={
                            row.refFound ? 'text-[var(--brand)] font-medium' : 'text-[var(--danger)] font-semibold'
                          }
                        >
                          {row.refTopicAndSource}
                        </div>
                        {row.refValidityStatus === 'Review Needed' && (
                          <div className="text-[11px] text-[var(--accent)] mt-0.5">
                            Source overdue for validity review
                          </div>
                        )}
                      </td>
                      <td className="num font-semibold text-[var(--accent)] whitespace-nowrap">
                        {row.actualValue !== null && row.actualUnit
                          ? formatMetricByUnit(row.actualValue, row.actualUnit, control.currency)
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`inline-block rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-medium ${
                            row.isAutoOutOfRange
                              ? 'bg-[var(--accent-8)] text-[var(--accent)]'
                              : 'bg-[var(--brand-4)] text-[var(--muted)]'
                          }`}
                        >
                          {row.autoVarianceFlag}
                        </span>
                      </td>
                      <td className="min-w-[220px] text-[12px] space-y-1">
                        <div className="text-[var(--body-text)] leading-snug">{row.refGuidance}</div>
                        {row.refApplicability && (
                          <div className="text-[11px] text-[var(--muted)]">
                            <strong>Scope:</strong> {row.refApplicability}
                          </div>
                        )}
                      </td>
                      <td>
                        <textarea
                          rows={3}
                          aria-label={`${row.assessmentId} Consultant Benchmark Assessment`}
                          value={row.benchmarkAssessment}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'benchmarkAssessment',
                              e.target.value
                            )
                          }
                          className="cell-textarea w-64"
                        />
                      </td>
                      <td className="space-y-1.5">
                        <select
                          aria-label={`${row.assessmentId} Assessment Result`}
                          value={row.assessmentResult}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'assessmentResult',
                              e.target.value as AssessmentResult
                            )
                          }
                          className="cell-select w-40"
                        >
                          {ASSESSMENT_RESULTS.map((res) => (
                            <option key={res} value={res}>
                              {res}
                            </option>
                          ))}
                        </select>
                        <div>
                          <AssessmentResultBadge result={row.assessmentResult} />
                        </div>
                      </td>
                      <td className="space-y-1.5">
                        <select
                          aria-label={`${row.assessmentId} Risk Level`}
                          value={row.riskLevel}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'riskLevel',
                              e.target.value as RiskLevel
                            )
                          }
                          className="cell-select w-28"
                        >
                          {RISK_LEVELS.map((rk) => (
                            <option key={rk} value={rk}>
                              {rk}
                            </option>
                          ))}
                        </select>
                        <div>
                          <RiskLevelBadge risk={row.riskLevel} />
                        </div>
                      </td>
                      <td className="num">
                        <NumberCellInput
                          ariaLabel={`${row.assessmentId} Financial Impact`}
                          value={row.financialImpact}
                          step={5000}
                          widthClass="w-28"
                          onChange={(v) =>
                            onUpdateAssessment(row.assessmentId, 'financialImpact', v)
                          }
                        />
                      </td>
                      <td>
                        <textarea
                          rows={3}
                          aria-label={`${row.assessmentId} Recommendation`}
                          value={row.recommendation}
                          onChange={(e) =>
                            onUpdateAssessment(row.assessmentId, 'recommendation', e.target.value)
                          }
                          className="cell-textarea w-60"
                        />
                      </td>
                      <td className="space-y-1.5">
                        <textarea
                          rows={2}
                          aria-label={`${row.assessmentId} Management Action`}
                          value={row.managementAction}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'managementAction',
                              e.target.value
                            )
                          }
                          className="cell-textarea w-52"
                        />
                        <select
                          aria-label={`${row.assessmentId} Action Status`}
                          value={row.actionStatus}
                          onChange={(e) =>
                            onUpdateAssessment(
                              row.assessmentId,
                              'actionStatus',
                              e.target.value as ManagementActionStatus
                            )
                          }
                          className="cell-select w-52"
                        >
                          {MANAGEMENT_ACTION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          aria-label={`Delete ${row.assessmentId}`}
                          onClick={() => onDeleteAssessment(row.assessmentId)}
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
