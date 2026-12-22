import {
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  AudioChunk,
  LessonQuizQuestion,
  LessonQuizScore,
  TrainingModule,
} from '../types/archive';
import {
  LESSON_PASS_THRESHOLD,
  estimateReadingMinutes,
  evaluateLessonQuiz,
  isUnitChecklistComplete,
  isUnitFullyMastered,
  splitTextIntoSpeechChunks,
} from '../utils/archiveLogic';
import { RichInlineText } from './RichInlineText';

interface LessonsTabProps {
  modules: TrainingModule[];
  lessonQuizzes: Record<string, LessonQuizQuestion[]>;
  checkedMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  starredLessons: Record<string, boolean>;
  lessonQuizScores: Record<string, LessonQuizScore>;
  focusedModuleId: string | null;
  focusNonce: number;
  onToggleCheck: (key: string, checked: boolean) => void;
  onUpdateNote: (moduleId: string, note: string) => void;
  onToggleStar: (moduleId: string) => void;
  onSubmitLessonQuiz: (moduleId: string, answers: Record<string, number>) => void;
  onJumpToLegalText: (textId: string) => void;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
  onResetProgress: () => void;
}

type UnitFilter = 'all' | 'starred' | 'todo';

export function LessonsTab({
  modules,
  lessonQuizzes,
  checkedMap,
  notesMap,
  starredLessons,
  lessonQuizScores,
  focusedModuleId,
  focusNonce,
  onToggleCheck,
  onUpdateNote,
  onToggleStar,
  onSubmitLessonQuiz,
  onJumpToLegalText,
  onSpeakChunks,
  onResetProgress,
}: LessonsTabProps) {
  const [selectedId, setSelectedId] = useState<string>(modules[0]?.id ?? 'm0');
  const [filterMode, setFilterMode] = useState<UnitFilter>('all');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, Record<string, number>>>({});
  const [showQuizReview, setShowQuizReview] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (focusedModuleId && modules.some((m) => m.id === focusedModuleId)) {
      setSelectedId(focusedModuleId);
      setFilterMode('all');
    }
  }, [focusedModuleId, focusNonce, modules]);

  const filteredModules = useMemo(() => {
    return modules.filter((m) => {
      if (filterMode === 'starred') return Boolean(starredLessons[m.id]);
      if (filterMode === 'todo') return !isUnitFullyMastered(m, checkedMap, lessonQuizScores);
      return true;
    });
  }, [modules, filterMode, starredLessons, checkedMap, lessonQuizScores]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === selectedId) ?? modules[0],
    [modules, selectedId],
  );

  const activeIndex = modules.findIndex((m) => m.id === activeModule.id);
  const quizQuestions = lessonQuizzes[activeModule.id] ?? [];
  const savedScore = lessonQuizScores[activeModule.id];
  const currentAnswers = draftAnswers[activeModule.id] ?? savedScore?.answers ?? {};
  const isReviewed = Boolean(showQuizReview[activeModule.id] || savedScore);
  const liveEval = evaluateLessonQuiz(quizQuestions, currentAnswers);
  const checklistComplete = isUnitChecklistComplete(activeModule, checkedMap);
  const fullyMastered = isUnitFullyMastered(activeModule, checkedMap, lessonQuizScores);
  const readingMin = estimateReadingMinutes(activeModule);

  const handleSelectOption = (qId: string, optIdx: number) => {
    setDraftAnswers((prev) => ({
      ...prev,
      [activeModule.id]: {
        ...(prev[activeModule.id] ?? savedScore?.answers ?? {}),
        [qId]: optIdx,
      },
    }));
  };

  const handleGradeQuiz = () => {
    onSubmitLessonQuiz(activeModule.id, currentAnswers);
    setShowQuizReview((prev) => ({ ...prev, [activeModule.id]: true }));
  };

  const handleRetakeQuiz = () => {
    setDraftAnswers((prev) => ({ ...prev, [activeModule.id]: {} }));
    setShowQuizReview((prev) => ({ ...prev, [activeModule.id]: false }));
  };

  const handleListenFullLesson = () => {
    const queue: AudioChunk[] = [
      ...splitTextIntoSpeechChunks(
        `${activeModule.title}. ${activeModule.intro}`,
        `الوحدة ${activeModule.num} — التقديم`,
        `lesson_intro_${activeModule.id}`,
      ),
      ...activeModule.sections.flatMap((sec, sIdx) =>
        splitTextIntoSpeechChunks(
          `${sec.h}. ${sec.pts.join('. ')}`,
          `الوحدة ${activeModule.num} — ${sec.h}`,
          `lesson_sec_${activeModule.id}_${sIdx}`,
        ),
      ),
      ...splitTextIntoSpeechChunks(
        `نصيحة المقابلة: ${activeModule.tip}`,
        `الوحدة ${activeModule.num} — نصيحة اللجنة`,
        `lesson_tip_${activeModule.id}`,
      ),
    ];
    onSpeakChunks(queue);
  };

  const handleListenSection = (secTitle: string, pts: string[], domId: string) => {
    const queue = splitTextIntoSpeechChunks(
      `${secTitle}. ${pts.join('. ')}`,
      `الوحدة ${activeModule.num} — ${secTitle}`,
      domId,
    );
    onSpeakChunks(queue);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            مسار التكوين المعمّق (9 وحدات متدرجة)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            لا تُحتسب الوحدة «مُتقَنة بالكامل» إلا بإتمام قائمة التحقق واجتياز اختبارها بنسبة {LESSON_PASS_THRESHOLD}% فأكثر.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetProgress}
          className="self-start sm:self-auto min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> تصفير التقدم
        </button>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start">
        {/* Left/Right Master Rail */}
        <aside className="rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3 xl:sticky xl:top-6">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 mb-3">
            {(
              [
                { id: 'all', label: `الكل (${modules.length})` },
                {
                  id: 'starred',
                  label: `المفضلة (${Object.values(starredLessons).filter(Boolean).length})`,
                },
                { id: 'todo', label: 'قيد الإتقان' },
              ] as Array<{ id: UnitFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`min-h-[36px] rounded-lg text-[11px] font-bold transition-colors ${
                  filterMode === f.id
                    ? 'bg-white dark:bg-[#121c30] text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex xl:flex-col gap-1.5 overflow-x-auto xl:overflow-visible no-scrollbar pb-1 xl:pb-0">
            {filteredModules.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 p-3 text-center w-full">
                لا توجد وحدات مطابقة لهذا الفلتر.
              </p>
            ) : (
              filteredModules.map((mod) => {
                const isSelected = mod.id === activeModule.id;
                const doneCount = mod.items.filter((_, idx) => checkedMap[`${mod.id}_${idx}`]).length;
                const mastered = isUnitFullyMastered(mod, checkedMap, lessonQuizScores);
                const qScore = lessonQuizScores[mod.id];

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedId(mod.id)}
                    className={`shrink-0 xl:shrink w-[230px] xl:w-full text-right p-2.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/12 border-emerald-500/50 text-slate-900 dark:text-slate-50'
                        : 'bg-slate-50/70 dark:bg-slate-900/40 border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        الوحدة {mod.num} · {mod.tag}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {starredLessons[mod.id] && (
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        )}
                        {mastered && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                      </div>
                    </div>
                    <div className="text-xs font-bold leading-snug line-clamp-2">{mod.title}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        تحقق:{' '}
                        <span className="font-mono-num">
                          {doneCount}/{mod.items.length}
                        </span>
                      </span>
                      <span>
                        {qScore ? (
                          <>
                            اختبار: <span className="font-mono-num">{qScore.bestPercent}%</span>
                          </>
                        ) : (
                          'اختبار: لم يُجرَ'
                        )}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Focused Reading & Assessment Canvas */}
        <article className="rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-6 min-w-0">
          {/* Unit Header */}
          <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>الوحدة {activeModule.num}</span>
                <span>·</span>
                <span>{activeModule.tag}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                  <Clock className="w-3.5 h-3.5" /> {readingMin} د قراءة
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {fullyMastered ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <Award className="w-4 h-4" /> مُتقَنة بالكامل
                  </span>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {checklistComplete ? 'بقي اجتياز الاختبار ≥ 80%' : 'قيد الدراسة'}
                  </span>
                )}
              </div>
            </div>

            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
              {activeModule.title}
            </h2>
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300/90">
              الهدف التدبيري: {activeModule.goal}
            </p>

            {/* Primary Action Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleListenFullLesson}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4" /> استمع للدرس كاملاً
              </button>

              <button
                type="button"
                onClick={() => onJumpToLegalText(activeModule.linkedTextId)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                اقرأ النص القانوني الكامل
              </button>

              <button
                type="button"
                onClick={() => onToggleStar(activeModule.id)}
                aria-pressed={Boolean(starredLessons[activeModule.id])}
                className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  starredLessons[activeModule.id]
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${starredLessons[activeModule.id] ? 'fill-amber-400 text-amber-400' : ''}`}
                />
                <span>{starredLessons[activeModule.id] ? 'في المفضلة' : 'إضافة للمفضلة'}</span>
              </button>
            </div>
          </div>

          {/* Intro */}
          <div
            id={`lesson_intro_${activeModule.id}`}
            className="p-4 rounded-xl bg-slate-50 dark:bg-[#121c30]/70 border border-slate-200/80 dark:border-slate-800 font-reading reading-scaled text-slate-700 dark:text-slate-200"
          >
            <RichInlineText text={activeModule.intro} />
          </div>

          {/* Structured Sections */}
          <div className="space-y-4">
            {activeModule.sections.map((sec, sIdx) => {
              const secDomId = `lesson_sec_${activeModule.id}_${sIdx}`;
              return (
                <section
                  key={sIdx}
                  id={secDomId}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-[#121c30]/45 border border-slate-200/80 dark:border-slate-800/90 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                      {sec.h}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleListenSection(sec.h, sec.pts, secDomId)}
                      aria-label={`استمع لمحور ${sec.h}`}
                      className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-1 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> استمع
                    </button>
                  </div>
                  <ul className="space-y-2.5 font-reading reading-scaled text-slate-700 dark:text-slate-200">
                    {sec.pts.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-3 shrink-0" />
                        <span className="min-w-0">
                          <RichInlineText text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          {/* Interview Gold Tip */}
          <div
            id={`lesson_tip_${activeModule.id}`}
            className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3"
          >
            <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm font-reading text-slate-800 dark:text-amber-100 leading-relaxed">
              <span className="font-extrabold block mb-0.5 text-amber-800 dark:text-amber-300">
                خلاصة ذهبية للمقابلة الشفوية:
              </span>
              <RichInlineText text={activeModule.tip} />
            </div>
          </div>

          {/* Mastery Checklist */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-emerald-500" />
              قائمة التحقق الميداني للوحدة {activeModule.num}
            </h3>
            <div className="space-y-2">
              {activeModule.items.map((itemText, idx) => {
                const key = `${activeModule.id}_${idx}`;
                const checked = Boolean(checkedMap[key]);
                return (
                  <label
                    key={key}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors min-h-[48px] ${
                      checked
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-slate-900 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => onToggleCheck(key, e.target.checked)}
                      className="w-5 h-5 mt-0.5 accent-emerald-600 rounded shrink-0"
                    />
                    <span className={`text-sm font-reading ${checked ? 'line-through opacity-80' : ''}`}>
                      {itemText}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Personal Notes */}
          <div className="space-y-2">
            <label
              htmlFor={`note_${activeModule.id}`}
              className="block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              ملاحظاتي الشخصية للوحدة {activeModule.num} (تُحفظ تلقائياً)
            </label>
            <textarea
              id={`note_${activeModule.id}`}
              rows={3}
              value={notesMap[activeModule.id] ?? ''}
              onChange={(e) => onUpdateNote(activeModule.id, e.target.value)}
              placeholder="سجّل هنا النقاط التي تريد التركيز عليها في المقابلة أو أمثلة ميدانية من دائرة سطات..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Embedded Per-Lesson Mastery Quiz */}
          <section
            aria-label={`اختبار تثبيت الوحدة ${activeModule.num}`}
            className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#090f1d] border border-emerald-500/30 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  اختبار تثبيت الوحدة {activeModule.num} ({quizQuestions.length} أسئلة)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  النجاح بنسبة {LESSON_PASS_THRESHOLD}% فأكثر شرط أساسي لوسم الوحدة كـ «مُتقَنة بالكامل».
                </p>
              </div>
              {savedScore && (
                <div
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg ${
                    savedScore.passed
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  أفضل نتيجة: <span className="font-mono-num">{savedScore.bestPercent}%</span>{' '}
                  {savedScore.passed ? '— ناجح' : '— يُنصح بالإعادة'}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {quizQuestions.map((q, qIdx) => {
                const chosen = currentAnswers[q.id];
                const isRight = chosen === q.ans;
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      <span className="font-mono-num text-emerald-600 dark:text-emerald-400 ml-1.5">
                        {qIdx + 1}.
                      </span>
                      {q.q}
                    </p>
                    <div className="space-y-1.5">
                      {q.opts.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        let style =
                          'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50';
                        if (isReviewed) {
                          if (optIdx === q.ans) {
                            style =
                              'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                          } else if (selected && optIdx !== q.ans) {
                            style =
                              'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200';
                          }
                        } else if (selected) {
                          style =
                            'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`w-full text-right min-h-[44px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${style}`}
                          >
                            <span>{opt}</span>
                            {isReviewed && optIdx === q.ans && (
                              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                            {isReviewed && selected && optIdx !== q.ans && (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isReviewed && (
                      <div
                        className={`p-3 rounded-lg text-xs leading-relaxed ${
                          isRight
                            ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                            : 'bg-amber-500/10 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        <span className="font-bold block mb-0.5">السند: {q.ref}</span>
                        {q.exp}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                أجبت عن{' '}
                <span className="font-mono-num font-bold">
                  {liveEval.answered}/{liveEval.total}
                </span>
                {isReviewed && (
                  <>
                    {' · '}النتيجة:{' '}
                    <span className="font-mono-num font-extrabold text-emerald-600 dark:text-emerald-400">
                      {liveEval.correct}/{liveEval.total} ({liveEval.percent}%)
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isReviewed && (
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    إعادة المحاولة
                  </button>
                )}
                <button
                  type="button"
                  disabled={liveEval.answered < liveEval.total}
                  onClick={handleGradeQuiz}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs sm:text-sm font-bold"
                >
                  تصحيح وحفظ نتيجة الوحدة
                </button>
              </div>
            </div>
          </section>

          {/* Prev / Next Unit Stepper */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) {
                  setSelectedId(modules[activeIndex - 1].id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 disabled:opacity-35 flex items-center gap-1.5"
            >
              <ChevronRight className="w-4 h-4" /> الوحدة السابقة
            </button>
            <button
              type="button"
              disabled={activeIndex >= modules.length - 1}
              onClick={() => {
                if (activeIndex < modules.length - 1) {
                  setSelectedId(modules[activeIndex + 1].id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-35 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5"
            >
              الوحدة التالية <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
