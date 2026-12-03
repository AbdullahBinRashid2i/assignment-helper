import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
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

    const text = `${title} ${description}`.toLowerCase();
    let category: AssignmentCategory = 'general';
    if (text.match(/code|python|java|program|algorithm/)) category = 'code';
    else if (text.match(/essay|thesis|paper|analysis/)) category = 'essay';
    else if (text.match(/lab|experiment|kinetics/)) category = 'lab';
    else if (text.match(/math|proof|induction/)) category = 'math';

    const newAssignment: Assignment = {
      id: `custom-${Date.now()}`,
      courseId: 'custom-course',
      courseName: courseName.trim() || 'My Personal Notebook',
      title: title.trim(),
      description: description.trim(),
      category,
    };

    onSubmit(newAssignment);
    setTitle('');
    setCourseName('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-stone-900 dark:text-white">
              Add Your Assignment
            </h3>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              Drop in the prompt — we’ll turn it into a calm 2-minute first step.
            </p>
          </div>
          <button
            onClick={onClose}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1.5">
              Assignment Name
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Binary Search Tree or History Essay"
              className="w-full min-h-[48px] bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1.5">
              Course (Optional)
            </label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="e.g. CS 106A or World Lit"
              className="w-full min-h-[48px] bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1.5">
              Prompt or Rubric
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the homework instructions here..."
              className="w-full bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-relaxed"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 rounded-xl text-xs font-medium text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create My Roadmap</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
