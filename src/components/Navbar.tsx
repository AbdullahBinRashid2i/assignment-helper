import React from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  Moon,
  Sun,
  LogOut,
  ArrowLeft,
  Lock,
  Wind,
  Languages,
  Gauge,
} from 'lucide-react';
import { LanguageMode } from '../types';

interface NavbarProps {
  user: User | null;
  isLoggingIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onToggleTheme: () => void;
  isDark: boolean;
  hasActiveAssignment: boolean;
  onBackToOverview?: () => void;
  onOpenResetModal: () => void;
  onLockWorkspace: () => void;
  language: LanguageMode;
  onChangeLanguage: (lang: LanguageMode) => void;
  liteMode: boolean;
  onToggleLiteMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  isLoggingIn,
  onLogin,
  onLogout,
  onToggleTheme,
  isDark,
  hasActiveAssignment,
  onBackToOverview,
  onOpenResetModal,
  onLockWorkspace,
  language,
  onChangeLanguage,
  liteMode,
  onToggleLiteMode,
}) => {
  const nextLanguage = (): LanguageMode => {
    if (language === 'en') return 'roman-ur';
    if (language === 'roman-ur') return 'ur';
    return 'en';
  };

  const languageLabel =
    language === 'en' ? 'EN' : language === 'roman-ur' ? 'Roman UR' : 'اردو';

  return (
    <header className="sticky top-0 z-30 bg-stone-50/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-stone-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Brand or Back Button */}
        <div className="flex items-center gap-2">
          {hasActiveAssignment && onBackToOverview ? (
            <button
              onClick={onBackToOverview}
              className="min-h-[48px] px-3 flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-slate-200 hover:text-stone-950 dark:hover:text-white rounded-xl hover:bg-stone-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>All Tasks</span>
            </button>
          ) : (
            <div className="min-h-[48px] flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-display text-base font-bold tracking-tight text-stone-900 dark:text-white">
                TaskScaffold
              </span>
            </div>
          )}
        </div>

        {/* Right: Persistent Safety, Privacy & Personalization Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Persistent Overwhelmed? 2-Min Reset (Coral reserved strictly for safety/reset) */}
          <button
            onClick={onOpenResetModal}
            className="min-h-[48px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Wind className="w-4 h-4 shrink-0" />
            <span>Overwhelmed? 2-Min Reset</span>
          </button>

          {/* One-Tap Quick Lock */}
          <button
            onClick={onLockWorkspace}
            className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>Quick Lock</span>
          </button>

          {/* Language & Framing Toggle */}
          <button
            onClick={() => onChangeLanguage(nextLanguage())}
            className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Switch framing language"
          >
            <Languages className="w-4 h-4 shrink-0" />
            <span>{languageLabel}</span>
          </button>

          {/* Low-Data / Lite Mode */}
          <button
            onClick={onToggleLiteMode}
            className={`min-h-[48px] px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              liteMode
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800'
            }`}
            title="Toggle Low-Data / Lite Mode"
          >
            <Gauge className="w-4 h-4 shrink-0" />
            <span>{liteMode ? 'Lite On' : 'Lite'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{isDark ? 'Light' : 'Calm Dark'}</span>
          </button>

          {/* Classroom Auth */}
          {user ? (
            <button
              onClick={onLogout}
              className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-800 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>{isLoggingIn ? 'Connecting…' : 'Sync Classroom'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
