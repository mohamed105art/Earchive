import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { DecisionTree } from '../types/archive';

interface DecisionTreesTabProps {
  trees: DecisionTree[];
}

interface TrailStep {
  nodeId: string;
  question: string;
  answerLabel: string;
}

export function DecisionTreesTab({ trees }: DecisionTreesTabProps) {
  const [selectedTreeId, setSelectedTreeId] = useState<string>(trees[0]?.id ?? 'tree_fate');
  const [currentNodeId, setCurrentNodeId] = useState<string>(trees[0]?.startNodeId ?? 'n1');
  const [trail, setTrail] = useState<TrailStep[]>([]);

  const activeTree = trees.find((t) => t.id === selectedTreeId) ?? trees[0];
  const node = activeTree.nodes[currentNodeId] ?? activeTree.nodes[activeTree.startNodeId];

  const switchTree = (tree: DecisionTree) => {
    setSelectedTreeId(tree.id);
    setCurrentNodeId(tree.startNodeId);
    setTrail([]);
  };

  const chooseBranch = (isYes: boolean) => {
    if (!node.question) return;
    const nextId = isYes ? node.yesNext : node.noNext;
    const label = isYes ? node.yesLabel ?? 'نعم' : node.noLabel ?? 'لا';
    if (!nextId) return;
    setTrail((prev) => [...prev, { nodeId: node.id, question: node.question!, answerLabel: label }]);
    setCurrentNodeId(nextId);
  };

  const stepBack = () => {
    if (trail.length === 0) return;
    const prevStep = trail[trail.length - 1];
    setTrail((t) => t.slice(0, -1));
    setCurrentNodeId(prevStep.nodeId);
  };

  const resetTree = () => {
    setCurrentNodeId(activeTree.startNodeId);
    setTrail([]);
  };

  const severityStyles = {
    emerald: 'bg-emerald-500/10 border-emerald-500/45 text-emerald-900 dark:text-emerald-100',
    amber: 'bg-amber-500/10 border-amber-500/45 text-amber-900 dark:text-amber-100',
    rose: 'bg-rose-500/10 border-rose-500/45 text-rose-900 dark:text-rose-100',
    sky: 'bg-sky-500/10 border-sky-500/45 text-sky-900 dark:text-sky-100',
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
          شجرات القرار البصرية التفاعلية ({trees.length} مسارات تشخيصية)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          أجب بـ «نعم / لا» لتشخيص المآل القانوني الدقيق للوثيقة أو أجل الاطلاع أو بروتوكول الطوارئ مع السند المرجعي.
        </p>
      </div>

      {/* Tree Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {trees.map((tr) => {
          const active = tr.id === activeTree.id;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => switchTree(tr)}
              className={`text-right p-4 rounded-2xl border transition-colors space-y-1 ${
                active
                  ? 'bg-emerald-500/12 border-emerald-500 text-slate-900 dark:text-slate-50'
                  : 'bg-white dark:bg-[#0d1424] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
              }`}
            >
              <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4" /> مسار تفاعلي
              </div>
              <div className="text-sm font-extrabold">{tr.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {tr.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Diagnostic Stage */}
      <section className="rounded-3xl bg-white dark:bg-[#0d1424] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50">
              {activeTree.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{activeTree.legalBasis}</p>
          </div>
          <div className="flex items-center gap-2">
            {trail.length > 0 && (
              <button
                type="button"
                onClick={stepBack}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
              >
                <ArrowRight className="w-3.5 h-3.5" /> تراجع خطوة
              </button>
            )}
            <button
              type="button"
              onClick={resetTree}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> من البداية
            </button>
          </div>
        </div>

        {/* Visual Decision Trail */}
        {trail.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              مسار التشخيص المتّبع ({trail.length} خطوات):
            </div>
            <div className="flex flex-wrap gap-2">
              {trail.map((step, i) => (
                <div
                  key={step.nodeId}
                  className="text-xs px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                >
                  <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400 ml-1">
                    {i + 1}.
                  </span>
                  {step.answerLabel}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Question OR Final Ruling */}
        {node.outcome ? (
          <div className={`p-5 sm:p-6 rounded-2xl border space-y-4 ${severityStyles[node.outcome.severity]}`}>
            <div className="flex items-start gap-3">
              {node.outcome.severity === 'rose' ? (
                <ShieldAlert className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="text-xs font-bold opacity-80">الحكم المسطري النهائي</div>
                <h3 className="text-lg sm:text-xl font-extrabold">{node.outcome.title}</h3>
                <p className="text-xs font-bold opacity-90">السند القانوني: {node.outcome.legalRef}</p>
              </div>
            </div>

            <p className="text-sm sm:text-base font-reading leading-relaxed">{node.outcome.summary}</p>

            <div className="space-y-2 pt-2 border-t border-current/15">
              <div className="text-xs font-extrabold">الإجراءات العملية الواجبة فوراً:</div>
              <ul className="space-y-1.5 text-sm font-reading">
                {node.outcome.actions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono-num font-bold">{idx + 1}.</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={resetTree}
              className="min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs sm:text-sm font-extrabold"
            >
              تشخيص حالة جديدة
            </button>
          </div>
        ) : (
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-[#121c30]/60 border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> السؤال التشخيصي رقم{' '}
                <span className="font-mono-num">{trail.length + 1}</span>
              </span>
              <h3 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 leading-relaxed">
                {node.question}
              </h3>
              {node.hint && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{node.hint}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => chooseBranch(true)}
                className="min-h-[54px] px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold text-center shadow-sm"
              >
                {node.yesLabel ?? 'نعم'}
              </button>
              <button
                type="button"
                onClick={() => chooseBranch(false)}
                className="min-h-[54px] px-5 py-3 rounded-2xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-extrabold text-center"
              >
                {node.noLabel ?? 'لا'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
