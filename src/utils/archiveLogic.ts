import type {
  ClozeQuestion,
  ExamQuestion,
  FlashcardItem,
  FlashcardRating,
  FlashcardSrsRecord,
  FullLegalText,
  GlobalSearchResult,
  GlossaryTerm,
  GuidedStep,
  InterviewQuestion,
  LessonQuizQuestion,
  LessonQuizScore,
  MasteryStatus,
  RetentionSchedule,
  StudyPlanDuration,
  ThemeMode,
  TrainingModule,
  VaultCard,
} from '../types/archive';

export const STORAGE_KEYS = {
  checked: 'arch_chk_v1',
  notes: 'arch_notes_v1',
  mastery: 'arch_mast_v1',
  examAnswers: 'arch_exam_ans_v1',
  bestExam: 'arch_exam_best_v1',
  theme: 'arch_theme_v1',
  starred: 'arch_starred_v2',
  lessonQuizzes: 'arch_lesson_quizzes_v2',
  flashcardSrs: 'arch_flashcards_srs_v2',
  studyPlanDays: 'arch_study_plan_days_v2',
  studyPlanDone: 'arch_study_plan_done_v2',
  fontScale: 'arch_font_scale_v2',
  vaultMastered: 'arch_vault_mastered_v3',
  clozeSolved: 'arch_cloze_solved_v3',
  sprintBestScore: 'arch_sprint_best_v3',
} as const;

export const LESSON_PASS_THRESHOLD = 80;

export interface ProgressBackupData {
  theme: ThemeMode;
  checkedMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  masteryMap: Record<number, MasteryStatus>;
  examAnswers: Record<number, number>;
  bestExamScore: number | null;
  starredLessons?: Record<string, boolean>;
  lessonQuizScores?: Record<string, LessonQuizScore>;
  flashcardSrs?: Record<string, FlashcardSrsRecord>;
  studyPlanDays?: StudyPlanDuration;
  studyPlanDone?: Record<string, boolean>;
  fontScale?: number;
  vaultMastered?: Record<string, boolean>;
  clozeSolved?: Record<string, boolean>;
  sprintBestScore?: number | null;
}

export interface ProgressBackupFile {
  app: 'e-archive';
  version: 1 | 2 | 3;
  exportedAt: string;
  data: ProgressBackupData;
}

export interface ProgressSummary {
  totalItems: number;
  doneItems: number;
  completedModules: number;
  fullyMasteredModules: number;
  percent: number;
}

export function isUnitChecklistComplete(
  module: TrainingModule,
  checkedMap: Record<string, boolean>,
): boolean {
  return module.items.length > 0 && module.items.every((_, idx) => Boolean(checkedMap[`${module.id}_${idx}`]));
}

export function isUnitFullyMastered(
  module: TrainingModule,
  checkedMap: Record<string, boolean>,
  lessonQuizScores: Record<string, LessonQuizScore> = {},
): boolean {
  const checklistDone = isUnitChecklistComplete(module, checkedMap);
  const quizPassed = Boolean(lessonQuizScores[module.id]?.passed);
  return checklistDone && quizPassed;
}

export function calculateProgress(
  modules: TrainingModule[],
  checkedMap: Record<string, boolean>,
  lessonQuizScores: Record<string, LessonQuizScore> = {},
): ProgressSummary {
  let totalItems = 0;
  let doneItems = 0;
  let completedModules = 0;
  let fullyMasteredModules = 0;

  for (const mod of modules) {
    let modDone = 0;
    mod.items.forEach((_, idx) => {
      totalItems += 1;
      if (checkedMap[`${mod.id}_${idx}`]) {
        doneItems += 1;
        modDone += 1;
      }
    });
    if (mod.items.length > 0 && modDone === mod.items.length) {
      completedModules += 1;
      if (lessonQuizScores[mod.id]?.passed) {
        fullyMasteredModules += 1;
      }
    }
  }

  const percent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
  return { totalItems, doneItems, completedModules, fullyMasteredModules, percent };
}

