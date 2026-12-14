import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import {
  SHEETS,
  type BenchmarkAssessment,
  type ControlParams,
  type ManagementActionStatus,
  type ReferenceItem,
  type SheetId,
  type SourceDeptRow,
  type WorkbookState,
} from './types/workbook';
import { createSeedWorkbook } from './data/seedWorkbook';
import { computeWorkbook, type BudgetReviewItem } from './engine/auditEngine';
import { formatTimestamp } from './utils/formatters';
import {
  buildBackupFilename,
  clearWorkbookStorage,
  loadWorkbookFromStorage,
  saveWorkbookToStorage,
  type CsvImportTarget,
} from './utils/storageAndCsv';
import { ControlMappingView, SourceDataView } from './components/ControlAndSourceViews';
import {
  AllocReconView,
  CompBenefitsView,
  HrOpexValView,
  WorkforceValView,
  YoYVarianceView,
} from './components/ValidationModuleViews';
import { DashboardView } from './components/DashboardView';
import {
  BenchAssessView,
  ReferenceLibView,
} from './components/ReferenceAndAssessmentViews';
import {
  BulkCsvImportModal,
  ImportBackupModal,
  ResetConfirmModal,
} from './components/DataManagementModals';

const VALID_SHEET_IDS = new Set<string>(SHEETS.map((s) => s.id));

function readSheetFromHash(): SheetId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_SHEET_IDS.has(raw)) {
    return raw as SheetId;
  }
  return '08_Audit_Dashboard';
}

