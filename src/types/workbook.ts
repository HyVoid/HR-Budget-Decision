export type SheetId =
  | '01_Control_Mapping'
  | '02_Source_Data'
  | '03_Workforce_Val'
  | '04_Comp_Benefits'
  | '05_HR_OPEX_Val'
  | '06_Alloc_Recon'
  | '07_YoY_Variance'
  | '08_Audit_Dashboard'
  | '09_Reference_Lib'
  | '10_Bench_Assess';

export type ReviewModuleId =
  | '03_Workforce_Val'
  | '04_Comp_Benefits'
  | '05_HR_OPEX_Val'
  | '06_Alloc_Recon'
  | '07_YoY_Variance';

export type ReviewCategory =
  | 'Workforce'
  | 'Compensation'
  | 'Benefits'
  | 'Recruitment'
  | 'Training'
  | 'OPEX'
  | 'Allocation'
  | 'Variance';

export type SourceType =
  | 'Regulation'
  | 'Industry Research'
  | 'Professional Guidance'
  | 'Organizational Policy'
  | 'Historical Benchmark';

export type BenchmarkUnit = '%' | 'Currency' | 'Days' | 'Ratio' | 'Qualitative';

export type AssessmentResult =
  | 'Within Benchmark'
  | 'Below Benchmark'
  | 'Above Benchmark'
  | 'Not Comparable'
  | 'Requires Context'
  | 'Policy Exception';

export type RiskLevel = 'High' | 'Medium' | 'Low' | 'Info Only';

export type ManagementActionStatus = 'Open' | 'Approved' | 'Adjusted' | 'Accepted';

export type CalcValidationStatus = 'Pass' | 'Error' | 'Reconcile Diff';

export type ValidityStatus = 'Active' | 'Review Needed' | 'Missing Date';

export interface SheetMeta {
  id: SheetId;
  shortLabel: string;
  code: string;
  title: string;
  layer: 'Configuration' | 'Data Input' | 'Layer 1 + 2' | 'Layer 2 (Library)' | 'Layer 2 + 3' | 'Layer 3';
  subtitle: string;
}

export const SHEETS: SheetMeta[] = [
  {
    id: '01_Control_Mapping',
    shortLabel: '01 Control',
    code: '01_Control_Mapping',
    title: 'Control Parameters & Mapping',
    layer: 'Configuration',
    subtitle: 'Global thresholds, allocation drivers, controlled dictionaries, and audit integrity checks',
  },
  {
    id: '02_Source_Data',
    shortLabel: '02 Source',
    code: '02_Source_Data',
    title: 'Source Budget & Prior Actuals',
    layer: 'Data Input',
    subtitle: 'Standardized raw headcount, payroll, benefits, HR OPEX, and GL control figures by cost center',
  },
  {
    id: '03_Workforce_Val',
    shortLabel: '03 Workforce',
    code: '03_Workforce_Val',
    title: 'Workforce Validation',
    layer: 'Layer 1 + 2',
    subtitle: 'Headcount bridge, net growth, vacancy-adjusted FTE, and backfill assumption checks',
  },
  {
    id: '04_Comp_Benefits',
    shortLabel: '04 Comp',
    code: '04_Comp_Benefits',
    title: 'Compensation & Benefits Validation',
    layer: 'Layer 1 + 2',
    subtitle: 'Merit increase reconciliation, bonus accrual, statutory and supplemental benefits calculations',
  },
  {
    id: '05_HR_OPEX_Val',
    shortLabel: '05 OPEX',
    code: '05_HR_OPEX_Val',
    title: 'HR Operating Expenses Validation',
    layer: 'Layer 1 + 2',
    subtitle: 'Recruiting cost per hire, training investment per FTE, employee services, and outsourcing ratios',
  },
  {
    id: '06_Alloc_Recon',
    shortLabel: '06 Alloc',
    code: '06_Alloc_Recon',
    title: 'Allocation & GL Reconciliation',
    layer: 'Layer 1 + 2',
    subtitle: 'Shared HR pool cost center allocation drivers and sub-ledger to GL reconciliation checks',
  },
  {
    id: '07_YoY_Variance',
    shortLabel: '07 YoY',
    code: '07_YoY_Variance',
    title: 'Year-over-Year Variance Analysis',
    layer: 'Layer 1 + 2',
    subtitle: 'Volume (headcount), rate (unit compensation), and mix/OPEX structural variance decomposition',
  },
  {
    id: '08_Audit_Dashboard',
    shortLabel: '08 Dashboard',
    code: '08_Audit_Dashboard',
    title: 'Executive Audit Dashboard',
    layer: 'Layer 3',
    subtitle: 'Separated Layer 1 calculation health, Layer 2 benchmark risk distribution, and management walkthrough',
  },
  {
    id: '09_Reference_Lib',
    shortLabel: '09 Ref Lib',
    code: '09_Reference_Lib',
    title: 'Professional Reference Library',
    layer: 'Layer 2 (Library)',
    subtitle: 'Authoritative HR benchmarks, regulatory sources, applicability scope, effective dates, and limitations',
  },
  {
    id: '10_Bench_Assess',
    shortLabel: '10 Assess',
    code: '10_Bench_Assess',
    title: 'Benchmark Assessment Workbench',
    layer: 'Layer 2 + 3',
    subtitle: 'End-to-end consultant judgment linking budget assumptions, reference evidence, financial impact, and decisions',
  },
];

