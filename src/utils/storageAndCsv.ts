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
  type ManagementActionStatus,
  type ReferenceItem,
  type ReviewCategory,
  type ReviewModuleId,
  type RiskLevel,
  type SourceDeptRow,
  type SourceType,
  type WorkbookState,
} from '../types/workbook';
import { WORKBOOK_SCHEMA_VERSION } from '../data/seedWorkbook';

export const STORAGE_KEY = 'theseus_workshop_hr_budget_audit_v2';
export const STORAGE_META_KEY = 'theseus_workshop_hr_budget_audit_meta_v2';

export interface StoredEnvelope {
  savedAt: string;
  data: WorkbookState;
}

export function loadWorkbookFromStorage(): StoredEnvelope | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const validated = validateBackupPayload(parsed);
    if (!validated.ok) return null;
    const metaRaw = window.localStorage.getItem(STORAGE_META_KEY);
    let savedAt = new Date().toISOString();
    if (metaRaw) {
      const metaParsed = JSON.parse(metaRaw) as { savedAt?: string };
      if (metaParsed.savedAt) savedAt = metaParsed.savedAt;
    }
    return { savedAt, data: validated.data };
  } catch {
    return null;
  }
}

export function saveWorkbookToStorage(state: WorkbookState): string {
  const savedAt = new Date().toISOString();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem(STORAGE_META_KEY, JSON.stringify({ savedAt }));
  } catch {
    // Ignore storage quota exceptions gracefully
  }
  return savedAt;
}

export function clearWorkbookStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(STORAGE_META_KEY);
  } catch {
    // Ignore storage exceptions
  }
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function validateBackupPayload(input: unknown): ValidationResult<WorkbookState> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Backup file must contain a valid JSON object.' };
  }
  const obj = input as Record<string, unknown>;
  // Accept either direct WorkbookState or wrapped { workbook: WorkbookState }
  const candidate = (obj.workbook && typeof obj.workbook === 'object'
    ? obj.workbook
    : obj) as Record<string, unknown>;

  if (!candidate.control || typeof candidate.control !== 'object') {
    return { ok: false, error: 'Missing required "control" parameters section.' };
  }
  if (!Array.isArray(candidate.sourceData)) {
    return { ok: false, error: 'Missing required "sourceData" array for 02_Source_Data.' };
  }
  if (!Array.isArray(candidate.references)) {
    return { ok: false, error: 'Missing required "references" array for 09_Reference_Lib.' };
  }
  if (!Array.isArray(candidate.assessments)) {
    return { ok: false, error: 'Missing required "assessments" array for 10_Bench_Assess.' };
  }

  const ctrl = candidate.control as Record<string, unknown>;
  const numericControlKeys = [
    'fiscalYear',
    'maxVacancyRatePct',
    'meritVarianceTolerancePct',
    'defaultStatutoryRatePct',
    'defaultSupplementalPerFte',
    'allocationToleranceUsd',
    'refExpiryDays',
  ];
  for (const key of numericControlKeys) {
    if (typeof ctrl[key] !== 'number' || !Number.isFinite(ctrl[key])) {
      return { ok: false, error: `Invalid or missing numeric control parameter "${key}".` };
    }
  }
  if (typeof ctrl.currency !== 'string' || !ctrl.currency.trim()) {
    return { ok: false, error: 'Invalid or missing "currency" control parameter.' };
  }

  for (let i = 0; i < candidate.sourceData.length; i++) {
    const row = candidate.sourceData[i] as Record<string, unknown>;
    if (!row || typeof row.department !== 'string' || typeof row.costCenter !== 'string') {
      return { ok: false, error: `Invalid sourceData entry at row ${i + 1}: missing department or costCenter.` };
    }
    if (typeof row.budgetBasePayroll !== 'number' || typeof row.priorFte !== 'number') {
      return { ok: false, error: `Invalid numeric fields in sourceData at row ${i + 1}.` };
    }
  }

  for (let i = 0; i < candidate.references.length; i++) {
    const ref = candidate.references[i] as Record<string, unknown>;
    if (!ref || typeof ref.referenceId !== 'string' || typeof ref.benchmarkTopic !== 'string') {
      return { ok: false, error: `Invalid reference entry at row ${i + 1}: missing referenceId or benchmarkTopic.` };
    }
  }

  for (let i = 0; i < candidate.assessments.length; i++) {
    const asm = candidate.assessments[i] as Record<string, unknown>;
    if (!asm || typeof asm.assessmentId !== 'string' || typeof asm.budgetItemId !== 'string') {
      return { ok: false, error: `Invalid assessment entry at row ${i + 1}: missing assessmentId or budgetItemId.` };
    }
  }

  const normalized: WorkbookState = {
    version: typeof candidate.version === 'string' ? candidate.version : WORKBOOK_SCHEMA_VERSION,
    control: {
      fiscalYear: ctrl.fiscalYear as number,
      currency: ctrl.currency as string,
      maxVacancyRatePct: ctrl.maxVacancyRatePct as number,
      meritVarianceTolerancePct: ctrl.meritVarianceTolerancePct as number,
      defaultStatutoryRatePct: ctrl.defaultStatutoryRatePct as number,
      defaultSupplementalPerFte: ctrl.defaultSupplementalPerFte as number,
      allocationToleranceUsd: ctrl.allocationToleranceUsd as number,
      refExpiryDays: ctrl.refExpiryDays as number,
      asOfDate:
        typeof ctrl.asOfDate === 'string' && ctrl.asOfDate.trim()
          ? ctrl.asOfDate
          : new Date().toISOString().slice(0, 10),
    },
    sourceData: candidate.sourceData as SourceDeptRow[],
    references: candidate.references as ReferenceItem[],
    assessments: candidate.assessments as BenchmarkAssessment[],
  };

  return { ok: true, data: normalized };
}

