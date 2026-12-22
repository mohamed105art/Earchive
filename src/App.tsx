import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShellNav, WorkspaceUtilityBar } from './components/AppShellNav';
import { AudioDock } from './components/AudioDock';
import { ConflictsTab } from './components/ConflictsTab';
import { DecisionTreesTab } from './components/DecisionTreesTab';
import { ExamsTab } from './components/ExamsTab';
import { FlashcardsTab } from './components/FlashcardsTab';
import { FullTextsTab } from './components/FullTextsTab';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { GlossaryTab } from './components/GlossaryTab';
import { InterviewTab } from './components/InterviewTab';
import { LessonsTab } from './components/LessonsTab';
import { SchedulesTab } from './components/SchedulesTab';
import { SettingsModal } from './components/SettingsModal';
import { StatsTab } from './components/StatsTab';
import { StudyPlannerTab } from './components/StudyPlannerTab';
import { TemplatesTab } from './components/TemplatesTab';
import { Toast } from './components/Toast';
import {
  CONFLICTS,
  DECISION_TREES,
  EXAM_BANK,
  FLASHCARDS_BANK,
  FULL_TEXTS,
  GLOSSARY_TERMS,
  INTERVIEW_QS,
  LESSON_QUIZZES,
  MODULES,
  OFFICIAL_TEMPLATES,
  SCHEDULES,
  STUDY_PLANS,
} from './data/archiveData';
import { useArabicTts } from './hooks/useArabicTts';
import type {
  FlashcardRating,
  FlashcardSrsRecord,
  GlobalSearchResult,
  LessonQuizScore,
  MasteryStatus,
  StudyPlanDuration,
  TabId,
  ThemeMode,
} from './types/archive';
import {
  STORAGE_KEYS,
  calculateProgress,
  computeAxisBreakdown,
  computeExamStats,
  evaluateLessonQuiz,
  getFlashcardStats,
  loadLocalState,
  saveLocalState,
  scheduleFlashcardReview,
  serializeProgressBackup,
  type ProgressBackupData,
} from './utils/archiveLogic';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lessons');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  // Deep-link focus pointers
  const [focusedModuleId, setFocusedModuleId] = useState<string | null>(null);
  const [focusedTextId, setFocusedTextId] = useState<string | null>(null);
  const [focusedInterviewId, setFocusedInterviewId] = useState<string | null>(null);
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [deepSearchQuery, setDeepSearchQuery] = useState<string>('');
  const [focusNonce, setFocusNonce] = useState(0);

  // Persisted Preferences & Progress
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = loadLocalState<string>(STORAGE_KEYS.theme, 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [fontScale, setFontScale] = useState<number>(() => {
    const saved = loadLocalState<number>(STORAGE_KEYS.fontScale, 1);
    return typeof saved === 'number' && saved >= 0.85 && saved <= 1.35 ? saved : 1;
  });

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    loadLocalState<Record<string, boolean>>(STORAGE_KEYS.checked, {}),
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() =>
    loadLocalState<Record<string, string>>(STORAGE_KEYS.notes, {}),
  );
  const [starredLessons, setStarredLessons] = useState<Record<string, boolean>>(() =>
    loadLocalState<Record<string, boolean>>(STORAGE_KEYS.starred, {}),
  );
  const [lessonQuizScores, setLessonQuizScores] = useState<Record<string, LessonQuizScore>>(() =>
    loadLocalState<Record<string, LessonQuizScore>>(STORAGE_KEYS.lessonQuizzes, {}),
  );
  const [masteryMap, setMasteryMap] = useState<Record<number, MasteryStatus>>(() =>
    loadLocalState<Record<number, MasteryStatus>>(STORAGE_KEYS.mastery, {}),
  );
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>(() =>
    loadLocalState<Record<number, number>>(STORAGE_KEYS.examAnswers, {}),
  );
  const [bestExamScore, setBestExamScore] = useState<number | null>(() =>
    loadLocalState<number | null>(STORAGE_KEYS.bestExam, null),
  );
  const [flashcardSrs, setFlashcardSrs] = useState<Record<string, FlashcardSrsRecord>>(() =>
    loadLocalState<Record<string, FlashcardSrsRecord>>(STORAGE_KEYS.flashcardSrs, {}),
  );
  const [studyPlanDays, setStudyPlanDays] = useState<StudyPlanDuration>(() => {
    const saved = loadLocalState<number>(STORAGE_KEYS.studyPlanDays, 15);
    return saved === 7 || saved === 15 || saved === 30 ? saved : 15;
  });
  const [studyPlanDone, setStudyPlanDone] = useState<Record<string, boolean>>(() =>
    loadLocalState<Record<string, boolean>>(STORAGE_KEYS.studyPlanDone, {}),
  );

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const tts = useArabicTts(showToast);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Global Ctrl+K shortcut for instant search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Theme & Font Scale sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveLocalState(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-scale', String(fontScale));
    saveLocalState(STORAGE_KEYS.fontScale, fontScale);
  }, [fontScale]);

  // Persistence sync
  useEffect(() => saveLocalState(STORAGE_KEYS.checked, checkedMap), [checkedMap]);
  useEffect(() => saveLocalState(STORAGE_KEYS.notes, notesMap), [notesMap]);
  useEffect(() => saveLocalState(STORAGE_KEYS.starred, starredLessons), [starredLessons]);
  useEffect(() => saveLocalState(STORAGE_KEYS.lessonQuizzes, lessonQuizScores), [lessonQuizScores]);
  useEffect(() => saveLocalState(STORAGE_KEYS.mastery, masteryMap), [masteryMap]);
  useEffect(() => saveLocalState(STORAGE_KEYS.examAnswers, examAnswers), [examAnswers]);
  useEffect(() => saveLocalState(STORAGE_KEYS.bestExam, bestExamScore), [bestExamScore]);
  useEffect(() => saveLocalState(STORAGE_KEYS.flashcardSrs, flashcardSrs), [flashcardSrs]);
  useEffect(() => saveLocalState(STORAGE_KEYS.studyPlanDays, studyPlanDays), [studyPlanDays]);
  useEffect(() => saveLocalState(STORAGE_KEYS.studyPlanDone, studyPlanDone), [studyPlanDone]);

  // Derived Analytics
  const progress = useMemo(
    () => calculateProgress(MODULES, checkedMap, lessonQuizScores),
    [checkedMap, lessonQuizScores],
  );
  const flashcardStats = useMemo(
    () => getFlashcardStats(FLASHCARDS_BANK, flashcardSrs),
    [flashcardSrs],
  );
  const axisAnalytics = useMemo(
    () => computeAxisBreakdown(EXAM_BANK, examAnswers),
    [examAnswers],
  );
  const notesCount = useMemo(
    () => Object.values(notesMap).filter((n) => n.trim().length > 0).length,
    [notesMap],
  );
  const answeredExamsCount = useMemo(() => Object.keys(examAnswers).length, [examAnswers]);
  const masteredInterviewsCount = useMemo(
    () => INTERVIEW_QS.filter((_, i) => masteryMap[i] === 'ok').length,
    [masteryMap],
  );

  // Navigation Handlers
  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToLegalText = (textId: string, searchQuery = '') => {
    setFocusedTextId(textId);
    setDeepSearchQuery(searchQuery);
    setFocusNonce((n) => n + 1);
    setActiveTab('texts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpFromPlanner = (tab: TabId, targetId?: string) => {
    if (tab === 'lessons' && targetId) {
      setFocusedModuleId(targetId);
      setFocusNonce((n) => n + 1);
    } else if (tab === 'texts' && targetId) {
      setFocusedTextId(targetId);
      setDeepSearchQuery('');
      setFocusNonce((n) => n + 1);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGlobalResult = (res: GlobalSearchResult) => {
    setDeepSearchQuery(res.searchQuery ?? '');
    if (res.targetTab === 'lessons' && res.targetId) setFocusedModuleId(res.targetId);
    if (res.targetTab === 'texts' && res.targetId) setFocusedTextId(res.targetId);
    if (res.targetTab === 'interview' && res.targetId) setFocusedInterviewId(res.targetId);
    if (res.targetTab === 'flashcards' && res.targetId) setFocusedCardId(res.targetId);
    setFocusNonce((n) => n + 1);
    setActiveTab(res.targetTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Domain Actions
  const handleToggleCheck = (key: string, checked: boolean) => {
    setCheckedMap((prev) => ({ ...prev, [key]: checked }));
  };

  const handleUpdateNote = (moduleId: string, note: string) => {
    setNotesMap((prev) => ({ ...prev, [moduleId]: note }));
  };

  const handleToggleStar = (moduleId: string) => {
    setStarredLessons((prev) => {
      const nextVal = !prev[moduleId];
      showToast(nextVal ? 'أُضيفت الوحدة إلى المفضلة' : 'أُزيلت الوحدة من المفضلة');
      return { ...prev, [moduleId]: nextVal };
    });
  };

  const handleSubmitLessonQuiz = (moduleId: string, answers: Record<string, number>) => {
    const questions = LESSON_QUIZZES[moduleId] ?? [];
    const evalRes = evaluateLessonQuiz(questions, answers);
    setLessonQuizScores((prev) => {
      const old = prev[moduleId];
      const bestPercent = old ? Math.max(old.bestPercent, evalRes.percent) : evalRes.percent;
      const passed = Boolean(old?.passed || evalRes.passed);
      return {
        ...prev,
        [moduleId]: {
          bestPercent,
          lastPercent: evalRes.percent,
          passed,
          attempts: (old?.attempts ?? 0) + 1,
          answers,
        },
      };
    });
    showToast(
      evalRes.passed
        ? `ممتاز! نجحت في اختبار الوحدة بنسبة ${evalRes.percent}%`
        : `نتيجتك ${evalRes.percent}% — أعد المحاولة للوصول إلى 80% فأكثر`,
    );
  };

  const handleResetProgress = () => {
    setCheckedMap({});
    setLessonQuizScores({});
    showToast('تم تصفير تقدم الوحدات واختباراتها');
  };

  const handleSelectExamAnswer = (bankIndex: number, optionIndex: number) => {
    setExamAnswers((prev) => {
      const next = { ...prev, [bankIndex]: optionIndex };
      const stats = computeExamStats(EXAM_BANK, next, bestExamScore);
      if (stats.nextBestScore !== bestExamScore) {
        setBestExamScore(stats.nextBestScore);
      }
      return next;
    });
  };

  const handleRestartExam = () => {
    setExamAnswers({});
    showToast('تم بدء جولة اختبار جديدة');
  };

  const handleMarkInterviewStatus = (bankIndex: number, status: MasteryStatus) => {
    setMasteryMap((prev) => ({ ...prev, [bankIndex]: status }));
    showToast(status === 'ok' ? 'تم تعليم السؤال كمُتقَن' : 'أُضيف السؤال للمراجعة');
  };

  const handleRateFlashcard = (cardId: string, rating: FlashcardRating) => {
    setFlashcardSrs((prev) => ({
      ...prev,
      [cardId]: scheduleFlashcardReview(prev[cardId], rating),
    }));
    showToast(
      rating === 'mastered'
        ? 'بطاقة متقنة! ستُجدول للمراجعة بعد 15–30 يوماً'
        : rating === 'good'
          ? 'تقييم جيد — أُدرجت للمراجعة المتباعدة'
          : 'أُعيدت البطاقة لصندوق المراجعة اليومية',
    );
  };

  const handleChangeFontScale = (delta: number) => {
    setFontScale((prev) => {
      const next = Math.min(1.32, Math.max(0.86, Number((prev + delta).toFixed(2))));
      return next;
    });
  };

  const handleExportJson = () => {
    const jsonText = serializeProgressBackup({
      theme,
      checkedMap,
      notesMap,
      masteryMap,
      examAnswers,
      bestExamScore,
      starredLessons,
      lessonQuizScores,
      flashcardSrs,
      studyPlanDays,
      studyPlanDone,
      fontScale,
    });
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `e-archive-settat-backup-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية الكاملة (JSON)');
  };

  const handleImportData = (data: ProgressBackupData) => {
    setTheme(data.theme);
    setCheckedMap(data.checkedMap);
    setNotesMap(data.notesMap);
    setMasteryMap(data.masteryMap);
    setExamAnswers(data.examAnswers);
    setBestExamScore(data.bestExamScore);
    if (data.starredLessons) setStarredLessons(data.starredLessons);
    if (data.lessonQuizScores) setLessonQuizScores(data.lessonQuizScores);
    if (data.flashcardSrs) setFlashcardSrs(data.flashcardSrs);
    if (data.studyPlanDays) setStudyPlanDays(data.studyPlanDays);
    if (data.studyPlanDone) setStudyPlanDone(data.studyPlanDone);
    if (data.fontScale) setFontScale(data.fontScale);
    showToast('تم استيراد كامل بيانات التقدم بنجاح');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col lg:flex-row bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <AppShellNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        progressPercent={progress.percent}
        fullyMasteredCount={progress.fullyMasteredModules}
        totalUnits={MODULES.length}
        dueFlashcards={flashcardStats.due}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        zenMode={zenMode}
        onToggleZenMode={() => setZenMode((z) => !z)}
        fontScale={fontScale}
        onChangeFontScale={handleChangeFontScale}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onTimerComplete={(m) => showToast(`أحسنت! أتممت جلسة مراجعة مركزة لمدة ${m} دقيقة`)}
        examCount={EXAM_BANK.length}
        interviewCount={INTERVIEW_QS.length}
        conflictCount={CONFLICTS.length}
      />

      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-10">
        <main
          className={`flex-1 w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 ${
            zenMode ? 'max-w-[960px]' : 'max-w-[1220px]'
          }`}
        >
          <WorkspaceUtilityBar
            onOpenSearch={() => setSearchOpen(true)}
            zenMode={zenMode}
            onToggleZenMode={() => setZenMode((z) => !z)}
            fontScale={fontScale}
            onChangeFontScale={handleChangeFontScale}
            onTimerComplete={(m) => showToast(`أحسنت! أتممت جلسة مراجعة مركزة لمدة ${m} دقيقة`)}
            progressPercent={progress.percent}
            fullyMasteredCount={progress.fullyMasteredModules}
            totalUnits={MODULES.length}
          />

          {activeTab === 'lessons' && (
            <LessonsTab
              modules={MODULES}
              lessonQuizzes={LESSON_QUIZZES}
              checkedMap={checkedMap}
              notesMap={notesMap}
              starredLessons={starredLessons}
              lessonQuizScores={lessonQuizScores}
              focusedModuleId={focusedModuleId}
              focusNonce={focusNonce}
              onToggleCheck={handleToggleCheck}
              onUpdateNote={handleUpdateNote}
              onToggleStar={handleToggleStar}
              onSubmitLessonQuiz={handleSubmitLessonQuiz}
              onJumpToLegalText={(textId) => handleJumpToLegalText(textId)}
              onSpeakChunks={tts.startQueue}
              onResetProgress={handleResetProgress}
            />
          )}

          {activeTab === 'texts' && (
            <FullTextsTab
              texts={FULL_TEXTS}
              focusedTextId={focusedTextId}
              initialSearch={deepSearchQuery}
              focusNonce={focusNonce}
              onSpeakChunks={tts.startQueue}
              onNotify={showToast}
            />
          )}

          {activeTab === 'schedules' && (
            <SchedulesTab
              schedules={SCHEDULES}
              initialSearch={deepSearchQuery}
              focusNonce={focusNonce}
            />
          )}

          {activeTab === 'exams' && (
            <ExamsTab
              bank={EXAM_BANK}
              examAnswers={examAnswers}
              bestExamScore={bestExamScore}
              onSelectAnswer={handleSelectExamAnswer}
              onRestartExam={handleRestartExam}
              onSpeakChunks={tts.startQueue}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardsTab
              cards={FLASHCARDS_BANK}
              srsMap={flashcardSrs}
              focusedCardId={focusedCardId}
              focusNonce={focusNonce}
              onRateCard={handleRateFlashcard}
              onResetFlashcards={() => {
                setFlashcardSrs({});
                showToast('تمت إعادة ضبط جدولة البطاقات الذكية');
              }}
              onSpeakChunks={tts.startQueue}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewTab
              questions={INTERVIEW_QS}
              masteryMap={masteryMap}
              focusedQuestionId={focusedInterviewId}
              focusNonce={focusNonce}
              onMarkStatus={handleMarkInterviewStatus}
              onSpeakChunks={tts.startQueue}
              onNotify={showToast}
            />
          )}

          {activeTab === 'trees' && <DecisionTreesTab trees={DECISION_TREES} />}

          {activeTab === 'templates' && (
            <TemplatesTab templates={OFFICIAL_TEMPLATES} onNotify={showToast} />
          )}

          {activeTab === 'glossary' && (
            <GlossaryTab
              terms={GLOSSARY_TERMS}
              initialSearch={deepSearchQuery}
              focusNonce={focusNonce}
              onSpeakChunks={tts.startQueue}
            />
          )}

          {activeTab === 'planner' && (
            <StudyPlannerTab
              plans={STUDY_PLANS}
              selectedDays={studyPlanDays}
              doneMap={studyPlanDone}
              weakestAxis={axisAnalytics.weakest}
              onSelectDuration={setStudyPlanDays}
              onToggleTask={(taskId, done) =>
                setStudyPlanDone((prev) => ({ ...prev, [taskId]: done }))
              }
              onResetPlan={() => {
                setStudyPlanDone({});
                showToast('تمت إعادة ضبط مهام مخطط المراجعة');
              }}
              onJumpToTarget={handleJumpFromPlanner}
            />
          )}

          {activeTab === 'stats' && <StatsTab />}

          {activeTab === 'conflicts' && <ConflictsTab conflicts={CONFLICTS} />}
        </main>

        <footer className="no-print max-w-[1220px] w-full mx-auto px-4 pb-6 lg:pb-8 pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
          منظومة الأرشيف | E-Archive • التحضير الشامل لمباراة ومقابلة رئيس مصلحة حفظ الأرشيف بالمديرية الإقليمية للعدل بسطات • تطبيق مستقل يعمل محلياً دون خادم مع حفظ تلقائي ونسخ احتياطي JSON.
        </footer>
      </div>

      <AudioDock tts={tts} />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        modules={MODULES}
        texts={FULL_TEXTS}
        schedules={SCHEDULES}
        exams={EXAM_BANK}
        interviews={INTERVIEW_QS}
        flashcards={FLASHCARDS_BANK}
        glossary={GLOSSARY_TERMS}
        onSelectResult={handleSelectGlobalResult}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        doneItems={progress.doneItems}
        totalItems={progress.totalItems}
        masteredUnits={progress.fullyMasteredModules}
        totalUnits={MODULES.length}
        masteredFlashcards={flashcardStats.mastered}
        totalFlashcards={FLASHCARDS_BANK.length}
        notesCount={notesCount}
        answeredExams={answeredExamsCount}
        totalExams={EXAM_BANK.length}
        masteredInterviews={masteredInterviewsCount}
        totalInterviews={INTERVIEW_QS.length}
        bestExamScore={bestExamScore}
        onExportJson={handleExportJson}
        onImportData={handleImportData}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
