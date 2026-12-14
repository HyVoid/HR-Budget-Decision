import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedWorkbook } from '../data/seedWorkbook';
import { computeWorkbook } from './auditEngine';
import {
  buildBackupFilename,
  getCsvTemplate,
  parseCsvForTarget,
  validateBackupPayload,
} from '../utils/storageAndCsv';

test('Layer 1 calculations reconcile cleanly across all 5 modules on seed workbook', () => {
  const seed = createSeedWorkbook();
  const computed = computeWorkbook(seed);

  // Workforce totals: 60+45+38+22+20 = 185 prior FTE; 70+50+40+25+21 = 206 ending FTE
  assert.equal(computed.workforceTotals.priorFte, 185);
  assert.equal(computed.workforceTotals.endingFte, 206);
  assert.equal(computed.workforceTotals.netFteChange, 21);

  // CB-001 merit & salary increase walkthrough scenario (~8.0%)
  const cb001 = computed.budgetItems.find((b) => b.budgetItemId === 'CB-001');
  assert.ok(cb001);
  assert.equal(Number(cb001.actualValue.toFixed(1)), 8.0);
  assert.equal(cb001.calcStatus, 'Pass');

  // YoY Volume + Rate + Mix/OPEX decomposition reconciles exactly to total YoY variance
  assert.ok(Math.abs(computed.yoyTotals.proofDiff) < 0.001);
  for (const row of computed.yoyRows) {
    assert.ok(Math.abs(row.proofDiff) < 0.001);
    assert.equal(row.calcStatus, 'Pass');
  }

  // Allocation drivers sum to 100.0%
  assert.equal(computed.allocTotals.allocationDriverSumPct, 100);
  assert.equal(computed.allocTotals.driverCheckPass, true);

  // Deliberate single Layer 1 reconciliation variance on CC-300 Operations ($12,500)
  assert.equal(computed.dashboard.layer1ErrorCount, 1);
  assert.equal(computed.dashboard.layer1Issues[0].code, 'CC-300');
});

test('Editing source data propagates immediately to Layer 1, Layer 2, and Dashboard', () => {
  const workbook = createSeedWorkbook();
  const initial = computeWorkbook(workbook);
  assert.equal(initial.dashboard.layer1ErrorCount, 1);

  // Fix CC-300 GL reported budget to match calculated budget
  const opsCalc = initial.allocRows.find((r) => r.costCenter === 'CC-300')!;
  const opsSource = workbook.sourceData.find((r) => r.costCenter === 'CC-300')!;
  opsSource.glReportedHrBudget = Math.round(opsCalc.calcTotalHrBudget);

  const updated = computeWorkbook(workbook);
  assert.equal(updated.dashboard.layer1ErrorCount, 0);
  assert.equal(updated.allocTotals.reconCheckPass, true);
});

test('Layer 2 Auto Variance Flag and cross-sheet status back-propagation work accurately', () => {
  const workbook = createSeedWorkbook();
  const computed = computeWorkbook(workbook);

  // ASM-002 links CB-001 (8.0%) to REF-002 (3.0%-5.0%) -> Above Range (+3.0%)
  const asm002 = computed.assessmentRows.find((a) => a.assessmentId === 'ASM-002')!;
  assert.equal(asm002.refFound, true);
  assert.equal(asm002.isAutoOutOfRange, true);
  assert.equal(asm002.autoVarianceFlag, 'Above Range (+3.0%)');
  assert.equal(asm002.assessmentResult, 'Requires Context');

  // Back-propagation to 04_Comp_Benefits CB-001
  const cb001 = computed.budgetItemsByModule['04_Comp_Benefits'].find(
    (b) => b.budgetItemId === 'CB-001'
  )!;
  assert.equal(cb001.benchmarkStatus, 'Requires Context');
  assert.equal(cb001.linkedAssessmentId, 'ASM-002 [Medium]');

  // Consultant manually changes ASM-002 to Policy Exception / High -> immediately reflected in 04_Comp_Benefits
  workbook.assessments = workbook.assessments.map((a) =>
    a.assessmentId === 'ASM-002'
      ? { ...a, assessmentResult: 'Policy Exception', riskLevel: 'High' }
      : a
  );
  const recomputed = computeWorkbook(workbook);
  const cb001After = recomputed.budgetItemsByModule['04_Comp_Benefits'].find(
    (b) => b.budgetItemId === 'CB-001'
  )!;
  assert.equal(cb001After.benchmarkStatus, 'Policy Exception');
  assert.equal(cb001After.linkedAssessmentId, 'ASM-002 [High]');
});

test('Boundary Control #1 flags expired references and missing mandatory fields', () => {
  const workbook = createSeedWorkbook();
  const computed = computeWorkbook(workbook);

  // REF-009 effective 2023-05-15 vs asOfDate 2026-12-13 (> 730 days) -> Review Needed
  const ref009 = computed.referenceRows.find((r) => r.referenceId === 'REF-009')!;
  assert.equal(ref009.validityStatus, 'Review Needed');
  assert.equal(computed.integrity.expiredReferences, 1);

  // Blank Applicability triggers missing mandatory field anomaly
  workbook.references[0].applicability = '';
  const updated = computeWorkbook(workbook);
  assert.equal(updated.referenceRows[0].hasAnomaly, true);
  assert.ok(updated.referenceRows[0].missingMandatoryFields.includes('Applicability'));
  assert.equal(updated.integrity.incompleteReferences, 1);
});

test('Backup validation accepts valid workbook and rejects malformed payloads', () => {
  const seed = createSeedWorkbook();
  const validRes = validateBackupPayload(seed);
  assert.equal(validRes.ok, true);

  const badRes = validateBackupPayload({ hello: 'world' });
  assert.equal(badRes.ok, false);

  const filename = buildBackupFilename(new Date('2026-12-13T12:00:00Z'));
  assert.equal(filename, 'HR-Budget-Audit-backup-2026-12-13.json');
});

test('Bulk CSV parser imports valid templates and enforces Reference ID foreign key on 10_Bench_Assess', () => {
  const seed = createSeedWorkbook();
  const validRefIds = seed.references.map((r) => r.referenceId);

  const srcRes = parseCsvForTarget('02_Source_Data', getCsvTemplate('02_Source_Data'), validRefIds);
  assert.equal(srcRes.ok, true);
  if (srcRes.ok) assert.equal(srcRes.data.length, 1);

  const refRes = parseCsvForTarget('09_Reference_Lib', getCsvTemplate('09_Reference_Lib'), validRefIds);
  assert.equal(refRes.ok, true);
  if (refRes.ok) assert.equal(refRes.data.length, 1);

  const asmRes = parseCsvForTarget('10_Bench_Assess', getCsvTemplate('10_Bench_Assess'), validRefIds);
  assert.equal(asmRes.ok, true);
  if (asmRes.ok) assert.equal(asmRes.data.length, 1);

  // Invalid Reference ID must be rejected
  const badAsmCsv = getCsvTemplate('10_Bench_Assess').replace('REF-007', 'REF-999');
  const badAsmRes = parseCsvForTarget('10_Bench_Assess', badAsmCsv, validRefIds);
  assert.equal(badAsmRes.ok, false);
});
