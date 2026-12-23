import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { VaultTierMeta } from '../data/vaultAndRecallData';
import type { VaultCard, VaultTier } from '../types/archive';
import { parseVaultBlurTokens } from '../utils/archiveLogic';

interface VaultTabProps {
  tiers: VaultTierMeta[];
  cards: VaultCard[];
  masteredMap: Record<string, boolean>;
  focusedCardId: string | null;
  focusNonce: number;
  onToggleMastered: (cardId: string) => void;
  onResetVault: () => void;
}

const TIER_STYLES: Record<
  VaultTierMeta['tone'],
  { border: string; badge: string; headerBg: string; dot: string }
> = {
  rose: {
    border: 'border-r-4 border-r-rose-500',
    badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
    headerBg: 'bg-rose-500/[0.06] dark:bg-rose-500/[0.08] border-rose-500/20',
    dot: 'bg-rose-500',
  },
  amber: {
    border: 'border-r-4 border-r-amber-500',
    badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
    headerBg: 'bg-amber-500/[0.06] dark:bg-amber-500/[0.08] border-amber-500/20',
    dot: 'bg-amber-500',
  },
  emerald: {
    border: 'border-r-4 border-r-emerald-500',
    badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    headerBg: 'bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  sky: {
    border: 'border-r-4 border-r-sky-500',
    badge: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
    headerBg: 'bg-sky-500/[0.06] dark:bg-sky-500/[0.08] border-sky-500/20',
    dot: 'bg-sky-500',
  },
};

function BlurRecitationText({
  text,
  blurMode,
  cardKey,
  revealedTokens,
  onToggleToken,
}: {
  text: string;
  blurMode: boolean;
  cardKey: string;
  revealedTokens: Record<string, boolean>;
  onToggleToken: (key: string) => void;
}) {
  const tokens = useMemo(() => parseVaultBlurTokens(text), [text]);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.kind === 'text') {
          return <span key={idx}>{tok.value}</span>;
        }
        const tokenKey = `${cardKey}_${tok.tokenIndex}`;
        const isRevealed = !blurMode || Boolean(revealedTokens[tokenKey]);
        if (!blurMode) {
          return (
            <strong
              key={idx}
              className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded-md mx-0.5"
            >
              {tok.value}
            </strong>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onToggleToken(tokenKey)}
            title={isRevealed ? 'انقر لإخفاء الرقم/المصطلح مجدداً' : 'انقر لكشف الإجابة'}
            className={
              isRevealed
                ? 'blur-token-revealed text-emerald-700 dark:text-emerald-300'
                : 'blur-token text-emerald-700 dark:text-emerald-300'
            }
          >
            <span className={isRevealed ? '' : 'blur-token-inner'}>{tok.value}</span>
          </button>
        );
      })}
    </>
  );
}

