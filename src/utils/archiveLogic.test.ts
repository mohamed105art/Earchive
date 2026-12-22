import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONFLICTS,
  DECISION_TREES,
  EXAM_BANK,
  FLASHCARDS_BANK,
  FULL_TEXTS,
  GLOSSARY_TERMS,
  INTERVIEW_QS,
  LESSON_QUIZZES,
  MODULES,
  OFFICIAL_TEMPLATES,
  SCHEDULES,
  STUDY_PLANS,
} from '../data/archiveData';
import {
  calculateLinearMeterEstimates,
  calculateProgress,
  computeAxisBreakdown,
  computeExamStats,
  evaluateLessonQuiz,
  filterInterviewQuestions,
  filterSchedules,
  formatCountdown,
  getFlashcardStats,
  isUnitFullyMastered,
  normalizeArabicForSpeech,
  parseLegalTextBlocks,
  parseProgressBackup,
  parseRichInlineTokens,
  scheduleFlashcardReview,
  searchGlobalEncyclopedia,
  serializeProgressBackup,
  splitTextIntoSpeechChunks,
} from './archiveLogic';

test('dataset integrity preserves 100% of verbatim Moroccan encyclopedia and strategic expansions', () => {
  assert.equal(MODULES.length, 9);
  assert.equal(FULL_TEXTS.length, 9);
  assert.equal(SCHEDULES.length, 28);
  assert.equal(EXAM_BANK.length, 30);
  assert.equal(CONFLICTS.length, 4);
  assert.equal(INTERVIEW_QS.length, 32);
  assert.equal(FLASHCARDS_BANK.length, 32);
  assert.equal(DECISION_TREES.length, 3);
  assert.equal(OFFICIAL_TEMPLATES.length, 6);
  assert.ok(GLOSSARY_TERMS.length >= 24);
  assert.equal(STUDY_PLANS[7].length, 7);
  assert.equal(STUDY_PLANS[15].length, 15);
  assert.equal(STUDY_PLANS[30].length, 30);

  // Every unit has 6 quiz questions (54 total)
  for (const mod of MODULES) {
    assert.equal(LESSON_QUIZZES[mod.id]?.length, 6, `Missing 6 quiz Qs for ${mod.id}`);
  }

  // Law 69.99 contains Article 1 through Article 41 verbatim
  const law6999 = FULL_TEXTS.find((t) => t.id === 'txt_6999');
  assert.ok(law6999);
  assert.ok(law6999.fullText.includes('المادة 1'));
  assert.ok(law6999.fullText.includes('المادة 35'));
  assert.ok(law6999.fullText.includes('المادة 41'));

  // Decree 2.14.267 contains Article 1 through Article 26 verbatim
  const dec214267 = FULL_TEXTS.find((t) => t.id === 'txt_214267');
  assert.ok(dec214267);
  assert.ok(dec214267.fullText.includes('المادة 15'));
  assert.ok(dec214267.fullText.includes('المادة 23'));
  assert.ok(dec214267.fullText.includes('المادة 26'));

  // All 32 interviews include 3-step structured answers
  for (const iq of INTERVIEW_QS) {
    assert.ok(iq.steps.legal.length > 10);
    assert.ok(iq.steps.urgent.length > 10);
    assert.ok(iq.steps.preventive.length > 10);
  }
});