export default function App() {
  const [initialBundle] = useState(() => {
    const stored = loadWorkbookFromStorage();
    if (stored) {
      return { workbook: stored.data, savedAt: stored.savedAt };
    }
    const seed = createSeedWorkbook();
    const savedAt = saveWorkbookToStorage(seed);
    return { workbook: seed, savedAt };
  });

  const [workbook, setWorkbook] = useState<WorkbookState>(initialBundle.workbook);
  const [lastSavedAt, setLastSavedAt] = useState<string>(initialBundle.savedAt);
  const [activeSheet, setActiveSheet] = useState<SheetId>(readSheetFromHash);
  const [highlightedRefId, setHighlightedRefId] = useState<string | null>(null);
  const [highlightedAssessmentId, setHighlightedAssessmentId] = useState<string | null>(null);

  const [showImportBackup, setShowImportBackup] = useState(false);
  const [csvModalTarget, setCsvModalTarget] = useState<CsvImportTarget | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const tabListRef = React.useRef<HTMLElement | null>(null);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      setActiveSheet(readSheetFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep active tab centered on scrollable mobile/tablet tab strip
  useEffect(() => {
    const navEl = tabListRef.current;
    if (!navEl) return;
    const selectedTab = navEl.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    selectedTab?.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
  }, [activeSheet]);

  // Transient user feedback banner auto-clear
  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const commitWorkbook = (updater: (prev: WorkbookState) => WorkbookState) => {
    setWorkbook((prev) => {
      const next = updater(prev);
      const saved = saveWorkbookToStorage(next);
      setLastSavedAt(saved);
      return next;
    });
  };

  const navigateSheet = (sheet: SheetId) => {
    setActiveSheet(sheet);
    if (window.location.hash !== `#${sheet}`) {
      window.location.hash = sheet;
    }
  };

  const computed = useMemo(() => computeWorkbook(workbook), [workbook]);
  const activeMeta = SHEETS.find((s) => s.id === activeSheet) ?? SHEETS[7];

  // ── Mutators ──────────────────────────────────────────────────────
  const handleUpdateControl = <K extends keyof ControlParams>(
    key: K,
    value: ControlParams[K]
  ) => {
    commitWorkbook((prev) => ({
      ...prev,
      control: { ...prev.control, [key]: value },
    }));
  };

  const handleUpdateSourceRow = <K extends keyof SourceDeptRow>(
    deptId: string,
    field: K,
    value: SourceDeptRow[K]
  ) => {
    commitWorkbook((prev) => ({
      ...prev,
      sourceData: prev.sourceData.map((row) =>
        row.deptId === deptId ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleAddSourceRow = () => {
    const nextIdx = workbook.sourceData.length + 1;
    const newRow: SourceDeptRow = {
      deptId: `DEPT-${String(nextIdx).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      costCenter: `CC-${nextIdx}00`,
      department: `New Department ${nextIdx}`,
      allocationDriverPct: 0,
      priorFte: 10,
      priorAvgSalary: 100000,
      priorBonusTotal: 100000,
      priorBenefitsTotal: 227000,
      priorHrOpex: 65000,
      budgetOpeningFte: 10,
      plannedHires: 2,
      plannedAttrition: 1,
      vacancyRatePct: 5.0,
      backfillRatioPct: 80.0,
      budgetBasePayroll: 1144000,
      meritIncreasePct: 3.0,
      promotionAdjPct: 1.0,
      bonusTargetPct: 10.0,
      statutoryRatePct: workbook.control.defaultStatutoryRatePct,
      supplementalPerFte: workbook.control.defaultSupplementalPerFte,
      recruitingSpend: 15000,
      trainingSpend: 20000,
      employeeServicesSpend: 16000,
      hrOutsourcingSpend: 11000,
      glReportedHrBudget: 1578240,
    };
    commitWorkbook((prev) => ({
      ...prev,
      sourceData: [...prev.sourceData, newRow],
    }));
  };

  const handleDeleteSourceRow = (deptId: string) => {
    commitWorkbook((prev) => ({
      ...prev,
      sourceData: prev.sourceData.filter((r) => r.deptId !== deptId),
    }));
  };

  const handleUpdateRef = <K extends keyof ReferenceItem>(
    referenceId: string,
    field: K,
    value: ReferenceItem[K]
  ) => {
    commitWorkbook((prev) => ({
      ...prev,
      references: prev.references.map((r) =>
        r.referenceId === referenceId ? { ...r, [field]: value } : r
      ),
    }));
  };

  const handleAddRef = () => {
    const existingNums = workbook.references
      .map((r) => parseInt(r.referenceId.replace(/\D/g, ''), 10))
      .filter((n) => Number.isFinite(n));
    const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1;
    const newId = `REF-${String(nextNum).padStart(3, '0')}`;
    const newRef: ReferenceItem = {
      referenceId: newId,
      reviewCategory: 'Workforce',
      benchmarkTopic: 'New HR Benchmark Topic',
      referenceSource: 'Internal Advisory Research',
      sourceType: 'Industry Research',
      benchmarkGuidance: 'Enter qualitative or quantitative benchmark guidance.',
      refMin: null,
      refMax: null,
      unit: '%',
      applicability: 'North America salaried workforce',
      effectiveDate: workbook.control.asOfDate,
      sourceUrl: '',
      limitations: 'Specify scope boundaries and known sample exclusions.',
    };
    commitWorkbook((prev) => ({
      ...prev,
      references: [...prev.references, newRef],
    }));
    setHighlightedRefId(newId);
  };

  const handleDeleteRef = (referenceId: string) => {
    commitWorkbook((prev) => ({
      ...prev,
      references: prev.references.filter((r) => r.referenceId !== referenceId),
    }));
  };

  const handleUpdateAssessment = <K extends keyof BenchmarkAssessment>(
    assessmentId: string,
    field: K,
    value: BenchmarkAssessment[K]
  ) => {
    commitWorkbook((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a) =>
        a.assessmentId === assessmentId ? { ...a, [field]: value } : a
      ),
    }));
  };

  const handleAddAssessment = (presetItem?: BudgetReviewItem) => {
    const existingNums = workbook.assessments
      .map((a) => parseInt(a.assessmentId.replace(/\D/g, ''), 10))
      .filter((n) => Number.isFinite(n));
    const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1;
    const newId = `ASM-${String(nextNum).padStart(3, '0')}`;
    const fallbackBudgetItem = presetItem ?? computed.budgetItems[0];
    const fallbackRefId = workbook.references[0]?.referenceId ?? 'REF-001';

    const newAsm: BenchmarkAssessment = {
      assessmentId: newId,
      sourceModule: fallbackBudgetItem?.sourceModule ?? '03_Workforce_Val',
      budgetItemId: fallbackBudgetItem?.budgetItemId ?? 'WF-001',
      reviewItem: fallbackBudgetItem?.reviewItem ?? 'New Review Item',
      referenceId: fallbackRefId,
      benchmarkAssessment:
        'Enter consultant analysis comparing actual budget assumption against reference scope.',
      assessmentResult: 'Requires Context',
      riskLevel: 'Medium',
      financialImpact: 0,
      recommendation: 'Specify actionable consultant recommendation.',
      managementAction: 'Assign management owner and decision timeline.',
      actionStatus: 'Open',
    };
    commitWorkbook((prev) => ({
      ...prev,
      assessments: [...prev.assessments, newAsm],
    }));
    setHighlightedAssessmentId(newId);
    navigateSheet('10_Bench_Assess');
  };

  const handleDeleteAssessment = (assessmentId: string) => {
    commitWorkbook((prev) => ({
      ...prev,
      assessments: prev.assessments.filter((a) => a.assessmentId !== assessmentId),
    }));
  };

  // ── Data Management Handlers ──────────────────────────────────────
  const handleExportBackup = () => {
    const payload = JSON.stringify(workbook, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildBackupFilename();
    link.click();
    URL.revokeObjectURL(url);
    setStatusNotice(`Exported backup file ${buildBackupFilename()}.`);
  };

  const handleImportBackup = (data: WorkbookState) => {
    commitWorkbook(() => data);
    setStatusNotice('Backup validated and restored across all 10 worksheets.');
  };

  const handleApplyCsvImport = (
    target: CsvImportTarget,
    mode: 'append' | 'replace',
    rows: SourceDeptRow[] | ReferenceItem[] | BenchmarkAssessment[]
  ) => {
    commitWorkbook((prev) => {
      if (target === '02_Source_Data') {
        const typed = rows as SourceDeptRow[];
        return {
          ...prev,
          sourceData: mode === 'replace' ? typed : [...prev.sourceData, ...typed],
        };
      }
      if (target === '09_Reference_Lib') {
        const typed = rows as ReferenceItem[];
        return {
          ...prev,
          references: mode === 'replace' ? typed : [...prev.references, ...typed],
        };
      }
      const typed = rows as BenchmarkAssessment[];
      return {
        ...prev,
        assessments: mode === 'replace' ? typed : [...prev.assessments, ...typed],
      };
    });
    setStatusNotice(
      `Imported ${rows.length} row${rows.length === 1 ? '' : 's'} into ${target} (${mode}).`
    );
    navigateSheet(target);
  };

  const handleResetData = () => {
    clearWorkbookStorage();
    const fresh = createSeedWorkbook();
    const saved = saveWorkbookToStorage(fresh);
    setWorkbook(fresh);
    setLastSavedAt(saved);
    setHighlightedRefId(null);
    setHighlightedAssessmentId(null);
    setStatusNotice('Workbook data reset to initial FY2026 baseline.');
  };

  const defaultCsvTargetForSheet = (): CsvImportTarget => {
    if (activeSheet === '09_Reference_Lib') return '09_Reference_Lib';
    if (activeSheet === '10_Bench_Assess') return '10_Bench_Assess';
    return '02_Source_Data';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top 56px Sticky Light Navigation Bar */}
      <header className="top-nav">
        <div className="max-w-[1400px] mx-auto h-full px-4 md:px-10 flex items-center justify-between gap-6">
          <div className="flex items-baseline gap-3 shrink-0 min-w-0">
            <span className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--brand)] whitespace-nowrap">
              Theseus Workshop
            </span>
            <span
              className="hidden xl:inline text-[12px] text-[var(--muted)] whitespace-nowrap"
              aria-label="Product description"
            >
              Reference-Based HR Budget Audit &amp; Decision Support
            </span>
          </div>

          <nav
            ref={tabListRef}
            aria-label="Workbook Worksheets"
            role="tablist"
            className="tab-strip flex items-center overflow-x-auto h-full"
          >
            {SHEETS.map((sheet) => {
              const selected = activeSheet === sheet.id;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  title={`${sheet.code} — ${sheet.title}`}
                  onClick={() => navigateSheet(sheet.id)}
                  className="nav-tab"
                >
                  {sheet.shortLabel}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Container (max-width 1400px, 40px horizontal padding) */}
      <main className="page-wrapper flex-1 w-full">
        {/* Page Header + Persistent Data Management Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border)]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] font-semibold">
              <span>{activeMeta.code}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMeta.layer}</span>
              <span aria-hidden="true">·</span>
              <span>FY{workbook.control.fiscalYear}</span>
            </div>
            <h1 className="page-title">{activeMeta.title}</h1>
            <p className="text-[13px] text-[var(--muted)]">{activeMeta.subtitle}</p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <div
              className="text-[12px] text-[var(--muted)] num"
              data-testid="last-saved-indicator"
            >
              Last saved: <strong className="text-[var(--brand)] font-medium">{formatTimestamp(lastSavedAt)}</strong>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn-secondary" onClick={handleExportBackup}>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export Backup
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowImportBackup(true)}
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Import Backup
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setCsvModalTarget(defaultCsvTargetForSheet())}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                Bulk CSV Import
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowResetConfirm(true)}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Data
              </button>
            </div>
          </div>
        </div>

        {statusNotice && (
          <div
            role="status"
            className="mb-6 rounded-[var(--radius-sm)] bg-[var(--accent-4)] border-l-[3px] border-[var(--accent)] px-4 py-2.5 text-[13px] text-[var(--brand)] flex items-center justify-between gap-3"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              className="link-btn text-[12px]"
              onClick={() => setStatusNotice(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Active Sheet View with 220ms fadeUp transition */}
        <div key={activeSheet} className="view-enter">
          {activeSheet === '01_Control_Mapping' && (
            <ControlMappingView
              control={workbook.control}
              sourceData={workbook.sourceData}
              computed={computed}
              onUpdateControl={handleUpdateControl}
              onUpdateDeptDriver={(deptId, driverPct) =>
                handleUpdateSourceRow(deptId, 'allocationDriverPct', driverPct)
              }
              onNavigateSheet={navigateSheet}
            />
          )}

          {activeSheet === '02_Source_Data' && (
            <SourceDataView
              sourceData={workbook.sourceData}
              control={workbook.control}
              computed={computed}
              onUpdateRow={handleUpdateSourceRow}
              onAddRow={handleAddSourceRow}
              onDeleteRow={handleDeleteSourceRow}
              onOpenCsvImport={() => setCsvModalTarget('02_Source_Data')}
            />
          )}

          {activeSheet === '03_Workforce_Val' && (
            <WorkforceValView
              computed={computed}
              control={workbook.control}
              onNavigateAssessment={(id) => {
                setHighlightedAssessmentId(id);
                navigateSheet('10_Bench_Assess');
              }}
              onCreateAssessment={(item) => handleAddAssessment(item)}
            />
          )}

          {activeSheet === '04_Comp_Benefits' && (
            <CompBenefitsView
              computed={computed}
              control={workbook.control}
              onNavigateAssessment={(id) => {
                setHighlightedAssessmentId(id);
                navigateSheet('10_Bench_Assess');
              }}
              onCreateAssessment={(item) => handleAddAssessment(item)}
            />
          )}

          {activeSheet === '05_HR_OPEX_Val' && (
            <HrOpexValView
              computed={computed}
              control={workbook.control}
              onNavigateAssessment={(id) => {
                setHighlightedAssessmentId(id);
                navigateSheet('10_Bench_Assess');
              }}
              onCreateAssessment={(item) => handleAddAssessment(item)}
            />
          )}

          {activeSheet === '06_Alloc_Recon' && (
            <AllocReconView
              computed={computed}
              control={workbook.control}
              onNavigateAssessment={(id) => {
                setHighlightedAssessmentId(id);
                navigateSheet('10_Bench_Assess');
              }}
              onCreateAssessment={(item) => handleAddAssessment(item)}
            />
          )}

          {activeSheet === '07_YoY_Variance' && (
            <YoYVarianceView
              computed={computed}
              control={workbook.control}
              onNavigateAssessment={(id) => {
                setHighlightedAssessmentId(id);
                navigateSheet('10_Bench_Assess');
              }}
              onCreateAssessment={(item) => handleAddAssessment(item)}
            />
          )}

          {activeSheet === '08_Audit_Dashboard' && (
            <DashboardView
              computed={computed}
              control={workbook.control}
              onNavigateSheet={navigateSheet}
              onNavigateReference={(refId) => {
                setHighlightedRefId(refId);
                navigateSheet('09_Reference_Lib');
              }}
              onNavigateAssessment={(asmId) => {
                setHighlightedAssessmentId(asmId);
                navigateSheet('10_Bench_Assess');
              }}
              onUpdateActionStatus={(asmId, status: ManagementActionStatus) =>
                handleUpdateAssessment(asmId, 'actionStatus', status)
              }
            />
          )}

          {activeSheet === '09_Reference_Lib' && (
            <ReferenceLibView
              computed={computed}
              control={workbook.control}
              highlightedRefId={highlightedRefId}
              onUpdateRef={handleUpdateRef}
              onAddRef={handleAddRef}
              onDeleteRef={handleDeleteRef}
              onOpenCsvImport={() => setCsvModalTarget('09_Reference_Lib')}
            />
          )}

          {activeSheet === '10_Bench_Assess' && (
            <BenchAssessView
              computed={computed}
              control={workbook.control}
              highlightedAssessmentId={highlightedAssessmentId}
              onUpdateAssessment={handleUpdateAssessment}
              onAddAssessment={() => handleAddAssessment()}
              onDeleteAssessment={handleDeleteAssessment}
              onNavigateReference={(refId) => {
                setHighlightedRefId(refId);
                navigateSheet('09_Reference_Lib');
              }}
              onOpenCsvImport={() => setCsvModalTarget('10_Bench_Assess')}
            />
          )}
        </div>
      </main>

      {/* Footer Disclaimer */}
      <footer className="max-w-[1400px] w-full mx-auto px-4 md:px-10 py-6 border-t border-[var(--border)]">
        <p className="text-[12px] text-[var(--muted)]">
          All data in this tool is stored in your browser&apos;s localStorage. The page itself does not retain any user data.
        </p>
      </footer>

      {/* Modals */}
      {showImportBackup && (
        <ImportBackupModal
          onClose={() => setShowImportBackup(false)}
          onImportValid={handleImportBackup}
        />
      )}

      {csvModalTarget && (
        <BulkCsvImportModal
          initialTarget={csvModalTarget}
          validReferenceIds={workbook.references.map((r) => r.referenceId)}
          onClose={() => setCsvModalTarget(null)}
          onApplyImport={handleApplyCsvImport}
        />
      )}

      {showResetConfirm && (
        <ResetConfirmModal
          onClose={() => setShowResetConfirm(false)}
          onConfirmReset={handleResetData}
        />
      )}
    </div>
  );
}
