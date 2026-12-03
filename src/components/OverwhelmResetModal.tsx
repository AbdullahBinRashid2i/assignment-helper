import React, { useState, useEffect } from 'react';
import { X, Wind, Scissors, CheckCircle2 } from 'lucide-react';

interface OverwhelmResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasActiveTask: boolean;
  activeTaskTitle?: string;
  onSplitCurrentTask?: () => void;
  liteMode?: boolean;
}

export const OverwhelmResetModal: React.FC<OverwhelmResetModalProps> = ({
  isOpen,
  onClose,
  hasActiveTask,
  activeTaskTitle,
  onSplitCurrentTask,
  liteMode = false,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setSecondsLeft(60);
      setIsRunning(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isRunning]);

  if (!isOpen) return null;

  // 12-second cycle: 4s Breathe in, 4s Hold, 4s Breathe out
  const elapsed = 60 - secondsLeft;
  const cyclePos = elapsed % 12;
  const phase =
    secondsLeft === 0
      ? 'Reset complete'
      : cyclePos < 4
      ? 'Breathe in…'
      : cyclePos < 8
      ? 'Hold gently…'
      : 'Breathe out…';

  const circleScale =
    secondsLeft === 0
      ? 'scale-100'
      : cyclePos < 4
      ? 'scale-110'
      : cyclePos < 8
      ? 'scale-110'
      : 'scale-90';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-rose-500" />
            <div>
              <h3
                id="reset-modal-title"
                className="font-semibold text-base text-stone-900 dark:text-white"
              >
                2-Min Calm Reset
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                No rush. Let’s lower the pressure first.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close reset modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breathing Circle */}
        <div className="flex flex-col items-center justify-center py-4 space-y-4">
          <div
            className={`w-36 h-36 rounded-full bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-700/60 flex flex-col items-center justify-center text-center px-3 ${
              liteMode ? '' : `transition-transform duration-1000 ease-in-out ${circleScale}`
            }`}
          >
            {secondsLeft === 0 ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-1" />
            ) : null}
            <span className="text-sm font-semibold text-stone-800 dark:text-slate-100">
              {phase}
            </span>
            <span className="text-xs font-mono text-stone-500 dark:text-slate-400 mt-1 tabular-nums">
              {secondsLeft}s
            </span>
          </div>

          <p className="text-xs text-stone-500 dark:text-slate-400 text-center">
            Breathe in 4s • Hold 4s • Out 4s
          </p>

          <button
            onClick={() => setIsRunning((r) => !r)}
            className="min-h-[48px] px-5 rounded-xl text-xs font-medium bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:bg-stone-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {secondsLeft === 0
              ? 'Restart 60s Breathing'
              : isRunning
              ? 'Pause Breathing'
              : 'Resume Breathing'}
          </button>
        </div>

        {/* Actionable Next Step */}
        <div className="space-y-2.5 pt-2 border-t border-stone-100 dark:border-slate-800">
          {hasActiveTask && onSplitCurrentTask && (
            <button
              onClick={() => {
                onSplitCurrentTask();
                onClose();
              }}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Scissors className="w-4 h-4 shrink-0" />
              <span>
                Split {activeTaskTitle ? `"${activeTaskTitle}"` : 'current step'} into a 2-min tiny step
              </span>
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
          >
            I feel steadier — back to my workspace
          </button>
        </div>
      </div>
    </div>
  );
};