export const REVIEW_CATEGORIES: ReviewCategory[] = [
  'Workforce',
  'Compensation',
  'Benefits',
  'Recruitment',
  'Training',
  'OPEX',
  'Allocation',
  'Variance',
];

export const SOURCE_TYPES: SourceType[] = [
  'Regulation',
  'Industry Research',
  'Professional Guidance',
  'Organizational Policy',
  'Historical Benchmark',
];

export const BENCHMARK_UNITS: BenchmarkUnit[] = [
  '%',
  'Currency',
  'Days',
  'Ratio',
  'Qualitative',
];

export const ASSESSMENT_RESULTS: AssessmentResult[] = [
  'Within Benchmark',
  'Below Benchmark',
  'Above Benchmark',
  'Not Comparable',
  'Requires Context',
  'Policy Exception',
];

export const RISK_LEVELS: RiskLevel[] = ['High', 'Medium', 'Low', 'Info Only'];

export const MANAGEMENT_ACTION_STATUSES: ManagementActionStatus[] = [
  'Open',
  'Approved',
  'Adjusted',
  'Accepted',
];

export const REVIEW_MODULES: ReviewModuleId[] = [
  '03_Workforce_Val',
  '04_Comp_Benefits',
  '05_HR_OPEX_Val',
  '06_Alloc_Recon',
  '07_YoY_Variance',
];

export interface ControlParams {
  fiscalYear: number;
  currency: string;
  maxVacancyRatePct: number;
  meritVarianceTolerancePct: number;
  defaultStatutoryRatePct: number;
  defaultSupplementalPerFte: number;
  allocationToleranceUsd: number;
  refExpiryDays: number;
  asOfDate: string; // YYYY-MM-DD for deterministic expiry calculations
}

export interface SourceDeptRow {
  deptId: string;
  costCenter: string;
  department: string;
  allocationDriverPct: number; // % of shared HR pool
  // Prior Year Actuals
  priorFte: number;
  priorAvgSalary: number;
  priorBonusTotal: number;
  priorBenefitsTotal: number;
  priorHrOpex: number;
  // Budget Plan
  budgetOpeningFte: number;
  plannedHires: number;
  plannedAttrition: number;
  vacancyRatePct: number;
  backfillRatioPct: number;
  budgetBasePayroll: number;
  meritIncreasePct: number;
  promotionAdjPct: number;
  bonusTargetPct: number;
  statutoryRatePct: number;
  supplementalPerFte: number;
  recruitingSpend: number;
  trainingSpend: number;
  employeeServicesSpend: number;
  hrOutsourcingSpend: number;
  glReportedHrBudget: number;
}

export interface ReferenceItem {
  referenceId: string;
  reviewCategory: ReviewCategory;
  benchmarkTopic: string;
  referenceSource: string;
  sourceType: SourceType;
  benchmarkGuidance: string;
  refMin: number | null;
  refMax: number | null;
  unit: BenchmarkUnit;
  applicability: string;
  effectiveDate: string; // YYYY-MM-DD
  sourceUrl: string;
  limitations: string;
}

export interface BenchmarkAssessment {
  assessmentId: string;
  sourceModule: ReviewModuleId;
  budgetItemId: string;
  reviewItem: string;
  referenceId: string;
  benchmarkAssessment: string;
  assessmentResult: AssessmentResult;
  riskLevel: RiskLevel;
  financialImpact: number;
  recommendation: string;
  managementAction: string;
  actionStatus: ManagementActionStatus;
}

export interface WorkbookState {
  version: string;
  control: ControlParams;
  sourceData: SourceDeptRow[];
  references: ReferenceItem[];
  assessments: BenchmarkAssessment[];
}
