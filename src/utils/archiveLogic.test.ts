import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLOZE_DRILLS,
  EXAM_BANK,
  FLASHCARDS_BANK,
  FULL_TEXTS,
  GLOSSARY_TERMS,
  INTERVIEW_QS,
  LESSON_QUIZZES,
  MODULES,
  SCHEDULES,
  VAULT_CARDS,
} from '../data/archiveData';
import {
  applyLeitnerQueueAction,
  calculateLinearMeterEstimates,
  calculateProgress,
  calculateStorageCapacity,
  checkClozeAnswer,
  computeAxisBreakdown,
  computeExamStats,
  computeGuidedNextSteps,
  evaluateLessonQuiz,
  filterSchedules,
  parseLegalTextBlocks,
  parseProgressBackup,
  parseVaultBlurTokens,
  scheduleFlashcardReview,
  searchGlobalEncyclopedia,
  serializeProgressBackup,
} from './archiveLogic';

test('parseVaultBlurTokens splits [[...]] recitation segments accurately', () => {
  const tokens = parseVaultBlurTokens('المادة [[35]] تعاقب من [[3 إلى 6 سنوات]] ولو دون غش.');
  assert.equal(tokens.length, 5);
  assert.deepEqual(tokens[1], { kind: 'blur', value: '35', tokenIndex: 0 });
  assert.deepEqual(tokens[3], { kind: 'blur', value: '3 إلى 6 سنوات', tokenIndex: 1 });
});

test('applyLeitnerQueueAction removes mastered card and re-queues missed card at end', () => {
  const q1 = ['fc_01', 'fc_02', 'fc_03'];
  assert.deepEqual(applyLeitnerQueueAction(q1, 'fc_01', 'missed'), ['fc_02', 'fc_03', 'fc_01']);
  assert.deepEqual(applyLeitnerQueueAction(q1, 'fc_01', 'mastered'), ['fc_02', 'fc_03']);
});

test('checkClozeAnswer validates verbatim legal answers', () => {
  const first = CLOZE_DRILLS[0];
  assert.equal(checkClozeAnswer(first, first.correctIndex).isCorrect, true);
  assert.equal(checkClozeAnswer(first, (first.correctIndex + 1) % first.options.length).isCorrect, false);
});

test('computeGuidedNextSteps returns 3 actionable dynamic next steps', () => {
  const steps = computeGuidedNextSteps({
    modules: MODULES,
    checkedMap: {},
    lessonQuizScores: {},
    vaultCards: VAULT_CARDS,
    vaultMastered: {},
    dueFlashcards: 12,
    clozeSolvedCount: 0,
    totalCloze: CLOZE_DRILLS.length,
  });
  assert.equal(steps.length, 3);
  assert.equal(steps[0].targetTab, 'vault');
  assert.equal(steps[1].targetTab, 'lessons');
  assert.equal(steps[2].targetTab, 'recall');
});

test('each of the 9 training units has exactly 5 concise verbatim quiz questions', () => {
  assert.equal(MODULES.length, 9);
  for (const mod of MODULES) {
    const qs = LESSON_QUIZZES[mod.id] ?? [];
    assert.equal(qs.length, 5, `Unit ${mod.id} should have 5 quiz questions`);
  }
});

test('evaluateLessonQuiz enforces 80% pass threshold for full unit mastery', () => {
  const m0Qs = LESSON_QUIZZES.m0;
  const answers4of5: Record<string, number> = {};
  m0Qs.forEach((q, idx) => {
    answers4of5[q.id] = idx < 4 ? q.ans : (q.ans + 1) % q.opts.length;
  });
  const res = evaluateLessonQuiz(m0Qs, answers4of5);
  assert.equal(res.percent, 80);
  assert.equal(res.passed, true);

  const answers3of5: Record<string, number> = {};
  m0Qs.forEach((q, idx) => {
    answers3of5[q.id] = idx < 3 ? q.ans : (q.ans + 1) % q.opts.length;
  });
  assert.equal(evaluateLessonQuiz(m0Qs, answers3of5).passed, false);
});

test('calculateProgress computes checklist and full mastery accurately', () => {
  const checked: Record<string, boolean> = {};
  MODULES[0].items.forEach((_, idx) => {
    checked[`${MODULES[0].id}_${idx}`] = true;
  });
  const s1 = calculateProgress(MODULES, checked, {});
  assert.equal(s1.completedModules, 1);
  assert.equal(s1.fullyMasteredModules, 0);

  const s2 = calculateProgress(MODULES, checked, {
    [MODULES[0].id]: { bestPercent: 100, lastPercent: 100, passed: true, attempts: 1, answers: {} },
  });
  assert.equal(s2.fullyMasteredModules, 1);
});

test('searchGlobalEncyclopedia indexes Mandatory Vault alongside lessons, texts, schedules, and recall items', () => {
  const vaultHits = searchGlobalEncyclopedia('73,890', {
    vault: VAULT_CARDS,
    modules: MODULES,
    texts: FULL_TEXTS,
    schedules: SCHEDULES,
    exams: EXAM_BANK,
    interviews: INTERVIEW_QS,
    flashcards: FLASHCARDS_BANK,
    glossary: GLOSSARY_TERMS,
  });
  assert.ok(vaultHits.some((h) => h.kind === 'vault'));
});

test('scheduleFlashcardReview, exam stats, axis breakdown, and linear meter math stay deterministic', () => {
  const now = 1_700_000_000_000;
  const rec = scheduleFlashcardReview(undefined, 'mastered', now);
  assert.ok(rec.box >= 4);
  const hard = scheduleFlashcardReview(rec, 'hard', now);
  assert.equal(hard.box, 1);

  const stats = computeExamStats(EXAM_BANK, { 0: EXAM_BANK[0].ans }, null);
  assert.equal(stats.percent, 100);
  const { weakest } = computeAxisBreakdown(EXAM_BANK, { 0: (EXAM_BANK[0].ans + 1) % 4 });
  assert.ok(weakest !== null && weakest.percent === 0);

  assert.equal(calculateLinearMeterEstimates(10).boxes, 100);
  assert.equal(calculateStorageCapacity({ boxes: 60, widthCm: 10, shelfLen: 1, shelvesPerBay: 6 }).bays, 1);
  assert.ok(filterSchedules(SCHEDULES, '5410', 'all', 'all').length >= 1);
  assert.ok(parseLegalTextBlocks(FULL_TEXTS[0].fullText).some((b) => b.kind === 'article'));
});

test('v3 JSON backup round-trips vaultMastered, clozeSolved, and sprintBestScore cleanly', () => {
  const json = serializeProgressBackup({
    theme: 'dark',
    checkedMap: { m0_0: true },
    notesMap: { m0: 'ملاحظة' },
    masteryMap: { 0: 'ok' },
    examAnswers: { 0: 1 },
    bestExamScore: 93,
    vaultMastered: { v_t1_1: true, v_t1_2: true },
    clozeSolved: { cl_01: true },
    sprintBestScore: 18,
  });
  const parsed = parseProgressBackup(json);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.vaultMastered?.v_t1_2, true);
    assert.equal(parsed.data.clozeSolved?.cl_01, true);
    assert.equal(parsed.data.sprintBestScore, 18);
  }
});