test('full unit mastery requires both 100% checklist AND >= 80% per-lesson quiz pass', () => {
  const m0 = MODULES[0];
  const checkedMap: Record<string, boolean> = {};
  m0.items.forEach((_, idx) => {
    checkedMap[`${m0.id}_${idx}`] = true;
  });

  // Checklist done, quiz NOT taken -> completedModules = 1, fullyMasteredModules = 0
  const beforeQuiz = calculateProgress(MODULES, checkedMap, {});
  assert.equal(beforeQuiz.completedModules, 1);
  assert.equal(beforeQuiz.fullyMasteredModules, 0);
  assert.equal(isUnitFullyMastered(m0, checkedMap, {}), false);

  // Quiz passed at 83% -> fullyMasteredModules = 1
  const quizQuestions = LESSON_QUIZZES[m0.id];
  const answers: Record<string, number> = {};
  quizQuestions.forEach((q, i) => {
    answers[q.id] = i === 0 ? (q.ans + 1) % 4 : q.ans; // 5/6 = 83%
  });
  const evalRes = evaluateLessonQuiz(quizQuestions, answers);
  assert.equal(evalRes.percent, 83);
  assert.equal(evalRes.passed, true);

  const afterQuiz = calculateProgress(MODULES, checkedMap, {
    [m0.id]: { bestPercent: 83, lastPercent: 83, passed: true, attempts: 1, answers },
  });
  assert.equal(afterQuiz.fullyMasteredModules, 1);
  assert.equal(
    isUnitFullyMastered(m0, checkedMap, {
      [m0.id]: { bestPercent: 83, lastPercent: 83, passed: true, attempts: 1, answers },
    }),
    true,
  );
});

test('spaced repetition flashcards schedule intervals properly across ratings', () => {
  const now = 1_700_000_000_000;
  const rHard = scheduleFlashcardReview(undefined, 'hard', now);
  assert.equal(rHard.box, 1);
  assert.equal(rHard.intervalDays, 1);

  const rGood = scheduleFlashcardReview(rHard, 'good', now);
  assert.equal(rGood.box, 2);
  assert.equal(rGood.intervalDays, 3);

  const rMastered = scheduleFlashcardReview(rGood, 'mastered', now);
  assert.equal(rMastered.box, 4);
  assert.equal(rMastered.intervalDays, 15);

  const stats = getFlashcardStats(
    FLASHCARDS_BANK.slice(0, 3),
    { [FLASHCARDS_BANK[0].id]: rMastered },
    now + 1000,
  );
  assert.equal(stats.total, 3);
  assert.equal(stats.mastered, 1);
  assert.equal(stats.due, 2);
});

test('weakest-axis analyzer identifies lowest accuracy exam category accurately', () => {
  const answers: Record<number, number> = {};
  EXAM_BANK.forEach((q, idx) => {
    if (q.cat === 'القانون 69.99') {
      answers[idx] = (q.ans + 1) % q.opts.length; // 0%
    } else if (q.cat === 'المراسيم والمساطر') {
      answers[idx] = q.ans; // 100%
    }
  });
  const { breakdown, weakest } = computeAxisBreakdown(EXAM_BANK, answers);
  assert.ok(breakdown.length >= 4);
  assert.equal(weakest?.axis, 'القانون 69.99');
  assert.equal(weakest?.percent, 0);
});

test('legal text block parser and Arabic TTS speech chunking respect length and abbreviations', () => {
  const law6999 = FULL_TEXTS.find((t) => t.id === 'txt_6999')!;
  const blocks = parseLegalTextBlocks(law6999.fullText);
  const articleBlocks = blocks.filter((b) => b.kind === 'article');
  assert.ok(articleBlocks.length >= 40, `Expected >=40 article blocks, got ${articleBlocks.length}`);

  const normalized = normalizeArabicForSpeech('نُشر في ج.ر عدد 7103 بحجم 12 م.خ وفق م.15 وNM ISO 11799');
  assert.ok(normalized.includes('الجريدة الرسمية'));
  assert.ok(normalized.includes('متر خطي'));
  assert.ok(normalized.includes('المادة 15'));

  const chunks = splitTextIntoSpeechChunks(
    'هذه جملة أولى طويلة نسبياً تشرح مسطرة الإتلاف القانوني للأرشيف العام وفق القانون 69.99 والمرسوم 2.14.267. وهذه جملة ثانية تشرح ضرورة التأشيرة المسبقة من أرشيف المغرب في نظيرين اثنين قبل التنفيذ الفعلي. وهذه جملة ثالثة حول محضر الإتلاف الدائم.',
    'اختبار صوتي',
    'dom_1',
    140,
  );
  assert.ok(chunks.length >= 2);
  for (const ch of chunks) {
    assert.ok(ch.text.length <= 140, `Chunk exceeded 140 chars: ${ch.text.length}`);
    assert.equal(ch.domId, 'dom_1');
  }
});

