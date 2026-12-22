import coreData from './coreEncyclopedia.json';
import {
  DECISION_TREES,
  EXTRA_INTERVIEW_SCENARIOS,
  GLOSSARY_TERMS,
  OFFICIAL_TEMPLATES,
  ORIGINAL_INTERVIEW_STEPS,
  STUDY_PLANS,
} from './interviewAndTools';
import { FLASHCARDS_BANK, LESSON_QUIZZES } from './quizzesAndFlashcards';
import type {
  BarChartItem,
  ConflictItem,
  CraCenterItem,
  ExamQuestion,
  FullLegalText,
  InterviewQuestion,
  RawInterviewQuestion,
  RetentionSchedule,
  TrainingModule,
} from '../types/archive';

interface RawEncyclopediaPayload {
  lessons: TrainingModule[];
  texts: FullLegalText[];
  schedules: RetentionSchedule[];
  exams: ExamQuestion[];
  interviews: RawInterviewQuestion[];
  conflicts: ConflictItem[];
}

const raw = coreData as RawEncyclopediaPayload;

export const MODULES: TrainingModule[] = raw.lessons;
export const FULL_TEXTS: FullLegalText[] = raw.texts;
export const SCHEDULES: RetentionSchedule[] = raw.schedules;
export const EXAM_BANK: ExamQuestion[] = raw.exams;
export const CONFLICTS: ConflictItem[] = raw.conflicts;

export const SCHEDULE_QUICK_FILTERS: Array<{ label: string; query: string }> = [
  { label: 'أصول الأحكام', query: 'أصول' },
  { label: 'التوثيق العدلي', query: 'عدلي' },
  { label: 'السجل التجاري', query: 'التجاري' },
  { label: 'ملفات الموظفين (5410)', query: '5410' },
  { label: 'المالية والمحاسبة (6100)', query: '6100' },
  { label: 'الأحوال الشخصية / الأسرة', query: 'الأسرة' },
];

export const JUDICIAL_DATA: BarChartItem[] = [
  { label: 'محكمة النقض', valueLabel: '1 محكمة', percent: 10, tone: 'emerald' },
  { label: 'محاكم الاستئناف (العادية + الإدارية + التجارية)', valueLabel: '28 محكمة', percent: 38, tone: 'blue' },
  { label: 'المحاكم الابتدائية (العادية + الإدارية + التجارية)', valueLabel: '108 محكمة', percent: 76, tone: 'emerald' },
  { label: 'مراكز القضاة المقيمين', valueLabel: '123 مركزاً', percent: 92, tone: 'amber' },
];

export const AM_DATA: BarChartItem[] = [
  { label: 'الاتفاقيات-الإطار المبرمة (من أصل 1,809 هيئة)', valueLabel: '6 اتفاقيات', percent: 6, tone: 'amber' },
  { label: 'الجداول الزمنية المصادق عليها (حتى 2023)', valueLabel: '42 جدولاً', percent: 24, tone: 'blue' },
  { label: 'الموارد البشرية بمؤسسة أرشيف المغرب (2023)', valueLabel: '49 موظفاً', percent: 35, tone: 'emerald' },
  { label: 'تأشيرات الإتلاف الممنوحة سنوياً (متوسط)', valueLabel: 'تزايد مستمر', percent: 62, tone: 'emerald' },
];

export const CRA_CENTERS: CraCenterItem[] = [
  { name: 'المركز الجهوي للحفظ — بني ملال', sub: 'نموذج مرجعي مفعّل', status: 'مُنجز / مشغّل', tone: 'emerald' },
  { name: 'المركز الجهوي للحفظ — تيزنيت', sub: 'بطاقة مرجعية 31/5161', status: 'مُنجز / مشغّل', tone: 'emerald' },
  { name: 'مراكز جهوية إضافية ضمن خريطة وزارة العدل', sub: 'تخفيف الضغط عن المحاكم', status: 'قيد التأهيل والتوسيع', tone: 'blue' },
  { name: 'الدائرة القضائية بسطات', sub: 'تنسيق مباشر مع المصلحة الإقليمية', status: 'أولوية الجرد والتحويل', tone: 'amber' },
];

export const INTERVIEW_QS: InterviewQuestion[] = [
  ...raw.interviews.map((item, idx) => ({
    id: `iq_${idx + 1}`,
    cat: item.cat,
    q: item.q,
    a: item.a,
    isScenario: item.q.startsWith('نازلة') || item.cat === 'نوازل وقيادة',
    steps: ORIGINAL_INTERVIEW_STEPS[idx] ?? {
      legal: 'الاستناد إلى القانون 69.99 والمرسوم 2.14.267 والقرارين 300.22 و301.22.',
      urgent: 'تأمين الرصيد وتطبيق المسطرة الموثقة بالتنسيق مع المدير الإقليمي والجهة القضائية.',
      preventive: 'إرساء آلية تتبع ووقاية مستدامة داخل مصلحة حفظ الأرشيف.',
    },
  })),
  ...EXTRA_INTERVIEW_SCENARIOS,
];

export {
  DECISION_TREES,
  FLASHCARDS_BANK,
  GLOSSARY_TERMS,
  LESSON_QUIZZES,
  OFFICIAL_TEMPLATES,
  STUDY_PLANS,
};