export function evaluateLessonQuiz(
  questions: LessonQuizQuestion[],
  answers: Record<string, number>,
): { correct: number; total: number; answered: number; percent: number; passed: boolean } {
  const total = questions.length;
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] !== undefined) {
      answered += 1;
      if (answers[q.id] === q.ans) {
        correct += 1;
      }
    }
  }
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return {
    correct,
    total,
    answered,
    percent,
    passed: total > 0 && answered === total && percent >= LESSON_PASS_THRESHOLD,
  };
}

export function normalizeArabicText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

export function stripRichTags(input: string): string {
  return input.replace(/<\/?(strong|code|em|b|i)>/gi, '').replace(/\[\[|\]\]/g, '');
}

export interface RichInlineToken {
  kind: 'text' | 'strong' | 'code';
  value: string;
}

export function parseRichInlineTokens(input: string): RichInlineToken[] {
  const tokens: RichInlineToken[] = [];
  const regex = /<(strong|code)>([\s\S]*?)<\/\1>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    const tag = match[1].toLowerCase() === 'code' ? 'code' : 'strong';
    tokens.push({ kind: tag, value: match[2] });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return tokens;
}

export interface VaultBlurToken {
  kind: 'text' | 'blur';
  value: string;
  tokenIndex?: number;
}

export function parseVaultBlurTokens(input: string): VaultBlurToken[] {
  const tokens: VaultBlurToken[] = [];
  const regex = /\[\[([\s\S]*?)\]\]/g;
  let lastIndex = 0;
  let blurCounter = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    tokens.push({ kind: 'blur', value: match[1], tokenIndex: blurCounter });
    blurCounter += 1;
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return tokens;
}

export function estimateReadingMinutes(module: TrainingModule): number {
  const plainText = [
    module.intro,
    module.tip,
    ...module.sections.flatMap((s) => [s.h, ...s.pts.map(stripRichTags)]),
    ...module.items,
  ].join(' ');
  const words = plainText.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 165));
}

export interface LegalTextBlock {
  kind: 'heading' | 'article' | 'paragraph';
  label?: string;
  text: string;
}

export function parseLegalTextBlocks(fullText: string): LegalTextBlock[] {
  const lines = fullText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks: LegalTextBlock[] = [];
  for (const line of lines) {
    if (/^(القسم|الباب|الفرع|الجزء|الملحق|أولاً|ثانياً|ثالثاً|رابعاً|المعيار|\d+\.)\s*/.test(line) && line.length < 130) {
      blocks.push({ kind: 'heading', text: line });
      continue;
    }
    const artMatch = line.match(/^(المادة\s+\d+(?:\s*مكرر)?)\s*[:\-–]?\s*(.*)$/);
    if (artMatch) {
      if (artMatch[2]) {
        blocks.push({ kind: 'article', label: artMatch[1], text: artMatch[2] });
      } else {
        blocks.push({ kind: 'article', label: artMatch[1], text: '' });
      }
      continue;
    }
    const prev = blocks[blocks.length - 1];
    if (prev && prev.kind === 'article' && !prev.text) {
      prev.text = line;
    } else if (prev && prev.kind === 'article' && prev.text.length < 600) {
      prev.text = `${prev.text}\n${line}`;
    } else {
      blocks.push({ kind: 'paragraph', text: line });
    }
  }
  return blocks;
}

export function filterSchedules(
  schedules: RetentionSchedule[],
  query: string,
  decisionFilter: string,
  fateFilter: string,
): RetentionSchedule[] {
  const q = normalizeArabicText(query);
  return schedules.filter((row) => {
    const matchesDecision = decisionFilter === 'all' || row.dec === decisionFilter;
    const matchesFate = fateFilter === 'all' || row.fate === fateFilter;
    const matchesQuery =
      !q ||
      normalizeArabicText(`${row.code} ${row.title} ${row.dur} ${row.fate} ${row.note}`).includes(q);
    return matchesDecision && matchesFate && matchesQuery;
  });
}

export interface ExamStats {
  answered: number;
  correct: number;
  wrong: number;
  percent: number;
  nextBestScore: number | null;
}

export function computeExamStats(
  bank: ExamQuestion[],
  examAnswers: Record<number, number>,
  currentBestScore: number | null,
): ExamStats {
  let answered = 0;
  let correct = 0;
  bank.forEach((q, idx) => {
    if (examAnswers[idx] !== undefined) {
      answered += 1;
      if (examAnswers[idx] === q.ans) {
        correct += 1;
      }
    }
  });
  const wrong = answered - correct;
  const percent = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const nextBestScore =
    answered > 0 && (currentBestScore === null || percent > currentBestScore)
      ? percent
      : currentBestScore;

  return { answered, correct, wrong, percent, nextBestScore };
}