export function buildBackupFilename(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `HR-Budget-Audit-backup-${yyyy}-${mm}-${dd}.json`;
}

// ── RFC-4180 CSV Parser ──────────────────────────────────────────────
export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const text = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export type CsvImportTarget = '02_Source_Data' | '09_Reference_Lib' | '10_Bench_Assess';

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseRequiredNum(val: string | undefined, fieldLabel: string, rowNum: number): number {
  const cleaned = (val ?? '').replace(/[$,%\s]/g, '');
  if (!cleaned) {
    throw new Error(`Row ${rowNum}: "${fieldLabel}" is required and must be a number.`);
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    throw new Error(`Row ${rowNum}: "${fieldLabel}" has invalid numeric value "${val}".`);
  }
  return num;
}

function parseOptionalNum(val: string | undefined, fieldLabel: string, rowNum: number): number | null {
  const cleaned = (val ?? '').replace(/[$,%\s]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    throw new Error(`Row ${rowNum}: "${fieldLabel}" has invalid numeric value "${val}".`);
  }
  return num;
}

export function parseCsvForTarget(
  target: CsvImportTarget,
  csvText: string,
  validReferenceIds: string[]
): ValidationResult<SourceDeptRow[] | ReferenceItem[] | BenchmarkAssessment[]> {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return { ok: false, error: 'CSV must include a header row and at least one data row.' };
  }

  const headers = matrix[0].map(normalizeHeader);
  const colIndex = (aliases: string[]): number => {
    for (const a of aliases) {
      const idx = headers.indexOf(normalizeHeader(a));
      if (idx !== -1) return idx;
    }
    return -1;
  };
  const cell = (row: string[], aliases: string[]): string => {
    const idx = colIndex(aliases);
    return idx >= 0 && idx < row.length ? row[idx] : '';
  };

  try {
    if (target === '02_Source_Data') {
      const parsed: SourceDeptRow[] = [];
      for (let i = 1; i < matrix.length; i++) {
        const r = matrix[i];
        const rowNum = i + 1;
        const costCenter = cell(r, ['costCenter', 'cost_center', 'Cost Center']);
        const department = cell(r, ['department', 'Department']);
        if (!costCenter || !department) {
          throw new Error(`Row ${rowNum}: "costCenter" and "department" columns are required.`);
        }
        parsed.push({
          deptId: cell(r, ['deptId', 'dept_id']) || `DEPT-${String(i).padStart(2, '0')}`,
          costCenter,
          department,
          allocationDriverPct: parseRequiredNum(cell(r, ['allocationDriverPct', 'allocation_driver_pct', 'driver']), 'allocationDriverPct', rowNum),
          priorFte: parseRequiredNum(cell(r, ['priorFte', 'prior_fte']), 'priorFte', rowNum),
          priorAvgSalary: parseRequiredNum(cell(r, ['priorAvgSalary', 'prior_avg_salary']), 'priorAvgSalary', rowNum),
          priorBonusTotal: parseRequiredNum(cell(r, ['priorBonusTotal', 'prior_bonus_total']), 'priorBonusTotal', rowNum),
          priorBenefitsTotal: parseRequiredNum(cell(r, ['priorBenefitsTotal', 'prior_benefits_total']), 'priorBenefitsTotal', rowNum),
          priorHrOpex: parseRequiredNum(cell(r, ['priorHrOpex', 'prior_hr_opex']), 'priorHrOpex', rowNum),
          budgetOpeningFte: parseRequiredNum(cell(r, ['budgetOpeningFte', 'opening_fte']), 'budgetOpeningFte', rowNum),
          plannedHires: parseRequiredNum(cell(r, ['plannedHires', 'planned_hires']), 'plannedHires', rowNum),
          plannedAttrition: parseRequiredNum(cell(r, ['plannedAttrition', 'planned_attrition']), 'plannedAttrition', rowNum),
          vacancyRatePct: parseRequiredNum(cell(r, ['vacancyRatePct', 'vacancy_rate_pct']), 'vacancyRatePct', rowNum),
          backfillRatioPct: parseRequiredNum(cell(r, ['backfillRatioPct', 'backfill_ratio_pct']), 'backfillRatioPct', rowNum),
          budgetBasePayroll: parseRequiredNum(cell(r, ['budgetBasePayroll', 'budget_base_payroll']), 'budgetBasePayroll', rowNum),
          meritIncreasePct: parseRequiredNum(cell(r, ['meritIncreasePct', 'merit_increase_pct']), 'meritIncreasePct', rowNum),
          promotionAdjPct: parseRequiredNum(cell(r, ['promotionAdjPct', 'promotion_adj_pct']), 'promotionAdjPct', rowNum),
          bonusTargetPct: parseRequiredNum(cell(r, ['bonusTargetPct', 'bonus_target_pct']), 'bonusTargetPct', rowNum),
          statutoryRatePct: parseRequiredNum(cell(r, ['statutoryRatePct', 'statutory_rate_pct']), 'statutoryRatePct', rowNum),
          supplementalPerFte: parseRequiredNum(cell(r, ['supplementalPerFte', 'supplemental_per_fte']), 'supplementalPerFte', rowNum),
          recruitingSpend: parseRequiredNum(cell(r, ['recruitingSpend', 'recruiting_spend']), 'recruitingSpend', rowNum),
          trainingSpend: parseRequiredNum(cell(r, ['trainingSpend', 'training_spend']), 'trainingSpend', rowNum),
          employeeServicesSpend: parseRequiredNum(cell(r, ['employeeServicesSpend', 'employee_services_spend']), 'employeeServicesSpend', rowNum),
          hrOutsourcingSpend: parseRequiredNum(cell(r, ['hrOutsourcingSpend', 'hr_outsourcing_spend']), 'hrOutsourcingSpend', rowNum),
          glReportedHrBudget: parseRequiredNum(cell(r, ['glReportedHrBudget', 'gl_reported_hr_budget']), 'glReportedHrBudget', rowNum),
        });
      }
      return { ok: true, data: parsed };
    }

    if (target === '09_Reference_Lib') {
      const parsed: ReferenceItem[] = [];
      for (let i = 1; i < matrix.length; i++) {
        const r = matrix[i];
        const rowNum = i + 1;
        const referenceId = cell(r, ['referenceId', 'Reference ID', 'reference_id']);
        const benchmarkTopic = cell(r, ['benchmarkTopic', 'Benchmark Topic', 'topic']);
        const referenceSource = cell(r, ['referenceSource', 'Reference Source', 'source']);
        if (!referenceId || !benchmarkTopic || !referenceSource) {
          throw new Error(`Row ${rowNum}: Reference ID, Benchmark Topic, and Reference Source are required.`);
        }
        const rawCat = cell(r, ['reviewCategory', 'Review Category', 'category']);
        const reviewCategory = (REVIEW_CATEGORIES.find((c) => c.toLowerCase() === rawCat.toLowerCase()) ??
          'Workforce') as ReviewCategory;
        const rawSourceType = cell(r, ['sourceType', 'Source Type']);
        const sourceType = (SOURCE_TYPES.find((s) => s.toLowerCase() === rawSourceType.toLowerCase()) ??
          'Industry Research') as SourceType;
        const rawUnit = cell(r, ['unit', 'Unit']);
        const unit = (BENCHMARK_UNITS.find((u) => u.toLowerCase() === rawUnit.toLowerCase()) ??
          'Qualitative') as BenchmarkUnit;

        parsed.push({
          referenceId,
          reviewCategory,
          benchmarkTopic,
          referenceSource,
          sourceType,
          benchmarkGuidance: cell(r, ['benchmarkGuidance', 'Benchmark / Guidance', 'guidance']),
          refMin: parseOptionalNum(cell(r, ['refMin', 'Ref_Min']), 'Ref_Min', rowNum),
          refMax: parseOptionalNum(cell(r, ['refMax', 'Ref_Max']), 'Ref_Max', rowNum),
          unit,
          applicability: cell(r, ['applicability', 'Applicability']),
          effectiveDate: cell(r, ['effectiveDate', 'Effective Date']),
          sourceUrl: cell(r, ['sourceUrl', 'Source URL']),
          limitations: cell(r, ['limitations', 'Limitations']),
        });
      }
      return { ok: true, data: parsed };
    }

    // 10_Bench_Assess
    const parsed: BenchmarkAssessment[] = [];
    for (let i = 1; i < matrix.length; i++) {
      const r = matrix[i];
      const rowNum = i + 1;
      const assessmentId = cell(r, ['assessmentId', 'Assessment ID']);
      const budgetItemId = cell(r, ['budgetItemId', 'Budget Item ID']);
      const referenceId = cell(r, ['referenceId', 'Reference ID']);
      if (!assessmentId || !budgetItemId || !referenceId) {
        throw new Error(`Row ${rowNum}: Assessment ID, Budget Item ID, and Reference ID are required.`);
      }
      if (validReferenceIds.length > 0 && !validReferenceIds.includes(referenceId)) {
        throw new Error(
          `Row ${rowNum}: Reference ID "${referenceId}" does not exist in 09_Reference_Lib.`
        );
      }
      const rawMod = cell(r, ['sourceModule', 'Source Module']);
      const sourceModule = (REVIEW_MODULES.find((m) => m.toLowerCase() === rawMod.toLowerCase()) ??
        '04_Comp_Benefits') as ReviewModuleId;
      const rawResult = cell(r, ['assessmentResult', 'Assessment Result']);
      const assessmentResult = ASSESSMENT_RESULTS.find(
        (res) => res.toLowerCase() === rawResult.toLowerCase()
      ) as AssessmentResult | undefined;
      if (!assessmentResult) {
        throw new Error(
          `Row ${rowNum}: Invalid Assessment Result "${rawResult}". Allowed: ${ASSESSMENT_RESULTS.join(', ')}.`
        );
      }
      const rawRisk = cell(r, ['riskLevel', 'Risk Level']);
      const riskLevel = (RISK_LEVELS.find((rk) => rk.toLowerCase() === rawRisk.toLowerCase()) ??
        'Medium') as RiskLevel;
      const rawStatus = cell(r, ['actionStatus', 'Action Status']);
      const actionStatus = (MANAGEMENT_ACTION_STATUSES.find(
        (st) => st.toLowerCase() === rawStatus.toLowerCase()
      ) ?? 'Open') as ManagementActionStatus;

      parsed.push({
        assessmentId,
        sourceModule,
        budgetItemId,
        reviewItem: cell(r, ['reviewItem', 'Review Item']) || budgetItemId,
        referenceId,
        benchmarkAssessment: cell(r, ['benchmarkAssessment', 'Benchmark Assessment']),
        assessmentResult,
        riskLevel,
        financialImpact: parseOptionalNum(cell(r, ['financialImpact', 'Financial Impact']), 'Financial Impact', rowNum) ?? 0,
        recommendation: cell(r, ['recommendation', 'Recommendation']),
        managementAction: cell(r, ['managementAction', 'Management Action']),
        actionStatus,
      });
    }
    return { ok: true, data: parsed };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse CSV content.',
    };
  }
}

