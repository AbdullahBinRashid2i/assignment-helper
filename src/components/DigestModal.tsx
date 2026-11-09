import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { DigestResult } from '../types';

interface DigestModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  digest: DigestResult | null;
  isLoading: boolean;
}

export const DigestModal: React.FC<DigestModalProps> = ({
  isOpen,
  onClose,
  title,
  digest,
  isLoading,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!digest) return;
    const text = `${title}\n\nSummary: ${digest.oneSentenceSummary}\n\nTakeaways:\n${digest.keyTakeaways.map((t) => `• ${t}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden p-6 space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-sm text-stone-900 dark:text-white">
              60-Second Digest
            </h3>
            <p className="text-xs text-stone-500 truncate max-w-xs">{title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Summarizing in 60 seconds...
          </div>
        ) : digest ? (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-stone-50 dark:bg-slate-800 rounded-xl">
              <span className="font-semibold text-stone-800 dark:text-slate-200 block mb-1">
                Bottom Line
              </span>
              <p className="text-stone-600 dark:text-slate-300 leading-relaxed">
                {digest.oneSentenceSummary}
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-semibold text-stone-700 dark:text-slate-300">
                Key Points
              </span>
              <ul className="space-y-1.5 text-stone-600 dark:text-slate-400">
                {digest.keyTakeaways.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <div className="pt-3 border-t border-stone-100 dark:border-slate-800 flex justify-between">
          <button
            onClick={handleCopy}
            className="text-xs text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={onClose}
            className="text-xs font-medium text-stone-900 dark:text-white bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