export interface AxisScoreSummary {
  axis: string;
  correct: number;
  answered: number;
  total: number;
  percent: number;
}

export function computeAxisBreakdown(
  bank: ExamQuestion[],
  examAnswers: Record<number, number>,
): { breakdown: AxisScoreSummary[]; weakest: AxisScoreSummary | null } {
  const map = new Map<string, { correct: number; answered: number; total: number }>();

  bank.forEach((q, idx) => {
    const entry = map.get(q.cat) ?? { correct: 0, answered: 0, total: 0 };
    entry.total += 1;
    if (examAnswers[idx] !== undefined) {
      entry.answered += 1;
      if (examAnswers[idx] === q.ans) {
        entry.correct += 1;
      }
    }
    map.set(q.cat, entry);
  });

  const breakdown: AxisScoreSummary[] = Array.from(map.entries()).map(([axis, stats]) => ({
    axis,
    correct: stats.correct,
    answered: stats.answered,
    total: stats.total,
    percent: stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0,
  }));

  const answeredAxes = breakdown.filter((b) => b.answered > 0);
  const weakest =
    answeredAxes.length > 0
      ? [...answeredAxes].sort((a, b) => a.percent - b.percent || b.answered - a.answered)[0]
      : null;

  return { breakdown, weakest };
}

const SRS_BOX_DAYS = [1, 3, 7, 15, 30] as const;

export function scheduleFlashcardReview(
  prev: FlashcardSrsRecord | undefined,
  rating: FlashcardRating,
  nowMs: number = Date.now(),
): FlashcardSrsRecord {
  const currentBox = prev?.box ?? 1;
  let nextBox = currentBox;

  if (rating === 'hard') {
    nextBox = 1;
  } else if (rating === 'good') {
    nextBox = Math.min(5, currentBox + 1);
  } else {
    nextBox = Math.min(5, Math.max(4, currentBox + 2));
  }

  const intervalDays = SRS_BOX_DAYS[nextBox - 1];
  const nextReviewAt = nowMs + intervalDays * 24 * 60 * 60 * 1000;

  return {
    box: nextBox,
    intervalDays,
    nextReviewAt,
    lastRating: rating,
    reviews: (prev?.reviews ?? 0) + 1,
  };
}

/**
 * Leitner active session queue progression:
 * - 'mastered' removes the current card from the session queue.
 * - 'missed' pushes the card to the end of the session queue so it loops back until mastered.
 */
export function applyLeitnerQueueAction(
  queue: string[],
  currentCardId: string,
  outcome: 'mastered' | 'missed',
): string[] {
  const remaining = queue.filter((id) => id !== currentCardId);
  if (outcome === 'missed') {
    return [...remaining, currentCardId];
  }
  return remaining;
}

export function getFlashcardStats(
  cards: FlashcardItem[],
  srsMap: Record<string, FlashcardSrsRecord>,
  nowMs: number = Date.now(),
): { total: number; due: number; mastered: number; hard: number; reviewed: number } {
  let due = 0;
  let mastered = 0;
  let hard = 0;
  let reviewed = 0;

  for (const card of cards) {
    const rec = srsMap[card.id];
    if (!rec) {
      due += 1;
      continue;
    }
    reviewed += 1;
    if (rec.nextReviewAt <= nowMs) {
      due += 1;
    }
    if (rec.lastRating === 'mastered' || rec.box >= 4) {
      mastered += 1;
    }
    if (rec.lastRating === 'hard') {
      hard += 1;
    }
  }

  return { total: cards.length, due, mastered, hard, reviewed };
}

export function checkClozeAnswer(
  question: ClozeQuestion,
  selectedIndex: number,
): { isCorrect: boolean; correctOption: string } {
  return {
    isCorrect: selectedIndex === question.correctIndex,
    correctOption: question.options[question.correctIndex] ?? '',
  };
}

