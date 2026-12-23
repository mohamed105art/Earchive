export type TabId =
  | 'vault'
  | 'lessons'
  | 'texts'
  | 'schedules'
  | 'recall'
  | 'interview'
  | 'trees'
  | 'templates'
  | 'glossary'
  | 'planner'
  | 'stats'
  | 'conflicts';

export type RecallMode = 'flashcards' | 'cloze' | 'sprint' | 'qcm';

export type VaultTier = 1 | 2 | 3 | 4;

export type ThemeMode = 'dark' | 'light';

export type MasteryStatus = 'ok' | 'rev';

export type FlashcardRating = 'hard' | 'good' | 'mastered';

export type StudyPlanDuration = 7 | 15 | 30;

export interface VaultCard {
  id: string;
  tier: VaultTier;
  tag: string;
  title: string;
  /** Supports [[blurred key text]] tokens for interactive Blur-to-Reveal recitation */
  summary: string;
  bullets: string[];
  legalRef: string;
  examTip?: string;
}

export interface ClozeQuestion {
  id: string;
  cat: string;
  /** Contains "____" placeholder for the missing legal number/article/term */
  prompt: string;
  options: string[];
  correctIndex: number;
  legalRef: string;
  explanation: string;
}

export interface SprintQuestion {
  id: string;
  cat: string;
  q: string;
  opts: string[];
  ans: number;
  ref: string;
}

export interface GuidedStep {
  id: string;
  badge: string;
  title: string;
  detail: string;
  targetTab: TabId;
  targetId?: string;
  recallMode?: RecallMode;
}

export interface LessonSection {
  h: string;
  pts: string[];
}

export interface TrainingModule {
  id: string;
  num: number;
  tag: string;
  title: string;
  goal: string;
  intro: string;
  sections: LessonSection[];
  linkedTextId: string;
  items: string[];
  tip: string;
}

export interface FullLegalText {
  id: string;
  cat: string;
  title: string;
  meta: string;
  badge: string;
  summary: string;
  fullText: string;
}

export type ScheduleFate = 'دائم' | 'فرز' | 'مؤقت';

export interface RetentionSchedule {
  code: string;
  dec: '300.22' | '301.22';
  title: string;
  dur: string;
  fate: ScheduleFate;
  note: string;
}

export type ScheduleEntry = RetentionSchedule;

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

export interface ExamQuestion {
  cat: string;
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export interface LessonQuizQuestion {
  id: string;
  moduleId: string;
  q: string;
  opts: string[];
  ans: number;
  ref: string;
  exp: string;
}

export interface LessonQuizScore {
  bestPercent: number;
  lastPercent: number;
  passed: boolean;
  attempts: number;
  answers: Record<string, number>;
}

export interface FlashcardItem {
  id: string;
  cat: string;
  front: string;
  back: string;
  legalRef: string;
  mnemonic?: string;
}

export interface FlashcardSrsRecord {
  box: number;
  intervalDays: number;
  nextReviewAt: number;
  lastRating: FlashcardRating;
  reviews: number;
}

export interface RawInterviewQuestion {
  cat: string;
  q: string;
  a: string;
}

export interface StructuredInterviewAnswer {
  legal: string;
  urgent: string;
  preventive: string;
}

export interface InterviewQuestion {
  id: string;
  cat: string;
  q: string;
  a: string;
  isScenario?: boolean;
  steps: StructuredInterviewAnswer;
}

export interface ConflictItem {
  severity: 'high' | 'med' | 'warn' | 'bad' | 'info';
  badge: string;
  title: string;
  aLabel: string;
  aVal: string;
  bLabel: string;
  bVal: string;
  stance: string;
}

export interface DecisionNode {
  id: string;
  question?: string;
  hint?: string;
  yesNext?: string;
  noNext?: string;
  yesLabel?: string;
  noLabel?: string;
  outcome?: {
    title: string;
    severity: 'emerald' | 'amber' | 'rose' | 'sky';
    legalRef: string;
    summary: string;
    actions: string[];
  };
}

export interface DecisionTree {
  id: string;
  title: string;
  subtitle: string;
  legalBasis: string;
  startNodeId: string;
  nodes: Record<string, DecisionNode>;
}

export interface TemplateField {
  label: string;
  placeholder: string;
  annotation: string;
  required: boolean;
}

export interface OfficialTemplate {
  id: string;
  title: string;
  subtitle: string;
  legalBasis: string;
  copiesRule: string;
  headerKingdom: string;
  headerMinistry: string;
  docTitle: string;
  fields: TemplateField[];
  tableHeaders?: string[];
  sampleRow?: string[];
  signatures: string[];
  criticalWarning: string;
}

export interface GlossaryTerm {
  id: string;
  ar: string;
  fr: string;
  cat: string;
  def: string;
  legalRef: string;
}

export interface StudyDayTask {
  id: string;
  day: number;
  title: string;
  focus: string;
  targetTab: TabId;
  targetId?: string;
  durationMin: number;
}

export interface GlobalSearchResult {
  id: string;
  kind: 'vault' | 'lesson' | 'text' | 'schedule' | 'exam' | 'interview' | 'flashcard' | 'glossary';
  kindLabel: string;
  title: string;
  snippet: string;
  targetTab: TabId;
  targetId?: string;
  searchQuery?: string;
  recallMode?: RecallMode;
}
