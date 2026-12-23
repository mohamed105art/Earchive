import {
  AlertCircle,
  CheckCircle2,
  Download,
  Moon,
  Settings,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { ThemeMode } from '../types/archive';
import { parseProgressBackup, type ProgressBackupData } from '../utils/archiveLogic';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  vaultMasteredCount?: number;
  vaultTotal?: number;
  doneItems: number;
  totalItems: number;
  masteredUnits?: number;
  totalUnits?: number;
  masteredFlashcards?: number;
  totalFlashcards?: number;
  clozeSolvedCount?: number;
  clozeTotal?: number;
  sprintBestScore?: number | null;
  notesCount: number;
  answeredExams: number;
  totalExams: number;
  masteredInterviews: number;
  totalInterviews: number;
  bestExamScore: number | null;
  onExportJson: () => void;
  onImportData: (data: ProgressBackupData) => void;
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onToggleTheme,
  vaultMasteredCount = 0,
  vaultTotal = 16,
  doneItems,
  totalItems,
  masteredUnits = 0,
  totalUnits = 9,
  masteredFlashcards = 0,
  totalFlashcards = 32,
  clozeSolvedCount = 0,
  clozeTotal = 20,
  sprintBestScore = null,
  notesCount,
  answeredExams,
  totalExams,
  masteredInterviews,
  totalInterviews,
  bestExamScore,
  onExportJson,
  onImportData,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setImportError(null);
      setImportSuccess(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError(null);
    setImportSuccess(null);

    try {
      const text = await file.text();
      const result = parseProgressBackup(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      onImportData(result.data);
      setImportSuccess('تم استيراد التقدم والملاحظات ونتائج الاختبارات بنجاح.');
    } catch {
      setImportError('تعذّر قراءة الملف المحدد. يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs p-3 sm:p-4 flex items-end sm:items-center justify-center"
    >
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
            <h2
              id="settings-modal-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50"
            >
              الإعدادات ونقل التقدم
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Theme Switch Section */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                مظهر التطبيق
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {theme === 'dark' ? 'الوضع الداكن مفعّل (الافتراضي)' : 'الوضع الفاتح مفعّل'}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" strokeWidth={1.75} aria-hidden="true" />
                  <span>التبديل للفاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-sky-600" strokeWidth={1.75} aria-hidden="true" />
                  <span>التبديل للداكن</span>
                </>
              )}
            </button>
          </div>

          {/* Local Progress Snapshot */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-3">
              ملخص البيانات المحفوظة محلياً
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-rose-600 dark:text-rose-400">
                  {vaultMasteredCount} / {vaultTotal}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  خزنة الحفظ الإلزامي
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                  {doneItems} / {totalItems}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  محاور الدروس ({masteredUnits}/{totalUnits})
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-sky-700 dark:text-sky-400">
                  {masteredFlashcards}/{totalFlashcards} · {clozeSolvedCount}/{clozeTotal}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  لايتنر وملء الفراغ
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-amber-700 dark:text-amber-400">
                  {sprintBestScore !== null ? `${sprintBestScore} إجابة` : '—'}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  رقم قياسي (60 ثانية)
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-amber-700 dark:text-amber-400">
                  {answeredExams} / {totalExams}
                  {bestExamScore !== null ? ` (${bestExamScore}%)` : ''}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  الاختبارات (QCM)
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="font-mono-num text-base font-extrabold text-slate-900 dark:text-slate-100">
                  {masteredInterviews}/{totalInterviews} · {notesCount} م
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  المقابلة والملاحظات
                </div>
              </div>
            </div>
          </div>

          {/* Export / Import JSON Actions */}
          <div className="space-y-3">
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                نقل التقدم بين الحاسوب والهاتف
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                صدّر نسخة احتياطية بصيغة JSON لحفظ تقدمك وملاحظاتك ونتائج اختباراتك، ثم استوردها
                على أي جهاز آخر لاستكمال التدريب من حيث توقفت.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>تصدير التقدم (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 border border-sky-200 dark:border-sky-800/70 text-sky-800 dark:text-sky-300 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>استيراد التقدم (JSON)</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                aria-label="اختيار ملف نسخة احتياطية JSON"
                data-testid="import-json-input"
                className="sr-only"
              />
            </div>

            {importError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 px-3.5 py-3 text-xs sm:text-sm font-semibold text-red-800 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{importError}</span>
              </div>
            )}

            {importSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-3.5 py-3 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{importSuccess}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
