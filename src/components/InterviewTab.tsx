import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AudioChunk, InterviewQuestion, MasteryStatus } from '../types/archive';
import {
  filterInterviewQuestions,
  formatCountdown,
  splitTextIntoSpeechChunks,
} from '../utils/archiveLogic';

interface InterviewTabProps {
  questions: InterviewQuestion[];
  masteryMap: Record<number, MasteryStatus>;
  focusedQuestionId?: string | null;
  focusNonce?: number;
  onMarkStatus: (bankIndex: number, status: MasteryStatus) => void;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
  onNotify: (msg: string) => void;
}

const PITCH_STEPS = [
  { min: 'الدقيقة 1', title: 'التقديم والتموقع المؤسساتي', body: 'التعريف الموجز + إبراز أن منصب رئيس مصلحة حفظ الأرشيف يجمع 3 قبعات (القانوني، التقني، والمدبّر القيادي) ضمن المديرية الإقليمية بسطات خارج ميثاق اللاتمركز (م.46).' },
  { min: 'الدقيقة 2', title: 'المرجعية القانونية والتشخيص الوطني', body: 'استحضار القانون 69.99، المرسوم 2.14.267 وتعديله 2.19.871، الحكامة الثنائية 300.22 و301.22 (ج.ر 7103)، وتقرير المجلس الأعلى للحسابات 2023–2024 (ج.ر 7360 مكرر).' },
  { min: 'الدقيقة 3', title: 'التشخيص الميداني لسطات', body: 'توظيف الإمكانات الفعلية بواقعية: 24 موظفاً على مستوى المديرية، 66,060 م² من المنشآت، 17 سيارة للنقل المؤمّن، و36 دراجة للربط السريع بين محاكم الدائرة.' },
  { min: 'الدقيقة 4', title: 'مشروع 100 يوم ومؤشرات الأداء (KPIs)', body: 'الأيام 1–30 (محضر م.23، تشخيص المخاطر، تفعيل لجان 300.22) ← الأيام 31–70 (هيكلة المستودع، 4 بيانات، أول بيانات إتلاف 2+2) ← الأيام 71–100 (لوحة قيادة، زمن استرجاع، خطة رقمنة PDF/A وفق 43.20).' },
  { min: 'الدقيقة 5', title: 'الالتزام الأخلاقي والخاتمة', body: 'التأكيد على صون الأمن القانوني وحقوق المتقاضين، احترام استقلال القضاء، والانضباط المرجعي الصارم (عدم الإتلاف دون تأشيرة، الشفافية حول التعارضات).' },
];

