import { useMemo, useState } from 'react';
import { AM_DATA, CRA_CENTERS, JUDICIAL_DATA } from '../data/archiveData';
import type { BarChartItem } from '../types/archive';
import { calculateStorageCapacity } from '../utils/archiveLogic';

function BarList({ items }: { items: BarChartItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const fillColor =
          item.tone === 'blue'
            ? 'bg-sky-500'
            : item.tone === 'amber'
              ? 'bg-amber-500'
              : 'bg-emerald-500';
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              <span>{item.label}</span>
              <span className="font-mono-num">{item.valueLabel}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${fillColor}`}
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StatsTab() {
  const [boxes, setBoxes] = useState(1200);
  const [widthCm, setWidthCm] = useState(10);
  const [shelfLen, setShelfLen] = useState(1);
  const [shelvesPerBay, setShelvesPerBay] = useState(6);

  const calc = useMemo(
    () =>
      calculateStorageCapacity({
        boxes,
        widthCm,
        shelfLen,
        shelvesPerBay,
      }),
    [boxes, widthCm, shelfLen, shelvesPerBay],
  );

  return (
    <section aria-label="الأرقام ومراكز الحفظ الجهوية وحاسبة الأمتار الخطية" className="space-y-4">
      {/* Top 4 National KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            مشاريع البناء والتأهيل (منذ 2013)
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums my-1">
            +69 مشروعاً
          </div>
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            بقيمة ~3.2 مليار درهم
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            محاكم دون مكاتب واجهة
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums my-1">
            42%
          </div>
          <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
            110 / 260 محكمة (يناير 2024)
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            اتفاقيات-إطار مع أرشيف المغرب
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums my-1">
            6 / 1,809
          </div>
          <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
            هيئة عمومية (تقرير 2023–2024)
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            إتلاف المجلس الأعلى للحسابات
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums my-1">
            73,890 كلغ
          </div>
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            3,481 حساباً • 34,971 حزمة
          </div>
        </div>
      </div>

      {/* Judicial Map & Archives du Maroc Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-1">
            الخريطة القضائية (نهاية 2023)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
            تقرير المجلس الأعلى للحسابات 2023–2024 (ج.ر 7360 مكرر، 13 دجنبر 2024)
          </p>
          <BarList items={JUDICIAL_DATA} />
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-1">
              حكامة مؤسسة أرشيف المغرب
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
              ميزانية: 23–24 مليون درهم (2018–2023) • 49 موظفاً سنة 2023
            </p>
            <BarList items={AM_DATA} />
          </div>

          <div className="mt-5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 px-4 py-3 text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong className="font-extrabold">المجلس الوطني للأرشيف: </strong>
            انعقد <strong className="font-extrabold">مرتين فقط</strong> منذ 2017 (4 دجنبر 2019 و13
            دجنبر 2023) خلافاً للانعقاد السنوي الإلزامي.
          </div>
        </div>
      </div>

      {/* CRAs Map & Settat / ISO 11799 Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-1">
            خريطة مراكز الحفظ الجهوية (CRAs)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
            ملحق القرار 300.22 وتقرير المجلس الأعلى للحسابات 2023–2024
          </p>
          <div className="space-y-2">
            {CRA_CENTERS.map((center) => {
              const rowClass =
                center.tone === 'amber'
                  ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800'
                  : 'bg-slate-50 dark:bg-[#0d1424] border-slate-200 dark:border-slate-800';
              const statusColor =
                center.tone === 'emerald'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : center.tone === 'blue'
                    ? 'text-sky-700 dark:text-sky-400'
                    : center.tone === 'amber'
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-slate-600 dark:text-slate-300';

              return (
                <div
                  key={center.name}
                  className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-sm ${rowClass}`}
                >
                  <span className="text-slate-900 dark:text-slate-100">
                    <strong className="font-extrabold">{center.name}</strong>
                    {center.sub ? (
                      <span className="text-slate-500 dark:text-slate-400 mr-1.5 text-xs">
                        {center.sub}
                      </span>
                    ) : null}
                  </span>
                  <span className={`text-xs font-extrabold whitespace-nowrap ${statusColor}`}>
                    {center.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-1">
              المديرية الإقليمية سطات ومعايير ISO 11799
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
              معطيات تشخيص سطات + ضوابط الحفظ الفيزيائي للمستودعات الورقية
            </p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3.5 text-center">
                <div className="font-mono-num text-xl font-extrabold text-sky-700 dark:text-sky-400">
                  24
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  موظفاً بالمديرية
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3.5 text-center">
                <div className="font-mono-num text-xl font-extrabold text-sky-700 dark:text-sky-400">
                  66,060 م²
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  الرصيد العقاري
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3.5 text-center">
                <div className="font-mono-num text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  17 / 36
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  سيارات مصلحة / دراجات
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-3.5 text-center">
                <div className="font-mono-num text-xl font-extrabold text-amber-700 dark:text-amber-400">
                  18°C | 50%
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  حرارة ورطوبة ISO 11799
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-reading">
            <strong className="font-extrabold text-slate-900 dark:text-slate-100">
              معايير الحفظ المادي (NM ISO 11799):{' '}
            </strong>
            حرارة مستقرة حول 18° مئوية، رطوبة نسبية 45%–55%، عزل عن أشعة الشمس المباشرة، رفوف
            معدنية مقاومة للصدأ، وفصل فضاء التخزين عن الاستقبال والعمل.
          </div>
        </div>
      </div>

      {/* Linear Meter & Storage Capacity Calculator */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-1">
          حاسبة الأمتار الخطية والطاقة الاستيعابية للمستودع
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
          أداة تخطيطية عملية لتقدير احتياجات الترفيف والتحويل في مشروعك الميداني.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          <div>
            <label
              htmlFor="calc-boxes"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              عدد علب الأرشيف
            </label>
            <input
              id="calc-boxes"
              type="number"
              min={0}
              step={10}
              value={boxes}
              onChange={(e) => setBoxes(parseFloat(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 font-mono-num text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="calc-width"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              عرض العلبة (سم)
            </label>
            <input
              id="calc-width"
              type="number"
              min={1}
              step={0.5}
              value={widthCm}
              onChange={(e) => setWidthCm(parseFloat(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 font-mono-num text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="calc-shelf-len"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              طول الرف الواحد (متر)
            </label>
            <input
              id="calc-shelf-len"
              type="number"
              min={0.5}
              step={0.1}
              value={shelfLen}
              onChange={(e) => setShelfLen(parseFloat(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 font-mono-num text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="calc-shelves"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              عدد الرفوف بالخزانة
            </label>
            <input
              id="calc-shelves"
              type="number"
              min={1}
              step={1}
              value={shelvesPerBay}
              onChange={(e) => setShelvesPerBay(parseInt(e.target.value, 10) || 1)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 font-mono-num text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 text-center">
            <div
              className="font-mono-num text-2xl font-extrabold text-emerald-700 dark:text-emerald-400"
              data-testid="calc-linear-meters"
            >
              {calc.linearMeters.toFixed(1)} م.خ
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
              إجمالي الأمتار الخطية
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 text-center">
            <div
              className="font-mono-num text-2xl font-extrabold text-sky-700 dark:text-sky-400"
              data-testid="calc-bays"
            >
              {calc.bays} خزانة
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
              الخزانات المطلوبة
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-4 text-center">
            <div
              className="font-mono-num text-2xl font-extrabold text-amber-700 dark:text-amber-400"
              data-testid="calc-boxes-per-bay"
            >
              {calc.boxesPerBay} علبة
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
              سعة الخزانة الواحدة
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