export function computeGuidedNextSteps(params: {
  modules: TrainingModule[];
  checkedMap: Record<string, boolean>;
  lessonQuizScores: Record<string, LessonQuizScore>;
  vaultCards: VaultCard[];
  vaultMastered: Record<string, boolean>;
  dueFlashcards: number;
  clozeSolvedCount: number;
  totalCloze: number;
}): GuidedStep[] {
  const nextModule =
    params.modules.find((m) => !isUnitFullyMastered(m, params.checkedMap, params.lessonQuizScores)) ??
    params.modules[0];

  const remainingTier1 = params.vaultCards.filter((c) => c.tier === 1 && !params.vaultMastered[c.id]);
  const remainingVault = params.vaultCards.filter((c) => !params.vaultMastered[c.id]);

  const step1: GuidedStep = {
    id: 'guide_vault',
    badge: 'الخطوة 1 · حفظ إلزامي',
    title:
      remainingTier1.length > 0
        ? `ثبّت ${remainingTier1.length} بطاقات خطوط حمراء في الخزنة`
        : remainingVault.length > 0
          ? `أتمم ${remainingVault.length} بطاقات متبقية في خزنة الحفظ`
          : 'راجع خزنة الحفظ بوضع التسميع الذاتي',
    detail:
      remainingTier1.length > 0
        ? 'ابدأ بالمستوى 1 (م.46، الزجر 35–37، الآجال، 2.14.267)'
        : 'ممتاز! اختبر ذاكرتك بوضع التعتيم والتسميع',
    targetTab: 'vault',
  };

  const step2: GuidedStep = {
    id: 'guide_lesson',
    badge: 'الخطوة 2 · فهم وتعميق',
    title: `تابع الوحدة ${nextModule.num}: ${nextModule.tag}`,
    detail: nextModule.title,
    targetTab: 'lessons',
    targetId: nextModule.id,
  };

  const step3: GuidedStep =
    params.clozeSolvedCount < params.totalCloze
      ? {
          id: 'guide_recall',
          badge: 'الخطوة 3 · تسميع نشط',
          title:
            params.dueFlashcards > 0
              ? `راجع ${Math.min(8, params.dueFlashcards)} بطاقات أو اختبر الـ 60 ثانية`
              : 'أنجز تمارين ملء الفراغ للأرقام والمواد',
          detail: 'مختبر التسميع النشط (لايتنر + ملء الفراغ + 60 ثانية + QCM)',
          targetTab: 'recall',
          recallMode: params.dueFlashcards > 0 ? 'flashcards' : 'cloze',
        }
      : {
          id: 'guide_sprint',
          badge: 'الخطوة 3 · اختبار السرعة',
          title: 'تحدّي الـ 60 ثانية للاسترجاع أمام اللجنة',
          detail: 'اختبر سرعة البديهة القانونية والرقمية قبل المقابلة',
          targetTab: 'recall',
          recallMode: 'sprint',
        };

  return [step1, step2, step3];
}

export function filterInterviewQuestions(
  questions: InterviewQuestion[],
  category: string,
  masteryMap: Record<number, MasteryStatus>,
  reviewOnly: boolean,
): Array<{ item: InterviewQuestion; bankIndex: number }> {
  return questions
    .map((item, bankIndex) => ({ item, bankIndex }))
    .filter(({ item, bankIndex }) => {
      if (category !== 'all' && item.cat !== category) return false;
      if (reviewOnly && masteryMap[bankIndex] === 'ok') return false;
      return true;
    });
}

