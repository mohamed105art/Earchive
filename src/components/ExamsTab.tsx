import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AudioChunk, ExamQuestion } from '../types/archive';
import {
  computeAxisBreakdown,
  computeExamStats,
  formatCountdown,
  splitTextIntoSpeechChunks,
} from '../utils/archiveLogic';

interface ExamsTabProps {
  bank: ExamQuestion[];
  examAnswers: Record<number, number>;
  bestExamScore: number | null;
  onSelectAnswer: (bankIndex: number, optionIndex: number) => void;
  onRestartExam: () => void;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
}

const MOCK_DURATION_SEC = 20 * 60;

export function ExamsTab({
  bank,
  examAnswers,
  bestExamScore,
  onSelectAnswer,
  onRestartExam,
  onSpeakChunks,
}: ExamsTabProps) {
  const [catFilter, setCatFilter] = useState<string>('all');
  const [wrongOnly, setWrongOnly] = useState(false);

  // Timed Mock Exam state
  const [mockActive, setMockActive] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(MOCK_DURATION_SEC);

  useEffect(() => {
    if (!mockActive || mockSubmitted) return;
    const id = window.setInterval(() => {
      setMockSecondsLeft((prev) => {
        if (prev <= 1) {
          setMockSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mockActive, mockSubmitted]);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(bank.map((q) => q.cat)))],
    [bank],
  );

  const stats = useMemo(
    () => computeExamStats(bank, examAnswers, bestExamScore),
    [bank, examAnswers, bestExamScore],
  );

  const axisAnalytics = useMemo(
    () => computeAxisBreakdown(bank, examAnswers),
    [bank, examAnswers],
  );

  const visibleItems = useMemo(() => {
    return bank
      .map((item, bankIndex) => ({ item, bankIndex }))
      .filter(({ item, bankIndex }) => {
        if (!mockActive && catFilter !== 'all' && item.cat !== catFilter) return false;
        if (!mockActive && wrongOnly) {
          return examAnswers[bankIndex] !== undefined && examAnswers[bankIndex] !== item.ans;
        }
        return true;
      });
  }, [bank, catFilter, wrongOnly, examAnswers, mockActive]);

  const startTimedMock = () => {
    onRestartExam();
    setCatFilter('all');
    setWrongOnly(false);
    setMockSecondsLeft(MOCK_DURATION_SEC);
    setMockSubmitted(false);
    setMockActive(true);
  };

  const exitTimedMock = () => {
    setMockActive(false);
    setMockSubmitted(false);
  };

  const showCorrection = !mockActive || mockSubmitted;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            بنك الاختبارات التفاعلية والمحاكاة الزمنية ({bank.length} سؤالاً)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            تدريب فوري بالتعليل القانوني، أو وضع محاكاة امتحان مؤقّت (20 دقيقة) مع تحليل المحور الأضعف.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!mockActive ? (
            <button
              type="button"
              onClick={startTimedMock}
              className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> ابدأ محاكاة امتحان مؤقت (20 د)
            </button>
          ) : (
            <button
              type="button"
              onClick={exitTimedMock}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              العودة لوضع التدريب الحر
            </button>
          )}
          <button
            type="button"
            onClick={onRestartExam}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> جولة جديدة
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">المُجاب عنها</div>
          <div className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-slate-50 mt-0.5">
            {stats.answered}/{bank.length}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">الإجابات الصحيحة</div>
          <div className="text-xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-0.5">
            {showCorrection ? `${stats.correct} (${stats.percent}%)` : 'تُكشف عند التسليم'}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> أفضل نتيجة مسجّلة
          </div>
          <div className="text-xl font-extrabold font-mono-num text-amber-600 dark:text-amber-400 mt-0.5">
            {bestExamScore !== null ? `${bestExamScore}%` : '—'}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-500" />
            {mockActive ? 'الوقت المتبقي للمحاكاة' : 'أضعف محور حالياً'}
          </div>
          <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mt-0.5 truncate">
            {mockActive ? (
              <span className={`font-mono-num ${mockSecondsLeft < 180 ? 'text-rose-500' : 'text-emerald-500'}`}>
                {formatCountdown(mockSecondsLeft)}
              </span>
            ) : axisAnalytics.weakest ? (
              `${axisAnalytics.weakest.axis} (${axisAnalytics.weakest.percent}%)`
            ) : (
              'أجب عن أسئلة للتحليل'
            )}
          </div>
        </div>
      </div>

      {/* Mock Exam Control Bar */}
      {mockActive && !mockSubmitted && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
            وضع المحاكاة الزمنية نشط: التصحيح والتعليل مخفيان حتى الضغط على «إنهاء وتصحيح الامتحان».
          </div>
          <button
            type="button"
            onClick={() => setMockSubmitted(true)}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold"
          >
            إنهاء وتصحيح الامتحان ({stats.answered}/{bank.length})
          </button>
        </div>
      )}

      {/* Axis Breakdown Card (visible when answered >= 3 and correction shown) */}
      {showCorrection && stats.answered >= 3 && (
        <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
              تحليل الأداء حسب المحاور
            </h2>
            {axisAnalytics.weakest && (
              <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                أولوية المراجعة: {axisAnalytics.weakest.axis} ({axisAnalytics.weakest.percent}%)
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {axisAnalytics.breakdown.map((row) => (
              <div
                key={row.axis}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200 truncate">{row.axis}</span>
                  <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                    {row.answered > 0 ? `${row.percent}%` : '—'}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      row.percent >= 80
                        ? 'bg-emerald-500'
                        : row.percent >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${row.answered > 0 ? row.percent : 0}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                  صحيح: {row.correct}/{row.answered} (من أصل {row.total})
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Training Filters */}
      {!mockActive && (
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
              {cat === 'all' ? 'كل المحاور' : cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setWrongOnly((v) => !v)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
              wrongOnly
                ? 'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300'
                : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            الأخطاء فقط ({stats.wrong})
          </button>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {visibleItems.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
            لا توجد أسئلة مطابقة لهذا الفلتر حالياً.
          </div>
        ) : (
          visibleItems.map(({ item, bankIndex }) => {
            const chosen = examAnswers[bankIndex];
            const answered = chosen !== undefined;
            const isCorrect = answered && chosen === item.ans;
            const expDomId = `exam_exp_${bankIndex}`;

            return (
              <article
                key={bankIndex}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    سؤال <span className="font-mono-num">#{bankIndex + 1}</span> · {item.cat}
                  </span>
                  {showCorrection && answered && (
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> إجابة صحيحة
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> إجابة غير دقيقة
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {item.q}
                </h3>

                <div className="space-y-2">
                  {item.opts.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let cls =
                      'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50';

                    if (showCorrection && answered) {
                      if (optIdx === item.ans) {
                        cls =
                          'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                      } else if (selected && optIdx !== item.ans) {
                        cls = 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                      }
                    } else if (selected) {
                      cls =
                        'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectAnswer(bankIndex, optIdx)}
                        className={`w-full text-right min-h-[44px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {showCorrection && answered && (
                  <div
                    id={expDomId}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121c30]/75 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3"
                  >
                    <p className="text-xs sm:text-sm font-reading text-slate-700 dark:text-slate-200 leading-relaxed">
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-400 ml-1">
                        التعليل القانوني:
                      </span>
                      {item.exp}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSpeakChunks(
                          splitTextIntoSpeechChunks(
                            `التعليل القانوني للسؤال رقم ${bankIndex + 1}: ${item.exp}`,
                            `تعليل السؤال ${bankIndex + 1}`,
                            expDomId,
                          ),
                        )
                      }
                      aria-label="استمع للتعليل القانوني"
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
