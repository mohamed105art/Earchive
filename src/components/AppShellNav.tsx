import {
  AlertTriangle,
  Archive,
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GitBranch,
  Languages,
  Layers,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  Moon,
  Scale,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { type ComponentType, useEffect, useState } from 'react';
import type { TabId, ThemeMode } from '../types/archive';
import { StudyTimerPopover } from './StudyTimerPopover';

interface AppShellNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  progressPercent: number;
  fullyMasteredCount: number;
  totalUnits: number;
  dueFlashcards: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  zenMode: boolean;
  onToggleZenMode: () => void;
  fontScale: number;
  onChangeFontScale: (delta: number) => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onTimerComplete: (minutes: number) => void;
  examCount: number;
  interviewCount: number;
  conflictCount: number;
}

interface NavGroup {
  label: string;
  items: Array<{
    id: TabId;
    label: string;
    shortLabel: string;
    icon: ComponentType<{ className?: string }>;
    badge?: string | number;
  }>;
}

export function AppShellNav({
  activeTab,
  onSelectTab,
  progressPercent,
  fullyMasteredCount,
  totalUnits,
  dueFlashcards,
  theme,
  onToggleTheme,
  zenMode,
  onToggleZenMode,
  fontScale,
  onChangeFontScale,
  onOpenSearch,
  onOpenSettings,
  onTimerComplete,
  examCount,
  interviewCount,
  conflictCount,
}: AppShellNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const navGroups: NavGroup[] = [
    {
      label: 'مسار التكوين والمرجعيات',
      items: [
        { id: 'lessons', label: 'الوحدات التدريبية', shortLabel: 'الدروس', icon: BookOpen, badge: totalUnits },
        { id: 'texts', label: 'النصوص القانونية الكاملة', shortLabel: 'النصوص', icon: Scale, badge: 9 },
        { id: 'schedules', label: 'جداول 300.22 و301.22', shortLabel: 'الجداول', icon: Search, badge: 28 },
        { id: 'conflicts', label: 'سجل التعارضات المرجعية', shortLabel: 'التعارضات', icon: AlertTriangle, badge: conflictCount },
      ],
    },
    {
      label: 'التدريب والاختبار',
      items: [
        { id: 'exams', label: 'الاختبارات والمحاكاة', shortLabel: 'الاختبارات', icon: ClipboardCheck, badge: examCount },
        { id: 'flashcards', label: 'البطاقات الذكية (SRS)', shortLabel: 'البطاقات', icon: Layers, badge: dueFlashcards > 0 ? dueFlashcards : undefined },
        { id: 'interview', label: 'المقابلة والنوازل الميدانية', shortLabel: 'المقابلة', icon: Mic, badge: interviewCount },
      ],
    },
    {
      label: 'أدوات التدبير الميداني',
      items: [
        { id: 'trees', label: 'شجرات القرار البصرية', shortLabel: 'القرار', icon: GitBranch, badge: 3 },
        { id: 'templates', label: 'النماذج العملية المفسّرة', shortLabel: 'النماذج', icon: FileText, badge: 6 },
        { id: 'glossary', label: 'المعجم الأرشيفي (ع/ف)', shortLabel: 'المعجم', icon: Languages },
        { id: 'planner', label: 'مخطط المراجعة الزمني', shortLabel: 'المخطط', icon: CalendarClock },
        { id: 'stats', label: 'الأرقام وحاسبة المستودع', shortLabel: 'الأرقام', icon: BarChart3 },
      ],
    },
  ];

  const bottomTabs: Array<{ id: TabId; label: string; icon: ComponentType<{ className?: string }> }> = [
    { id: 'lessons', label: 'الدروس', icon: BookOpen },
    { id: 'texts', label: 'النصوص', icon: Scale },
    { id: 'exams', label: 'الاختبارات', icon: ClipboardCheck },
    { id: 'interview', label: 'المقابلة', icon: Mic },
  ];

  const handleNavClick = (tab: TabId) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  const renderSidebarBody = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                منظومة الأرشيف | E-Archive
              </div>
              <div className="text-[11px] text-slate-500 dark:text-amber-300/80 truncate">
                المديرية الإقليمية للعدل — سطات
              </div>
            </div>
          </div>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="إغلاق القائمة الجانبية"
              className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="mt-3.5 p-3 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-600 dark:text-slate-400 font-semibold">التقدم العام</span>
            <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
              {progressPercent}% · {fullyMasteredCount}/{totalUnits} مُتقَن
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-emerald-500 to-amber-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {navGroups.map((group) => (
          <nav key={group.label} aria-label={group.label}>
            <div className="px-2.5 pb-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {group.label}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="min-h-[44px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 hover:border-emerald-500/40"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-600" />}
          <span>{theme === 'dark' ? 'فاتح' : 'داكن'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onOpenSettings();
          }}
          className="min-h-[44px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 hover:border-emerald-500/40 whitespace-nowrap"
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>الإعدادات</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Right Sidebar (Hidden in Zen Mode) */}
      {!zenMode && (
        <aside className="no-print hidden lg:flex lg:flex-col lg:w-[276px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#0b1120] border-l border-slate-200 dark:border-slate-800/90 z-30">
          {renderSidebarBody(false)}
        </aside>
      )}

      {/* Mobile Compact Sticky Top Bar (56px) */}
      <header className="no-print lg:hidden sticky top-0 z-30 h-14 px-2.5 bg-white/92 dark:bg-[#0b1120]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح قائمة الأقسام"
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-[13px] font-extrabold text-slate-900 dark:text-slate-100 truncate">
            منظومة الأرشيف | E-Archive
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="بحث شامل"
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-600" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الإعدادات والنسخ الاحتياطي"
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل الشاملة"
          className="no-print lg:hidden fixed inset-0 z-50 flex bg-slate-950/70 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-[86%] max-w-[320px] h-full bg-white dark:bg-[#0b1120] border-l border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarBody(true)}
          </div>
        </div>
      )}

      {/* Mobile Fixed Thumb Bottom Nav Bar (64px) */}
      <nav
        aria-label="التنقل السريع بالهاتف"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {bottomTabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400"
        >
          <BookMarked className="w-5 h-5" />
          <span>الأدوات</span>
        </button>
      </nav>

      {/* Desktop Utility Toolbar (Rendered via Portal-free inline bar inside App main column) */}
      <div className="hidden" aria-hidden="true">
        {/* Utility controls exported separately via WorkspaceUtilityBar */}
      </div>
    </>
  );
}

