import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LIBRARY_CATEGORIES } from '../data/archiveData';
import type { LibraryCategory, LibraryReference } from '../types/archive';
import { filterLibrary } from '../utils/archiveLogic';

interface LibraryTabProps {
  references: LibraryReference[];
}

export function LibraryTab({ references }: LibraryTabProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | LibraryCategory>('all');
  const [selectedRef, setSelectedRef] = useState<LibraryReference | null>(null);

  const filtered = useMemo(
    () => filterLibrary(references, query, activeCategory),
    [references, query, activeCategory],
  );

  useEffect(() => {
    if (!selectedRef) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedRef(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRef]);

  return (
    <section aria-label="مكتبة المراجع القانونية والدوريات والمعايير التقنية">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-1.5">
          مكتبة المراجع القانونية والدوريات والمعايير التقنية
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          تغطي القوانين والمراسيم والقرارات القطاعية والدوريات المرفقة والمعايير الدولية للأرشفة
          (ISO 15489 / ISAD(G) / ISO 11799). اضغط على أي بطاقة لعرض المواد والتفاصيل.
        </p>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search
            className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <label htmlFor="lib-search" className="sr-only">
            ابحث في المراجع
          </label>
          <input
            id="lib-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في المراجع (مثال: 69.99، المادة 3، ISO 11799، 2/2024)..."
            className="w-full min-h-[44px] pr-10 pl-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-5" role="group" aria-label="تصنيف المراجع">
          {LIBRARY_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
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

        {/* References Grid */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl">
            لا يوجد مرجع مطابق.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((item) => {
              const catColor =
                item.cat === 'معايير تقنية'
                  ? 'text-sky-700 dark:text-sky-400'
                  : item.cat === 'دوريات ومناشير'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400';

              return (
                <article
                  key={item.id}
                  className="bg-slate-50/70 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className={`text-xs font-extrabold mb-1.5 ${catColor}`}>{item.cat}</div>
                    <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.meta}</p>
                    <p className="font-reading text-[15px] text-slate-700 dark:text-slate-300 mt-2.5 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRef(item)}
                    className="w-full min-h-[44px] py-2.5 px-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 border border-sky-200 dark:border-sky-800/70 text-sky-800 dark:text-sky-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    عرض المواد والخلاصة
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Reference Detail Modal */}
      {selectedRef && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRef(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs p-3 sm:p-4 flex items-end sm:items-center justify-center"
        >
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                  {selectedRef.cat}
                </div>
                <h3
                  id="library-modal-title"
                  className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50"
                >
                  {selectedRef.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {selectedRef.meta}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRef(null)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <p className="font-reading text-[15px] sm:text-base text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">
              {selectedRef.summary}
            </p>
            <ul className="space-y-2.5 pr-5 list-disc marker:text-emerald-500 font-reading text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              {selectedRef.points.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
