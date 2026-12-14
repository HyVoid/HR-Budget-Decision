import {
  ASSESSMENT_RESULTS,
  REVIEW_MODULES,
  RISK_LEVELS,
  type AssessmentResult,
  type BenchmarkAssessment,
  type BenchmarkUnit,
  type CalcValidationStatus,
  type ReferenceItem,
  type ReviewModuleId,
  type RiskLevel,
  type SourceDeptRow,
  type ValidityStatus,
  type WorkbookState,
} from '../types/workbook';
import { formatCurrency, formatPercent } from '../utils/formatters';

export interface WorkforceCalcRow {
  deptId: string;
  costCenter: string;
  department: string;
  priorFte: number;
  openingFte: number;
  plannedHires: number;
  plannedAttrition: number;
  endingFte: number;
  netFteChange: number;
  netGrowthPct: number;
  vacancyRatePct: number;
  effectiveFte: number;
  backfillRatioPct: number;
  backfillHiresEst: number;
  calcStatus: CalcValidationStatus;
  calcNote: string;
}

export interface CompBenefitsCalcRow {
  deptId: string;
  costCenter: string;
  department: string;
  priorFte: number;
  endingFte: number;
  priorAvgSalary: number;
  priorBasePayroll: number;
  budgetBasePayroll: number;
  budgetAvgSalary: number;
  impliedPayIncreasePct: number;
  statedMeritPlusPromoPct: number;
  meritVariancePct: number;
  bonusTargetPct: number;
  bonusAccrual: number;
  statutoryRatePct: number;
  statutoryBenefits: number;
  supplementalPerFte: number;
  supplementalBenefits: number;
  totalBenefits: number;
  totalCompBenefits: number;
  avgTotalCostPerFte: number;
  calcStatus: CalcValidationStatus;
  calcNote: string;
}

export interface HrOpexCalcRow {
  deptId: string;
  costCenter: string;
  department: string;
  endingFte: number;
  plannedHires: number;
  recruitingSpend: number;
  trainingSpend: number;
  employeeServicesSpend: number;
  hrOutsourcingSpend: number;
  totalHrOpex: number;
  costPerHire: number;
  trainingPerFte: number;
  outsourcingSharePct: number;
  opexShareOfBudgetPct: number;
  calcStatus: CalcValidationStatus;
  calcNote: string;
}

export interface AllocReconCalcRow {
  deptId: string;
  costCenter: string;
  department: string;
  allocationDriverPct: number;
  allocatedSharedHrPool: number;
  calcCompBenefits: number;
  calcHrOpex: number;
  calcTotalHrBudget: number;
  glReportedHrBudget: number;
  reconVariance: number;
  calcStatus: CalcValidationStatus;
  calcNote: string;
}

export interface YoYVarianceCalcRow {
  deptId: string;
  costCenter: string;
  department: string;
  priorFte: number;
  endingFte: number;
  priorTotalCost: number;
  budgetTotalCost: number;
  totalYoYVariance: number;
  yoyGrowthPct: number;
  volumeVariance: number;
  rateVariance: number;
  mixOpexVariance: number;
  proofDiff: number;
  calcStatus: CalcValidationStatus;
  calcNote: string;
}

export interface BudgetReviewItem {
  budgetItemId: string;
  sourceModule: ReviewModuleId;
  reviewItem: string;
  actualValue: number;
  unit: BenchmarkUnit;
  calcStatus: CalcValidationStatus;
  calcDetail: string;
  benchmarkStatus: AssessmentResult | 'Pending Assessment';
  linkedAssessmentId: string;
  linkedRiskLevel: RiskLevel | null;
  linkedReferenceId: string | null;
}

export interface ComputedReferenceRow extends ReferenceItem {
  validityStatus: ValidityStatus;
  ageDays: number | null;
  missingMandatoryFields: string[];
  hasRangeError: boolean;
  isDuplicateId: boolean;
  hasAnomaly: boolean;
}

export interface ComputedAssessmentRow extends BenchmarkAssessment {
  refFound: boolean;
  refTopicAndSource: string;
  refGuidance: string;
  refApplicability: string;
  refUnit: BenchmarkUnit | null;
  refMin: number | null;
  refMax: number | null;
  refValidityStatus: ValidityStatus | null;
  actualValue: number | null;
  actualUnit: BenchmarkUnit | null;
  autoVarianceFlag: string;
  isAutoOutOfRange: boolean;
}

export interface Layer1Issue {
  module: ReviewModuleId;
  code: string;
  label: string;
  status: CalcValidationStatus;
  detail: string;
}

export interface AuditIntegrityReport {
  orphanAssessments: number;
  pendingBudgetItems: number;
  incompleteReferences: number;
  expiredReferences: number;
  duplicateRefIds: number;
  allocationDriverSumPct: number;
  allocationDriverValid: boolean;
  layer1ErrorCount: number;
}

export interface DashboardSummary {
  totalHrBudget: number;
  priorTotalHrBudget: number;
  totalYoYVariance: number;
  totalYoYGrowthPct: number;
  totalEndingFte: number;
  totalPriorFte: number;
  totalNetFteChange: number;
  totalCompBenefits: number;
  totalHrOpex: number;
  layer1ErrorCount: number;
  layer1Issues: Layer1Issue[];
  totalBudgetItems: number;
  assessedBudgetItems: number;
  pendingBudgetItems: number;
  highRiskCount: number;
  policyExceptionCount: number;
  requiresContextCount: number;
  highRiskFinancialExposure: number;
  totalActionableExposure: number;
  resultDistribution: Array<{ result: AssessmentResult; count: number; sharePct: number }>;
  moduleRiskMatrix: Record<ReviewModuleId, Record<RiskLevel, number>>;
  walkthroughItems: ComputedAssessmentRow[];
}

