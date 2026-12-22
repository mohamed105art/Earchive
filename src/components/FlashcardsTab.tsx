import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Layers,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  AudioChunk,
  FlashcardItem,
  FlashcardRating,
  FlashcardSrsRecord,
} from '../types/archive';
import { getFlashcardStats, splitTextIntoSpeechChunks } from '../utils/archiveLogic';

interface FlashcardsTabProps {
  cards: FlashcardItem[];
  srsMap: Record<string, FlashcardSrsRecord>;
  focusedCardId?: string | null;
  focusNonce?: number;
  onRateCard: (cardId: string, rating: FlashcardRating) => void;
  onResetFlashcards: () => void;
  onSpeakChunks: (chunks: AudioChunk[]) => void;
}

type DeckFilter = 'due' | 'all' | 'hard' | 'mastered';

export function FlashcardsTab({
  cards,
  srsMap,
  focusedCardId,
  focusNonce,
  onRateCard,
  onResetFlashcards,
  onSpeakChunks,
}: FlashcardsTabProps) {
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const nowMs = Date.now();
  const stats = useMemo(() => getFlashcardStats(cards, srsMap, nowMs), [cards, srsMap, nowMs]);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(cards.map((c) => c.cat)))],
    [cards],
  );

  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      if (catFilter !== 'all' && c.cat !== catFilter) return false;
      const rec = srsMap[c.id];
      if (deckFilter === 'due') return !rec || rec.nextReviewAt <= nowMs;
      if (deckFilter === 'hard') return rec?.lastRating === 'hard';
      if (deckFilter === 'mastered') return Boolean(rec && (rec.lastRating === 'mastered' || rec.box >= 4));
      return true;
    });
  }, [cards, catFilter, deckFilter, srsMap, nowMs]);

  useEffect(() => {
    if (!focusedCardId) return;
    setDeckFilter('all');
    setCatFilter('all');
    const idx = cards.findIndex((c) => c.id === focusedCardId);
    if (idx >= 0) {
      setCursor(idx);
      setFlipped(false);
    }
  }, [focusedCardId, focusNonce, cards]);

  const safeIdx = filteredCards.length > 0 ? Math.min(cursor, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIdx];
  const activeSrs = activeCard ? srsMap[activeCard.id] : undefined;

  const handleRate = (rating: FlashcardRating) => {
    if (!activeCard) return;
    onRateCard(activeCard.id, rating);
    setFlipped(false);
    if (safeIdx + 1 < filteredCards.length) {
      setCursor(safeIdx + 1);
    } else {
      setCursor(0);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            البطاقات الذكية بالتكرار المتباعد (SRS — {cards.length} بطاقة قاتلة)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            تثبيت سريع لأرقام القانون 69.99 والعقوبات والآجال (30/60/100)، قواعد النظائر (2+2 / 3 / 4)، 300.22/301.22، ومعيار ISO 11799.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetFlashcards();
            setCursor(0);
            setFlipped(false);
          }}
          className="self-start sm:self-auto min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> إعادة ضبط الجدولة
        </button>
      </div>

      {/* SRS Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">مستحقة اليوم</div>
          <div className="text-xl font-extrabold font-mono-num text-amber-600 dark:text-amber-400 mt-0.5">
            {stats.due}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">متقنة (صندوق 4–5)</div>
          <div className="text-xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-0.5">
            {stats.mastered}/{stats.total}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-500" /> بطاقات صعبة
          </div>
          <div className="text-xl font-extrabold font-mono-num text-rose-600 dark:text-rose-400 mt-0.5">
            {stats.hard}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">نسبة التمكن</div>
          <div className="text-xl font-extrabold font-mono-num text-slate-900 dark:text-slate-50 mt-0.5">
            {stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `الكل (${cards.length})` },
              { id: 'due', label: `مستحقة الآن (${stats.due})` },
              { id: 'hard', label: `صعبة (${stats.hard})` },
              { id: 'mastered', label: `متقنة (${stats.mastered})` },
            ] as Array<{ id: DeckFilter; label: string }>
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setDeckFilter(f.id);
                setCursor(0);
                setFlipped(false);
              }}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border ${
                deckFilter === f.id
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          aria-label="تصفية البطاقات حسب المحور"
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setCursor(0);
            setFlipped(false);
          }}
          className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'جميع المحاور' : cat}
            </option>
          ))}
        </select>
      </div>

      {/* Active Flashcard Stage */}
      {!activeCard ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <p className="text-base font-extrabold text-slate-900 dark:text-slate-100">
            أحسنت! لا توجد بطاقات متبقية في هذا التصنيف حالياً.
          </p>
          <button
            type="button"
            onClick={() => {
              setDeckFilter('all');
              setCatFilter('all');
            }}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold mt-2"
          >
            عرض جميع البطاقات ({cards.length})
          </button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <div
            id={`fc_card_${activeCard.id}`}
            className="rounded-3xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 shadow-lg p-5 sm:p-8 min-h-[290px] flex flex-col justify-between gap-5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                {activeCard.cat} · بطاقة{' '}
                <span className="font-mono-num">
                  {safeIdx + 1}/{filteredCards.length}
                </span>
              </span>
              <div className="flex items-center gap-2">
                {activeSrs && (
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                    صندوق {activeSrs.box}/5 · مراجعة كل {activeSrs.intervalDays} ي
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onSpeakChunks(
                      splitTextIntoSpeechChunks(
                        flipped
                          ? `السؤال: ${activeCard.front}. الجواب: ${activeCard.back}. المرجع: ${activeCard.legalRef}`
                          : activeCard.front,
                        `بطاقة ذكية — ${activeCard.cat}`,
                        `fc_card_${activeCard.id}`,
                      ),
                    )
                  }
                  aria-label="استمع للبطاقة"
                  className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 my-auto">
              <div className="text-center">
                <span className="text-[11px] font-bold text-slate-400 block mb-2">
                  {flipped ? 'السؤال' : 'اختبر ذاكرتك قبل قلب البطاقة'}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 leading-relaxed">
                  {activeCard.front}
                </h2>
              </div>

              {flipped ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 space-y-2.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-emerald-100 whitespace-pre-line leading-relaxed">
                    {activeCard.back}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 pt-1 border-t border-emerald-500/20">
                    المرجع: {activeCard.legalRef}
                  </div>
                  {activeCard.mnemonic && (
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      مفتاح التذكر السريع: {activeCard.mnemonic}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="min-h-[48px] px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold flex items-center gap-2 shadow-md"
                  >
                    <Eye className="w-4 h-4" /> اكشف الإجابة القانونية
                  </button>
                </div>
              )}
            </div>

            {/* Rating Buttons (Visible after flip) */}
            {flipped ? (
              <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  قيّم تذكّرك لجدولة المراجعة تلقائياً (Leitner SRS):
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="min-h-[48px] rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-extrabold"
                  >
                    صعب (غداً)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="min-h-[48px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-extrabold"
                  >
                    جيد (+3–7 أيام)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('mastered')}
                    className="min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold"
                  >
                    متقن (+15–30 يوم)
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCursor((c) => (c > 0 ? c - 1 : filteredCards.length - 1));
                  }}
                  className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
                >
                  <ChevronRight className="w-4 h-4" /> السابقة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCursor((c) => (c + 1) % filteredCards.length);
                  }}
                  className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
                >
                  التالية <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
