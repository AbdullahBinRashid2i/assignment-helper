import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Assignment, AssignmentCategory } from '../types';

interface CustomAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (assignment: Assignment) => void;
}

export const CustomAssignmentModal: React.FC<CustomAssignmentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    // Auto-detect category
    const text = `${title} ${description}`.toLowerCase();
    let category: AssignmentCategory = 'general';
    if (text.match(/code|python|java|program|algorithm/)) category = 'code';
    else if (text.match(/essay|thesis|paper|analysis/)) category = 'essay';
    else if (text.match(/lab|experiment|kinetics/)) category = 'lab';
    else if (text.match(/math|proof|induction/)) category = 'math';

    const newAssignment: Assignment = {
      id: `custom-${Date.now()}`,
      courseId: 'custom-course',
      courseName: courseName.trim() || 'My Course',
      title: title.trim(),
      description: description.trim(),
      category,
    };

    onSubmit(newAssignment);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden p-6 space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-sm text-stone-900 dark:text-white">
              Deconstruct An Assignment
            </h3>
            <p className="text-xs text-stone-500">
              Paste your prompt to generate micro-tasks and starter code
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
              Assignment Name
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Binary Search Tree or Kafka Essay"
              className="w-full bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
              Course (Optional)
            </label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="e.g. CS 106A or World Lit"
              className="w-full bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
              Prompt or Rubric
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the homework instructions here..."
              className="w-full bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400 resize-none leading-relaxed"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-white px-3 py-1.5 rounded transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="text-xs font-medium text-white bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 px-4 py-2 rounded-xl transition-colors cursor-pointer"
            >
              Break Down
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
