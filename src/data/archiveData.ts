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
import { CLOZE_DRILLS, SPRINT_QUESTIONS, VAULT_CARDS, VAULT_TIERS } from './vaultAndRecallData';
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
  { label: 'التوثيق العدلي (213.15)', query: '213.15' },
  { label: 'السجل التجاري (410)', query: 'التجاري' },
  { label: 'ملفات الموظفين (5410)', query: '5410' },
  { label: 'المالية والمحاسبة (6100)', query: '6100' },
  { label: 'محاضر الإتلاف (9143)', query: '9143' },
];

export const JUDICIAL_DATA: BarChartItem[] = [
  { label: 'المحاكم الابتدائية (التقرير السنوي 2023–2024)', valueLabel: '88 محكمة', percent: 88, tone: 'emerald' },
  { label: 'المراكز القضائية', valueLabel: '83 مركزاً', percent: 83, tone: 'blue' },
  { label: 'محاكم الاستئناف', valueLabel: '23 محكمة', percent: 34, tone: 'emerald' },
  { label: 'المحاكم دون مكاتب واجهة مفعّلة (110 من 260)', valueLabel: '42%', percent: 42, tone: 'amber' },
];

export const AM_DATA: BarChartItem[] = [
  { label: 'الاتفاقيات-الإطار المبرمة (من أصل 1,809 هيئة)', valueLabel: '6 اتفاقيات', percent: 8, tone: 'amber' },
  { label: 'ميزانية مؤسسة أرشيف المغرب السنوية', valueLabel: '23–24 م.د', percent: 38, tone: 'blue' },
  { label: 'الموارد البشرية بأرشيف المغرب (منهم 22 إطاراً مختصاً)', valueLabel: '49 موظفاً', percent: 45, tone: 'emerald' },
  { label: 'انعقاد المجلس الوطني للأرشيف منذ 2017', valueLabel: 'مرتان فقط', percent: 18, tone: 'amber' },
  { label: 'إتلاف قانوني منظم بالمجلس الأعلى للحسابات', valueLabel: '73,890 كلغ', percent: 76, tone: 'emerald' },
];

export const CRA_CENTERS: CraCenterItem[] = [
  { name: 'مركز الحفظ الجهوي — مراكش', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — مكناس', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — طنجة', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — الجديدة', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — زايو', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — العيون', sub: 'افتتاح وتشغيل 2022', status: 'مشغّل (2022)', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — سلا', sub: 'خريطة مراكز وزارة العدل', status: 'مشغّل', tone: 'emerald' },
  { name: 'مركز الحفظ الجهوي — أكادير', sub: 'توسيع الشبكة الجهوية', status: 'مبرمج', tone: 'blue' },
  { name: 'مركز الحفظ الجهوي — بني ملال', sub: 'تحدي الطاقة الاستيعابية', status: 'مكتظ', tone: 'amber' },
  { name: 'مركز الحفظ المؤقت — تيزنيت', sub: 'البطاقة المرجعية 31/5161', status: 'مؤقت (31/5161)', tone: 'slate' },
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
  CLOZE_DRILLS,
  DECISION_TREES,
  FLASHCARDS_BANK,
  GLOSSARY_TERMS,
  LESSON_QUIZZES,
  OFFICIAL_TEMPLATES,
  SPRINT_QUESTIONS,
  STUDY_PLANS,
  VAULT_CARDS,
  VAULT_TIERS,
};
