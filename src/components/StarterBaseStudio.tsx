import React, { useState } from 'react';
import { Copy, Check, Download, RefreshCw, Lock, Sparkles } from 'lucide-react';
import { StarterBase, Assignment } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface StarterBaseStudioProps {
  assignment: Assignment;
  starterBase: StarterBase | null;
  isLoading: boolean;
  onRegenerate: () => void;
  onAskTutorAboutCode: () => void;
}

export const StarterBaseStudio: React.FC<StarterBaseStudioProps> = ({
  starterBase,
  isLoading,
  onRegenerate,
  onAskTutorAboutCode,
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmRegenerateOpen, setConfirmRegenerateOpen] = useState(false);

  const handleCopy = () => {
    if (!starterBase) return;
    navigator.clipboard.writeText(starterBase.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!starterBase) return;
    const blob = new Blob([starterBase.content], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = starterBase.filename || 'starter_template.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <p className="text-sm text-stone-500 dark:text-slate-400">
          Setting up your private starter skeleton…
        </p>
      </div>
    );
  }

  if (!starterBase) {
    return (
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-4">
        <p className="text-sm text-stone-500 dark:text-slate-400">
          Ready to build your personal starter base?
        </p>
        <button
          onClick={onRegenerate}
          className="min-h-[48px] text-xs font-semibold text-white bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          Create Starter Base
        </button>
      </div>
    );
  }

  const lines = starterBase.content.split('\n');

  return (
    <div className="space-y-4">
      {/* Private Personal Notebook Framing */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-slate-300">
          <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>Private Notebook:</strong> Your work stays 100% yours. Fill in the{' '}
            <code># TODO</code> spots at your own pace.
          </span>
        </div>
        <span className="font-mono text-xs font-semibold text-stone-700 dark:text-slate-200">
          {starterBase.filename} · {lines.length} lines
        </span>
      </div>

      {/* Action Bar (All 48px+ touch targets with labels) */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          onClick={onAskTutorAboutCode}
          className="min-h-[48px] px-4 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask Coach</span>
        </button>

        <button
          onClick={() => setConfirmRegenerateOpen(true)}
          className="min-h-[48px] px-4 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset Template</span>
        </button>

        <button
          onClick={handleCopy}
          className="min-h-[48px] px-4 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-600" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        <button
          onClick={handleDownload}
          className="min-h-[48px] px-4 rounded-xl bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download</span>
        </button>
      </div>

      {/* Code Editor Preview */}
      <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden font-mono text-xs shadow-xs">
        <div className="p-5 overflow-x-auto max-h-[540px] overflow-y-auto leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/40">
                  <td className="pr-4 select-none text-right text-slate-500 tabular-nums w-8 text-[11px]">
                    {index + 1}
                  </td>
                  <td className="whitespace-pre text-slate-100 pl-2">
                    {line || ' '}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Anti-Plagiarism Boundary Notice */}
      <p className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl px-4 py-3">
        <strong>Originality First:</strong> This starter base gives you clean structure without solving the core problem—so your submission stays 100% yours.
      </p>

      <ConfirmDialog
        isOpen={confirmRegenerateOpen}
        title="Reset Starter Base template?"
        message="This will generate a fresh starter skeleton and replace the current template view."
        confirmLabel="Yes, reset template"
        cancelLabel="Keep current"
        onConfirm={() => {
          setConfirmRegenerateOpen(false);
          onRegenerate();
        }}
        onCancel={() => setConfirmRegenerateOpen(false)}
      />
    </div>
  );
};
