import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  computeDashboardSummary,
  filterEvidenceBankRows,
  filterModulesByFramework,
  filterModulesByPdca,
  flattenEvidenceBankRows,
  INTEGRATED_FRAMEWORK_PILLARS,
  PDCA_STAGES,
} from './dashboardMetrics.js';

test('computeDashboardSummary maps all 12 real topics uniquely', () => {
  const summary = computeDashboardSummary(INITIAL_KM_STATE);
  assert.equal(summary.totalModules, 12);
  assert.equal(summary.modules.length, 12);

  const uniqueIds = new Set(summary.modules.map((m) => m.topicId));
  assert.equal(uniqueIds.size, 12);

  assert.equal(
    summary.completedModules + summary.inProgressModules + summary.pendingModules,
    12
  );
  assert.ok(summary.totalEvidence > 0);
  assert.ok(summary.overallProgressPercent >= 0 && summary.overallProgressPercent <= 100);
  assert.ok(summary.moduleCompletionPercent >= 0 && summary.moduleCompletionPercent <= 100);
  assert.equal(summary.totalPdfCount, 4);
  assert.equal(summary.totalPdfPages, 163);
});

test('computeDashboardSummary computes 5 performance bars, 3 verified curriculum bars, and 3 PA dimensions from real data', () => {
  const summary = computeDashboardSummary(INITIAL_KM_STATE);
  assert.equal(summary.paDimensions.length, 3);
  assert.deepEqual(
    summary.paDimensions.map((dim) => dim.totalTopics),
    [5, 3, 4]
  );
  for (const dim of summary.paDimensions) {
    assert.ok(dim.percent >= 0 && dim.percent <= 100);
    assert.ok(dim.firstTopicId.length > 0);
  }

  assert.equal(summary.performanceBars.length, 5);
  for (const bar of summary.performanceBars) {
    assert.ok(bar.percent >= 0 && bar.percent <= 100);
    assert.ok(bar.targetTopicId.length > 0);
  }

  assert.equal(summary.verifiedCurriculumBars.length, 3);
});

test('filterModulesByPdca and filterModulesByFramework filter accurately across all stages and Integrated Framework pillars', () => {
  const summary = computeDashboardSummary(INITIAL_KM_STATE);
  assert.equal(filterModulesByPdca(summary.modules, 'all').length, 12);
  assert.equal(filterModulesByFramework(summary.modules, 'all').length, 12);

  assert.equal(PDCA_STAGES.length, 4);
  for (const stage of PDCA_STAGES) {
    const filtered = filterModulesByPdca(summary.modules, stage.code);
    assert.ok(filtered.length > 0, `Expected modules for stage ${stage.code}`);
    assert.ok(filtered.every((m) => m.pdca.includes(stage.code)));
  }

  assert.equal(INTEGRATED_FRAMEWORK_PILLARS.length, 5);
  for (const pillar of INTEGRATED_FRAMEWORK_PILLARS) {
    const filtered = filterModulesByFramework(summary.modules, pillar.id);
    assert.ok(filtered.length > 0, `Expected modules for framework ${pillar.id}`);
    assert.ok(filtered.every((m) => m.frameworks.includes(pillar.id)));
  }
});

test('flattenEvidenceBankRows and filterEvidenceBankRows search across topics and file types', () => {
  const allRows = flattenEvidenceBankRows(INITIAL_KM_STATE.topics);
  assert.ok(allRows.length >= 15);
  assert.equal(filterEvidenceBankRows(allRows, '', 'all').length, allRows.length);

  const byKeyword = filterEvidenceBankRows(allRows, 'ส23105', 'all');
  assert.ok(byKeyword.length > 0);

  const firstType = allRows[0].ev.fileType;
  const byType = filterEvidenceBankRows(allRows, '', firstType);
  assert.ok(byType.length > 0);
  assert.ok(byType.every((r) => r.ev.fileType === firstType));
});

test('computeDashboardSummary updates progress when topic statuses change', () => {
  const mutated = {
    ...INITIAL_KM_STATE,
    topics: INITIAL_KM_STATE.topics.map((t) => ({
      ...t,
      status: 'ครบถ้วน',
      evidenceRows: t.evidenceRows.map((row) => ({ ...row, status: 'ครบถ้วน' })),
    })),
  };

  const summary = computeDashboardSummary(mutated);
  assert.equal(summary.completedModules, 12);
  assert.equal(summary.inProgressModules, 0);
  assert.equal(summary.pendingModules, 0);
  assert.equal(summary.overallProgressPercent, 100);
  assert.equal(summary.moduleCompletionPercent, 100);
});
