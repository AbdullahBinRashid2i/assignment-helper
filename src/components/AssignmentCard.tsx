import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Assignment } from '../types';

interface AssignmentCardProps {
  assignment: Assignment;
  onSelectScaffold: (assignment: Assignment) => void;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  onSelectScaffold,
}) => {
  const formattedDueDate = assignment.dueDate
    ? new Date(assignment.dueDate).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div
      onClick={() => onSelectScaffold(assignment)}
      className="bg-white dark:bg-slate-800/90 border border-stone-200/80 dark:border-slate-800 hover:border-stone-400 dark:hover:border-slate-600 rounded-2xl p-6 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
    >
      <div className="space-y-2">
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
      </div>

      <div className="pt-2 flex items-center justify-between text-xs text-stone-400 dark:text-slate-500 border-t border-stone-100 dark:border-slate-800/80">
        <span className="capitalize">{assignment.category}</span>
        <div className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
          <span>Break down</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