interface WorkspaceUtilityBarProps {
  onOpenSearch: () => void;
  zenMode: boolean;
  onToggleZenMode: () => void;
  fontScale: number;
  onChangeFontScale: (delta: number) => void;
  onTimerComplete: (minutes: number) => void;
  progressPercent: number;
  fullyMasteredCount: number;
  totalUnits: number;
}

export function WorkspaceUtilityBar({
  onOpenSearch,
  zenMode,
  onToggleZenMode,
  fontScale,
  onChangeFontScale,
  onTimerComplete,
  progressPercent,
  fullyMasteredCount,
  totalUnits,
}: WorkspaceUtilityBarProps) {
  return (
    <div className="no-print mb-4 lg:mb-5 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
      <button
        type="button"
        onClick={onOpenSearch}
        className="hidden lg:flex min-w-[300px] min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/45 text-xs text-slate-500 dark:text-slate-400 items-center justify-between gap-3 transition-colors"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="truncate">بحث شامل في الموسوعة والنصوص (69.99، 300.22، سطات...)</span>
        </span>
        <kbd className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          Ctrl+K
        </kbd>
      </button>

      <div className="flex items-center gap-1.5 flex-wrap">
        <StudyTimerPopover onComplete={onTimerComplete} />

        <div className="flex items-center rounded-xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => onChangeFontScale(-0.08)}
            aria-label="تصغير حجم خط القراءة"
            className="min-h-[40px] px-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            A-
          </button>
          <span className="px-1.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 border-x border-slate-200 dark:border-slate-800">
            {Math.round(fontScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onChangeFontScale(0.08)}
            aria-label="تكبير حجم خط القراءة"
            className="min-h-[40px] px-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            A+
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleZenMode}
          aria-pressed={zenMode}
          className={`hidden lg:flex min-h-[40px] px-3 rounded-xl border text-xs font-bold items-center gap-1.5 transition-colors ${
            zenMode
              ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
              : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/40'
          }`}
        >
          {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          <span>{zenMode ? 'خروج من التركيز' : 'وضع التركيز'}</span>
        </button>

        {zenMode && (
          <span className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="font-mono-num">
              {progressPercent}% ({fullyMasteredCount}/{totalUnits})
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