export function searchGlobalEncyclopedia(
  query: string,
  datasets: {
    vault?: VaultCard[];
    modules: TrainingModule[];
    texts: FullLegalText[];
    schedules: RetentionSchedule[];
    exams: ExamQuestion[];
    interviews: InterviewQuestion[];
    flashcards: FlashcardItem[];
    glossary: GlossaryTerm[];
  },
  limit = 32,
): GlobalSearchResult[] {
  const q = normalizeArabicText(query);
  if (q.length < 2) return [];

  const results: GlobalSearchResult[] = [];

  for (const vc of datasets.vault ?? []) {
    const cleanBody = stripRichTags(`${vc.tag} ${vc.title} ${vc.summary} ${vc.bullets.join(' ')} ${vc.legalRef}`);
    if (normalizeArabicText(cleanBody).includes(q)) {
      results.push({
        id: `res_vault_${vc.id}`,
        kind: 'vault',
        kindLabel: `خزنة الحفظ · م${vc.tier}`,
        title: vc.title,
        snippet: stripRichTags(vc.summary),
        targetTab: 'vault',
        targetId: vc.id,
      });
    }
  }

  for (const mod of datasets.modules) {
    const body = stripRichTags(
      `${mod.title} ${mod.tag} ${mod.goal} ${mod.intro} ${mod.sections.map((s) => `${s.h} ${s.pts.join(' ')}`).join(' ')}`,
    );
    if (normalizeArabicText(body).includes(q)) {
      results.push({
        id: `res_mod_${mod.id}`,
        kind: 'lesson',
        kindLabel: `الوحدة ${mod.num}`,
        title: mod.title,
        snippet: mod.goal,
        targetTab: 'lessons',
        targetId: mod.id,
      });
    }
  }

  for (const txt of datasets.texts) {
    const hay = normalizeArabicText(`${txt.title} ${txt.summary} ${txt.fullText}`);
    if (hay.includes(q)) {
      const rawIdx = normalizeArabicText(txt.fullText).indexOf(q);
      const start = Math.max(0, rawIdx - 40);
      const snippet =
        rawIdx >= 0
          ? txt.fullText.slice(start, start + 140).replace(/\s+/g, ' ')
          : txt.summary;
      results.push({
        id: `res_txt_${txt.id}`,
        kind: 'text',
        kindLabel: 'نص قانوني كامل',
        title: txt.title,
        snippet,
        targetTab: 'texts',
        targetId: txt.id,
        searchQuery: query.trim(),
      });
    }
  }

  for (const row of datasets.schedules) {
    const hay = normalizeArabicText(`${row.code} ${row.title} ${row.dur} ${row.fate} ${row.note}`);
    if (hay.includes(q)) {
      results.push({
        id: `res_sch_${row.code}_${row.dec}`,
        kind: 'schedule',
        kindLabel: `جدول ${row.dec}`,
        title: `${row.code} — ${row.title}`,
        snippet: `المدة: ${row.dur} · المآل: ${row.fate}`,
        targetTab: 'schedules',
        searchQuery: row.code,
      });
    }
  }

  for (let i = 0; i < datasets.interviews.length; i += 1) {
    const iq = datasets.interviews[i];
    const hay = normalizeArabicText(`${iq.cat} ${iq.q} ${iq.a} ${iq.steps.legal}`);
    if (hay.includes(q)) {
      results.push({
        id: `res_iq_${iq.id}`,
        kind: 'interview',
        kindLabel: 'مقابلة ونوازل',
        title: iq.q,
        snippet: iq.steps.legal,
        targetTab: 'interview',
        targetId: iq.id,
      });
    }
  }

  for (let i = 0; i < datasets.exams.length; i += 1) {
    const ex = datasets.exams[i];
    const hay = normalizeArabicText(`${ex.cat} ${ex.q} ${ex.exp}`);
    if (hay.includes(q)) {
      results.push({
        id: `res_ex_${i}`,
        kind: 'exam',
        kindLabel: 'اختبار QCM',
        title: ex.q,
        snippet: ex.exp,
        targetTab: 'recall',
        targetId: String(i),
        recallMode: 'qcm',
      });
    }
  }

  for (const fc of datasets.flashcards) {
    const hay = normalizeArabicText(`${fc.cat} ${fc.front} ${fc.back} ${fc.legalRef}`);
    if (hay.includes(q)) {
      results.push({
        id: `res_fc_${fc.id}`,
        kind: 'flashcard',
        kindLabel: 'بطاقة تسميع',
        title: fc.front,
        snippet: fc.back.replace(/\n/g, ' · '),
        targetTab: 'recall',
        targetId: fc.id,
        recallMode: 'flashcards',
      });
    }
  }

  for (const term of datasets.glossary) {
    const hay = normalizeArabicText(`${term.ar} ${term.fr} ${term.def} ${term.legalRef}`);
    if (hay.includes(q)) {
      results.push({
        id: `res_gl_${term.id}`,
        kind: 'glossary',
        kindLabel: 'المعجم ع/ف',
        title: `${term.ar} (${term.fr})`,
        snippet: term.def,
        targetTab: 'glossary',
        searchQuery: term.ar,
      });
    }
  }

  return results.slice(0, limit);
}

