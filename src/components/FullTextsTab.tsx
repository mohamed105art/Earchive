import { Check, Copy, Scale, Search, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AudioChunk, FullLegalText } from '../types/archive';
import {
  normalizeArabicText,
  parseLegalTextBlocks,
  splitTextIntoSpeechChunks,
} from '../utils/archiveLogic';

interface FullTextsTabProps {
  texts: FullLegalText[];
  focusedTextId: string | null;
  initialSearch?: string;
  focusNonce: number;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
  onNotify: (msg: string) => void;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (q.length < 2) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-amber-300/80 dark:bg-amber-500/40 text-slate-950 dark:text-amber-50 px-1 rounded"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

export function FullTextsTab({
  texts,
  focusedTextId,
  initialSearch = '',
  focusNonce,
  onSpeakChunks,
  onNotify,
}: FullTextsTabProps) {
  const [selectedId, setSelectedId] = useState<string>(texts[0]?.id ?? 'txt_6999');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [inDocQuery, setInDocQuery] = useState<string>(initialSearch);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (focusedTextId && texts.some((t) => t.id === focusedTextId)) {
      setSelectedId(focusedTextId);
      setCatFilter('all');
    }
    if (initialSearch) {
      setInDocQuery(initialSearch);
    }
  }, [focusedTextId, initialSearch, focusNonce, texts]);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(texts.map((t) => t.cat)))],
    [texts],
  );

  const visibleTexts = useMemo(
    () => texts.filter((t) => catFilter === 'all' || t.cat === catFilter),
    [texts, catFilter],
  );

  const activeText = useMemo(
    () => texts.find((t) => t.id === selectedId) ?? texts[0],
    [texts, selectedId],
  );

  const blocks = useMemo(() => parseLegalTextBlocks(activeText.fullText), [activeText.fullText]);

  const matchingBlockCount = useMemo(() => {
    const q = normalizeArabicText(inDocQuery);
    if (q.length < 2) return 0;
    return blocks.filter((b) => normalizeArabicText(`${b.label ?? ''} ${b.text}`).includes(q)).length;
  }, [blocks, inDocQuery]);

  const handleCopyFullText = async () => {
    try {
      await navigator.clipboard.writeText(`${activeText.title}\n${activeText.meta}\n\n${activeText.fullText}`);
      setCopied(true);
      onNotify('تم نسخ النص القانوني الكامل إلى الحافظة');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('تعذر النسخ التلقائي؛ يمكنك التحديد والنسخ يدوياً');
    }
  };

  const handleSpeakFromBlock = (startIdx: number) => {
    const queue: AudioChunk[] = [];
    for (let i = startIdx; i < blocks.length; i += 1) {
      const b = blocks[i];
      const textStr = b.label ? `${b.label}. ${b.text}` : b.text;
      queue.push(
        ...splitTextIntoSpeechChunks(
          textStr,
          `${activeText.badge} — ${b.label ?? activeText.title}`,
          `legal_blk_${activeText.id}_${i}`,
        ),
      );
    }
    onSpeakChunks(queue);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
          مكتبة النصوص القانونية الكاملة (9 نصوص مرجعية حرفية)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          تضم القانون 69.99 بكامل مواده (1–41) والمرسوم 2.14.267 وتعديله 2.19.871 (1–26) والمادة 46 والقرارين 300.22 و301.22 والقانون 43.20 والمعايير الدولية.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
              catFilter === cat
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat === 'all' ? `جميع النصوص (${texts.length})` : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start">
        {/* Texts Index */}
        <aside className="rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3 xl:sticky xl:top-6">
          <div className="flex xl:flex-col gap-1.5 overflow-x-auto xl:overflow-visible no-scrollbar">
            {visibleTexts.map((txt) => {
              const isSelected = txt.id === activeText.id;
              return (
                <button
                  key={txt.id}
                  type="button"
                  onClick={() => setSelectedId(txt.id)}
                  className={`shrink-0 xl:shrink w-[240px] xl:w-full text-right p-3 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/12 border-emerald-500/50 text-slate-900 dark:text-slate-50'
                      : 'bg-slate-50/70 dark:bg-slate-900/40 border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400 mb-0.5">
                    {txt.cat} · {txt.badge}
                  </div>
                  <div className="text-xs font-bold leading-snug line-clamp-2">{txt.title}</div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Verbatim Legal Text Canvas */}
        <article className="rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-5 min-w-0">
          <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Scale className="w-4 h-4" />
              <span>{activeText.cat}</span>
              <span>·</span>
              <span>{activeText.badge}</span>
            </div>

            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
              {activeText.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{activeText.meta}</p>
            <p className="text-sm font-reading text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#121c30]/70 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
              {activeText.summary}
            </p>

            {/* In-document Search + Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={inDocQuery}
                  onChange={(e) => setInDocQuery(e.target.value)}
                  placeholder="ابحث داخل هذا النص (مثال: المادة 35، التأشيرة، 100 سنة، نظيرين...)"
                  className="w-full min-h-[44px] pr-9 pl-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSpeakFromBlock(0)}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
              >
                <Volume2 className="w-4 h-4" /> استمع للنص كاملاً
              </button>
              <button
                type="button"
                onClick={handleCopyFullText}
                className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>

            {inDocQuery.trim().length >= 2 && (
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                الفقرات/المواد المطابقة داخل النص:{' '}
                <span className="font-mono-num font-bold">{matchingBlockCount}</span>
              </p>
            )}
          </div>

          {/* Verbatim Articles & Paragraphs */}
          <div className="space-y-3 font-reading reading-scaled">
            {blocks.map((blk, idx) => {
              const domId = `legal_blk_${activeText.id}_${idx}`;
              const qNorm = normalizeArabicText(inDocQuery);
              const isMatch =
                qNorm.length >= 2 &&
                normalizeArabicText(`${blk.label ?? ''} ${blk.text}`).includes(qNorm);

              if (blk.kind === 'heading') {
                return (
                  <h3
                    key={idx}
                    id={domId}
                    className="pt-4 pb-1 text-base sm:text-lg font-extrabold text-amber-700 dark:text-amber-300 border-b border-slate-200 dark:border-slate-800"
                  >
                    <HighlightMatch text={blk.text} query={inDocQuery} />
                  </h3>
                );
              }

              if (blk.kind === 'article') {
                return (
                  <div
                    key={idx}
                    id={domId}
                    className={`p-4 rounded-xl border transition-colors ${
                      isMatch
                        ? 'bg-amber-500/10 border-amber-500/50'
                        : 'bg-slate-50/80 dark:bg-[#121c30]/55 border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        <HighlightMatch text={blk.label ?? ''} query={inDocQuery} />
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeakFromBlock(idx)}
                        aria-label={`استمع ابتداءً من ${blk.label}`}
                        className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> استمع من هنا
                      </button>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 whitespace-pre-line">
                      <HighlightMatch text={blk.text} query={inDocQuery} />
                    </p>
                  </div>
                );
              }

              return (
                <p
                  key={idx}
                  id={domId}
                  className={`p-3 rounded-xl text-slate-700 dark:text-slate-300 whitespace-pre-line ${
                    isMatch ? 'bg-amber-500/10 border border-amber-500/40' : ''
                  }`}
                >
                  <HighlightMatch text={blk.text} query={inDocQuery} />
                </p>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}
