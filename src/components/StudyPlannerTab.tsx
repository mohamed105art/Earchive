import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  RotateCcw,
} from 'lucide-react';
import type { StudyDayTask, StudyPlanDuration, TabId } from '../types/archive';
import type { AxisScoreSummary } from '../utils/archiveLogic';

interface StudyPlannerTabProps {
  plans: Record<StudyPlanDuration, StudyDayTask[]>;
  selectedDays: StudyPlanDuration;
  doneMap: Record<string, boolean>;
  weakestAxis: AxisScoreSummary | null;
  onSelectDuration: (days: StudyPlanDuration) => void;
  onToggleTask: (taskId: string, done: boolean) => void;
  onResetPlan: () => void;
  onJumpToTarget: (tab: TabId, targetId?: string) => void;
}

export function StudyPlannerTab({
  plans,
  selectedDays,
  doneMap,
  weakestAxis,
  onSelectDuration,
  onToggleTask,
  onResetPlan,
  onJumpToTarget,
}: StudyPlannerTabProps) {
  const tasks = plans[selectedDays];
  const doneCount = tasks.filter((t) => doneMap[t.id]).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            مخطط المراجعة الزمني التفاعلي (7 / 15 / 30 يوماً)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            اختر الإيقاع المناسب لتاريخ مباراتك لتوزيع الوحدات الـ9 والنصوص الكاملة والبطاقات والنوازل يومياً.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetPlan}
          className="self-start sm:self-auto min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> إعادة ضبط المخطط
        </button>
      </div>

      {/* Weakest Axis Auto-Alert */}
      {weakestAxis && (
        <div className="p-4 rounded-2xl bg-amber-500/12 border border-amber-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                تنبيه تشخيصي تلقائي لأضعف محور لديك حالياً: «{weakestAxis.axis}»
              </div>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-0.5">
                نسبة الدقة في الاختبارات لهذا المحور هي{' '}
                <span className="font-mono-num font-extrabold">{weakestAxis.percent}%</span> ({weakestAxis.correct}/
                {weakestAxis.answered}). نوصي بتخصيص جلسة إضافية لبطاقاته واختباراته اليوم.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToTarget('recall')}
            className="min-h-[40px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shrink-0"
          >
            مراجعة المحور الآن
          </button>
        </div>
      )}

      {/* Duration Picker + Progress */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {([7, 15, 30] as StudyPlanDuration[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDuration(d)}
                className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors ${
                  selectedDays === d
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                خطة {d} {d === 7 ? 'أيام (مكثف)' : d === 15 ? 'يوماً (متوازن)' : 'يوماً (شامل)'}
              </button>
            ))}
          </div>

          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4" />
            أنجزت <span className="font-mono-num">{doneCount}/{tasks.length}</span> أيام ({pct}%)
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-emerald-500 to-amber-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Daily Checklist Cards */}
      <div className="space-y-2.5">
        {tasks.map((task) => {
          const isDone = Boolean(doneMap[task.id]);
          return (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDone
                  ? 'bg-emerald-500/8 border-emerald-500/40'
                  : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800'
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer min-w-0 flex-1">
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={(e) => onToggleTask(task.id, e.target.checked)}
                  className="w-5 h-5 mt-1 accent-emerald-600 rounded shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-num font-extrabold text-emerald-700 dark:text-emerald-400">
                      اليوم {task.day}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" /> {task.durationMin} دقيقة
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> منجز
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-sm font-extrabold text-slate-900 dark:text-slate-100 mt-0.5 ${
                      isDone ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {task.focus}
                  </div>
                </div>
              </label>

              <button
                type="button"
                onClick={() => onJumpToTarget(task.targetTab, task.targetId)}
                className="self-end sm:self-center min-h-[42px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 shrink-0"
              >
                <span>افتح المهمة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