export interface LinearMeterCalculation {
  meters: number;
  boxes: number;
  pages: number;
  weightKg: number;
  shelvingUnits: number;
}

export function calculateLinearMeterEstimates(rawMeters: number): LinearMeterCalculation {
  const meters = Number.isFinite(rawMeters) && rawMeters > 0 ? rawMeters : 0;
  return {
    meters,
    boxes: Math.round(meters * 10),
    pages: Math.round(meters * 9000),
    weightKg: Math.round(meters * 45),
    shelvingUnits: Math.ceil(meters / 6),
  };
}

export function calculateStorageCapacity(input: {
  boxes: number;
  widthCm: number;
  shelfLen: number;
  shelvesPerBay: number;
}): { linearMeters: number; bays: number; boxesPerBay: number } {
  const boxes = Math.max(0, Number.isFinite(input.boxes) ? input.boxes : 0);
  const widthCm = Math.max(1, Number.isFinite(input.widthCm) ? input.widthCm : 10);
  const shelfLen = Math.max(0.5, Number.isFinite(input.shelfLen) ? input.shelfLen : 1);
  const shelvesPerBay = Math.max(1, Math.floor(Number.isFinite(input.shelvesPerBay) ? input.shelvesPerBay : 6));

  const linearMeters = (boxes * widthCm) / 100;
  const boxesPerShelf = Math.max(1, Math.floor((shelfLen * 100) / widthCm));
  const boxesPerBay = boxesPerShelf * shelvesPerBay;
  const bays = boxes > 0 ? Math.ceil(boxes / boxesPerBay) : 0;

  return { linearMeters, bays, boxesPerBay };
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function loadLocalState<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocalState<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}

