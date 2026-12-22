import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShellNav } from './components/AppShellNav';
import { ConflictsTab } from './components/ConflictsTab';
import { ExamsTab } from './components/ExamsTab';
import { InterviewTab } from './components/InterviewTab';
import { LessonsTab } from './components/LessonsTab';
import { LibraryTab } from './components/LibraryTab';
import { SchedulesTab } from './components/SchedulesTab';
import { SettingsModal } from './components/SettingsModal';
import { StatsTab } from './components/StatsTab';
import { Toast } from './components/Toast';
import {
  CONFLICTS,
  EXAM_BANK,
  INTERVIEW_QS,
  LIBRARY,
  MODULES,
  SCHEDULES,
} from './data/archiveData';
import type { MasteryStatus, TabId, ThemeMode } from './types/archive';
import {
  STORAGE_KEYS,
  calculateProgress,
  computeExamStats,
  loadLocalState,
  saveLocalState,
  serializeProgressBackup,
  type ProgressBackupData,
} from './utils/archiveLogic';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lessons');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusedModuleId, setFocusedModuleId] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = loadLocalState<string>(STORAGE_KEYS.theme, 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    loadLocalState<Record<string, boolean>>(STORAGE_KEYS.checked, {}),
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() =>
    loadLocalState<Record<string, string>>(STORAGE_KEYS.notes, {}),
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
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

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
    saveLocalState(STORAGE_KEYS.checked, checkedMap);
  }, [checkedMap]);

  useEffect(() => {
    saveLocalState(STORAGE_KEYS.notes, notesMap);
  }, [notesMap]);

  useEffect(() => {
    saveLocalState(STORAGE_KEYS.mastery, masteryMap);
  }, [masteryMap]);

  useEffect(() => {
    saveLocalState(STORAGE_KEYS.examAnswers, examAnswers);
  }, [examAnswers]);

  useEffect(() => {
    saveLocalState(STORAGE_KEYS.bestExam, bestExamScore);
  }, [bestExamScore]);

  const progress = useMemo(() => calculateProgress(MODULES, checkedMap), [checkedMap]);

  const notesCount = useMemo(
    () => Object.values(notesMap).filter((n) => n.trim().length > 0).length,
    [notesMap],
  );

  const answeredExamsCount = useMemo(() => Object.keys(examAnswers).length, [examAnswers]);

  const masteredInterviewsCount = useMemo(
    () => INTERVIEW_QS.filter((_, i) => masteryMap[i] === 'ok').length,
    [masteryMap],
  );

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToModule = (moduleId: string) => {
    setActiveTab('lessons');
    setFocusedModuleId(moduleId);
    setFocusNonce((n) => n + 1);
  };

  const handleToggleCheck = (key: string, checked: boolean) => {
    setCheckedMap((prev) => ({ ...prev, [key]: checked }));
  };

  const handleUpdateNote = (moduleId: string, note: string) => {
    setNotesMap((prev) => ({ ...prev, [moduleId]: note }));
  };

  const handleResetProgress = () => {
    setCheckedMap({});
    showToast('تم تصفير تقدم الدروس');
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

  const handleExportJson = () => {
    const jsonText = serializeProgressBackup({
      theme,
      checkedMap,
      notesMap,
      masteryMap,
      examAnswers,
      bestExamScore,
    });
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `e-archive-progress-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast('تم تصدير نسخة التقدم الاحتياطية (JSON)');
  };

  const handleImportData = (data: ProgressBackupData) => {
    setTheme(data.theme);
    setCheckedMap(data.checkedMap);
    setNotesMap(data.notesMap);
    setMasteryMap(data.masteryMap);
    setExamAnswers(data.examAnswers);
    setBestExamScore(data.bestExamScore);
    showToast('تم استيراد التقدم والملاحظات بنجاح');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col lg:flex-row bg-slate-50 dark:bg-[#090e1a] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <AppShellNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        modules={MODULES}
        checkedMap={checkedMap}
        onJumpToModule={handleJumpToModule}
        progressPercent={progress.percent}
        doneItems={progress.doneItems}
        totalItems={progress.totalItems}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenSettings={() => setSettingsOpen(true)}
        examCount={EXAM_BANK.length}
        conflictCount={CONFLICTS.length}
      />

      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        <main className="flex-1 w-full max-w-[1000px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
          {activeTab === 'lessons' && (
            <LessonsTab
              modules={MODULES}
              checkedMap={checkedMap}
              notesMap={notesMap}
              bestExamScore={bestExamScore}
              focusedModuleId={focusedModuleId}
              focusNonce={focusNonce}
              onToggleCheck={handleToggleCheck}
              onUpdateNote={handleUpdateNote}
              onResetProgress={handleResetProgress}
            />
          )}

          {activeTab === 'schedules' && <SchedulesTab schedules={SCHEDULES} />}

          {activeTab === 'library' && <LibraryTab references={LIBRARY} />}

          {activeTab === 'exams' && (
            <ExamsTab
              bank={EXAM_BANK}
              examAnswers={examAnswers}
              bestExamScore={bestExamScore}
              onSelectAnswer={handleSelectExamAnswer}
              onRestartExam={handleRestartExam}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewTab
              questions={INTERVIEW_QS}
              masteryMap={masteryMap}
              onMarkStatus={handleMarkInterviewStatus}
              onNotify={showToast}
            />
          )}

          {activeTab === 'stats' && <StatsTab />}

          {activeTab === 'conflicts' && <ConflictsTab conflicts={CONFLICTS} />}
        </main>

        <footer className="max-w-[1000px] w-full mx-auto px-4 pb-6 lg:pb-8 pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
          منظومة الأرشيف | E-Archive • المنظومة الشاملة لتدريب رئيس مصلحة حفظ الأرشيف • تعمل محلياً
          دون إنترنت • تُحفظ بيانات التقدم والملاحظات والاختبارات تلقائياً في متصفحك.
        </footer>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={handleCloseSettings}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        doneItems={progress.doneItems}
        totalItems={progress.totalItems}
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
