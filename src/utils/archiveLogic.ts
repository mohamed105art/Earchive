import type {
  ExamCategory,
  ExamQuestion,
  InterviewCategory,
  InterviewQuestion,
  LibraryCategory,
  LibraryReference,
  ScheduleEntry,
  ScheduleFate,
  StorageCalcInput,
  StorageCalcResult,
  TrainingModule,
} from '../types/archive';

export const STORAGE_KEYS = {
  theme: 'ajp_theme_v2',
  checked: 'ajp_checked_v1',
  notes: 'ajp_notes_v1',
  mastery: 'ajp_mastery_v1',
  bestExam: 'ajp_best_exam_v2',
  examAnswers: 'ajp_exam_answers_v1',
} as const;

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
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function moduleToPlainText(module: TrainingModule): string {
  const pointsText = module.lessonPoints
    .map((segments) => segments.map((s) => s.text).join(''))
    .join(' ');
  return `${module.title} ${module.goal} ${pointsText} ${module.items.join(' ')} ${module.tip}`.toLowerCase();
}

export function filterModules(modules: TrainingModule[], query: string): TrainingModule[] {
  const q = query.trim().toLowerCase();
  if (!q) return modules;
  return modules.filter((m) => moduleToPlainText(m).includes(q));
}

export interface ProgressSummary {
  totalItems: number;
  doneItems: number;
  percent: number;
}

export function calculateProgress(
  modules: TrainingModule[],
  checkedMap: Record<string, boolean>,
): ProgressSummary {
  let totalItems = 0;
  let doneItems = 0;
  for (const mod of modules) {
    for (let i = 0; i < mod.items.length; i++) {
      totalItems += 1;
      if (checkedMap[`${mod.id}_${i}`]) {
        doneItems += 1;
      }
    }
  }
  const percent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
  return { totalItems, doneItems, percent };
}

export function filterSchedules(
  schedules: ScheduleEntry[],
  query: string,
  decision: 'all' | '300.22' | '301.22',
  fate: 'all' | ScheduleFate,
): ScheduleEntry[] {
  const q = query.trim().toLowerCase();
  return schedules.filter((r) => {
    if (decision !== 'all' && r.dec !== decision) return false;
    if (fate !== 'all' && r.fate !== fate) return false;
    if (!q) return true;
    const hay = `${r.code} ${r.dec} ${r.title} ${r.dur} ${r.fate} ${r.note}`.toLowerCase();
    return hay.includes(q);
  });
}

