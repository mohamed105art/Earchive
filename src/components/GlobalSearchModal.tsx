import { ArrowLeft, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ExamQuestion,
  FlashcardItem,
  FullLegalText,
  GlobalSearchResult,
  GlossaryTerm,
  InterviewQuestion,
  RetentionSchedule,
  TrainingModule,
  VaultCard,
} from '../types/archive';
import { searchGlobalEncyclopedia } from '../utils/archiveLogic';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  vault: VaultCard[];
  modules: TrainingModule[];
  texts: FullLegalText[];
  schedules: RetentionSchedule[];
  exams: ExamQuestion[];
  interviews: InterviewQuestion[];
  flashcards: FlashcardItem[];
  glossary: GlossaryTerm[];
  onSelectResult: (result: GlobalSearchResult) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  vault,
  modules,
  texts,
  schedules,
  exams,
  interviews,
  flashcards,
  glossary,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(
    () =>
      searchGlobalEncyclopedia(query, {
        vault,
        modules,
        texts,
        schedules,
        exams,
        interviews,
        flashcards,
        glossary,
      }),
    [query, vault, modules, texts, schedules, exams, interviews, flashcards, glossary],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="البحث الشامل الفوري في المنظومة"
      className="no-print fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 px-3 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-emerald-500 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في خزنة الحفظ، الدروس، القانون 69.99، 2.14.267، 300.22، 73,890، النوازل، أو المعجم..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none min-h-[40px]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة البحث"
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-3">
          {query.trim().length < 2 ? (
            <div className="py-8 px-4 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                اكتب حرفين على الأقل للبحث الفوري في كامل الموسوعة (خزنة الحفظ · 9 وحدات · 9 نصوص كاملة · 28 جدولاً · 32 نازلة · 32 بطاقة · 26 مصطلحاً)
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['المادة 35', '73,890', '69.99', '300.22', '5410', 'سطات', 'OAIS'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد نتائج مطابقة لعبارة «{query}». جرّب رقماً قانونياً أو مصطلحاً أرشيفياً.
            </p>
          ) : (
            <div className="space-y-1.5">
              <p className="px-2 pb-1 text-xs text-slate-500 dark:text-slate-400">
                تم العثور على <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">{results.length}</span> نتيجة
              </p>
              {results.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(res);
                    onClose();
                  }}
                  className="w-full text-right p-3 rounded-xl border border-transparent hover:border-emerald-500/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mb-0.5">
                      {res.kindLabel}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {res.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {res.snippet}
                    </div>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
