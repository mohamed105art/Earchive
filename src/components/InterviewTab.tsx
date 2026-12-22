import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  Shuffle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { INTERVIEW_CATEGORIES, PITCH_STEPS } from '../data/archiveData';
import type { InterviewCategory, InterviewQuestion, MasteryStatus } from '../types/archive';
import { filterInterviewQuestions, formatTimer } from '../utils/archiveLogic';

interface InterviewTabProps {
  questions: InterviewQuestion[];
  masteryMap: Record<number, MasteryStatus>;
  onMarkStatus: (bankIndex: number, status: MasteryStatus) => void;
  onNotify: (message: string) => void;
}

export function InterviewTab({
  questions,
  masteryMap,
  onMarkStatus,
  onNotify,
}: InterviewTabProps) {
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [showPitchGuide, setShowPitchGuide] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | InterviewCategory>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          onNotify('انتهى الوقت المحدد');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, onNotify]);

  const filtered = useMemo(
    () => filterInterviewQuestions(questions, activeCategory),
    [questions, activeCategory],
  );

  const safeIndex =
    filtered.length === 0
      ? 0
      : ((currentIndex % filtered.length) + filtered.length) % filtered.length;
  const activeEntry = filtered[safeIndex];

  const masteredCount = useMemo(
    () => questions.filter((_, i) => masteryMap[i] === 'ok').length,
    [questions, masteryMap],
  );

  const handlePreset = (seconds: number) => {
    setIsRunning(false);
    setTimerSeconds(seconds);
  };

  const handleCategoryChange = (cat: 'all' | InterviewCategory) => {
    setActiveCategory(cat);
    setCurrentIndex(0);
    setShowAnswer(false);
  };

  const handleNavigate = (nextIdx: number) => {
    setCurrentIndex(nextIdx);
    setShowAnswer(false);
  };

  const handleRandom = () => {
    if (filtered.length <= 1) return;
    let next = safeIndex;
    while (next === safeIndex) {
      next = Math.floor(Math.random() * filtered.length);
    }
    handleNavigate(next);
  };

  const activeStatus = activeEntry ? masteryMap[activeEntry.bankIndex] : undefined;

  return (
    <section aria-label="محاكي المقابلة الشفوية والنوازل الميدانية" className="space-y-4">
      {/* Timer Bar */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
            <Clock className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              مؤقّت العرض الشفوي / الإجابة أمام اللجنة
            </div>
            <div
              dir="ltr"
              className="font-mono-num text-2xl sm:text-3xl font-extrabold text-sky-700 dark:text-sky-400 leading-tight"
              data-testid="interview-timer"
            >
              {formatTimer(timerSeconds)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning(true)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>ابدأ</span>
          </button>
          <button
            type="button"
            onClick={() => setIsRunning(false)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>إيقاف</span>
          </button>
          <button
            type="button"
            onClick={() => handlePreset(300)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 border border-sky-200 dark:border-sky-800/70 text-sky-800 dark:text-sky-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            5 د (عرض)
          </button>
          <button
            type="button"
            onClick={() => handlePreset(120)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            2 د (سؤال)
          </button>
        </div>
      </div>

      {/* 5-Minute 100-Day Pitch Guide */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50">
            خريطة عرض 5 دقائق (مشروع 100 يوم — سطات)
          </h3>
          <button
            type="button"
            aria-expanded={showPitchGuide}
            onClick={() => setShowPitchGuide((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            إظهار / إخفاء
          </button>
        </div>

        {showPitchGuide && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {PITCH_STEPS.map((step) => (
              <div
                key={step.label}
                className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3.5"
              >
                <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 mb-1.5">
                  {step.label}
                </div>
                <p className="font-reading text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Oral Questions Simulator */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
            محاكي الأسئلة الشفوية والنوازل الميدانية
          </h2>
          <div
            className="text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums"
            data-testid="interview-mastery"
          >
            مُتقَن: {masteredCount} / {questions.length}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-5" role="group" aria-label="تصنيف أسئلة المقابلة">
          {INTERVIEW_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/70'
                }`}
              >
                {cat === 'all' ? 'الكل' : cat}
              </button>
            );
          })}
        </div>

        {activeEntry && (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-3">
              <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400">
                <span>{activeEntry.item.cat}</span>
                {activeStatus === 'ok' && (
                  <>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400">مُتقَن ✓</span>
                  </>
                )}
                {activeStatus === 'rev' && (
                  <>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-amber-700 dark:text-amber-400">للمراجعة</span>
                  </>
                )}
              </div>
              <span className="font-mono-num text-slate-500 dark:text-slate-400">
                سؤال {safeIndex + 1} / {filtered.length}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 leading-relaxed mb-4">
              {activeEntry.item.q}
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAnswer((prev) => !prev)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 border border-sky-200 dark:border-sky-800/70 text-sky-800 dark:text-sky-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                {showAnswer ? (
                  <>
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>إخفاء الإجابة</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>إظهار الإجابة النموذجية</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onMarkStatus(activeEntry.bankIndex, 'ok')}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <BookmarkCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>أتقنتُ الإجابة</span>
              </button>

              <button
                type="button"
                onClick={() => onMarkStatus(activeEntry.bankIndex, 'rev')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                تحتاج مراجعة
              </button>
            </div>

            {showAnswer && (
              <div
                className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 p-4 text-[15px] text-emerald-950 dark:text-emerald-100 leading-relaxed font-reading"
                data-testid="interview-answer"
              >
                <div className="font-extrabold text-emerald-800 dark:text-emerald-300 mb-1.5">
                  عناصر الإجابة النموذجية:
                </div>
                <p>{activeEntry.item.a}</p>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNavigate(safeIndex - 1)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>السابق</span>
              </button>

              <button
                type="button"
                onClick={handleRandom}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <Shuffle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>سؤال عشوائي</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate(safeIndex + 1)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <span>التالي</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