export function filterLibrary(
  library: LibraryReference[],
  query: string,
  category: 'all' | LibraryCategory,
): LibraryReference[] {
  const q = query.trim().toLowerCase();
  return library.filter((item) => {
    if (category !== 'all' && item.cat !== category) return false;
    if (!q) return true;
    const hay = `${item.title} ${item.meta} ${item.summary} ${item.points.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export interface IndexedExamEntry {
  item: ExamQuestion;
  bankIndex: number;
}

export function getFilteredExamEntries(
  bank: ExamQuestion[],
  category: 'all' | ExamCategory,
  onlyWrong: boolean,
  answers: Record<number, number>,
): IndexedExamEntry[] {
  let base: IndexedExamEntry[] = bank.map((item, bankIndex) => ({ item, bankIndex }));
  if (category !== 'all') {
    base = base.filter((entry) => entry.item.cat === category);
  }
  if (onlyWrong) {
    base = base.filter(
      (entry) =>
        answers[entry.bankIndex] !== undefined && answers[entry.bankIndex] !== entry.item.ans,
    );
  }
  return base;
}

export interface ExamStats {
  correct: number;
  wrong: number;
  answered: number;
  nextBestScore: number | null;
}

export function computeExamStats(
  bank: ExamQuestion[],
  answers: Record<number, number>,
  prevBest: number | null,
): ExamStats {
  let correct = 0;
  let wrong = 0;
  bank.forEach((item, idx) => {
    if (answers[idx] !== undefined) {
      if (answers[idx] === item.ans) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
  });
  const answered = correct + wrong;
  let nextBestScore = prevBest;
  if (answered >= 5) {
    const pct = Math.round((correct / answered) * 100);
    if (nextBestScore === null || pct > nextBestScore) {
      nextBestScore = pct;
    }
  }
  return { correct, wrong, answered, nextBestScore };
}

export function filterInterviewQuestions(
  questions: InterviewQuestion[],
  category: 'all' | InterviewCategory,
): { item: InterviewQuestion; bankIndex: number }[] {
  const indexed = questions.map((item, bankIndex) => ({ item, bankIndex }));
  if (category === 'all') return indexed;
  return indexed.filter((entry) => entry.item.cat === category);
}

export function calculateStorageCapacity(input: StorageCalcInput): StorageCalcResult {
  const boxes = Math.max(0, Number.isFinite(input.boxes) ? input.boxes : 0);
  const widthCm = Math.max(0.1, Number.isFinite(input.widthCm) && input.widthCm > 0 ? input.widthCm : 10);
  const shelfLen = Math.max(0.1, Number.isFinite(input.shelfLen) && input.shelfLen > 0 ? input.shelfLen : 1);
  const shelvesPerBay = Math.max(
    1,
    Number.isFinite(input.shelvesPerBay) && input.shelvesPerBay > 0
      ? Math.floor(input.shelvesPerBay)
      : 6,
  );

  const linearMeters = boxes * (widthCm / 100);
  const metersPerBay = shelfLen * shelvesPerBay;
  const bays = metersPerBay > 0 ? Math.ceil(linearMeters / metersPerBay) : 0;
  const boxesPerBay = Math.floor((metersPerBay * 100) / widthCm);

  return { linearMeters, bays, boxesPerBay };
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

export interface ProgressBackupData {
  theme: 'dark' | 'light';
  checkedMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  masteryMap: Record<number, 'ok' | 'rev'>;
  examAnswers: Record<number, number>;
  bestExamScore: number | null;
}

export interface ProgressBackupFile {
  app: string;
  version: number;
  exportedAt: string;
  data: ProgressBackupData;
}

export function serializeProgressBackup(data: ProgressBackupData): string {
  const payload: ProgressBackupFile = {
    app: 'منظومة الأرشيف | E-Archive',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(payload, null, 2);
}

export type ParseBackupResult =
  | { ok: true; data: ProgressBackupData }
  | { ok: false; error: string };

export function parseProgressBackup(rawText: string): ParseBackupResult {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: 'الملف فارغ ولا يحتوي على بيانات صالحة.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'تعذّر قراءة الملف؛ يرجى التأكد من أنه ملف JSON سليم.' };
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return { ok: false, error: 'بنية ملف النسخة الاحتياطية غير صالحة.' };
  }

  const root = parsed as Record<string, unknown>;
  const source =
    typeof root.data === 'object' && root.data !== null
      ? (root.data as Record<string, unknown>)
      : root;

  const hasRecognizedField =
    'checkedMap' in source ||
    'notesMap' in source ||
    'masteryMap' in source ||
    'examAnswers' in source ||
    'bestExamScore' in source;

  if (!hasRecognizedField) {
    return {
      ok: false,
      error: 'هذا الملف لا يحتوي على بيانات تقدم خاصة بمنظومة الأرشيف.',
    };
  }

  const theme: 'dark' | 'light' = source.theme === 'light' ? 'light' : 'dark';

  const checkedMap: Record<string, boolean> = {};
  if (typeof source.checkedMap === 'object' && source.checkedMap !== null) {
    for (const [k, v] of Object.entries(source.checkedMap as Record<string, unknown>)) {
      if (typeof v === 'boolean') {
        checkedMap[k] = v;
      }
    }
  }

  const notesMap: Record<string, string> = {};
  if (typeof source.notesMap === 'object' && source.notesMap !== null) {
    for (const [k, v] of Object.entries(source.notesMap as Record<string, unknown>)) {
      if (typeof v === 'string') {
        notesMap[k] = v;
      }
    }
  }

  const masteryMap: Record<number, 'ok' | 'rev'> = {};
  if (typeof source.masteryMap === 'object' && source.masteryMap !== null) {
    for (const [k, v] of Object.entries(source.masteryMap as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && (v === 'ok' || v === 'rev')) {
        masteryMap[idx] = v;
      }
    }
  }

  const examAnswers: Record<number, number> = {};
  if (typeof source.examAnswers === 'object' && source.examAnswers !== null) {
    for (const [k, v] of Object.entries(source.examAnswers as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3) {
        examAnswers[idx] = v;
      }
    }
  }

  let bestExamScore: number | null = null;
  if (
    typeof source.bestExamScore === 'number' &&
    Number.isFinite(source.bestExamScore) &&
    source.bestExamScore >= 0 &&
    source.bestExamScore <= 100
  ) {
    bestExamScore = Math.round(source.bestExamScore);
  }

  return {
    ok: true,
    data: {
      theme,
      checkedMap,
      notesMap,
      masteryMap,
      examAnswers,
      bestExamScore,
    },
  };
}