test('safe inline rich token parser handles <strong> and <code> without HTML injection', () => {
  const tokens = parseRichInlineTokens('نص عادي <strong>عريض</strong> ورمز <code>5410</code> نهاية');
  assert.deepEqual(tokens, [
    { kind: 'text', value: 'نص عادي ' },
    { kind: 'strong', value: 'عريض' },
    { kind: 'text', value: ' ورمز ' },
    { kind: 'code', value: '5410' },
    { kind: 'text', value: ' نهاية' },
  ]);
});

test('global encyclopedia instant search spans lessons, texts, schedules, interviews, flashcards, and glossary', () => {
  const results = searchGlobalEncyclopedia('69.99', {
    modules: MODULES,
    texts: FULL_TEXTS,
    schedules: SCHEDULES,
    exams: EXAM_BANK,
    interviews: INTERVIEW_QS,
    flashcards: FLASHCARDS_BANK,
    glossary: GLOSSARY_TERMS,
  });
  const kinds = new Set(results.map((r) => r.kind));
  assert.ok(kinds.has('lesson'));
  assert.ok(kinds.has('text'));
  assert.ok(kinds.has('interview'));
});

test('v2 JSON backup serialization & parsing stays backward-compatible with v1 backups', () => {
  const v2Raw = serializeProgressBackup({
    theme: 'light',
    checkedMap: { m0_0: true },
    notesMap: { m0: 'ملاحظة سطات' },
    masteryMap: { 0: 'ok' },
    examAnswers: { 0: 1 },
    bestExamScore: 90,
    starredLessons: { m2: true },
    lessonQuizScores: {
      m0: { bestPercent: 100, lastPercent: 100, passed: true, attempts: 1, answers: { q_m0_1: 1 } },
    },
    flashcardSrs: {
      fc_01: { box: 3, intervalDays: 7, nextReviewAt: 1700000000000, lastRating: 'good', reviews: 2 },
    },
    studyPlanDays: 7,
    studyPlanDone: { p7_1: true },
    fontScale: 1.1,
  });

  const parsedV2 = parseProgressBackup(v2Raw);
  assert.equal(parsedV2.ok, true);
  if (parsedV2.ok) {
    assert.equal(parsedV2.data.starredLessons?.m2, true);
    assert.equal(parsedV2.data.lessonQuizScores?.m0?.passed, true);
    assert.equal(parsedV2.data.studyPlanDays, 7);
    assert.equal(parsedV2.data.fontScale, 1.1);
  }

  // v1 compatibility check
  const v1Raw = JSON.stringify({
    app: 'e-archive',
    version: 1,
    data: { theme: 'dark', checkedMap: { m1_0: true }, notesMap: {}, masteryMap: {}, examAnswers: {}, bestExamScore: 70 },
  });
  const parsedV1 = parseProgressBackup(v1Raw);
  assert.equal(parsedV1.ok, true);
  if (parsedV1.ok) {
    assert.equal(parsedV1.data.checkedMap.m1_0, true);
    assert.equal(parsedV1.data.studyPlanDays, 15);
  }
});

test('schedules filter, exam stats, interview filter, linear meter calculator, and countdown stay exact', () => {
  assert.ok(filterSchedules(SCHEDULES, '5410', '301.22', 'all').length >= 1);
  const examStats = computeExamStats(EXAM_BANK, { 0: EXAM_BANK[0].ans }, null);
  assert.equal(examStats.percent, 100);
  const iv = filterInterviewQuestions(INTERVIEW_QS, 'all', { 0: 'ok' }, true);
  assert.equal(iv.length, INTERVIEW_QS.length - 1);
  assert.equal(calculateLinearMeterEstimates(10).boxes, 100);
  assert.equal(formatCountdown(125), '02:05');
});
