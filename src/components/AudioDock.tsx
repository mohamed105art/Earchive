import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ArabicTtsController } from '../hooks/useArabicTts';

interface AudioDockProps {
  tts: ArabicTtsController;
}

const RATES = [0.85, 1.0, 1.15, 1.3];

export function AudioDock({ tts }: AudioDockProps) {
  const [showControls, setShowControls] = useState(false);

  if (tts.chunks.length === 0) return null;

  const current = tts.chunks[tts.currentIndex];
  const progressPct = Math.round(((tts.currentIndex + 1) / tts.chunks.length) * 100);

  return (
    <aside
      aria-label="المشغّل الصوتي العربي"
      className="no-print fixed bottom-18 lg:bottom-5 left-3 right-3 lg:left-6 lg:right-auto lg:w-[440px] z-40 rounded-2xl bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border border-emerald-500/40 shadow-2xl p-3.5"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
              {current?.title ?? 'القارئ الصوتي العربي'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              مقطع <span className="font-mono-num">{tts.currentIndex + 1}/{tts.chunks.length}</span> · سرعة{' '}
              <span className="font-mono-num">{tts.rate}x</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            aria-label="إعدادات الصوت والسرعة"
            aria-expanded={showControls}
            className="w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={tts.stop}
            aria-label="إيقاف وإغلاق القارئ الصوتي"
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 mb-2.5 leading-relaxed">
        {current?.text}
      </p>

      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-3">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={tts.prevChunk}
            disabled={tts.currentIndex === 0}
            aria-label="المقطع السابق"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center justify-center hover:border-emerald-500/50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={tts.togglePlayPause}
            aria-label={tts.isPlaying && !tts.isPaused ? 'إيقاف مؤقت' : 'تشغيل'}
            className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            {tts.isPlaying && !tts.isPaused ? (
              <>
                <Pause className="w-4 h-4" /> إيقاف مؤقت
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> {tts.isPaused ? 'استئناف' : 'تشغيل'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={tts.nextChunk}
            disabled={tts.currentIndex >= tts.chunks.length - 1}
            aria-label="المقطع التالي"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center justify-center hover:border-emerald-500/50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => tts.setRate(r)}
              className={`min-h-[34px] px-2 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors ${
                tts.rate === r
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {showControls && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
          {tts.voices.length > 0 && (
            <label className="block">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                اختيار الصوت العربي
              </span>
              <select
                value={tts.selectedVoiceUri}
                onChange={(e) => tts.setSelectedVoiceUri(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              >
                {tts.voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              نبرة الصوت ({tts.pitch.toFixed(1)})
            </span>
            <input
              type="range"
              min="0.8"
              max="1.2"
              step="0.1"
              value={tts.pitch}
              onChange={(e) => tts.setPitch(Number(e.target.value))}
              className="w-36 accent-emerald-500"
            />
          </label>
        </div>
      )}
    </aside>
  );
}