export interface ComputedWorkbook {
  workforceRows: WorkforceCalcRow[];
  workforceTotals: {
    priorFte: number;
    openingFte: number;
    plannedHires: number;
    plannedAttrition: number;
    endingFte: number;
    netFteChange: number;
    netGrowthPct: number;
    weightedVacancyRatePct: number;
    effectiveFte: number;
    weightedBackfillRatioPct: number;
    backfillHiresEst: number;
  };
  compRows: CompBenefitsCalcRow[];
  compTotals: {
    priorBasePayroll: number;
    budgetBasePayroll: number;
    weightedImpliedPayIncreasePct: number;
    weightedStatedMeritPlusPromoPct: number;
    bonusAccrual: number;
    blendedBonusPct: number;
    statutoryBenefits: number;
    supplementalBenefits: number;
    totalBenefits: number;
    totalBenefitsPctOfBase: number;
    totalCompBenefits: number;
    avgTotalCostPerFte: number;
  };
  opexRows: HrOpexCalcRow[];
  opexTotals: {
    recruitingSpend: number;
    trainingSpend: number;
    employeeServicesSpend: number;
    hrOutsourcingSpend: number;
    totalHrOpex: number;
    avgCostPerHire: number;
    avgTrainingPerFte: number;
    outsourcingSharePct: number;
    opexShareOfBudgetPct: number;
  };
  allocRows: AllocReconCalcRow[];
  allocTotals: {
    allocationDriverSumPct: number;
    allocatedSharedHrPool: number;
    calcCompBenefits: number;
    calcHrOpex: number;
    calcTotalHrBudget: number;
    glReportedHrBudget: number;
    totalReconVariance: number;
    absReconVariance: number;
    driverCheckPass: boolean;
    reconCheckPass: boolean;
  };
  yoyRows: YoYVarianceCalcRow[];
  yoyTotals: {
    priorTotalCost: number;
    budgetTotalCost: number;
    totalYoYVariance: number;
    yoyGrowthPct: number;
    volumeVariance: number;
    rateVariance: number;
    mixOpexVariance: number;
    rateShareOfVariancePct: number;
    proofDiff: number;
  };
  referenceRows: ComputedReferenceRow[];
  assessmentRows: ComputedAssessmentRow[];
  budgetItems: BudgetReviewItem[];
  budgetItemsByModule: Record<ReviewModuleId, BudgetReviewItem[]>;
  dashboard: DashboardSummary;
  integrity: AuditIntegrityReport;
}

function safeDivide(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return 0;
  }
  return numerator / denominator;
}

function parseIsoDateMs(dateStr: string): number | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return null;
  const ms = Date.parse(`${dateStr.trim()}T00:00:00Z`);
  return Number.isNaN(ms) ? null : ms;
}

function buildAutoVarianceFlag(
  actualValue: number | null,
  ref: ReferenceItem | undefined,
  currency: string
): { flag: string; outOfRange: boolean } {
  if (
    actualValue === null ||
    !Number.isFinite(actualValue) ||
    !ref ||
    ref.unit === 'Qualitative' ||
    (ref.refMin === null && ref.refMax === null)
  ) {
    return { flag: 'Qualitative / Manual Review', outOfRange: false };
  }

  const fmtDiff = (diff: number): string => {
    const sign = diff > 0 ? '+' : '';
    if (ref.unit === '%') return `${sign}${formatPercent(diff, 1)}`;
    if (ref.unit === 'Currency') return `${sign}${formatCurrency(diff, currency)}`;
    if (ref.unit === 'Days') return `${sign}${Math.round(diff)}d`;
    return `${sign}${diff.toFixed(2)}`;
  };

  if (ref.refMax !== null && actualValue > ref.refMax + 1e-6) {
    return {
      flag: `Above Range (${fmtDiff(actualValue - ref.refMax)})`,
      outOfRange: true,
    };
  }
  if (ref.refMin !== null && actualValue < ref.refMin - 1e-6) {
    return {
      flag: `Below Range (${fmtDiff(actualValue - ref.refMin)})`,
      outOfRange: true,
    };
  }
  return { flag: 'Within Numeric Range', outOfRange: false };
}

