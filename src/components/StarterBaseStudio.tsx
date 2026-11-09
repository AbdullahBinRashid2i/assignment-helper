import React, { useState } from 'react';
import { Copy, Check, Download, RefreshCw, MessageSquare } from 'lucide-react';
import { StarterBase, Assignment } from '../types';

interface StarterBaseStudioProps {
  assignment: Assignment;
  starterBase: StarterBase | null;
  isLoading: boolean;
  onRegenerate: () => void;
  onAskTutorAboutCode: () => void;
}

export const StarterBaseStudio: React.FC<StarterBaseStudioProps> = ({
  assignment,
  starterBase,
  isLoading,
  onRegenerate,
  onAskTutorAboutCode,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!starterBase) return;
    navigator.clipboard.writeText(starterBase.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!starterBase) return;
    const blob = new Blob([starterBase.content], { type: 'text/plain;charset=utf-8' });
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
      <div className="bg-white dark:bg-slate-800/80 border border-stone-200/80 dark:border-slate-800 rounded-2xl p-12 text-center">
        <p className="text-sm text-stone-500 dark:text-slate-400">
          Generating starter code and outline...
        </p>
      </div>
    );
  }

  if (!starterBase) {
    return (
      <div className="bg-white dark:bg-slate-800/80 border border-stone-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-4">
        <p className="text-sm text-stone-500 dark:text-slate-400">
          No starter template ready yet.
        </p>
        <button
          onClick={onRegenerate}
          className="text-xs font-medium text-white bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Generate Starter Base
        </button>
      </div>
    );
  }

  const lines = starterBase.content.split('\n');

  return (
    <div className="space-y-4">
      
      {/* File Action Bar */}
      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 py-2 border-b border-stone-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2 font-mono">
          <span className="font-semibold text-stone-800 dark:text-slate-200">
            {starterBase.filename}
          </span>
          <span>·</span>
          <span>{lines.length} lines</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onAskTutorAboutCode}
            className="text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white px-2.5 py-1 rounded transition-colors cursor-pointer"
          >
            Ask Coach
          </button>

          <button
            onClick={onRegenerate}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded transition-colors cursor-pointer"
            title="Regenerate"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopy}
            className="text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white px-2.5 py-1 rounded border border-stone-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white px-2.5 py-1 rounded border border-stone-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Code Editor Preview */}
      <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden font-mono text-xs shadow-xs">
        <div className="p-5 overflow-x-auto max-h-[560px] overflow-y-auto leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/40">
                  <td className="pr-4 select-none text-right text-slate-600 tabular-nums w-8 text-[11px]">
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

      <p className="text-xs text-stone-400 dark:text-slate-500 italic">
        Anti-Plagiarism Scaffold: Starter boilerplate with TODO comments so you never face a blank screen.
      </p>

    </div>
  );
};