export function InterviewTab({
  questions,
  masteryMap,
  focusedQuestionId,
  focusNonce,
  onMarkStatus,
  onSpeakChunks,
  onNotify,
}: InterviewTabProps) {
  const [catFilter, setCatFilter] = useState<string>('all');
  const [reviewOnly, setReviewOnly] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [timerSec, setTimerSec] = useState<number>(300);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!focusedQuestionId) return;
    const idx = questions.findIndex((q) => q.id === focusedQuestionId);
    if (idx >= 0) {
      setCatFilter('all');
      setReviewOnly(false);
      setOpenIndex(idx);
    }
  }, [focusedQuestionId, focusNonce, questions]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onNotify('انتهى وقت المحاكاة الشفوية!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onNotify]);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(questions.map((q) => q.cat)))],
    [questions],
  );

  const visibleList = useMemo(
    () => filterInterviewQuestions(questions, catFilter, masteryMap, reviewOnly),
    [questions, catFilter, masteryMap, reviewOnly],
  );

  const masteredCount = useMemo(
    () => questions.filter((_, i) => masteryMap[i] === 'ok').length,
    [questions, masteryMap],
  );

  const setTimerPreset = (sec: number) => {
    setTimerRunning(false);
    setTimerSec(sec);
  };

  const handleListenPitch = () => {
    const queue = PITCH_STEPS.flatMap((step, i) =>
      splitTextIntoSpeechChunks(
        `${step.min}: ${step.title}. ${step.body}`,
        `عرض 5 دقائق — ${step.min}`,
        `pitch_step_${i}`,
      ),
    );
    onSpeakChunks(queue);
  };

  const handleListenQuestion = (item: InterviewQuestion, bankIndex: number) => {
    const domId = `interview_ans_${bankIndex}`;
    const text = `السؤال: ${item.q}. أولاً، التكييف القانوني: ${item.steps.legal}. ثانياً، التدخل الاستعجالي: ${item.steps.urgent}. ثالثاً، الإجراء الوقائي: ${item.steps.preventive}. الصياغة الشفوية الكاملة: ${item.a}`;
    onSpeakChunks(splitTextIntoSpeechChunks(text, `محاكاة السؤال ${bankIndex + 1}`, domId));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            محاكاة المقابلة الشفوية والنوازل الميدانية ({questions.length} سؤالاً ونازلة)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            كل إجابة مهيكلة وفق نموذج المدبّر العمومي الثلاثي: 1) التكييف القانوني ← 2) التدخل الاستعجالي ← 3) الإجراء الوقائي.
          </p>
        </div>
        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 rounded-xl self-start sm:self-auto">
          مُتقَن: <span className="font-mono-num">{masteredCount}/{questions.length}</span>
        </div>
      </div>

      {/* 5-Min Pitch Map + Oral Timer */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              خريطة «عرض 5 دقائق» ومؤقت التمرّن الشفوي
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اضبط المؤقت على 5 دقائق للعرض التقديمي أو دقيقتين للإجابة عن نازلة أمام اللجنة.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 px-2">
              {formatCountdown(timerSec)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="min-h-[42px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {timerRunning ? 'إيقاف' : 'ابدأ'}
            </button>
            <button
              type="button"
              onClick={() => setTimerPreset(300)}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" /> 5 د
            </button>
            <button
              type="button"
              onClick={() => setTimerPreset(120)}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              2 د
            </button>
            <button
              type="button"
              onClick={() => setTimerPreset(300)}
              aria-label="تصفير مؤقت المقابلة"
              className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleListenPitch}
              className="min-h-[42px] px-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> استمع لخريطة العرض
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {PITCH_STEPS.map((st, idx) => (
            <div
              key={idx}
              id={`pitch_step_${idx}`}
              className="p-3 rounded-xl bg-slate-50 dark:bg-[#121c30]/60 border border-slate-200/80 dark:border-slate-800 space-y-1"
            >
              <div className="text-[11px] font-extrabold text-amber-700 dark:text-amber-400">
                {st.min}
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                {st.title}
              </div>
              <p className="text-[11px] font-reading text-slate-600 dark:text-slate-300 leading-relaxed">
                {st.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
              catFilter === cat
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat === 'all' ? `جميع الأسئلة (${questions.length})` : cat}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setReviewOnly((v) => !v)}
          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
            reviewOnly
              ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
              : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          تحتاج مراجعة فقط ({questions.length - masteredCount})
        </button>
      </div>

      {/* Accordion Questions */}
      <div className="space-y-3">
        {visibleList.map(({ item, bankIndex }) => {
          const isOpen = openIndex === bankIndex;
          const status = masteryMap[bankIndex];
          return (
            <article
              key={item.id}
              className="rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : bankIndex)}
                className="w-full text-right p-4 sm:p-5 flex items-start justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                      #{bankIndex + 1}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">· {item.cat}</span>
                    {item.isScenario && (
                      <span className="text-amber-700 dark:text-amber-400">· نازلة / قيادة</span>
                    )}
                    {status === 'ok' && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> مُتقَن
                      </span>
                    )}
                    {status === 'rev' && (
                      <span className="text-amber-600 dark:text-amber-400">· للمراجعة</span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 leading-relaxed">
                    {item.q}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
                )}
              </button>

              {isOpen && (
                <div
                  id={`interview_ans_${bankIndex}`}
                  className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-4"
                >
                  {/* 3-Step Professional Model */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-sky-500/8 border border-sky-500/30 space-y-1.5">
                      <div className="text-xs font-extrabold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                        <Scale className="w-4 h-4" /> 1. التكييف القانوني
                      </div>
                      <p className="text-xs sm:text-sm font-reading text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.steps.legal}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/30 space-y-1.5">
                      <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" /> 2. التدخل الاستعجالي
                      </div>
                      <p className="text-xs sm:text-sm font-reading text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.steps.urgent}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/30 space-y-1.5">
                      <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" /> 3. الإجراء الوقائي
                      </div>
                      <p className="text-xs sm:text-sm font-reading text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.steps.preventive}
                      </p>
                    </div>
                  </div>

                  {/* Full Oral Answer */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#121c30]/75 border border-slate-200/80 dark:border-slate-800">
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-1.5">
                      الصياغة الشفوية النموذجية أمام اللجنة:
                    </div>
                    <p className="font-reading reading-scaled text-slate-800 dark:text-slate-100">
                      {item.a}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleListenQuestion(item, bankIndex)}
                      className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <Volume2 className="w-4 h-4" /> استمع للإجابة النموذجية
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onMarkStatus(bankIndex, 'rev')}
                        className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold ${
                          status === 'rev'
                            ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        إضافة للمراجعة
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkStatus(bankIndex, 'ok')}
                        className={`min-h-[44px] px-4 rounded-xl text-xs font-bold ${
                          status === 'ok'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        أتقنت هذا السؤال
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
