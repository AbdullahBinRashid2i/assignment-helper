import React from 'react';
import { User } from 'firebase/auth';
import { BookOpen, Moon, Sun, Plus, LogOut, ArrowLeft } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  isLoggingIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onToggleTheme: () => void;
  isDark: boolean;
  onOpenCustomModal: () => void;
  hasActiveAssignment: boolean;
  onBackToOverview?: () => void;
  onOpenClassroomHelp?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  isLoggingIn,
  onLogin,
  onLogout,
  onToggleTheme,
  isDark,
  onOpenCustomModal,
  hasActiveAssignment,
  onBackToOverview,
  onOpenClassroomHelp,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-stone-200/70 dark:border-slate-800 transition-colors">
      <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        
        {/* Left: Brand or Back Button */}
        <div className="flex items-center gap-3">
          {hasActiveAssignment && onBackToOverview ? (
            <button
              onClick={onBackToOverview}
              className="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>All Assignments</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-display text-base font-bold tracking-tight text-stone-900 dark:text-white">
                TaskScaffold
              </span>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCustomModal}
            className="text-xs font-medium text-stone-700 dark:text-slate-200 hover:text-stone-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-slate-800">
              <span className="text-xs text-stone-500 dark:text-slate-400 hidden sm:inline max-w-[120px] truncate">
                {user.displayName || user.email}
              </span>
              <button
                onClick={onLogout}
                className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="text-xs font-medium text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>{isLoggingIn ? 'Connecting...' : 'Connect Classroom'}</span>
            </button>
          )}

          <button
            onClick={onToggleTheme}
            className="p-1.5 text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
};
