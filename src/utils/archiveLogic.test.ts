import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONFLICTS,
  EXAM_BANK,
  INTERVIEW_QS,
  LIBRARY,
  MODULES,
  SCHEDULES,
} from '../data/archiveData';
import {
  calculateProgress,
  calculateStorageCapacity,
  computeExamStats,
  filterInterviewQuestions,
  filterLibrary,
  filterModules,
  filterSchedules,
  formatTimer,
  getFilteredExamEntries,
  parseProgressBackup,
  serializeProgressBackup,
} from './archiveLogic';

test('dataset integrity preserves 100% of original records', () => {
  assert.equal(MODULES.length, 8);
  assert.equal(SCHEDULES.length, 28);
  assert.equal(LIBRARY.length, 12);
  assert.equal(EXAM_BANK.length, 24);
  assert.equal(INTERVIEW_QS.length, 16);
  assert.equal(CONFLICTS.length, 4);
});

test('calculateProgress computes exact module checklist percentages', () => {
  const empty = calculateProgress(MODULES, {});
  assert.equal(empty.doneItems, 0);
  assert.equal(empty.totalItems, 30);
  assert.equal(empty.percent, 0);

  const partial = calculateProgress(MODULES, {
    m1_0: true,
    m1_1: true,
    m1_2: true,
  });
  assert.equal(partial.doneItems, 3);
  assert.equal(partial.percent, 10);
});

test('filterModules searches across Arabic headings, legal articles, and tips', () => {
  const art46 = filterModules(MODULES, 'المادة 46');
  assert.equal(art46.length, 1);
  assert.equal(art46[0].id, 'm1');

  const iso = filterModules(MODULES, 'ISO 11799');
  assert.ok(iso.some((m) => m.id === 'm5'));

  const none = filterModules(MODULES, 'كلمة غير موجودة نهائياً');
  assert.equal(none.length, 0);
});

test('filterSchedules combines text search, decision filter, and fate filter', () => {
  const adoul = filterSchedules(SCHEDULES, 'العدول', 'all', 'all');
  assert.equal(adoul.length, 1);
  assert.equal(adoul[0].code, '213.15');

  const only300Permanent = filterSchedules(SCHEDULES, '', '300.22', 'دائم');
  assert.equal(only300Permanent.length, 6);

  const series914 = filterSchedules(SCHEDULES, '914', '301.22', 'all');
  assert.equal(series914.length, 6);
});

test('filterLibrary filters by category and search query', () => {
  const tech = filterLibrary(LIBRARY, '', 'معايير تقنية');
  assert.equal(tech.length, 2);

  const byText = filterLibrary(LIBRARY, '2/2024', 'all');
  assert.equal(byText.length, 1);
  assert.equal(byText[0].id, 'l9');
});

test('computeExamStats and getFilteredExamEntries track accuracy and best score threshold', () => {
  const underThreshold = computeExamStats(
    EXAM_BANK,
    { 0: EXAM_BANK[0].ans, 1: EXAM_BANK[1].ans },
    null,
  );
  assert.equal(underThreshold.correct, 2);
  assert.equal(underThreshold.wrong, 0);
  assert.equal(underThreshold.nextBestScore, null);

  const answers: Record<number, number> = {
    0: EXAM_BANK[0].ans,
    1: EXAM_BANK[1].ans,
    2: EXAM_BANK[2].ans,
    3: EXAM_BANK[3].ans,
    4: (EXAM_BANK[4].ans + 1) % 4,
  };
  const stats = computeExamStats(EXAM_BANK, answers, null);
  assert.equal(stats.correct, 4);
  assert.equal(stats.wrong, 1);
  assert.equal(stats.nextBestScore, 80);

  const wrongOnly = getFilteredExamEntries(EXAM_BANK, 'all', true, answers);
  assert.equal(wrongOnly.length, 1);
  assert.equal(wrongOnly[0].bankIndex, 4);
});

test('filterInterviewQuestions filters accurately by category', () => {
  const all = filterInterviewQuestions(INTERVIEW_QS, 'all');
  assert.equal(all.length, 16);

  const scenarios = filterInterviewQuestions(INTERVIEW_QS, 'نوازل وقيادة');
  assert.equal(scenarios.length, 6);
});

test('calculateStorageCapacity computes default and custom linear meters and bays', () => {
  const defaults = calculateStorageCapacity({
    boxes: 1200,
    widthCm: 10,
    shelfLen: 1,
    shelvesPerBay: 6,
  });
  assert.equal(defaults.linearMeters, 120);
  assert.equal(defaults.bays, 20);
  assert.equal(defaults.boxesPerBay, 60);

  const doubled = calculateStorageCapacity({
    boxes: 2400,
    widthCm: 10,
    shelfLen: 1,
    shelvesPerBay: 6,
  });
  assert.equal(doubled.linearMeters, 240);
  assert.equal(doubled.bays, 40);
  assert.equal(doubled.boxesPerBay, 60);
});

test('formatTimer formats mm:ss with zero padding', () => {
  assert.equal(formatTimer(300), '05:00');
  assert.equal(formatTimer(120), '02:00');
  assert.equal(formatTimer(59), '00:59');
  assert.equal(formatTimer(0), '00:00');
});

test('serializeProgressBackup and parseProgressBackup round-trip validly and reject malformed JSON', () => {
  const original = {
    theme: 'light' as const,
    checkedMap: { m1_0: true, m2_1: false },
    notesMap: { m1: 'ملاحظة للمراجعة' },
    masteryMap: { 0: 'ok' as const, 2: 'rev' as const },
    examAnswers: { 0: 1, 3: 2 },
    bestExamScore: 92,
  };

  const json = serializeProgressBackup(original);
  const parsed = parseProgressBackup(json);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.deepEqual(parsed.data, original);
  }

  const badJson = parseProgressBackup('{not valid json');
  assert.equal(badJson.ok, false);

  const unrelatedJson = parseProgressBackup(JSON.stringify({ hello: 'world' }));
  assert.equal(unrelatedJson.ok, false);

  const sanitized = parseProgressBackup(
    JSON.stringify({
      data: {
        theme: 'invalid',
        checkedMap: { m1_0: true, bad: 'yes' },
        notesMap: { m1: 'ok', bad: 123 },
        masteryMap: { 0: 'ok', 1: 'nope', '-2': 'ok' },
        examAnswers: { 0: 2, 1: 99 },
        bestExamScore: 150,
      },
    }),
  );
  assert.equal(sanitized.ok, true);
  if (sanitized.ok) {
    assert.equal(sanitized.data.theme, 'dark');
    assert.deepEqual(sanitized.data.checkedMap, { m1_0: true });
    assert.deepEqual(sanitized.data.notesMap, { m1: 'ok' });
    assert.deepEqual(sanitized.data.masteryMap, { 0: 'ok' });
    assert.deepEqual(sanitized.data.examAnswers, { 0: 2 });
    assert.equal(sanitized.data.bestExamScore, null);
  }
});
