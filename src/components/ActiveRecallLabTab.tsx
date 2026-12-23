import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Layers,
  PenLine,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  ClozeQuestion,
  ExamQuestion,
  FlashcardItem,
  FlashcardRating,
  FlashcardSrsRecord,
  RecallMode,
  SprintQuestion,
} from '../types/archive';
import {
  applyLeitnerQueueAction,
  checkClozeAnswer,
  computeAxisBreakdown,
  computeExamStats,
  formatCountdown,
  getFlashcardStats,
} from '../utils/archiveLogic';

interface ActiveRecallLabTabProps {
  initialMode: RecallMode;
  modeNonce: number;
  flashcards: FlashcardItem[];
  flashcardSrs: Record<string, FlashcardSrsRecord>;
  focusedCardId: string | null;
  onRateFlashcard: (cardId: string, rating: FlashcardRating) => void;
  onResetFlashcards: () => void;
  clozeDrills: ClozeQuestion[];
  clozeSolved: Record<string, boolean>;
  onMarkClozeSolved: (clozeId: string) => void;
  onResetCloze: () => void;
  sprintQuestions: SprintQuestion[];
  sprintBestScore: number | null;
  onUpdateSprintBest: (score: number) => void;
  examBank: ExamQuestion[];
  examAnswers: Record<number, number>;
  bestExamScore: number | null;
  onSelectExamAnswer: (bankIndex: number, optIndex: number) => void;
  onRestartExam: () => void;
}

