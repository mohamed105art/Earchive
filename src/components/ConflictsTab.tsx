import type { ConflictItem } from '../types/archive';

interface ConflictsTabProps {
  conflicts: ConflictItem[];
}

export function ConflictsTab({ conflicts }: ConflictsTabProps) {
  return (
    <section aria-label="سجل التعارضات والتحقق المرجعي">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-1.5">
          سجل التعارضات والتحقق المرجعي
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
          تُبرز هذه المساحة النقاط المتضاربة أو غير الموثقة بالكامل لضمان دقة استشهاداتك أمام
          اللجنة.
        </p>

        <div className="space-y-4">
          {conflicts.map((item) => {
            const isHigh = item.severity === 'high';
            return (
              <article
                key={item.title}
                className={`rounded-2xl p-5 border ${
                  isHigh
                    ? 'bg-red-50/35 dark:bg-red-950/15 border-red-200 dark:border-red-900/60'
                    : 'bg-slate-50/70 dark:bg-[#0d1424] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div
                  className={`text-xs font-extrabold mb-1.5 ${
                    isHigh
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {item.badge}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50 mb-3">
                  {item.title}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3.5">
                  <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3.5 text-sm font-reading text-slate-700 dark:text-slate-300 leading-relaxed">
                    <div className="font-extrabold text-slate-900 dark:text-slate-100 mb-1">
                      {item.aLabel}:
                    </div>
                    <p>{item.aVal}</p>
                  </div>

                  <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3.5 text-sm font-reading text-slate-700 dark:text-slate-300 leading-relaxed">
                    <div className="font-extrabold text-slate-900 dark:text-slate-100 mb-1">
                      {item.bLabel}:
                    </div>
                    <p>{item.bVal}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 text-sm font-bold text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {item.stance}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
