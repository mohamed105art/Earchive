import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EXAM_CATEGORIES } from '../data/archiveData';
import type { ExamCategory, ExamQuestion } from '../types/archive';
import { computeExamStats, getFilteredExamEntries } from '../utils/archiveLogic';

interface ExamsTabProps {
  bank: ExamQuestion[];
  examAnswers: Record<number, number>;
  bestExamScore: number | null;
  onSelectAnswer: (bankIndex: number, optionIndex: number) => void;
  onRestartExam: () => void;
}

const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];

export function ExamsTab({
  bank,
  examAnswers,
  bestExamScore,
  onSelectAnswer,
  onRestartExam,
}: ExamsTabProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ExamCategory>('all');
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const stats = useMemo(
    () => computeExamStats(bank, examAnswers, bestExamScore),
    [bank, examAnswers, bestExamScore],
  );

  const entries = useMemo(
    () => getFilteredExamEntries(bank, activeCategory, onlyWrong, examAnswers),
    [bank, activeCategory, onlyWrong, examAnswers],
  );

  const safeIndex =
    entries.length === 0 ? 0 : ((currentIndex % entries.length) + entries.length) % entries.length;
  const activeEntry = entries[safeIndex];
  const chosenOption = activeEntry ? examAnswers[activeEntry.bankIndex] : undefined;

  const handleCategoryChange = (cat: 'all' | ExamCategory) => {
    setActiveCategory(cat);
    setOnlyWrong(false);
    setCurrentIndex(0);
  };

  const handleToggleWrong = () => {
    setOnlyWrong((prev) => !prev);
    setCurrentIndex(0);
  };

  const handleRestart = () => {
    setOnlyWrong(false);
    setCurrentIndex(0);
    onRestartExam();
  };

  return (
    <section aria-label="بنك الاختبارات التفاعلية">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
              بنك الاختبارات التفاعلية (QCM) مع التعليل القانوني
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              اختبر ضبطك الدقيق للمواد والأرقام والمساطر والمعايير التقنية قبل الامتحان.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleWrong}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {onlyWrong ? 'عرض كل الأسئلة' : `مراجعة الأخطاء (${stats.wrong})`}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>إعادة الاختبار</span>
            </button>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="تصنيف الاختبار">
          {EXAM_CATEGORIES.map((cat) => {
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
                {cat === 'all' ? `اختبار شامل (${bank.length})` : cat}
              </button>
            );
          })}
        </div>

        {/* Live Exam Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 mb-5 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
            <span className="font-mono-num text-sky-700 dark:text-sky-400">
              {entries.length === 0 ? '0 / 0' : `سؤال ${safeIndex + 1} / ${entries.length}`}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span>{activeEntry ? activeEntry.item.cat : onlyWrong ? 'لا توجد أخطاء' : '—'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-bold tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400" data-testid="exam-correct">
              صحيح: {stats.correct}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-red-700 dark:text-red-400" data-testid="exam-wrong">
              خطأ: {stats.wrong}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {bestExamScore !== null ? `أفضل نتيجة: ${bestExamScore}%` : 'أفضل نتيجة: —'}
            </span>
          </div>
        </div>

        {/* Question Body */}
        {!activeEntry ? (
          <div className="py-10 text-center text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 rounded-xl">
            {onlyWrong
              ? 'ممتاز! لا توجد أخطاء مسجّلة حالياً للمراجعة.'
              : 'لا توجد أسئلة في هذا التصنيف.'}
          </div>
        ) : (
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 leading-relaxed mb-4">
              {activeEntry.item.q}
            </h3>

            <div className="space-y-2.5">
              {activeEntry.item.opts.map((opt, optIdx) => {
                const isAnswered = chosenOption !== undefined;
                const isCorrectOpt = optIdx === activeEntry.item.ans;
                const isWrongChosen = isAnswered && optIdx === chosenOption && !isCorrectOpt;

                let stateClasses =
                  'bg-slate-50 dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-500 hover:bg-slate-100/70 dark:hover:bg-slate-800/60';
                if (isAnswered) {
                  if (isCorrectOpt) {
                    stateClasses =
                      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                  } else if (isWrongChosen) {
                    stateClasses =
                      'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-900 dark:text-red-200';
                  } else {
                    stateClasses =
                      'bg-slate-50/60 dark:bg-[#0d1424]/50 border-slate-200 dark:border-slate-800/80 text-slate-500 dark:text-slate-400';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => onSelectAnswer(activeEntry.bankIndex, optIdx)}
                    className={`w-full min-h-[52px] text-right px-4 py-3 rounded-xl border text-[15px] sm:text-base flex items-center justify-between gap-3 transition-colors ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${stateClasses}`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 text-slate-700 dark:text-slate-200">
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </span>
                    {isAnswered && isCorrectOpt && (
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    {isWrongChosen && (
                      <XCircle
                        className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {chosenOption !== undefined && (
              <div
                className="mt-4 rounded-xl bg-sky-50 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/70 px-4 py-3.5 text-[15px] text-sky-900 dark:text-sky-200 leading-relaxed"
                data-testid="exam-explanation"
              >
                <strong className="font-extrabold">
                  {chosenOption === activeEntry.item.ans
                    ? 'إجابة صحيحة — التعليل المرجعي: '
                    : 'إجابة غير دقيقة — التعليل المرجعي: '}
                </strong>
                {activeEntry.item.exp}
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => prev - 1)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>السابق</span>
              </button>

              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {chosenOption === undefined
                  ? 'اختر إجابة لعرض التعليل المرجعي'
                  : chosenOption === activeEntry.item.ans
                    ? 'ممتاز! انتقل للسؤال التالي.'
                    : 'راجع التعليل ثم تابع.'}
              </span>

              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => prev + 1)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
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
