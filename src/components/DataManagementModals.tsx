import React, { useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import type {
  BenchmarkAssessment,
  ReferenceItem,
  SourceDeptRow,
  WorkbookState,
} from '../types/workbook';
import {
  getCsvTemplate,
  parseCsvForTarget,
  validateBackupPayload,
  type CsvImportTarget,
} from '../utils/storageAndCsv';

// ── Import Backup JSON Modal ─────────────────────────────────────────
export function ImportBackupModal({
  onClose,
  onImportValid,
}: {
  onClose: () => void;
  onImportValid: (data: WorkbookState) => void;
}) {
  const [rawJson, setRawJson] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawJson(text);
      setError(null);
    };
    reader.onerror = () => {
      setError('Unable to read the selected backup file.');
    };
    reader.readAsText(file);
  };

  const handleRestore = () => {
    if (!rawJson.trim()) {
      setError('Please select a JSON backup file or paste backup JSON content first.');
      return;
    }
    try {
      const parsed: unknown = JSON.parse(rawJson);
      const validation = validateBackupPayload(parsed);
      if (!validation.ok) {
        setError(validation.error);
        return;
      }
      onImportValid(validation.data);
      onClose();
    } catch {
      setError('Invalid JSON syntax. Please check the backup file and try again.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-backup-title"
    >
      <div className="modal-panel space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="import-backup-title" className="section-title">
              Import Workbook Backup
            </h2>
            <p className="text-[12px] text-[var(--muted)] mt-1">
              Restore all 10 sheets from a previously exported JSON backup. Schema integrity is validated before replacing current data.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-label="Close Import Backup dialog"
            onClick={onClose}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Choose JSON Backup File
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="mt-1.5 block w-full text-[12px] text-[var(--body-text)]"
            />
          </label>

          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Or Paste Backup JSON Content
            <textarea
              rows={8}
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setError(null);
              }}
              placeholder='{"version":"2.0","control":{...},"sourceData":[...],"references":[...],"assessments":[...]}'
              className="cell-textarea w-full mt-1.5 font-mono text-[12px]"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-sm)] bg-[var(--anomaly-bg)] p-3 text-[12px] font-medium text-[var(--danger)]"
            >
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleRestore}>
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Validate &amp; Restore Backup
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Bulk CSV Import Modal ────────────────────────────────────────────
export function BulkCsvImportModal({
  initialTarget,
  validReferenceIds,
  onClose,
  onApplyImport,
}: {
  initialTarget: CsvImportTarget;
  validReferenceIds: string[];
  onClose: () => void;
  onApplyImport: (
    target: CsvImportTarget,
    mode: 'append' | 'replace',
    rows: SourceDeptRow[] | ReferenceItem[] | BenchmarkAssessment[]
  ) => void;
}) {
  const [target, setTarget] = useState<CsvImportTarget>(initialTarget);
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [csvText, setCsvText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(typeof reader.result === 'string' ? reader.result : '');
      setError(null);
    };
    reader.onerror = () => setError('Unable to read the selected CSV file.');
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const content = getCsvTemplate(target);
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Theseus-HR-Audit-${target}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadSample = () => {
    setCsvText(getCsvTemplate(target));
    setError(null);
  };

  const handleImport = () => {
    if (!csvText.trim()) {
      setError('Please upload a CSV file, paste CSV rows, or load the sample template first.');
      return;
    }
    const result = parseCsvForTarget(target, csvText, validReferenceIds);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onApplyImport(target, mode, result.data);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-import-title"
    >
      <div className="modal-panel space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="csv-import-title" className="section-title">
              Bulk CSV Import
            </h2>
            <p className="text-[12px] text-[var(--muted)] mt-1">
              Import structured rows into 02_Source_Data, 09_Reference_Lib, or 10_Bench_Assess with automatic validation and immediate recalculation.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-label="Close Bulk CSV Import dialog"
            onClick={onClose}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Target Worksheet
            <select
              aria-label="Target Worksheet for CSV Import"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value as CsvImportTarget);
                setError(null);
              }}
              className="cell-select w-full mt-1"
            >
              <option value="02_Source_Data">02_Source_Data (Cost Center Inputs)</option>
              <option value="09_Reference_Lib">09_Reference_Lib (Reference Library)</option>
              <option value="10_Bench_Assess">10_Bench_Assess (Benchmark Assessments)</option>
            </select>
          </label>

          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Import Mode
            <select
              aria-label="CSV Import Mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'append' | 'replace')}
              className="cell-select w-full mt-1"
            >
              <option value="append">Append to existing rows</option>
              <option value="replace">Replace all rows in target sheet</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={handleDownloadTemplate}>
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download CSV Template
          </button>
          <button type="button" className="btn-secondary" onClick={handleLoadSample}>
            Load Sample Row into Editor
          </button>
        </div>

        <div className="space-y-3">
          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Upload CSV File
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="mt-1.5 block w-full text-[12px] text-[var(--body-text)]"
            />
          </label>

          <label className="block text-[12px] font-semibold text-[var(--brand)]">
            Or Paste CSV Content (First Row Must Be Headers)
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                setError(null);
              }}
              placeholder="Paste comma-separated values with header row..."
              className="cell-textarea w-full mt-1.5 font-mono text-[12px]"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-sm)] bg-[var(--anomaly-bg)] p-3 text-[12px] font-medium text-[var(--danger)]"
            >
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleImport}>
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Import CSV Rows
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Reset Data Secondary Confirmation Modal ──────────────────────────
export function ResetConfirmModal({
  onClose,
  onConfirmReset,
}: {
  onClose: () => void;
  onConfirmReset: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-confirm-title"
    >
      <div className="modal-panel max-w-[460px] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="reset-confirm-title" className="section-title">
              Reset Workbook Data?
            </h2>
            <p className="text-[13px] text-[var(--body-text)] mt-2 leading-relaxed">
              This will permanently discard all edits stored in your browser&apos;s localStorage across all 10 worksheets and restore the initial FY2026 baseline dataset. Export a JSON backup first if you wish to keep your current work.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-label="Close Reset confirmation dialog"
            onClick={onClose}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              onConfirmReset();
              onClose();
            }}
          >
            Confirm Reset to Baseline
          </button>
        </div>
      </div>
    </div>
  );
}
