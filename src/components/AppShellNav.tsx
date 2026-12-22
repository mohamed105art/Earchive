import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  FileText,
  FolderArchive,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import type { TabId, ThemeMode, TrainingModule } from '../types/archive';

interface AppShellNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  modules: TrainingModule[];
  checkedMap: Record<string, boolean>;
  onJumpToModule: (moduleId: string) => void;
  progressPercent: number;
  doneItems: number;
  totalItems: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  examCount: number;
  conflictCount: number;
}

interface NavItem {
  id: TabId;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  count?: number;
}

export function AppShellNav({
  activeTab,
  onSelectTab,
  modules,
  checkedMap,
  onJumpToModule,
  progressPercent,
  doneItems,
  totalItems,
  theme,
  onToggleTheme,
  onOpenSettings,
  examCount,
  conflictCount,
}: AppShellNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unitsExpanded, setUnitsExpanded] = useState(true);

  const navItems: NavItem[] = [
    { id: 'lessons', label: 'الدروس', icon: BookOpen },
    { id: 'schedules', label: 'الجداول', icon: Search },
    { id: 'library', label: 'المراجع', icon: FileText },
    { id: 'exams', label: 'الاختبارات', icon: CheckSquare, count: examCount },
    { id: 'interview', label: 'المقابلة', icon: MessageSquare },
    { id: 'stats', label: 'الأرقام', icon: BarChart3 },
    { id: 'conflicts', label: 'التعارضات', icon: AlertTriangle, count: conflictCount },
  ];

  const bottomTabs: {
    id: TabId | 'drawer';
    label: string;
    icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'lessons', label: 'الدروس', icon: BookOpen },
    { id: 'schedules', label: 'الجداول', icon: Search },
    { id: 'exams', label: 'الاختبارات', icon: CheckSquare },
    { id: 'interview', label: 'المقابلة', icon: MessageSquare },
    { id: 'drawer', label: 'القائمة', icon: Menu },
  ];

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleSelectNav = (tab: TabId) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  const handleSelectUnit = (moduleId: string) => {
    onJumpToModule(moduleId);
    setDrawerOpen(false);
  };

  const renderSidebarContent = (isDrawer: boolean) => (
    <div className="flex flex-col h-full bg-white dark:bg-[#0c1322] text-slate-900 dark:text-slate-100">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 text-white"
            aria-hidden="true"
          >
            <FolderArchive className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              منظومة الأرشيف | E-Archive
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              وزارة العدل · المديرية الإقليمية سطات
            </div>
          </div>
        </div>

        {isDrawer && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="إغلاق القائمة"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Scrollable Navigation + Units */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <div className="px-2.5 mb-2 text-[11px] font-extrabold text-slate-400 dark:text-slate-500">
            الأقسام الرئيسية
          </div>
          <div role="tablist" aria-orientation="vertical" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectNav(item.id)}
                  className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Jump to 8 Training Units */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            aria-expanded={unitsExpanded}
            onClick={() => setUnitsExpanded((prev) => !prev)}
            className="w-full min-h-[44px] px-2.5 flex items-center justify-between text-xs font-extrabold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <span>الوحدات التدريبية ({modules.length})</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${unitsExpanded ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>

          {unitsExpanded && (
            <div className="mt-1 space-y-1">
              {modules.map((mod) => {
                const modDone = mod.items.reduce(
                  (acc, _, idx) => acc + (checkedMap[`${mod.id}_${idx}`] ? 1 : 0),
                  0,
                );
                const allDone = modDone === mod.items.length;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelectUnit(mod.id)}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl text-right flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center font-mono-num text-[11px] font-bold shrink-0 ${
                          allDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {allDone ? <Check className="w-3.5 h-3.5" strokeWidth={2.2} /> : mod.num}
                      </span>
                      <span className="truncate leading-snug">{mod.title}</span>
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                      {modDone}/{mod.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Progress & Controls */}
      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0 bg-slate-50/70 dark:bg-[#090f1d]">
        <div className="px-1">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-slate-600 dark:text-slate-300">نسبة الإنجاز الكلي</span>
            <span
              className="font-mono-num text-emerald-700 dark:text-emerald-400"
              data-testid={isDrawer ? 'drawer-progress' : 'sidebar-progress'}
            >
              {progressPercent}% ({doneItems}/{totalItems})
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-100 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>فاتح</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>داكن</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenSettings();
            }}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-100 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>الإعدادات</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Right Sidebar */}
      <aside
        aria-label="القائمة الجانبية الرئيسية"
        className="hidden lg:block w-[280px] shrink-0 border-l border-slate-200 dark:border-slate-800 sticky top-0 h-screen"
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Compact Sticky Top Bar (56px) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#0c1322]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-2 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح القائمة الجانبية"
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-100 shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0 text-white"
              aria-hidden="true"
            >
              <FolderArchive className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <h1 className="text-[13px] sm:text-base font-extrabold text-slate-900 dark:text-white truncate whitespace-nowrap">
              منظومة الأرشيف | E-Archive
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" strokeWidth={1.75} />
            ) : (
              <Moon className="w-5 h-5 text-sky-600" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الإعدادات والنسخ الاحتياطي"
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Settings className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer Menu */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل والوحدات"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex justify-start"
        >
          <div className="w-80 max-w-[85vw] h-full shadow-2xl border-l border-slate-200 dark:border-slate-800">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Mobile & Tablet Fixed Thumb-Friendly Bottom Navigation Bar (64px) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0c1322]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {bottomTabs.map((item) => {
            const Icon = item.icon;
            const isDrawerBtn = item.id === 'drawer';
            const isSecondaryActive =
              isDrawerBtn &&
              (activeTab === 'library' || activeTab === 'stats' || activeTab === 'conflicts');
            const isActive = isDrawerBtn ? drawerOpen || isSecondaryActive : activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive && !isDrawerBtn ? 'page' : undefined}
                onClick={() => {
                  if (item.id === 'drawer') {
                    setDrawerOpen(true);
                  } else {
                    handleSelectNav(item.id);
                  }
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                    : 'text-slate-500 dark:text-slate-400 font-semibold'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.1 : 1.75} aria-hidden="true" />
                <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