export function ActiveRecallLabTab({
  initialMode,
  modeNonce,
  flashcards,
  flashcardSrs,
  focusedCardId,
  onRateFlashcard,
  onResetFlashcards,
  clozeDrills,
  clozeSolved,
  onMarkClozeSolved,
  onResetCloze,
  sprintQuestions,
  sprintBestScore,
  onUpdateSprintBest,
  examBank,
  examAnswers,
  bestExamScore,
  onSelectExamAnswer,
  onRestartExam,
}: ActiveRecallLabTabProps) {
  const [mode, setMode] = useState<RecallMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, modeNonce]);

  // =================== MODE 1: LEITNER FLASHCARDS (RE-QUEUE ON MISS) ===================
  const [fcCategory, setFcCategory] = useState<string>('all');
  const [fcQueue, setFcQueue] = useState<string[]>(() => flashcards.map((c) => c.id));
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcSessionMastered, setFcSessionMastered] = useState(0);
  const [fcSessionRequeued, setFcSessionRequeued] = useState(0);

  const fcCategories = useMemo(
    () => Array.from(new Set(flashcards.map((c) => c.cat))),
    [flashcards],
  );
  const cardById = useMemo(
    () => new Map(flashcards.map((c) => [c.id, c])),
    [flashcards],
  );
  const fcStats = useMemo(() => getFlashcardStats(flashcards, flashcardSrs), [flashcards, flashcardSrs]);

  const rebuildFcQueue = (cat: string) => {
    const filtered = cat === 'all' ? flashcards : flashcards.filter((c) => c.cat === cat);
    const prioritized = [...filtered].sort((a, b) => {
      const aBox = flashcardSrs[a.id]?.box ?? 0;
      const bBox = flashcardSrs[b.id]?.box ?? 0;
      return aBox - bBox;
    });
    setFcQueue(prioritized.map((c) => c.id));
    setFcFlipped(false);
    setFcSessionMastered(0);
    setFcSessionRequeued(0);
  };

  useEffect(() => {
    if (!focusedCardId) return;
    setFcCategory('all');
    setFcQueue((prev) => [focusedCardId, ...prev.filter((id) => id !== focusedCardId)]);
    setFcFlipped(false);
  }, [focusedCardId, modeNonce]);

  const currentFc = fcQueue.length > 0 ? cardById.get(fcQueue[0]) ?? null : null;

  const handleFcAction = (outcome: 'mastered' | 'missed') => {
    if (!currentFc) return;
    onRateFlashcard(currentFc.id, outcome === 'mastered' ? 'mastered' : 'hard');
    setFcQueue((prev) => applyLeitnerQueueAction(prev, currentFc.id, outcome));
    setFcFlipped(false);
    if (outcome === 'mastered') {
      setFcSessionMastered((n) => n + 1);
    } else {
      setFcSessionRequeued((n) => n + 1);
    }
  };

  // =================== MODE 2: CLOZE DRILLS ===================
  const [clozeCat, setClozeCat] = useState<string>('all');
  const [clozeSelections, setClozeSelections] = useState<Record<string, number>>({});

  const clozeCategories = useMemo(
    () => Array.from(new Set(clozeDrills.map((c) => c.cat))),
    [clozeDrills],
  );
  const filteredCloze = useMemo(
    () => (clozeCat === 'all' ? clozeDrills : clozeDrills.filter((c) => c.cat === clozeCat)),
    [clozeDrills, clozeCat],
  );
  const clozeSolvedCount = useMemo(
    () => clozeDrills.filter((c) => clozeSolved[c.id]).length,
    [clozeDrills, clozeSolved],
  );

  const handlePickCloze = (q: ClozeQuestion, optIdx: number) => {
    setClozeSelections((prev) => ({ ...prev, [q.id]: optIdx }));
    const res = checkClozeAnswer(q, optIdx);
    if (res.isCorrect) {
      onMarkClozeSolved(q.id);
    }
  };

  // =================== MODE 3: 60-SECOND SPRINT ===================
  const [sprintPhase, setSprintPhase] = useState<'idle' | 'running' | 'finished'>('idle');
  const [sprintSecLeft, setSprintSecLeft] = useState(60);
  const [sprintDeck, setSprintDeck] = useState<SprintQuestion[]>(sprintQuestions);
  const [sprintIndex, setSprintIndex] = useState(0);
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintStreak, setSprintStreak] = useState(0);
  const [sprintMaxStreak, setSprintMaxStreak] = useState(0);
  const [sprintAnswered, setSprintAnswered] = useState(0);
  const [sprintFlash, setSprintFlash] = useState<'correct' | 'wrong' | null>(null);
  const [sprintMissed, setSprintMissed] = useState<Array<{ q: SprintQuestion; picked: number }>>([]);

  useEffect(() => {
    if (sprintPhase !== 'running') return;
    const id = window.setInterval(() => {
      setSprintSecLeft((prev) => {
        if (prev <= 1) {
          setSprintPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintPhase]);

  useEffect(() => {
    if (sprintPhase === 'finished') {
      onUpdateSprintBest(sprintScore);
    }
  }, [sprintPhase, sprintScore, onUpdateSprintBest]);

  const startSprint = () => {
    const shuffled = [...sprintQuestions].sort(() => Math.random() - 0.5);
    setSprintDeck(shuffled);
    setSprintIndex(0);
    setSprintScore(0);
    setSprintStreak(0);
    setSprintMaxStreak(0);
    setSprintAnswered(0);
    setSprintMissed([]);
    setSprintSecLeft(60);
    setSprintFlash(null);
    setSprintPhase('running');
  };

  const handleSprintAnswer = (optIdx: number) => {
    if (sprintPhase !== 'running') return;
    const currentQ = sprintDeck[sprintIndex % sprintDeck.length];
    const isCorrect = optIdx === currentQ.ans;
    setSprintAnswered((n) => n + 1);
    if (isCorrect) {
      setSprintScore((s) => s + 1);
      setSprintStreak((st) => {
        const nextSt = st + 1;
        setSprintMaxStreak((m) => Math.max(m, nextSt));
        return nextSt;
      });
      setSprintFlash('correct');
    } else {
      setSprintStreak(0);
      setSprintMissed((prev) => [...prev, { q: currentQ, picked: optIdx }]);
      setSprintFlash('wrong');
    }
    window.setTimeout(() => setSprintFlash(null), 220);
    setSprintIndex((i) => i + 1);
  };

  // =================== MODE 4: FULL 30-QCM + TIMED MOCK ===================
  const [qcmCat, setQcmCat] = useState<string>('all');
  const [wrongOnly, setWrongOnly] = useState(false);
  const [mockActive, setMockActive] = useState(false);
  const [mockSecLeft, setMockSecLeft] = useState(30 * 60);

  useEffect(() => {
    if (!mockActive) return;
    const id = window.setInterval(() => {
      setMockSecLeft((prev) => {
        if (prev <= 1) {
          setMockActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mockActive]);

  const examStats = useMemo(
    () => computeExamStats(examBank, examAnswers, bestExamScore),
    [examBank, examAnswers, bestExamScore],
  );
  const axisAnalytics = useMemo(
    () => computeAxisBreakdown(examBank, examAnswers),
    [examBank, examAnswers],
  );
  const qcmCategories = useMemo(
    () => Array.from(new Set(examBank.map((q) => q.cat))),
    [examBank],
  );
  const filteredQcm = useMemo(
    () =>
      examBank
        .map((q, idx) => ({ q, idx }))
        .filter(({ q, idx }) => {
          if (qcmCat !== 'all' && q.cat !== qcmCat) return false;
          if (wrongOnly) {
            return examAnswers[idx] !== undefined && examAnswers[idx] !== q.ans;
          }
          return true;
        }),
    [examBank, examAnswers, qcmCat, wrongOnly],
  );

  const modeTabs: Array<{
    id: RecallMode;
    label: string;
    sub: string;
    icon: typeof Layers;
    badge: string;
  }> = [
    {
      id: 'flashcards',
      label: 'بطاقات لايتنر',
      sub: 'إعادة تدوير الأخطاء تلقائياً',
      icon: Layers,
      badge: `${fcStats.mastered}/${fcStats.total}`,
    },
    {
      id: 'cloze',
      label: 'ملء الفراغ السريع',
      sub: 'الأرقام والمواد الحرفية',
      icon: PenLine,
      badge: `${clozeSolvedCount}/${clozeDrills.length}`,
    },
    {
      id: 'sprint',
      label: 'تحدّي الـ 60 ثانية',
      sub: 'سرعة البديهة أمام اللجنة',
      icon: Zap,
      badge: sprintBestScore !== null ? `أفضل: ${sprintBestScore}` : '60 ث',
    },
    {
      id: 'qcm',
      label: 'الاختبار الشامل QCM',
      sub: '30 سؤالاً + محاكاة مؤقتة',
      icon: ClipboardCheck,
      badge: bestExamScore !== null ? `${bestExamScore}%` : `${examBank.length}`,
    },
  ];

  return (
    <section className="space-y-5">
      {/* Unified Lab Header + 4-Mode Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              <Brain className="w-4 h-4" />
              <span>التعلم عبر الاسترجاع النشط (Active Recall)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              مختبر اختبارات الحفظ والتسميع النشط
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {modeTabs.map((t) => {
            const Icon = t.icon;
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`recall-mode-${t.id}`}
                onClick={() => setMode(t.id)}
                className={`min-h-[60px] text-right p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                    : 'bg-slate-50 dark:bg-[#090f1d] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/15 text-white' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-[13px] font-black truncate">{t.label}</div>
                    <div className={`text-[11px] truncate ${active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {t.sub}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono-num font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== MODE 1: LEITNER FLASHCARDS ==================== */}
      {mode === 'flashcards' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFcCategory('all');
                  rebuildFcQueue('all');
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  fcCategory === 'all'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                الكل ({flashcards.length})
              </button>
              {fcCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setFcCategory(cat);
                    rebuildFcQueue(cat);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    fcCategory === cat
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="text-emerald-600 dark:text-emerald-400">
                متبقٍ في الجلسة: <strong className="font-mono-num">{fcQueue.length}</strong>
              </span>
              <span className="text-amber-600 dark:text-amber-400">
                مُعاد للطابور: <strong className="font-mono-num">{fcSessionRequeued}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetFlashcards();
                  rebuildFcQueue(fcCategory);
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-500 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير</span>
              </button>
            </div>
          </div>

          {currentFc ? (
            <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1424] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  {currentFc.cat}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                  صندوق لايتنر: {flashcardSrs[currentFc.id]?.box ?? 1}/5 · المتقنة بالجلسة: {fcSessionMastered}
                </span>
              </div>

              <div
                onClick={() => setFcFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFcFlipped((f) => !f);
                  }
                }}
                data-testid="leitner-card-surface"
                className="min-h-[220px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#090f1d] p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-emerald-500/50 transition-colors"
              >
                {!fcFlipped ? (
                  <div className="space-y-4">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      السؤال — حاول استحضار الإجابة ثم انقر للقلب
                    </span>
                    <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-relaxed">
                      {currentFc.front}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl">
                      انقر لإظهار الإجابة والمرجع القانوني
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4 w-full text-right">
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      الإجابة الحرفية المعتمدة
                    </span>
                    <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white whitespace-pre-line leading-relaxed">
                      {currentFc.back}
                    </div>
                    {currentFc.mnemonic && (
                      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2 text-xs font-bold text-amber-800 dark:text-amber-200">
                        مفتاح الحفظ السريع: {currentFc.mnemonic}
                      </div>
                    )}
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      المرجع: {currentFc.legalRef}
                    </div>
                  </div>
                )}
              </div>

              {/* 2 Decisive Leitner Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  data-testid="leitner-btn-mastered"
                  onClick={() => handleFcAction('mastered')}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow-sm cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>حفظتها ✓ (تخطّي وتثبيت)</span>
                </button>
                <button
                  type="button"
                  data-testid="leitner-btn-missed"
                  onClick={() => handleFcAction('missed')}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/35 text-sm font-black cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>أخطأت ↺ (إرجاع لنهاية الطابور)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-4">
              <Sparkles className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                أتممت جميع بطاقات الجلسة بنجاح!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                أتقنت {fcSessionMastered} بطاقة في هذه الجولة. يمكنك بدء جولة جديدة أو الانتقال إلى تمارين ملء الفراغ أو تحدي الـ 60 ثانية.
              </p>
              <button
                type="button"
                onClick={() => rebuildFcQueue(fcCategory)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-extrabold cursor-pointer"
              >
                بدء جولة تسميع جديدة
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 2: CLOZE DRILLS ==================== */}
      {mode === 'cloze' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setClozeCat('all')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  clozeCat === 'all'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                الكل ({clozeDrills.length})
              </button>
              {clozeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setClozeCat(cat)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    clozeCat === cat
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="text-emerald-600 dark:text-emerald-400">
                مُنجز بدقة: <strong className="font-mono-num">{clozeSolvedCount}/{clozeDrills.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setClozeSelections({});
                  onResetCloze();
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-500 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCloze.map((item, idx) => {
              const picked = clozeSelections[item.id];
              const answered = picked !== undefined;
              const isCorrect = answered && picked === item.correctIndex;
              const parts = item.prompt.split('____');

              return (
                <article
                  key={item.id}
                  data-testid={`cloze-card-${item.id}`}
                  className={`rounded-2xl border bg-white dark:bg-[#0d1424] p-5 shadow-sm space-y-3.5 ${
                    clozeSolved[item.id]
                      ? 'border-emerald-500/40'
                      : 'border-slate-200 dark:border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md">
                      #{idx + 1} · {item.cat}
                    </span>
                    {clozeSolved[item.id] && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>مُثبّت</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed">
                    {parts.map((part, pIdx) => (
                      <span key={pIdx}>
                        {part}
                        {pIdx < parts.length - 1 && (
                          <span
                            className={`inline-block mx-1 px-2.5 py-0.5 rounded-md border font-black font-mono-num ${
                              answered
                                ? isCorrect
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                                : 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/35 border-dashed'
                            }`}
                          >
                            {answered ? item.options[picked] : '........'}
                          </span>
                        )}
                      </span>
                    ))}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {item.options.map((opt, oIdx) => {
                      const isThisPicked = picked === oIdx;
                      const isThisCorrect = oIdx === item.correctIndex;
                      let cls =
                        'bg-slate-50 dark:bg-[#090f1d] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-500/50';
                      if (answered) {
                        if (isThisCorrect) {
                          cls = 'bg-emerald-600 text-white border-emerald-500';
                        } else if (isThisPicked) {
                          cls = 'bg-rose-600 text-white border-rose-500';
                        } else {
                          cls = 'bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 border-slate-200/60 dark:border-slate-800/60';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handlePickCloze(item, oIdx)}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`rounded-xl p-3 text-xs leading-relaxed border ${
                        isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'
                      }`}
                    >
                      <div className="font-black mb-0.5">
                        {isCorrect ? 'إجابة صحيحة ودقيقة!' : `الصحيح هو: ${item.options[item.correctIndex]}`}
                      </div>
                      <div>{item.explanation}</div>
                      <div className="mt-1 text-[11px] opacity-80 font-bold">المرجع: {item.legalRef}</div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== MODE 3: 60-SECOND ORAL REFLEX SPRINT ==================== */}
      {mode === 'sprint' && (
        <div className="max-w-3xl mx-auto">
          {sprintPhase === 'idle' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1424] p-7 sm:p-9 text-center space-y-5 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto">
                <Zap className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  اختبار الـ 60 ثانية الحاسم (سرعة الاسترجاع أمام اللجنة)
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
                  أسئلة سريعة في سطر واحد حول المواد الزجرية، الآجال، عدد النظائر، أرقام سطات، وتقرير المجلس الأعلى للحسابات. أجب بأقصى سرعة ودقة خلال 60 ثانية!
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 text-sm font-bold">
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#090f1d] border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 text-xs block">بنك الأسئلة</span>
                  <span className="font-mono-num font-black text-slate-900 dark:text-white">{sprintQuestions.length} سؤالاً</span>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
                  <span className="text-amber-700 dark:text-amber-300 text-xs block">أفضل رقم قياسي</span>
                  <span className="font-mono-num font-black text-amber-700 dark:text-amber-300">
                    {sprintBestScore !== null ? `${sprintBestScore} إجابة صحيحة` : 'لم يُسجَّل بعد'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                data-testid="sprint-start-btn"
                onClick={startSprint}
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-black shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                <Play className="w-5 h-5" />
                <span>ابدأ تحدّي الـ 60 ثانية الآن</span>
              </button>
            </div>
          )}

          {sprintPhase === 'running' && (
            <div
              className={`rounded-2xl border-2 bg-white dark:bg-[#0d1424] p-6 sm:p-8 shadow-sm space-y-6 transition-colors ${
                sprintFlash === 'correct'
                  ? 'border-emerald-500'
                  : sprintFlash === 'wrong'
                    ? 'border-rose-500'
                    : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Live HUD */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono-num text-base font-black border ${
                      sprintSecLeft <= 10
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>{formatCountdown(sprintSecLeft)}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-black font-mono-num">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>النقاط: {sprintScore}</span>
                  </span>

                  {sprintStreak >= 2 && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-black font-mono-num">
                      <Flame className="w-3.5 h-3.5" />
                      <span>سلسلة ×{sprintStreak}</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSprintPhase('finished')}
                  className="text-xs font-bold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  إنهاء الجولة
                </button>
              </div>

              {/* Countdown Bar */}
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${
                    sprintSecLeft <= 10 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${(sprintSecLeft / 60) * 100}%` }}
                />
              </div>

              {/* Current Reflex Question */}
              {(() => {
                const cur = sprintDeck[sprintIndex % sprintDeck.length];
                return (
                  <div className="space-y-5">
                    <div className="text-center space-y-2 py-2">
                      <span className="inline-block text-xs font-extrabold px-3 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {cur.cat} · سؤال #{sprintAnswered + 1}
                      </span>
                      <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                        {cur.q}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {cur.opts.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          data-testid={`sprint-opt-${idx}`}
                          onClick={() => handleSprintAnswer(idx)}
                          className="min-h-[54px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090f1d] hover:bg-emerald-600 hover:text-white hover:border-emerald-500 text-slate-900 dark:text-white text-sm sm:text-base font-black transition-colors cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {sprintPhase === 'finished' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1424] p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="text-center space-y-2">
                <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">انتهى التحدّي!</h3>
                <div className="flex items-center justify-center gap-4 pt-2 flex-wrap">
                  <div className="px-4 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30">
                    <span className="text-xs text-emerald-700 dark:text-emerald-300 block font-bold">إجابات صحيحة</span>
                    <span className="text-2xl font-black font-mono-num text-emerald-700 dark:text-emerald-300">{sprintScore}</span>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 block font-bold">مجموع الأسئلة</span>
                    <span className="text-2xl font-black font-mono-num text-slate-900 dark:text-white">{sprintAnswered}</span>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-amber-500/12 border border-amber-500/30">
                    <span className="text-xs text-amber-700 dark:text-amber-300 block font-bold">أطول سلسلة</span>
                    <span className="text-2xl font-black font-mono-num text-amber-700 dark:text-amber-300">×{sprintMaxStreak}</span>
                  </div>
                </div>
              </div>

              {sprintMissed.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-sm font-black text-rose-600 dark:text-rose-400">
                    مراجعة الأخطاء الفورية ({sprintMissed.length})
                  </h4>
                  <div className="space-y-2">
                    {sprintMissed.map((m, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-3 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{m.q.q}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            المرجع: {m.q.ref}
                          </div>
                        </div>
                        <span className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold">
                          الصحيح: {m.q.opts[m.q.ans]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={startSprint}
                  className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة تحدّي الـ 60 ثانية</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 4: FULL 30-QCM + TIMED MOCK ==================== */}
      {mode === 'qcm' && (
        <div className="space-y-4">
          {/* Score & Controls */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold">
                  النتيجة:{' '}
                  <strong className="font-mono-num text-emerald-700 dark:text-emerald-300">
                    {examStats.correct}/{examStats.answered} ({examStats.percent}%)
                  </strong>
                </div>
                {bestExamScore !== null && (
                  <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-bold">
                    أعلى نتيجة:{' '}
                    <strong className="font-mono-num text-amber-700 dark:text-amber-300">{bestExamScore}%</strong>
                  </div>
                )}
                {mockActive && (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-black font-mono-num text-rose-600 dark:text-rose-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatCountdown(mockSecLeft)}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (mockActive) {
                      setMockActive(false);
                    } else {
                      onRestartExam();
                      setMockSecLeft(30 * 60);
                      setMockActive(true);
                    }
                  }}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                    mockActive
                      ? 'bg-rose-600 text-white border-rose-500'
                      : 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{mockActive ? 'إيقاف المحاكاة المؤقتة' : 'بدء محاكاة 30 دقيقة'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWrongOnly((w) => !w)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    wrongOnly
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  الأخطاء فقط ({examStats.wrong})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onRestartExam();
                    setWrongOnly(false);
                    setMockActive(false);
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-rose-500 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تصفير</span>
                </button>
              </div>
            </div>

            {/* Category filter */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
              <button
                type="button"
                onClick={() => setQcmCat('all')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
                  qcmCat === 'all'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                كل المحاور ({examBank.length})
              </button>
              {qcmCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQcmCat(cat)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    qcmCat === cat
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Weakest Axis Insight */}
            {axisAnalytics.weakest && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    المحور الأضعف حالياً: <strong>{axisAnalytics.weakest.axis}</strong> ({axisAnalytics.weakest.percent}% من{' '}
                    {axisAnalytics.weakest.answered} سؤال)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQcmCat(axisAnalytics.weakest!.axis)}
                  className="text-xs font-extrabold text-amber-700 dark:text-amber-300 underline cursor-pointer"
                >
                  تصفية هذا المحور
                </button>
              </div>
            )}
          </div>

          {/* Questions List */}
          <div className="space-y-3.5">
            {filteredQcm.map(({ q, idx }) => {
              const selected = examAnswers[idx];
              const isAnswered = selected !== undefined;
              const isCorrect = isAnswered && selected === q.ans;
              return (
                <article
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-5 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md">
                      سؤال {idx + 1} · {q.cat}
                    </span>
                    {isAnswered && (
                      <span
                        className={`inline-flex items-center gap-1 font-extrabold ${
                          isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        <span>{isCorrect ? 'صحيح' : 'خطأ'}</span>
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-relaxed">
                    {q.q}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.opts.map((opt, oIdx) => {
                      let cls =
                        'bg-slate-50 dark:bg-[#090f1d] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-500/50';
                      if (isAnswered) {
                        if (oIdx === q.ans) {
                          cls = 'bg-emerald-600 text-white border-emerald-500';
                        } else if (oIdx === selected) {
                          cls = 'bg-rose-600 text-white border-rose-500';
                        } else {
                          cls = 'bg-slate-50/40 dark:bg-slate-900/40 text-slate-400 border-slate-200/60 dark:border-slate-800/60';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => onSelectExamAnswer(idx, oIdx)}
                          className={`min-h-[46px] text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="rounded-xl bg-slate-50 dark:bg-[#090f1d] border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-emerald-700 dark:text-emerald-400">التعليل القانوني: </strong>
                      {q.exp}
                    </div>
                  )}
                </article>
              );
            })}

            {filteredQcm.length === 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1424] p-8 text-center text-sm font-bold text-slate-500">
                لا توجد أسئلة مطابقة للتصفية الحالية.
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
