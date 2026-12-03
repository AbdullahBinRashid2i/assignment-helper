import React from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { Assignment } from '../types';

interface AssignmentCardProps {
  assignment: Assignment;
  onSelectScaffold: (assignment: Assignment) => void;
  onRequestDelete?: (assignment: Assignment) => void;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  onSelectScaffold,
  onRequestDelete,
}) => {
  const formattedDueDate = assignment.dueDate
    ? new Date(assignment.dueDate).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 rounded-2xl p-5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between space-y-4">
      <button
        type="button"
        onClick={() => onSelectScaffold(assignment)}
        className="text-left space-y-2 w-full cursor-pointer group focus:outline-none"
      >
        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
          <span className="font-medium text-stone-600 dark:text-slate-300">
            {assignment.courseName}
          </span>
          {formattedDueDate && (
            <span className="tabular-nums">Due {formattedDueDate}</span>
          )}
        </div>

        <h3 className="text-base font-semibold text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug">
          {assignment.title}
        </h3>

        <p className="text-xs text-stone-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {assignment.description}
        </p>
      </button>

      <div className="pt-2 flex items-center justify-between gap-2 text-xs border-t border-stone-100 dark:border-slate-800/80">
        {onRequestDelete ? (
          <button
            type="button"
            onClick={() => onRequestDelete(assignment)}
            className="min-h-[48px] px-2.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove</span>
          </button>
        ) : (
          <span className="capitalize text-stone-400 dark:text-slate-500 px-1">
            {assignment.category}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelectScaffold(assignment)}
          className="min-h-[48px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>Start Quick Win</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