export function serializeProgressBackup(data: ProgressBackupData): string {
  const payload: ProgressBackupFile = {
    app: 'e-archive',
    version: 3,
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseProgressBackup(
  rawJson: string,
): { ok: true; data: ProgressBackupData } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'الملف المختار ليس بصيغة JSON صالحة.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'بنية ملف النسخة الاحتياطية غير صالحة.' };
  }

  const root = parsed as Record<string, unknown>;
  const container =
    root.app === 'e-archive' && root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  const hasRecognizedKey = [
    'checkedMap',
    'notesMap',
    'masteryMap',
    'examAnswers',
    'bestExamScore',
    'theme',
    'starredLessons',
    'lessonQuizScores',
    'flashcardSrs',
    'studyPlanDone',
    'vaultMastered',
    'clozeSolved',
    'sprintBestScore',
  ].some((k) => k in container);

  if (!hasRecognizedKey) {
    return {
      ok: false,
      error: 'هذا الملف لا يحتوي على بيانات تقدم صالحة لمنظومة الأرشيف.',
    };
  }

  const checkedMap: Record<string, boolean> = {};
  if (container.checkedMap && typeof container.checkedMap === 'object') {
    for (const [k, v] of Object.entries(container.checkedMap as Record<string, unknown>)) {
      if (typeof v === 'boolean') checkedMap[k] = v;
    }
  }

  const notesMap: Record<string, string> = {};
  if (container.notesMap && typeof container.notesMap === 'object') {
    for (const [k, v] of Object.entries(container.notesMap as Record<string, unknown>)) {
      if (typeof v === 'string') notesMap[k] = v;
    }
  }

  const masteryMap: Record<number, MasteryStatus> = {};
  if (container.masteryMap && typeof container.masteryMap === 'object') {
    for (const [k, v] of Object.entries(container.masteryMap as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && (v === 'ok' || v === 'rev')) {
        masteryMap[idx] = v;
      }
    }
  }

  const examAnswers: Record<number, number> = {};
  if (container.examAnswers && typeof container.examAnswers === 'object') {
    for (const [k, v] of Object.entries(container.examAnswers as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && Number.isInteger(v) && v >= 0) {
        examAnswers[idx] = v;
      }
    }
  }

  const bestExamScore =
    typeof container.bestExamScore === 'number' &&
    Number.isFinite(container.bestExamScore) &&
    container.bestExamScore >= 0 &&
    container.bestExamScore <= 100
      ? Math.round(container.bestExamScore)
      : null;

  const theme: ThemeMode = container.theme === 'light' ? 'light' : 'dark';

  const starredLessons: Record<string, boolean> = {};
  if (container.starredLessons && typeof container.starredLessons === 'object') {
    for (const [k, v] of Object.entries(container.starredLessons as Record<string, unknown>)) {
      if (typeof v === 'boolean') starredLessons[k] = v;
    }
  }

  const lessonQuizScores: Record<string, LessonQuizScore> = {};
  if (container.lessonQuizScores && typeof container.lessonQuizScores === 'object') {
    for (const [k, v] of Object.entries(container.lessonQuizScores as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const rec = v as Record<string, unknown>;
        if (typeof rec.bestPercent === 'number' && typeof rec.passed === 'boolean') {
          lessonQuizScores[k] = {
            bestPercent: Math.min(100, Math.max(0, Math.round(rec.bestPercent))),
            lastPercent: typeof rec.lastPercent === 'number' ? Math.round(rec.lastPercent) : Math.round(rec.bestPercent),
            passed: rec.passed,
            attempts: typeof rec.attempts === 'number' ? Math.max(1, Math.round(rec.attempts)) : 1,
            answers: rec.answers && typeof rec.answers === 'object' ? (rec.answers as Record<string, number>) : {},
          };
        }
      }
    }
  }

  const flashcardSrs: Record<string, FlashcardSrsRecord> = {};
  if (container.flashcardSrs && typeof container.flashcardSrs === 'object') {
    for (const [k, v] of Object.entries(container.flashcardSrs as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const rec = v as Record<string, unknown>;
        if (
          typeof rec.box === 'number' &&
          typeof rec.nextReviewAt === 'number' &&
          (rec.lastRating === 'hard' || rec.lastRating === 'good' || rec.lastRating === 'mastered')
        ) {
          flashcardSrs[k] = {
            box: Math.min(5, Math.max(1, Math.round(rec.box))),
            intervalDays: typeof rec.intervalDays === 'number' ? rec.intervalDays : 1,
            nextReviewAt: rec.nextReviewAt,
            lastRating: rec.lastRating,
            reviews: typeof rec.reviews === 'number' ? rec.reviews : 1,
          };
        }
      }
    }
  }

  const studyPlanDays: StudyPlanDuration =
    container.studyPlanDays === 7 || container.studyPlanDays === 15 || container.studyPlanDays === 30
      ? container.studyPlanDays
      : 15;

  const studyPlanDone: Record<string, boolean> = {};
  if (container.studyPlanDone && typeof container.studyPlanDone === 'object') {
    for (const [k, v] of Object.entries(container.studyPlanDone as Record<string, unknown>)) {
      if (typeof v === 'boolean') studyPlanDone[k] = v;
    }
  }

  const fontScale =
    typeof container.fontScale === 'number' && container.fontScale >= 0.85 && container.fontScale <= 1.35
      ? Number(container.fontScale.toFixed(2))
      : 1;

  const vaultMastered: Record<string, boolean> = {};
  if (container.vaultMastered && typeof container.vaultMastered === 'object') {
    for (const [k, v] of Object.entries(container.vaultMastered as Record<string, unknown>)) {
      if (typeof v === 'boolean') vaultMastered[k] = v;
    }
  }

  const clozeSolved: Record<string, boolean> = {};
  if (container.clozeSolved && typeof container.clozeSolved === 'object') {
    for (const [k, v] of Object.entries(container.clozeSolved as Record<string, unknown>)) {
      if (typeof v === 'boolean') clozeSolved[k] = v;
    }
  }

  const sprintBestScore =
    typeof container.sprintBestScore === 'number' &&
    Number.isFinite(container.sprintBestScore) &&
    container.sprintBestScore >= 0
      ? Math.round(container.sprintBestScore)
      : null;

  return {
    ok: true,
    data: {
      theme,
      checkedMap,
      notesMap,
      masteryMap,
      examAnswers,
      bestExamScore,
      starredLessons,
      lessonQuizScores,
      flashcardSrs,
      studyPlanDays,
      studyPlanDone,
      fontScale,
      vaultMastered,
      clozeSolved,
      sprintBestScore,
    },
  };
}