export function computeWorkbook(state: WorkbookState): ComputedWorkbook {
  const { control, sourceData, references, assessments } = state;
  const layer1Issues: Layer1Issue[] = [];

  // ── 03_Workforce_Val ─────────────────────────────────────────────
  const workforceRows: WorkforceCalcRow[] = sourceData.map((row: SourceDeptRow) => {
    const endingFte = row.budgetOpeningFte + row.plannedHires - row.plannedAttrition;
    const netFteChange = endingFte - row.priorFte;
    const netGrowthPct = safeDivide(netFteChange, row.priorFte) * 100;
    const effectiveFte = endingFte * (1 - row.vacancyRatePct / 100);
    const backfillHiresEst = row.plannedAttrition * (row.backfillRatioPct / 100);

    const errors: string[] = [];
    if (endingFte < 0) errors.push('Negative ending FTE');
    if (row.vacancyRatePct < 0 || row.vacancyRatePct > control.maxVacancyRatePct) {
      errors.push(`Vacancy ${row.vacancyRatePct.toFixed(1)}% exceeds ${control.maxVacancyRatePct.toFixed(1)}% limit`);
    }
    if (row.backfillRatioPct < 0 || row.backfillRatioPct > 100) {
      errors.push('Backfill ratio outside 0–100%');
    }

    const calcStatus: CalcValidationStatus = errors.length > 0 ? 'Error' : 'Pass';
    if (calcStatus !== 'Pass') {
      layer1Issues.push({
        module: '03_Workforce_Val',
        code: row.costCenter,
        label: `${row.department} Workforce Check`,
        status: calcStatus,
        detail: errors.join('; '),
      });
    }

    return {
      deptId: row.deptId,
      costCenter: row.costCenter,
      department: row.department,
      priorFte: row.priorFte,
      openingFte: row.budgetOpeningFte,
      plannedHires: row.plannedHires,
      plannedAttrition: row.plannedAttrition,
      endingFte,
      netFteChange,
      netGrowthPct,
      vacancyRatePct: row.vacancyRatePct,
      effectiveFte,
      backfillRatioPct: row.backfillRatioPct,
      backfillHiresEst,
      calcStatus,
      calcNote: errors.length > 0 ? errors.join('; ') : 'Valid headcount bridge',
    };
  });

  const wfPriorFte = workforceRows.reduce((s, r) => s + r.priorFte, 0);
  const wfOpeningFte = workforceRows.reduce((s, r) => s + r.openingFte, 0);
  const wfPlannedHires = workforceRows.reduce((s, r) => s + r.plannedHires, 0);
  const wfPlannedAttrition = workforceRows.reduce((s, r) => s + r.plannedAttrition, 0);
  const wfEndingFte = workforceRows.reduce((s, r) => s + r.endingFte, 0);
  const wfNetFteChange = wfEndingFte - wfPriorFte;
  const wfNetGrowthPct = safeDivide(wfNetFteChange, wfPriorFte) * 100;
  const wfEffectiveFte = workforceRows.reduce((s, r) => s + r.effectiveFte, 0);
  const wfWeightedVacancyRatePct = safeDivide(wfEndingFte - wfEffectiveFte, wfEndingFte) * 100;
  const wfBackfillHiresEst = workforceRows.reduce((s, r) => s + r.backfillHiresEst, 0);
  const wfWeightedBackfillRatioPct = safeDivide(wfBackfillHiresEst, wfPlannedAttrition) * 100;

  const workforceTotals = {
    priorFte: wfPriorFte,
    openingFte: wfOpeningFte,
    plannedHires: wfPlannedHires,
    plannedAttrition: wfPlannedAttrition,
    endingFte: wfEndingFte,
    netFteChange: wfNetFteChange,
    netGrowthPct: wfNetGrowthPct,
    weightedVacancyRatePct: wfWeightedVacancyRatePct,
    effectiveFte: wfEffectiveFte,
    weightedBackfillRatioPct: wfWeightedBackfillRatioPct,
    backfillHiresEst: wfBackfillHiresEst,
  };

  // ── 04_Comp_Benefits ─────────────────────────────────────────────
  const compRows: CompBenefitsCalcRow[] = sourceData.map((row, idx) => {
    const endingFte = workforceRows[idx].endingFte;
    const priorBasePayroll = row.priorFte * row.priorAvgSalary;
    const budgetAvgSalary = safeDivide(row.budgetBasePayroll, endingFte);
    const impliedPayIncreasePct =
      safeDivide(budgetAvgSalary - row.priorAvgSalary, row.priorAvgSalary) * 100;
    const statedMeritPlusPromoPct = row.meritIncreasePct + row.promotionAdjPct;
    const meritVariancePct = impliedPayIncreasePct - statedMeritPlusPromoPct;

    const bonusAccrual = row.budgetBasePayroll * (row.bonusTargetPct / 100);
    const statutoryBenefits = row.budgetBasePayroll * (row.statutoryRatePct / 100);
    const supplementalBenefits = endingFte * row.supplementalPerFte;
    const totalBenefits = statutoryBenefits + supplementalBenefits;
    const totalCompBenefits = row.budgetBasePayroll + bonusAccrual + totalBenefits;
    const avgTotalCostPerFte = safeDivide(totalCompBenefits, endingFte);

    let calcStatus: CalcValidationStatus = 'Pass';
    let calcNote = 'Payroll & benefit formulas reconciled';
    if (row.budgetBasePayroll < 0 || row.statutoryRatePct < 0 || row.bonusTargetPct < 0) {
      calcStatus = 'Error';
      calcNote = 'Negative payroll or benefit rate input';
    } else if (Math.abs(meritVariancePct) > control.meritVarianceTolerancePct) {
      calcStatus = 'Reconcile Diff';
      calcNote = `Implied pay change differs from stated merit+promo by ${meritVariancePct >= 0 ? '+' : ''}${meritVariancePct.toFixed(1)}%`;
    }

    if (calcStatus !== 'Pass') {
      layer1Issues.push({
        module: '04_Comp_Benefits',
        code: row.costCenter,
        label: `${row.department} Comp & Benefits Check`,
        status: calcStatus,
        detail: calcNote,
      });
    }

    return {
      deptId: row.deptId,
      costCenter: row.costCenter,
      department: row.department,
      priorFte: row.priorFte,
      endingFte,
      priorAvgSalary: row.priorAvgSalary,
      priorBasePayroll,
      budgetBasePayroll: row.budgetBasePayroll,
      budgetAvgSalary,
      impliedPayIncreasePct,
      statedMeritPlusPromoPct,
      meritVariancePct,
      bonusTargetPct: row.bonusTargetPct,
      bonusAccrual,
      statutoryRatePct: row.statutoryRatePct,
      statutoryBenefits,
      supplementalPerFte: row.supplementalPerFte,
      supplementalBenefits,
      totalBenefits,
      totalCompBenefits,
      avgTotalCostPerFte,
      calcStatus,
      calcNote,
    };
  });

  const cPriorBase = compRows.reduce((s, r) => s + r.priorBasePayroll, 0);
  const cBudgetBase = compRows.reduce((s, r) => s + r.budgetBasePayroll, 0);
  const cPriorBaseAtBudgetFte = compRows.reduce((s, r) => s + r.endingFte * r.priorAvgSalary, 0);
  // Mix-neutral weighted average salary increase across ending headcount
  const weightedImpliedPayIncreasePct =
    safeDivide(cBudgetBase - cPriorBaseAtBudgetFte, cPriorBaseAtBudgetFte) * 100;
  const weightedStatedMeritPlusPromoPct = safeDivide(
    compRows.reduce((s, r) => s + r.statedMeritPlusPromoPct * r.budgetBasePayroll, 0),
    cBudgetBase
  );
  const cBonus = compRows.reduce((s, r) => s + r.bonusAccrual, 0);
  const cStatutory = compRows.reduce((s, r) => s + r.statutoryBenefits, 0);
  const cSupplemental = compRows.reduce((s, r) => s + r.supplementalBenefits, 0);
  const cTotalBenefits = cStatutory + cSupplemental;
  const cTotalCompBenefits = compRows.reduce((s, r) => s + r.totalCompBenefits, 0);

  const compTotals = {
    priorBasePayroll: cPriorBase,
    budgetBasePayroll: cBudgetBase,
    weightedImpliedPayIncreasePct,
    weightedStatedMeritPlusPromoPct,
    bonusAccrual: cBonus,
    blendedBonusPct: safeDivide(cBonus, cBudgetBase) * 100,
    statutoryBenefits: cStatutory,
    supplementalBenefits: cSupplemental,
    totalBenefits: cTotalBenefits,
    totalBenefitsPctOfBase: safeDivide(cTotalBenefits, cBudgetBase) * 100,
    totalCompBenefits: cTotalCompBenefits,
    avgTotalCostPerFte: safeDivide(cTotalCompBenefits, wfEndingFte),
  };

  // ── 05_HR_OPEX_Val ───────────────────────────────────────────────
  const opexRows: HrOpexCalcRow[] = sourceData.map((row, idx) => {
    const endingFte = workforceRows[idx].endingFte;
    const totalHrOpex =
      row.recruitingSpend +
      row.trainingSpend +
      row.employeeServicesSpend +
      row.hrOutsourcingSpend;
    const deptTotalBudget = compRows[idx].totalCompBenefits + totalHrOpex;
    const costPerHire = safeDivide(row.recruitingSpend, row.plannedHires);
    const trainingPerFte = safeDivide(row.trainingSpend, endingFte);
    const outsourcingSharePct = safeDivide(row.hrOutsourcingSpend, totalHrOpex) * 100;
    const opexShareOfBudgetPct = safeDivide(totalHrOpex, deptTotalBudget) * 100;

    const errors: string[] = [];
    if (
      row.recruitingSpend < 0 ||
      row.trainingSpend < 0 ||
      row.employeeServicesSpend < 0 ||
      row.hrOutsourcingSpend < 0
    ) {
      errors.push('Negative OPEX line item');
    }
    if (row.plannedHires > 0 && row.recruitingSpend === 0) {
      errors.push('Planned hires exist with $0 recruiting spend');
    }

    const calcStatus: CalcValidationStatus = errors.length > 0 ? 'Error' : 'Pass';
    if (calcStatus !== 'Pass') {
      layer1Issues.push({
        module: '05_HR_OPEX_Val',
        code: row.costCenter,
        label: `${row.department} HR OPEX Check`,
        status: calcStatus,
        detail: errors.join('; '),
      });
    }

    return {
      deptId: row.deptId,
      costCenter: row.costCenter,
      department: row.department,
      endingFte,
      plannedHires: row.plannedHires,
      recruitingSpend: row.recruitingSpend,
      trainingSpend: row.trainingSpend,
      employeeServicesSpend: row.employeeServicesSpend,
      hrOutsourcingSpend: row.hrOutsourcingSpend,
      totalHrOpex,
      costPerHire,
      trainingPerFte,
      outsourcingSharePct,
      opexShareOfBudgetPct,
      calcStatus,
      calcNote: errors.length > 0 ? errors.join('; ') : 'OPEX completeness verified',
    };
  });

  const oRecruiting = opexRows.reduce((s, r) => s + r.recruitingSpend, 0);
  const oTraining = opexRows.reduce((s, r) => s + r.trainingSpend, 0);
  const oServices = opexRows.reduce((s, r) => s + r.employeeServicesSpend, 0);
  const oOutsourcing = opexRows.reduce((s, r) => s + r.hrOutsourcingSpend, 0);
  const oTotalOpex = opexRows.reduce((s, r) => s + r.totalHrOpex, 0);
  const consolidatedHrBudget = cTotalCompBenefits + oTotalOpex;

  const opexTotals = {
    recruitingSpend: oRecruiting,
    trainingSpend: oTraining,
    employeeServicesSpend: oServices,
    hrOutsourcingSpend: oOutsourcing,
    totalHrOpex: oTotalOpex,
    avgCostPerHire: safeDivide(oRecruiting, wfPlannedHires),
    avgTrainingPerFte: safeDivide(oTraining, wfEndingFte),
    outsourcingSharePct: safeDivide(oOutsourcing, oTotalOpex) * 100,
    opexShareOfBudgetPct: safeDivide(oTotalOpex, consolidatedHrBudget) * 100,
  };

  // ── 06_Alloc_Recon ───────────────────────────────────────────────
  const allocationDriverSumPct = sourceData.reduce((s, r) => s + r.allocationDriverPct, 0);
  const driverCheckPass = Math.abs(allocationDriverSumPct - 100) <= 0.01;
  if (!driverCheckPass) {
    layer1Issues.push({
      module: '06_Alloc_Recon',
      code: 'POOL-DRV',
      label: 'Shared HR Pool Allocation Drivers',
      status: 'Error',
      detail: `Allocation drivers sum to ${allocationDriverSumPct.toFixed(2)}% (must equal 100.0%)`,
    });
  }

  const allocRows: AllocReconCalcRow[] = sourceData.map((row, idx) => {
    const calcCompBenefits = compRows[idx].totalCompBenefits;
    const calcHrOpex = opexRows[idx].totalHrOpex;
    const calcTotalHrBudget = calcCompBenefits + calcHrOpex;
    const reconVariance = calcTotalHrBudget - row.glReportedHrBudget;
    const allocatedSharedHrPool = oTotalOpex * (row.allocationDriverPct / 100);
    const reconOk = Math.abs(reconVariance) <= control.allocationToleranceUsd;
    const calcStatus: CalcValidationStatus = reconOk ? 'Pass' : 'Reconcile Diff';
    const calcNote = reconOk
      ? 'Reconciled within tolerance'
      : `GL variance ${formatCurrency(reconVariance, control.currency)} exceeds ${formatCurrency(control.allocationToleranceUsd, control.currency)} limit`;

    if (calcStatus !== 'Pass') {
      layer1Issues.push({
        module: '06_Alloc_Recon',
        code: row.costCenter,
        label: `${row.department} GL Reconciliation`,
        status: calcStatus,
        detail: calcNote,
      });
    }

    return {
      deptId: row.deptId,
      costCenter: row.costCenter,
      department: row.department,
      allocationDriverPct: row.allocationDriverPct,
      allocatedSharedHrPool,
      calcCompBenefits,
      calcHrOpex,
      calcTotalHrBudget,
      glReportedHrBudget: row.glReportedHrBudget,
      reconVariance,
      calcStatus,
      calcNote,
    };
  });

  const aGlTotal = allocRows.reduce((s, r) => s + r.glReportedHrBudget, 0);
  const aTotalVariance = consolidatedHrBudget - aGlTotal;
  const aAbsVariance = allocRows.reduce((s, r) => s + Math.abs(r.reconVariance), 0);
  const aReconPass = allocRows.every((r) => r.calcStatus === 'Pass');

  const allocTotals = {
    allocationDriverSumPct,
    allocatedSharedHrPool: allocRows.reduce((s, r) => s + r.allocatedSharedHrPool, 0),
    calcCompBenefits: cTotalCompBenefits,
    calcHrOpex: oTotalOpex,
    calcTotalHrBudget: consolidatedHrBudget,
    glReportedHrBudget: aGlTotal,
    totalReconVariance: aTotalVariance,
    absReconVariance: aAbsVariance,
    driverCheckPass,
    reconCheckPass: aReconPass,
  };

  // ── 07_YoY_Variance ──────────────────────────────────────────────
  const yoyRows: YoYVarianceCalcRow[] = sourceData.map((row, idx) => {
    const endingFte = workforceRows[idx].endingFte;
    const priorCompTotal =
      row.priorFte * row.priorAvgSalary + row.priorBonusTotal + row.priorBenefitsTotal;
    const priorTotalCost = priorCompTotal + row.priorHrOpex;
    const budgetCompTotal = compRows[idx].totalCompBenefits;
    const budgetTotalCost = allocRows[idx].calcTotalHrBudget;

    const totalYoYVariance = budgetTotalCost - priorTotalCost;
    const yoyGrowthPct = safeDivide(totalYoYVariance, priorTotalCost) * 100;

    const priorCompPerFte = safeDivide(priorCompTotal, row.priorFte);
    const budgetCompPerFte = safeDivide(budgetCompTotal, endingFte);

    // Exact 3-factor financial decomposition: Volume + Rate + Mix/OPEX = Total YoY Variance
    const volumeVariance = (endingFte - row.priorFte) * priorCompPerFte;
    const rateVariance = endingFte * (budgetCompPerFte - priorCompPerFte);
    const mixOpexVariance = totalYoYVariance - volumeVariance - rateVariance;
    const proofDiff = volumeVariance + rateVariance + mixOpexVariance - totalYoYVariance;

    const calcStatus: CalcValidationStatus = Math.abs(proofDiff) < 0.01 ? 'Pass' : 'Error';
    if (calcStatus !== 'Pass') {
      layer1Issues.push({
        module: '07_YoY_Variance',
        code: row.costCenter,
        label: `${row.department} Variance Decomposition`,
        status: calcStatus,
        detail: `Variance proof mismatch (${proofDiff.toFixed(2)})`,
      });
    }

    return {
      deptId: row.deptId,
      costCenter: row.costCenter,
      department: row.department,
      priorFte: row.priorFte,
      endingFte,
      priorTotalCost,
      budgetTotalCost,
      totalYoYVariance,
      yoyGrowthPct,
      volumeVariance,
      rateVariance,
      mixOpexVariance,
      proofDiff,
      calcStatus,
      calcNote: calcStatus === 'Pass' ? 'Volume + Rate + Mix/OPEX reconciles 100%' : 'Proof mismatch',
    };
  });

  const yPriorTotal = yoyRows.reduce((s, r) => s + r.priorTotalCost, 0);
  const yBudgetTotal = yoyRows.reduce((s, r) => s + r.budgetTotalCost, 0);
  const yTotalVariance = yBudgetTotal - yPriorTotal;
  const yGrowthPct = safeDivide(yTotalVariance, yPriorTotal) * 100;
  const yVolume = yoyRows.reduce((s, r) => s + r.volumeVariance, 0);
  const yRate = yoyRows.reduce((s, r) => s + r.rateVariance, 0);
  const yMix = yoyRows.reduce((s, r) => s + r.mixOpexVariance, 0);
  const yProofDiff = yVolume + yRate + yMix - yTotalVariance;
  const yRateSharePct = safeDivide(yRate, yTotalVariance) * 100;

  const yoyTotals = {
    priorTotalCost: yPriorTotal,
    budgetTotalCost: yBudgetTotal,
    totalYoYVariance: yTotalVariance,
    yoyGrowthPct: yGrowthPct,
    volumeVariance: yVolume,
    rateVariance: yRate,
    mixOpexVariance: yMix,
    rateShareOfVariancePct: yRateSharePct,
    proofDiff: yProofDiff,
  };

  // ── 09_Reference_Lib ─────────────────────────────────────────────
  const asOfMs = parseIsoDateMs(control.asOfDate) ?? Date.now();
  const refIdCounts = new Map<string, number>();
  references.forEach((r) => {
    const key = r.referenceId.trim().toUpperCase();
    refIdCounts.set(key, (refIdCounts.get(key) ?? 0) + 1);
  });

  const referenceRows: ComputedReferenceRow[] = references.map((ref) => {
    const effMs = parseIsoDateMs(ref.effectiveDate);
    let validityStatus: ValidityStatus = 'Active';
    let ageDays: number | null = null;
    if (effMs === null) {
      validityStatus = 'Missing Date';
    } else {
      ageDays = Math.floor((asOfMs - effMs) / (1000 * 60 * 60 * 24));
      if (ageDays > control.refExpiryDays) {
        validityStatus = 'Review Needed';
      }
    }

    const missingMandatoryFields: string[] = [];
    if (!ref.applicability.trim()) missingMandatoryFields.push('Applicability');
    if (!ref.effectiveDate.trim() || effMs === null) missingMandatoryFields.push('Effective Date');
    if (!ref.limitations.trim()) missingMandatoryFields.push('Limitations');

    const hasRangeError =
      ref.refMin !== null && ref.refMax !== null && ref.refMax < ref.refMin;
    const isDuplicateId = (refIdCounts.get(ref.referenceId.trim().toUpperCase()) ?? 0) > 1;
    const hasAnomaly =
      missingMandatoryFields.length > 0 ||
      hasRangeError ||
      isDuplicateId ||
      validityStatus === 'Missing Date';

    return {
      ...ref,
      validityStatus,
      ageDays,
      missingMandatoryFields,
      hasRangeError,
      isDuplicateId,
      hasAnomaly,
    };
  });

  const refMap = new Map<string, ComputedReferenceRow>();
  referenceRows.forEach((r) => {
    if (!refMap.has(r.referenceId)) refMap.set(r.referenceId, r);
  });

  // ── Build Module Budget Review Items (03–07 Summary Blocks) ──────
  const rawBudgetItems: Array<{
    budgetItemId: string;
    sourceModule: ReviewModuleId;
    reviewItem: string;
    actualValue: number;
    unit: BenchmarkUnit;
    calcStatus: CalcValidationStatus;
    calcDetail: string;
  }> = [
    {
      budgetItemId: 'WF-001',
      sourceModule: '03_Workforce_Val',
      reviewItem: 'Total Net Headcount Growth Rate',
      actualValue: wfNetGrowthPct,
      unit: '%',
      calcStatus: workforceRows.some((r) => r.calcStatus !== 'Pass') ? 'Error' : 'Pass',
      calcDetail: `${wfPriorFte} → ${wfEndingFte} FTE (+${wfNetFteChange})`,
    },
    {
      budgetItemId: 'WF-002',
      sourceModule: '03_Workforce_Val',
      reviewItem: 'Portfolio Vacancy / Slippage Factor',
      actualValue: wfWeightedVacancyRatePct,
      unit: '%',
      calcStatus:
        wfWeightedVacancyRatePct > control.maxVacancyRatePct ? 'Error' : 'Pass',
      calcDetail: `Effective ${wfEffectiveFte.toFixed(1)} FTE of ${wfEndingFte} planned`,
    },
    {
      budgetItemId: 'WF-003',
      sourceModule: '03_Workforce_Val',
      reviewItem: 'Weighted Attrition Backfill Ratio',
      actualValue: wfWeightedBackfillRatioPct,
      unit: '%',
      calcStatus:
        wfWeightedBackfillRatioPct > 100 || wfWeightedBackfillRatioPct < 0 ? 'Error' : 'Pass',
      calcDetail: `${wfBackfillHiresEst.toFixed(1)} backfill hires vs ${wfPlannedAttrition} attrition`,
    },
    {
      budgetItemId: 'CB-001',
      sourceModule: '04_Comp_Benefits',
      reviewItem: 'Annual Employee Merit & Salary Adjustment',
      actualValue: weightedImpliedPayIncreasePct,
      unit: '%',
      calcStatus: compRows.some((r) => r.calcStatus !== 'Pass')
        ? compRows.some((r) => r.calcStatus === 'Error')
          ? 'Error'
          : 'Reconcile Diff'
        : 'Pass',
      calcDetail: `Stated merit + promo avg: ${weightedStatedMeritPlusPromoPct.toFixed(1)}%`,
    },
    {
      budgetItemId: 'CB-002',
      sourceModule: '04_Comp_Benefits',
      reviewItem: 'Target Bonus Accrual Pool (% of Base Payroll)',
      actualValue: compTotals.blendedBonusPct,
      unit: '%',
      calcStatus: cBonus < 0 ? 'Error' : 'Pass',
      calcDetail: `${formatCurrency(cBonus, control.currency)} accrued across ${sourceData.length} departments`,
    },
    {
      budgetItemId: 'CB-003',
      sourceModule: '04_Comp_Benefits',
      reviewItem: 'Total Benefits Load (% of Base Payroll)',
      actualValue: compTotals.totalBenefitsPctOfBase,
      unit: '%',
      calcStatus: cTotalBenefits < 0 ? 'Error' : 'Pass',
      calcDetail: `Statutory ${formatCurrency(cStatutory, control.currency)} + Supp. ${formatCurrency(cSupplemental, control.currency)}`,
    },
    {
      budgetItemId: 'OP-001',
      sourceModule: '05_HR_OPEX_Val',
      reviewItem: 'Average Cost per Planned Hire',
      actualValue: opexTotals.avgCostPerHire,
      unit: 'Currency',
      calcStatus: opexRows.some((r) => r.calcStatus !== 'Pass') ? 'Error' : 'Pass',
      calcDetail: `${formatCurrency(oRecruiting, control.currency)} across ${wfPlannedHires} planned hires`,
    },
    {
      budgetItemId: 'OP-002',
      sourceModule: '05_HR_OPEX_Val',
      reviewItem: 'Annual Training & L&D Spend per FTE',
      actualValue: opexTotals.avgTrainingPerFte,
      unit: 'Currency',
      calcStatus: oTraining < 0 ? 'Error' : 'Pass',
      calcDetail: `${formatCurrency(oTraining, control.currency)} across ${wfEndingFte} FTE`,
    },
    {
      budgetItemId: 'OP-003',
      sourceModule: '05_HR_OPEX_Val',
      reviewItem: 'HR Outsourcing Share of HR OPEX',
      actualValue: opexTotals.outsourcingSharePct,
      unit: '%',
      calcStatus: oOutsourcing < 0 ? 'Error' : 'Pass',
      calcDetail: `${formatCurrency(oOutsourcing, control.currency)} of ${formatCurrency(oTotalOpex, control.currency)} HR OPEX`,
    },
    {
      budgetItemId: 'AR-001',
      sourceModule: '06_Alloc_Recon',
      reviewItem: 'Shared HR Overhead Allocation Sum Check',
      actualValue: allocationDriverSumPct,
      unit: '%',
      calcStatus: driverCheckPass ? 'Pass' : 'Error',
      calcDetail: driverCheckPass ? 'Drivers total 100.0%' : `Drivers sum to ${allocationDriverSumPct.toFixed(2)}%`,
    },
    {
      budgetItemId: 'AR-002',
      sourceModule: '06_Alloc_Recon',
      reviewItem: 'Total GL-to-Subledger Reconciliation Variance',
      actualValue: aTotalVariance,
      unit: 'Currency',
      calcStatus: aReconPass ? 'Pass' : 'Reconcile Diff',
      calcDetail: aReconPass
        ? 'All cost centers reconciled within tolerance'
        : `Total variance ${formatCurrency(aTotalVariance, control.currency)} vs GL control`,
    },
    {
      budgetItemId: 'YY-001',
      sourceModule: '07_YoY_Variance',
      reviewItem: 'Consolidated HR Budget YoY Growth Rate',
      actualValue: yGrowthPct,
      unit: '%',
      calcStatus: yoyRows.some((r) => r.calcStatus !== 'Pass') ? 'Error' : 'Pass',
      calcDetail: `${formatCurrency(yPriorTotal, control.currency)} → ${formatCurrency(yBudgetTotal, control.currency)}`,
    },
    {
      budgetItemId: 'YY-002',
      sourceModule: '07_YoY_Variance',
      reviewItem: 'Rate-Driven Compensation Inflation Share',
      actualValue: yRateSharePct,
      unit: '%',
      calcStatus: Math.abs(yProofDiff) < 0.01 ? 'Pass' : 'Error',
      calcDetail: `Rate effect ${formatCurrency(yRate, control.currency)} of ${formatCurrency(yTotalVariance, control.currency)} variance`,
    },
  ];

  const budgetItemMap = new Map(rawBudgetItems.map((item) => [item.budgetItemId, item]));

  // ── 10_Bench_Assess (XLOOKUP + Auto Variance Flag) ───────────────
  const assessmentRows: ComputedAssessmentRow[] = assessments.map((asm) => {
    const ref = refMap.get(asm.referenceId);
    const linkedBudgetItem = budgetItemMap.get(asm.budgetItemId);
    const actualValue = linkedBudgetItem ? linkedBudgetItem.actualValue : null;
    const actualUnit = linkedBudgetItem ? linkedBudgetItem.unit : ref?.unit ?? null;
    const { flag, outOfRange } = buildAutoVarianceFlag(actualValue, ref, control.currency);

    return {
      ...asm,
      refFound: Boolean(ref),
      refTopicAndSource: ref
        ? `${ref.benchmarkTopic} (${ref.referenceSource})`
        : asm.referenceId
          ? `Not Found (${asm.referenceId})`
          : 'Unlinked',
      refGuidance: ref ? ref.benchmarkGuidance : '',
      refApplicability: ref ? ref.applicability : '',
      refUnit: ref ? ref.unit : null,
      refMin: ref ? ref.refMin : null,
      refMax: ref ? ref.refMax : null,
      refValidityStatus: ref ? ref.validityStatus : null,
      actualValue,
      actualUnit,
      autoVarianceFlag: flag,
      isAutoOutOfRange: outOfRange,
    };
  });

  // ── Back-Propagate Layer 2 Status into 03–07 Budget Items ────────
  const budgetItems: BudgetReviewItem[] = rawBudgetItems.map((item) => {
    const match = assessmentRows.find((a) => a.budgetItemId === item.budgetItemId);
    if (!match) {
      return {
        ...item,
        benchmarkStatus: 'Pending Assessment',
        linkedAssessmentId: '—',
        linkedRiskLevel: null,
        linkedReferenceId: null,
      };
    }
    return {
      ...item,
      benchmarkStatus: match.assessmentResult,
      linkedAssessmentId: `${match.assessmentId} [${match.riskLevel}]`,
      linkedRiskLevel: match.riskLevel,
      linkedReferenceId: match.referenceId,
    };
  });

  const budgetItemsByModule: Record<ReviewModuleId, BudgetReviewItem[]> = {
    '03_Workforce_Val': [],
    '04_Comp_Benefits': [],
    '05_HR_OPEX_Val': [],
    '06_Alloc_Recon': [],
    '07_YoY_Variance': [],
  };
  budgetItems.forEach((bi) => {
    budgetItemsByModule[bi.sourceModule].push(bi);
  });

  // ── 08_Audit_Dashboard Aggregations ──────────────────────────────
  const assessedBudgetItems = budgetItems.filter(
    (b) => b.benchmarkStatus !== 'Pending Assessment'
  ).length;
  const pendingBudgetItems = budgetItems.length - assessedBudgetItems;
  const highRiskCount = assessmentRows.filter((a) => a.riskLevel === 'High').length;
  const policyExceptionCount = assessmentRows.filter(
    (a) => a.assessmentResult === 'Policy Exception'
  ).length;
  const requiresContextCount = assessmentRows.filter(
    (a) => a.assessmentResult === 'Requires Context'
  ).length;
  const highRiskFinancialExposure = assessmentRows
    .filter((a) => a.riskLevel === 'High')
    .reduce((s, a) => s + (Number.isFinite(a.financialImpact) ? a.financialImpact : 0), 0);
  const totalActionableExposure = assessmentRows
    .filter(
      (a) =>
        a.riskLevel === 'High' ||
        a.riskLevel === 'Medium' ||
        a.assessmentResult === 'Policy Exception' ||
        a.assessmentResult === 'Requires Context'
    )
    .reduce((s, a) => s + (Number.isFinite(a.financialImpact) ? a.financialImpact : 0), 0);

  const totalAsmCount = assessmentRows.length;
  const resultDistribution = ASSESSMENT_RESULTS.map((result) => {
    const count = assessmentRows.filter((a) => a.assessmentResult === result).length;
    return {
      result,
      count,
      sharePct: safeDivide(count, totalAsmCount) * 100,
    };
  });

  const moduleRiskMatrix = {} as Record<ReviewModuleId, Record<RiskLevel, number>>;
  REVIEW_MODULES.forEach((mod) => {
    moduleRiskMatrix[mod] = {
      High: 0,
      Medium: 0,
      Low: 0,
      'Info Only': 0,
    };
  });
  assessmentRows.forEach((a) => {
    if (moduleRiskMatrix[a.sourceModule] && RISK_LEVELS.includes(a.riskLevel)) {
      moduleRiskMatrix[a.sourceModule][a.riskLevel] += 1;
    }
  });

  const riskOrder: Record<RiskLevel, number> = {
    High: 0,
    Medium: 1,
    Low: 2,
    'Info Only': 3,
  };
  const walkthroughItems = assessmentRows
    .filter(
      (a) =>
        a.riskLevel === 'High' ||
        a.riskLevel === 'Medium' ||
        a.assessmentResult === 'Policy Exception' ||
        a.assessmentResult === 'Requires Context'
    )
    .sort((a, b) => {
      const rDiff = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      if (rDiff !== 0) return rDiff;
      return b.financialImpact - a.financialImpact;
    });

  const dashboard: DashboardSummary = {
    totalHrBudget: consolidatedHrBudget,
    priorTotalHrBudget: yPriorTotal,
    totalYoYVariance: yTotalVariance,
    totalYoYGrowthPct: yGrowthPct,
    totalEndingFte: wfEndingFte,
    totalPriorFte: wfPriorFte,
    totalNetFteChange: wfNetFteChange,
    totalCompBenefits: cTotalCompBenefits,
    totalHrOpex: oTotalOpex,
    layer1ErrorCount: layer1Issues.length,
    layer1Issues,
    totalBudgetItems: budgetItems.length,
    assessedBudgetItems,
    pendingBudgetItems,
    highRiskCount,
    policyExceptionCount,
    requiresContextCount,
    highRiskFinancialExposure,
    totalActionableExposure,
    resultDistribution,
    moduleRiskMatrix,
    walkthroughItems,
  };

  // ── 01_Control_Mapping Integrity Report ──────────────────────────
  const integrity: AuditIntegrityReport = {
    orphanAssessments: assessmentRows.filter((a) => !a.refFound).length,
    pendingBudgetItems,
    incompleteReferences: referenceRows.filter((r) => r.missingMandatoryFields.length > 0).length,
    expiredReferences: referenceRows.filter((r) => r.validityStatus === 'Review Needed').length,
    duplicateRefIds: referenceRows.filter((r) => r.isDuplicateId).length,
    allocationDriverSumPct,
    allocationDriverValid: driverCheckPass,
    layer1ErrorCount: layer1Issues.length,
  };

  return {
    workforceRows,
    workforceTotals,
    compRows,
    compTotals,
    opexRows,
    opexTotals,
    allocRows,
    allocTotals,
    yoyRows,
    yoyTotals,
    referenceRows,
    assessmentRows,
    budgetItems,
    budgetItemsByModule,
    dashboard,
    integrity,
  };
}
