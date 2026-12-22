import { Languages, Search, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AudioChunk, GlossaryTerm } from '../types/archive';
import { normalizeArabicText, splitTextIntoSpeechChunks } from '../utils/archiveLogic';

interface GlossaryTabProps {
  terms: GlossaryTerm[];
  initialSearch?: string;
  focusNonce?: number;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
}

export function GlossaryTab({
  terms,
  initialSearch = '',
  focusNonce,
  onSpeakChunks,
}: GlossaryTabProps) {
  const [query, setQuery] = useState(initialSearch);
  const [catFilter, setCatFilter] = useState('all');

  useEffect(() => {
    if (initialSearch) {
      setQuery(initialSearch);
      setCatFilter('all');
    }
  }, [initialSearch, focusNonce]);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(terms.map((t) => t.cat)))],
    [terms],
  );

  const filtered = useMemo(() => {
    const q = normalizeArabicText(query);
    return terms.filter((t) => {
      if (catFilter !== 'all' && t.cat !== catFilter) return false;
      if (!q) return true;
      return normalizeArabicText(`${t.ar} ${t.fr} ${t.def} ${t.legalRef}`).includes(q);
    });
  }, [terms, query, catFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
          المعجم الأرشيفي المزدوج (عربي / فرنسي — {terms.length} مصطلحاً)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          إتقان المصطلحات التقنية باللغتين العربية والفرنسية يمنحك دقة مهنية عالية أمام لجان التباري وفي المراسلات الرسمية.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالعربية أو الفرنسية (مثال: Respect des fonds، Versement، فرز، SAE، OAIS...)"
            className="w-full min-h-[44px] pr-10 pl-3 rounded-xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-bold border ${
                catFilter === cat
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat === 'all' ? 'الكل' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((term) => {
          const domId = `glossary_${term.id}`;
          return (
            <article
              key={term.id}
              id={domId}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {term.cat}
                  </span>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50 mt-0.5">
                    {term.ar}
                  </h2>
                  <div
                    dir="ltr"
                    className="text-xs font-mono-num font-semibold text-amber-700 dark:text-amber-300 text-right mt-0.5"
                  >
                    {term.fr}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSpeakChunks(
                      splitTextIntoSpeechChunks(
                        `${term.ar}. ${term.def}. المرجع: ${term.legalRef}`,
                        `المعجم — ${term.ar}`,
                        domId,
                      ),
                    )
                  }
                  aria-label={`استمع لتعريف ${term.ar}`}
                  className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm font-reading text-slate-700 dark:text-slate-300 leading-relaxed">
                {term.def}
              </p>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{term.legalRef}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
