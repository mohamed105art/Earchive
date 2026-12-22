import { RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SCHEDULE_QUICK_FILTERS } from '../data/archiveData';
import type { ScheduleEntry, ScheduleFate } from '../types/archive';
import { filterSchedules } from '../utils/archiveLogic';

interface SchedulesTabProps {
  schedules: ScheduleEntry[];
  initialSearch?: string;
  focusNonce?: number;
}

export function SchedulesTab({ schedules, initialSearch = '', focusNonce }: SchedulesTabProps) {
  const [query, setQuery] = useState(initialSearch);
  const [decision, setDecision] = useState<'all' | '300.22' | '301.22'>('all');
  const [fate, setFate] = useState<'all' | ScheduleFate>('all');

  useEffect(() => {
    if (initialSearch) {
      setQuery(initialSearch);
      setDecision('all');
      setFate('all');
    }
  }, [initialSearch, focusNonce]);

  const filtered = useMemo(
    () => filterSchedules(schedules, query, decision, fate),
    [schedules, query, decision, fate],
  );

  const handleReset = () => {
    setQuery('');
    setDecision('all');
    setFate('all');
  };

  return (
    <section aria-label="محرك البحث في جدولي الحفظ">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-1.5">
          محرك البحث في جدولي الحفظ 300.22 و301.22
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          ابحث بالرمز أو بنوع الوثيقة أو المرجع القانوني. مبني على الملاحق الرسمية المنشورة
          بالجريدة الرسمية 7103 (27 يونيو 2022).
        </p>

        {/* Mandatory 1956-1961 Historical Rule Banner */}
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200 mb-4 leading-relaxed">
          <strong className="font-extrabold">القاعدة التاريخية الإلزامية (1956 – 1961): </strong>
          تُحوَّل جميع وثائق الأرشيف المنتَجة بين <strong className="font-extrabold">1956 و1961</strong>{' '}
          مباشرة إلى مؤسسة <strong className="font-extrabold">أرشيف المغرب</strong> في كل من
          القرار المشترك 300.22 وقرار وزير العدل 301.22.
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="فلاتر سريعة">
          {SCHEDULE_QUICK_FILTERS.map((chip) => {
            const active = query === chip.query;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => setQuery(chip.query)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/70'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Search & Select Controls */}
        <div className="flex flex-col md:flex-row gap-2.5 mb-4">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <label htmlFor="sched-search" className="sr-only">
              ابحث بالرمز أو الوثيقة
            </label>
            <input
              id="sched-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالرمز (213.15، 5410، 9143) أو الوثيقة..."
              className="w-full min-h-[44px] pr-10 pl-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            aria-label="تصفية حسب القرار"
            value={decision}
            onChange={(e) => setDecision(e.target.value as 'all' | '300.22' | '301.22')}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">كل القرارات</option>
            <option value="300.22">300.22 (القضائي)</option>
            <option value="301.22">301.22 (الإداري)</option>
          </select>

          <select
            aria-label="تصفية حسب المآل"
            value={fate}
            onChange={(e) => setFate(e.target.value as 'all' | ScheduleFate)}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">كل المآلات</option>
            <option value="دائم">حفظ دائم</option>
            <option value="فرز">فرز / انتقاء</option>
            <option value="مؤقت">مدة محددة / إتلاف</option>
          </select>
        </div>

        {/* Result Count & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
          <span className="tabular-nums" data-testid="schedule-count">
            عرض {filtered.length} من أصل {schedules.length} بند مرجعي
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>مسح البحث</span>
          </button>
        </div>

        {/* Schedules Content: Mobile Vertical Cards (< md) + Desktop Table (>= md) */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl">
            لا توجد نتائج مطابقة.
          </div>
        ) : (
          <>
            {/* Mobile Vertical Card Stack (Zero Horizontal Scroll) */}
            <div className="md:hidden space-y-3" data-testid="schedules-mobile-cards">
              {filtered.map((row) => {
                const fateTone =
                  row.fate === 'دائم'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : row.fate === 'فرز'
                      ? 'text-sky-700 dark:text-sky-400'
                      : 'text-amber-700 dark:text-amber-400';
                const fateLabel =
                  row.fate === 'دائم'
                    ? 'حفظ دائم'
                    : row.fate === 'فرز'
                      ? 'فرز / انتقاء'
                      : 'مؤقت / إتلاف';

                return (
                  <article
                    key={`card-${row.dec}-${row.code}`}
                    className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className="inline-block font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-sky-800 dark:text-sky-300 border border-slate-200 dark:border-slate-700"
                        >
                          {row.code}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-slate-500 dark:text-slate-400">
                          قرار {row.dec}
                        </span>
                      </div>
                      <span className={`text-xs font-extrabold ${fateTone}`}>{fateLabel}</span>
                    </div>

                    <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
                      {row.title}
                    </h3>

                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2">
                      <span className="font-bold text-slate-500 dark:text-slate-400">
                        العادي / الوسيط:{' '}
                      </span>
                      <span className="font-semibold">{row.dur}</span>
                    </div>

                    <p className="font-reading text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {row.note}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="hidden md:block overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#0d1424] border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                    <th className="text-right font-extrabold py-3 px-3.5 whitespace-nowrap">الرمز</th>
                    <th className="text-right font-extrabold py-3 px-3.5 whitespace-nowrap">القرار</th>
                    <th className="text-right font-extrabold py-3 px-3.5">
                      السلسلة / نوع الوثيقة
                    </th>
                    <th className="text-right font-extrabold py-3 px-3.5">
                      العادي / الوسيط
                    </th>
                    <th className="text-right font-extrabold py-3 px-3.5 whitespace-nowrap">
                      المآل النهائي
                    </th>
                    <th className="text-right font-extrabold py-3 px-3.5">
                      ملاحظة مرجعية
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filtered.map((row) => {
                    const fateTone =
                      row.fate === 'دائم'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : row.fate === 'فرز'
                          ? 'text-sky-700 dark:text-sky-400'
                          : 'text-amber-700 dark:text-amber-400';
                    const fateLabel =
                      row.fate === 'دائم'
                        ? 'حفظ دائم'
                        : row.fate === 'فرز'
                          ? 'فرز / انتقاء'
                          : 'مؤقت / إتلاف';

                    return (
                      <tr
                        key={`${row.dec}-${row.code}`}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-3.5 align-top whitespace-nowrap">
                          <span
                            dir="ltr"
                            className="inline-block font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-sky-800 dark:text-sky-300 border border-slate-200 dark:border-slate-700"
                          >
                            {row.code}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 align-top whitespace-nowrap font-mono-num text-xs font-bold text-slate-600 dark:text-slate-300">
                          {row.dec}
                        </td>
                        <td className="py-3 px-3.5 align-top font-bold text-slate-900 dark:text-slate-100">
                          {row.title}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-600 dark:text-slate-300">
                          {row.dur}
                        </td>
                        <td className={`py-3 px-3.5 align-top whitespace-nowrap font-extrabold text-xs ${fateTone}`}>
                          {fateLabel}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-600 dark:text-slate-300 font-reading">
                          {row.note}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