export function VaultTab({
  tiers,
  cards,
  masteredMap,
  focusedCardId,
  focusNonce,
  onToggleMastered,
  onResetVault,
}: VaultTabProps) {
  const [selectedTier, setSelectedTier] = useState<'all' | VaultTier>('all');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [blurMode, setBlurMode] = useState(false);
  const [revealedTokens, setRevealedTokens] = useState<Record<string, boolean>>({});
  const [cardRevealedAll, setCardRevealedAll] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!focusedCardId) return;
    setSelectedTier('all');
    setOnlyUnmastered(false);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`vault_card_${focusedCardId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusedCardId, focusNonce]);

  const masteredCount = useMemo(
    () => cards.filter((c) => Boolean(masteredMap[c.id])).length,
    [cards, masteredMap],
  );
  const percent = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  const visibleTiers = useMemo(
    () => (selectedTier === 'all' ? tiers : tiers.filter((t) => t.tier === selectedTier)),
    [tiers, selectedTier],
  );

  const toggleToken = (key: string) => {
    setRevealedTokens((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBlurMode = () => {
    setBlurMode((prev) => {
      const next = !prev;
      setRevealedTokens({});
      setCardRevealedAll({});
      return next;
    });
  };

  const toggleCardRevealAll = (card: VaultCard) => {
    const nextState = !cardRevealedAll[card.id];
    setCardRevealedAll((prev) => ({ ...prev, [card.id]: nextState }));
    const updates: Record<string, boolean> = {};
    const summaryTokens = parseVaultBlurTokens(card.summary);
    summaryTokens.forEach((t) => {
      if (t.kind === 'blur') updates[`${card.id}_s_${t.tokenIndex}`] = nextState;
    });
    card.bullets.forEach((b, bIdx) => {
      parseVaultBlurTokens(b).forEach((t) => {
        if (t.kind === 'blur') updates[`${card.id}_b${bIdx}_${t.tokenIndex}`] = nextState;
      });
    });
    setRevealedTokens((prev) => ({ ...prev, ...updates }));
  };

  return (
    <section className="space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0d1424] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-600 dark:text-rose-400">
              <Flame className="w-4 h-4" />
              <span>مرتّبة تنازلياً من الخطوط الحمراء الحاسمة إلى لمسة التفوّق</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              خزنة الحفظ الإلزامي أمام اللجنة
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              كل مادة ورقم وقاعدة لا غنى عن استحضارها عن ظهر قلب يوم المباراة والمقابلة الشفوية، مع وضع «التسميع الذاتي» لاختبار ذاكرتك فوراً.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleBlurMode}
              data-testid="vault-blur-toggle"
              className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold border transition-all cursor-pointer whitespace-nowrap ${
                blurMode
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
              }`}
            >
              {blurMode ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
              <span>{blurMode ? 'إيقاف التسميع الذاتي' : 'تفعيل التسميع الذاتي (تعتيم)'}</span>
            </button>

            <div className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070b14] text-center min-w-[116px] shrink-0">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">نسبة الحفظ</div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono-num">
                {masteredCount}/{cards.length} ({percent}%)
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-teal-400 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Blur Mode Helper Banner */}
        {blurMode && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3 flex-wrap">
            <span className="font-bold">
              وضع التسميع الذاتي مفعّل: سمّع الأرقام والمواد المموّهة ذهنياً ثم انقر على أي خانة مموّهة لكشفها والتحقق من حفظك!
            </span>
            <button
              type="button"
              onClick={() => {
                setRevealedTokens({});
                setCardRevealedAll({});
              }}
              className="text-xs font-extrabold underline underline-offset-4 hover:text-emerald-600 dark:hover:text-white cursor-pointer"
            >
              إعادة التعتيم للكل
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTier('all')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                selectedTier === 'all'
                  ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 border-transparent'
                  : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
              }`}
            >
              جميع المستويات ({cards.length})
            </button>
            {tiers.map((t) => {
              const tierCards = cards.filter((c) => c.tier === t.tier);
              const tierDone = tierCards.filter((c) => masteredMap[c.id]).length;
              return (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() => setSelectedTier(t.tier)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                    selectedTier === t.tier
                      ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 border-transparent'
                      : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                  }`}
                >
                  المستوى {t.tier} ({tierDone}/{tierCards.length})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyUnmastered((v) => !v)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                onlyUnmastered
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                  : 'bg-transparent text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              {onlyUnmastered ? 'عرض غير المحفوظة فقط ✓' : 'غير المحفوظة فقط'}
            </button>
            {masteredCount > 0 && (
              <button
                type="button"
                onClick={onResetVault}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800 cursor-pointer"
                title="تصفير حالة الحفظ في الخزنة"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Priority Tier Groups */}
      <div className="space-y-7">
        {visibleTiers.map((tierMeta) => {
          const style = TIER_STYLES[tierMeta.tone];
          const tierCards = cards.filter(
            (c) => c.tier === tierMeta.tier && (!onlyUnmastered || !masteredMap[c.id]),
          );
          if (tierCards.length === 0) return null;

          return (
            <div key={tierMeta.tier} className="space-y-3.5">
              {/* Tier Section Banner */}
              <div className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${style.headerBg}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {tierMeta.label}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {tierMeta.subtitle}
                  </p>
                </div>
                <span className={`self-start sm:self-center text-xs font-extrabold px-3 py-1 rounded-lg border shrink-0 ${style.badge}`}>
                  {tierMeta.badge}
                </span>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {tierCards.map((card) => {
                  const isMastered = Boolean(masteredMap[card.id]);
                  const isHighlighted = focusedCardId === card.id;
                  return (
                    <article
                      key={card.id}
                      id={`vault_card_${card.id}`}
                      className={`rounded-2xl border bg-white dark:bg-[#0d1424] p-5 shadow-sm transition-all flex flex-col justify-between ${style.border} ${
                        isMastered
                          ? 'border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/10'
                          : 'border-slate-200 dark:border-slate-800/80'
                      } ${isHighlighted ? 'ring-2 ring-emerald-500' : ''}`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-md border ${style.badge}`}>
                              {card.tag}
                            </span>
                            <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                              {card.title}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleMastered(card.id)}
                            data-testid={`vault-master-${card.id}`}
                            className={`min-h-[40px] shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                              isMastered
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isMastered ? 'حفظتها ✓' : 'تثبيت الحفظ'}</span>
                          </button>
                        </div>

                        <p className="reading-scaled font-reading text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-[#090f1d] rounded-xl p-3.5 border border-slate-200/70 dark:border-slate-800/70">
                          <BlurRecitationText
                            text={card.summary}
                            blurMode={blurMode}
                            cardKey={`${card.id}_s`}
                            revealedTokens={revealedTokens}
                            onToggleToken={toggleToken}
                          />
                        </p>

                        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 font-reading">
                          {card.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2 leading-relaxed">
                              <span className={`w-1.5 h-1.5 rounded-full mt-2.5 shrink-0 ${style.dot}`} />
                              <span>
                                <BlurRecitationText
                                  text={bullet}
                                  blurMode={blurMode}
                                  cardKey={`${card.id}_b${bIdx}`}
                                  revealedTokens={revealedTokens}
                                  onToggleToken={toggleToken}
                                />
                              </span>
                            </li>
                          ))}
                        </ul>

                        {card.examTip && (
                          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <span>{card.examTip}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{card.legalRef}</span>
                        </span>

                        {blurMode && (
                          <button
                            type="button"
                            onClick={() => toggleCardRevealAll(card)}
                            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            {cardRevealedAll[card.id] ? 'إعادة تعتيم البطاقة' : 'كشف كل البطاقة'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}

        {onlyUnmastered && masteredCount === cards.length && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-3">
            <Sparkles className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              أحسنت! أتممت حفظ جميع بطاقات الخزنة الإلزامية بنجاح
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              فعّل «وضع التسميع الذاتي» أو انتقل إلى «مختبر التسميع النشط» لتثبيت الاسترجاع السريع أمام اللجنة.
            </p>
            <button
              type="button"
              onClick={() => setOnlyUnmastered(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-extrabold cursor-pointer"
            >
              عرض جميع البطاقات للمراجعة
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
