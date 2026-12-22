export type ThemeMode = 'dark' | 'light';

export type TabId =
  | 'lessons'
  | 'schedules'
  | 'library'
  | 'exams'
  | 'interview'
  | 'stats'
  | 'conflicts';

export interface LessonSegment {
  text: string;
  bold?: boolean;
  code?: boolean;
}

export interface TrainingModule {
  id: string;
  num: number;
  title: string;
  goal: string;
  lessonPoints: LessonSegment[][];
  items: string[];
  tip: string;
}

export type ScheduleFate = 'دائم' | 'فرز' | 'مؤقت';

export interface ScheduleEntry {
  code: string;
  dec: '300.22' | '301.22';
  title: string;
  dur: string;
  fate: ScheduleFate;
  note: string;
}

export type LibraryCategory =
  | 'تشريع ومراسيم'
  | 'حكامة العدل'
  | 'دوريات ومناشير'
  | 'معايير تقنية';

export interface LibraryReference {
  id: string;
  cat: LibraryCategory;
  title: string;
  meta: string;
  summary: string;
  points: string[];
}

export type ExamCategory =
  | 'القانون 69.99'
  | 'المراسيم والمساطر'
  | '300.22 و301.22'
  | 'الحكامة والأرقام'
  | 'المعايير التقنية';

export interface ExamQuestion {
  cat: ExamCategory;
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export type InterviewCategory =
  | 'الحكامة والمديرية'
  | 'القانون 69.99 والزجر'
  | 'المساطر والقراران'
  | 'الأرقام والمراكز'
  | 'نوازل وقيادة';

export interface InterviewQuestion {
  cat: InterviewCategory;
  q: string;
  a: string;
}

export type MasteryStatus = 'ok' | 'rev';

export interface ConflictItem {
  severity: 'high' | 'med';
  badge: string;
  title: string;
  aLabel: string;
  aVal: string;
  bLabel: string;
  bVal: string;
  stance: string;
}

export interface BarChartItem {
  label: string;
  valueLabel: string;
  percent: number;
  tone: 'emerald' | 'blue' | 'amber';
}

export interface CraCenterItem {
  name: string;
  sub?: string;
  status: string;
  tone: 'emerald' | 'blue' | 'amber' | 'slate';
}

export interface PitchStep {
  label: string;
  body: string;
}

export interface StorageCalcInput {
  boxes: number;
  widthCm: number;
  shelfLen: number;
  shelvesPerBay: number;
}

export interface StorageCalcResult {
  linearMeters: number;
  bays: number;
  boxesPerBay: number;
}
