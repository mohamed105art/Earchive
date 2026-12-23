import { ArrowLeft, Compass } from 'lucide-react';
import type { GuidedStep } from '../types/archive';

interface GuidedRibbonProps {
  steps: GuidedStep[];
  overallPercent: number;
  vaultMasteredCount: number;
  vaultTotal: number;
  onSelectStep: (step: GuidedStep) => void;
}

export function GuidedRibbon({
  steps,
  overallPercent,
  vaultMasteredCount,
  vaultTotal,
  onSelectStep,
}: GuidedRibbonProps) {
  return (
    <div
      data-testid="guided-ribbon"
      className="no-print mb-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-[#0d1424]/95 p-3.5 sm:p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </span>
          <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
            مسارك السريع الآن
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">
          <span>
            خزنة الحفظ:{' '}
            <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">
              {vaultMasteredCount}/{vaultTotal}
            </strong>
          </span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span>
            إنجاز الوحدات:{' '}
            <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">
              {overallPercent}%
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {steps.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            onClick={() => onSelectStep(step)}
            className={`group text-right p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
              idx === 0
                ? 'bg-emerald-500/[0.08] border-emerald-500/30 hover:bg-emerald-500/15'
                : 'bg-slate-50 dark:bg-[#090f1d] border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/40'
            }`}
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400">
                {step.badge}
              </div>
              <div className="text-xs sm:text-[13px] font-black text-slate-900 dark:text-white truncate">
                {step.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {step.detail}
              </div>
            </div>
            <ArrowLeft className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-emerald-500 group-hover:-translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>
    </div>
  );
}
