import { AlertTriangle, Check, Copy, FileText, Info, Printer } from 'lucide-react';
import { useState } from 'react';
import type { OfficialTemplate } from '../types/archive';

interface TemplatesTabProps {
  templates: OfficialTemplate[];
  onNotify: (msg: string) => void;
}

export function TemplatesTab({ templates, onNotify }: TemplatesTabProps) {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? 'tpl_elim_bordereau');
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [copied, setCopied] = useState(false);

  const active = templates.find((t) => t.id === selectedId) ?? templates[0];

  const handleCopyTemplate = async () => {
    const lines = [
      active.headerKingdom,
      active.headerMinistry,
      '',
      active.docTitle,
      `السند القانوني: ${active.legalBasis}`,
      `قاعدة النظائر: ${active.copiesRule}`,
      '',
      ...active.fields.map((f) => `- ${f.label}: ${f.placeholder}`),
      '',
      'التوقيعات:',
      ...active.signatures.map((s) => `  * ${s}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      onNotify('تم نسخ هيكل النموذج الرسمي إلى الحافظة');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            مكتبة النماذج العملية المفسّرة ({templates.length} نماذج رسمية قابلة للطباعة)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            تغطي بيان الإتلاف، محضر الإتلاف، بيان التسليم (3 نظائر)، بطاقة العلبة (م.16)، محضر تسليم المهام (م.23)، ولجنة 300.22.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAnnotations((v) => !v)}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
              showAnnotations
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Info className="w-4 h-4" />
            {showAnnotations ? 'إخفاء الشروحات القانونية' : 'إظهار الشروحات القانونية'}
          </button>
          <button
            type="button"
            onClick={handleCopyTemplate}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            نسخ النموذج
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> طباعة النموذج
          </button>
        </div>
      </div>

      {/* Selector Grid */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {templates.map((tpl, idx) => {
          const isSelected = tpl.id === active.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setSelectedId(tpl.id)}
              className={`text-right p-3.5 rounded-2xl border transition-colors space-y-1 ${
                isSelected
                  ? 'bg-emerald-500/12 border-emerald-500 text-slate-900 dark:text-slate-50'
                  : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
              }`}
            >
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> نموذج {idx + 1}
              </div>
              <div className="text-xs sm:text-sm font-extrabold leading-snug">{tpl.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                {tpl.copiesRule}
              </div>
            </button>
          );
        })}
      </div>

      {/* Printable Official Document Sheet */}
      <section className="print-sheet rounded-3xl bg-white dark:bg-[#0d1424] border border-slate-300 dark:border-slate-700 p-5 sm:p-8 shadow-sm space-y-6">
        {/* Official Header */}
        <div className="text-center pb-4 border-b-2 border-slate-200 dark:border-slate-700 space-y-1">
          <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            {active.headerKingdom}
          </div>
          <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
            {active.headerMinistry}
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 pt-2">
            {active.docTitle}
          </h2>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {active.legalBasis} · {active.copiesRule}
          </div>
        </div>

        {/* Annotated Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {active.fields.map((field, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121c30]/60 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                  {field.label}
                </span>
                {field.required && (
                  <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    إلزامي
                  </span>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-[#090e1a] border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 font-reading">
                {field.placeholder}
              </div>
              {showAnnotations && (
                <p className="no-print text-[11px] font-semibold text-amber-800 dark:text-amber-300 pt-1">
                  تفسير قانوني: {field.annotation}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Sample Table if applicable */}
        {active.tableHeaders && active.sampleRow && (
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
              هيكل جدول الجرد المرفق (نموذج سطر تطبيقي):
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200">
                    {active.tableHeaders.map((h, i) => (
                      <th key={i} className="p-2.5 font-extrabold border-b border-slate-200 dark:border-slate-800">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white dark:bg-[#0d1424] text-slate-700 dark:text-slate-300">
                    {active.sampleRow.map((cell, i) => (
                      <td key={i} className="p-2.5 border-b border-slate-200/70 dark:border-slate-800/70">
                        {cell}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Signatures Block */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          {active.signatures.map((sig, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 min-h-[82px] flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{sig}</span>
              <span className="text-[11px] text-slate-400">التوقيع والخاتم والتاريخ</span>
            </div>
          ))}
        </div>

        {/* Legal Warning */}
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-200 leading-relaxed">
            {active.criticalWarning}
          </p>
        </div>
      </section>
    </div>
  );
}
