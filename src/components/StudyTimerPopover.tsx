import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatCountdown } from '../utils/archiveLogic';

interface StudyTimerPopoverProps {
  onComplete: (minutes: number) => void;
}

const PRESETS = [25, 45, 60] as const;

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.18 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 0.48);
    });
  } catch {
    // Web Audio unavailable in restricted context
  }
}

export function StudyTimerPopover({ onComplete }: StudyTimerPopoverProps) {
  const [open, setOpen] = useState(false);
  const [presetMin, setPresetMin] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          onCompleteRef.current(presetMin);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, presetMin]);

  const selectPreset = (m: number) => {
    setRunning(false);
    setPresetMin(m);
    setSecondsLeft(m * 60);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="مؤقت جلسة المراجعة"
        aria-expanded={open}
        className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
          running
            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/40'
        }`}
      >
        <Timer className="w-4 h-4 shrink-0" />
        <span className="font-mono-num">{formatCountdown(secondsLeft)}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="إعداد مؤقت المراجعة"
          className="absolute left-0 top-12 z-40 w-64 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 shadow-2xl p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              مؤقت المراجعة المركزة
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق المؤقت"
              className="w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-center font-mono-num text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 py-1">
            {formatCountdown(secondsLeft)}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectPreset(m)}
                className={`min-h-[36px] rounded-lg text-xs font-bold border ${
                  presetMin === m
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {m} د
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(presetMin * 60);
                setRunning((r) => !r);
              }}
              className="flex-1 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> إيقاف مؤقت
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> ابدأ الجلسة
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => selectPreset(presetMin)}
              aria-label="إعادة ضبط المؤقت"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
