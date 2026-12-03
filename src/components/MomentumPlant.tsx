import React from 'react';
import { Sprout, Lock } from 'lucide-react';

interface MomentumPlantProps {
  completedSteps: number;
  liteMode?: boolean;
}

const STAGES = [
  {
    min: 0,
    label: 'Seedling',
    emoji: '🌱',
    message: 'Plant your first 2-min Quick Win to start growing.',
  },
  {
    min: 1,
    label: 'First Sprout',
    emoji: '🌿',
    message: 'You started! Every tiny step waters your momentum.',
  },
  {
    min: 3,
    label: 'Steady Leaves',
    emoji: '🪴',
    message: 'Real progress. Keep going at your own calm pace.',
  },
  {
    min: 6,
    label: 'Budding',
    emoji: '🌷',
    message: 'Look how far you’ve come—no cramming needed.',
  },
  {
    min: 10,
    label: 'In Full Bloom',
    emoji: '🌻',
    message: 'Consistent, original work. You built this yourself.',
  },
];

export const MomentumPlant: React.FC<MomentumPlantProps> = ({
  completedSteps,
  liteMode = false,
}) => {
  const stage =
    [...STAGES].reverse().find((s) => completedSteps >= s.min) || STAGES[0];
  const nextStage = STAGES.find((s) => s.min > completedSteps);
  const progressPct = nextStage
    ? Math.min(
        100,
        Math.round(
          ((completedSteps - stage.min) / (nextStage.min - stage.min)) * 100
        )
      )
    : 100;

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div
          className={`w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-center text-2xl shrink-0 ${
            liteMode ? '' : 'transition-transform duration-500'
          }`}
          aria-hidden="true"
        >
          {stage.emoji}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Sprout className="w-3.5 h-3.5" />
              <span>Focus Garden · {stage.label}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-slate-400 bg-stone-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              <Lock className="w-3 h-3" />
              <span>Private · 100% yours</span>
            </span>
          </div>
          <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
            {stage.message}
          </p>
        </div>
      </div>

      <div className="sm:w-44 shrink-0 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400">
          <span>{completedSteps} steps done</span>
          {nextStage && <span>Next: {nextStage.label}</span>}
        </div>
        <div className="h-2 w-full bg-stone-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full bg-emerald-500 dark:bg-emerald-400 rounded-full ${
              liteMode ? '' : 'transition-all duration-500'
            }`}
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
