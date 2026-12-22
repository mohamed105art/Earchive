import { Check, ChevronDown, NotebookPen, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { TrainingModule } from '../types/archive';
import { calculateProgress, filterModules } from '../utils/archiveLogic';

interface LessonsTabProps {
  modules: TrainingModule[];
  checkedMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  bestExamScore: number | null;
  focusedModuleId?: string | null;
  focusNonce?: number;
  onToggleCheck: (key: string, checked: boolean) => void;
  onUpdateNote: (moduleId: string, note: string) => void;
  onResetProgress: () => void;
}

export function LessonsTab({
  modules,
  checkedMap,
  notesMap,
  bestExamScore,
  focusedModuleId,
  focusNonce,
  onToggleCheck,
  onUpdateNote,
  onResetProgress,
}: LessonsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({ m1: true });

  useEffect(() => {
    if (!focusedModuleId) return;
    setSearchQuery('');
    setOpenMap((prev) => ({ ...prev, [focusedModuleId]: true }));
    const frameId = window.requestAnimationFrame(() => {
      const el = document.getElementById(`module-${focusedModuleId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [focusedModuleId, focusNonce]);

  const progress = useMemo(
    () => calculateProgress(modules, checkedMap),
    [modules, checkedMap],
  );

  const filteredModules = useMemo(
    () => filterModules(modules, searchQuery),
    [modules, searchQuery],
  );

  const circumference = 169.65;
  const strokeDashoffset = circumference - (circumference * progress.percent) / 100;

  const handleToggleModule = (id: string) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    modules.forEach((m) => {
      next[m.id] = true;
    });
    setOpenMap(next);
  };

  const handleCollapseAll = () => {
    setOpenMap({});
  };

  return (
    <section aria-label="الدروس المعمقة">
      {/* Institutional Hero Overview */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 mb-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              <span>وزارة العدل</span>
              <span aria-hidden="true">·</span>
              <span>المديرية الإقليمية سطات</span>
              <span aria-hidden="true">·</span>
              <span>دروس، مراجع، اختبارات، ومحاكاة</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug mb-2">
              الدروس المعمّقة الثمانية — من التأسيس القانوني إلى قيادة المصلحة
            </h2>
            <p className="font-reading text-[15px] sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              كل وحدة تجمع الشرح المركّز بالمواد القانونية، والمهام الميدانية لمصلحة حفظ الأرشيف
              بالمديرية الإقليمية، والمعايير الدولية (ISO 15489 / ISAD(G) / ISO 11799)، وقائمة
              تحقق لتتبع جاهزيتك.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExpandAll}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                فتح كل الدروس
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                طيّ الكل
              </button>
              <button
                type="button"
                onClick={onResetProgress}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-900/70 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>تصفير التقدم</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 shrink-0">
            <div className="relative w-16 h-16 shrink-0">
              <svg width="64" height="64" viewBox="0 0 66 66" aria-hidden="true">
                <circle
                  cx="33"
                  cy="33"
                  r="27"
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="6"
                />
                <circle
                  cx="33"
                  cy="33"
                  r="27"
                  fill="none"
                  className="stroke-emerald-600 dark:stroke-emerald-500 transition-all duration-300"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 33 33)"
                />
              </svg>
              <div
                className="absolute inset-0 flex items-center justify-center font-mono-num text-sm font-bold text-slate-900 dark:text-slate-50"
                data-testid="progress-ring-label"
              >
                {progress.percent}%
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                {progress.doneItems} / {progress.totalItems} محور
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {bestExamScore !== null
                  ? `أفضل اختبار: ${bestExamScore}%`
                  : 'أفضل اختبار: لم يُنجز بعد'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Search */}
      <div className="relative mb-5">
        <Search
          className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <label htmlFor="lesson-search" className="sr-only">
          ابحث داخل الدروس
        </label>
        <input
          id="lesson-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث داخل الدروس (مثال: المادة 46، ISO 11799، الإتلاف، بني ملال، سطات)..."
          className="w-full min-h-[44px] pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Modules Accordion List */}
      {filteredModules.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          لا توجد وحدة مطابقة لكلمة البحث.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredModules.map((mod) => {
            const modDone = mod.items.reduce(
              (acc, _, idx) => acc + (checkedMap[`${mod.id}_${idx}`] ? 1 : 0),
              0,
            );
            const allDone = modDone === mod.items.length;
            const isOpen = Boolean(openMap[mod.id]) || searchQuery.trim().length > 0;
            const noteText = notesMap[mod.id] || '';

            return (
              <article
                key={mod.id}
                id={`module-${mod.id}`}
                className="scroll-mt-20 lg:scroll-mt-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => handleToggleModule(mod.id)}
                  className="w-full min-h-[60px] px-4 sm:px-5 py-4 flex items-center justify-between gap-3 sm:gap-4 text-right hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-500"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono-num text-sm font-bold shrink-0 ${
                        allDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60'
                      }`}
                    >
                      {allDone ? <Check className="w-4 h-4" strokeWidth={2.2} /> : mod.num}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[15px] sm:text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                        الوحدة {mod.num}: {mod.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {mod.goal}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                    <span
                      className={`font-mono-num text-xs font-bold tabular-nums ${
                        allDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {modDone}/{mod.items.length}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0d1424]/70 space-y-5">
                    {/* Reference Lesson Summary */}
                    <div>
                      <h4 className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 mb-3">
                        خلاصة الدرس المرجعي
                      </h4>
                      <ul className="space-y-2.5 pr-5 list-disc marker:text-emerald-500 font-reading text-[15px] sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                        {mod.lessonPoints.map((segments, pIdx) => (
                          <li key={pIdx}>
                            {segments.map((seg, sIdx) => {
                              if (seg.code) {
                                return (
                                  <code
                                    key={sIdx}
                                    dir="ltr"
                                    className="inline-block font-mono-num text-xs font-semibold px-1.5 py-0.5 mx-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-sky-800 dark:text-sky-300 border border-slate-300/70 dark:border-slate-700"
                                  >
                                    {seg.text}
                                  </code>
                                );
                              }
                              if (seg.bold) {
                                return (
                                  <strong
                                    key={sIdx}
                                    className="font-bold text-slate-900 dark:text-slate-50"
                                  >
                                    {seg.text}
                                  </strong>
                                );
                              }
                              return <span key={sIdx}>{seg.text}</span>;
                            })}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Mastery Checklist */}
                    <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-2.5">
                        قائمة تحقق الإتقان:
                      </div>
                      <div className="grid gap-2">
                        {mod.items.map((itemText, idx) => {
                          const key = `${mod.id}_${idx}`;
                          const checked = Boolean(checkedMap[key]);
                          return (
                            <label
                              key={key}
                              className={`min-h-[44px] flex items-start gap-3 px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/50'
                                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-emerald-400/70'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => onToggleCheck(key, e.target.checked)}
                                className="mt-1 w-5 h-5 accent-emerald-600 rounded cursor-pointer shrink-0"
                              />
                              <span
                                className={`text-[15px] leading-relaxed ${
                                  checked
                                    ? 'line-through text-slate-500 dark:text-slate-400'
                                    : 'text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {itemText}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interview Tip */}
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 px-4 py-3 text-[15px] text-amber-900 dark:text-amber-200 leading-relaxed">
                      <strong className="font-extrabold">تنبيه المقابلة: </strong>
                      {mod.tip}
                    </div>

                    {/* Personal Local Notes */}
                    <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                      <label
                        htmlFor={`note-${mod.id}`}
                        className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 mb-2"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <NotebookPen
                            className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>ملاحظاتي الشخصية لهذه الوحدة</span>
                        </span>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          {noteText.trim().length > 0 ? 'محفوظة تلقائياً في المتصفح' : 'تُحفظ تلقائياً'}
                        </span>
                      </label>
                      <textarea
                        id={`note-${mod.id}`}
                        rows={2}
                        value={noteText}
                        onChange={(e) => onUpdateNote(mod.id, e.target.value)}
                        placeholder="دوّن هنا ملاحظاتك، مواد إضافية للمراجعة، أو نقاط تركيز للمقابلة..."
                        className="w-full min-h-[72px] rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 resize-y"
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