export function getCsvTemplate(target: CsvImportTarget): string {
  if (target === '02_Source_Data') {
    return [
      'deptId,costCenter,department,allocationDriverPct,priorFte,priorAvgSalary,priorBonusTotal,priorBenefitsTotal,priorHrOpex,budgetOpeningFte,plannedHires,plannedAttrition,vacancyRatePct,backfillRatioPct,budgetBasePayroll,meritIncreasePct,promotionAdjPct,bonusTargetPct,statutoryRatePct,supplementalPerFte,recruitingSpend,trainingSpend,employeeServicesSpend,hrOutsourcingSpend,glReportedHrBudget',
      'DEPT-06,CC-600,Customer Success,10,15,96000,144000,329400,85000,15,4,1,5.0,80,1814400,4.0,1.0,10.0,18.5,4200,26000,32400,21000,14000,2500504',
    ].join('\n');
  }
  if (target === '09_Reference_Lib') {
    return [
      'referenceId,reviewCategory,benchmarkTopic,referenceSource,sourceType,benchmarkGuidance,refMin,refMax,unit,applicability,effectiveDate,sourceUrl,limitations',
      'REF-011,Workforce,Annual Voluntary Attrition Target,Mercer Global Turnover Report 2026,Industry Research,Healthy voluntary attrition spans 8.0% to 13.0% for mid-market technology firms.,8.0,13.0,%,North America salaried workforce,2026-03-01,https://internal-kb.theseusworkshop.local/hr/ref-011,Excludes seasonal hourly staff.',
    ].join('\n');
  }
  return [
    'assessmentId,sourceModule,budgetItemId,reviewItem,referenceId,benchmarkAssessment,assessmentResult,riskLevel,financialImpact,recommendation,managementAction,actionStatus',
    'ASM-010,03_Workforce_Val,WF-002,Portfolio Vacancy / Slippage Factor,REF-007,Blended vacancy assumption of 6.1% falls within the 4.0%-7.5% historical band.,Within Benchmark,Low,0,Maintain assumption and track monthly requisition velocity.,CFO sign-off,Approved',
  ].join('\n');
}
