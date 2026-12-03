/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  Sparkles,
  AlertCircle,
  FileCode,
  ListTodo,
  Clock,
  ExternalLink,
  ClipboardPaste,
  GraduationCap,
  BookOpenCheck,
  Copy,
  Check,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AssignmentCard } from './components/AssignmentCard';
import { MicroTaskTracker } from './components/MicroTaskTracker';
import { StarterBaseStudio } from './components/StarterBaseStudio';
import { SocraticTutorDrawer } from './components/SocraticTutorDrawer';
import { CustomAssignmentModal } from './components/CustomAssignmentModal';
import { MomentumPlant } from './components/MomentumPlant';
import { OverwhelmResetModal } from './components/OverwhelmResetModal';
import { QuickLockOverlay } from './components/QuickLockOverlay';
import { ConfirmDialog } from './components/ConfirmDialog';
import { initAuth, googleSignIn, logout } from './services/auth';
import { fetchLiveCourses, fetchCourseWork } from './services/classroom';
import { MOCK_COURSES, MOCK_ASSIGNMENTS } from './data/mockCourses';
import {
  Course,
  Assignment,
  AssignmentScaffold,
  StarterBase,
  DigestResult,
  MicroTask,
  LanguageMode,
  EnergyLevel,
  WorkspaceTab,
} from './types';

export default function App() {
  // Theme & Personalization
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        document.documentElement.classList.contains('dark') ||
        window.matchMedia('(prefers-color-scheme: dark)').matches
      );
    }
    return false;
  });
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>('balanced');
  const [liteMode, setLiteMode] = useState(false);

  // Shared-Device Quick Lock & PIN
  const [isLocked, setIsLocked] = useState(false);
  const [lockPin, setLockPin] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('taskscaffold_pin') || '';
    }
    return '';
  });

  // Momentum Plant completed steps counter
  const [completedStepsCount, setCompletedStepsCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return Number(localStorage.getItem('taskscaffold_steps') || '0');
    }
    return 0;
  });

  // Overwhelmed? 2-Min Reset Modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [splitTaskTrigger, setSplitTaskTrigger] = useState(0);

  // Mistake prevention: Delete assignment confirmation
  const [assignmentToDelete, setAssignmentToDelete] = useState<Assignment | null>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Auth & Classroom State
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Data State
  const [courses, setCourses] = useState<Course[]>(MOCK_COURSES);
  const [assignments, setAssignments] = useState<Assignment[]>(MOCK_ASSIGNMENTS);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');

  // Navigation: null = Overview; Assignment = Focused workspace
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('roadmap');

  // Quick prompt input on home
  const [quickInput, setQuickInput] = useState('');
  const quickInputRef = useRef<HTMLInputElement>(null);
  const sampleSectionRef = useRef<HTMLDivElement>(null);

  // Scaffolding, Starter & Digest Caches
  const [scaffolds, setScaffolds] = useState<Record<string, AssignmentScaffold>>({});
  const [isGeneratingScaffold, setIsGeneratingScaffold] = useState(false);
  const [starterBases, setStarterBases] = useState<Record<string, StarterBase>>({});
  const [isGeneratingStarter, setIsGeneratingStarter] = useState(false);
  const [digests, setDigests] = useState<Record<string, DigestResult>>({});
  const [isGeneratingDigest, setIsGeneratingDigest] = useState(false);
  const [digestCopied, setDigestCopied] = useState(false);

  // Socratic Tutor Drawer State
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorActiveTask, setTutorActiveTask] = useState<MicroTask | null>(null);

  // Custom Assignment Modal State
  const [customModalOpen, setCustomModalOpen] = useState(false);

  // Initialize auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      async (authUser) => {
        setUser(authUser);
        try {
          const liveCourses = await fetchLiveCourses();
          if (liveCourses.length > 0) {
            setCourses(liveCourses);
            const works = await Promise.all(
              liveCourses.map((c) => fetchCourseWork(c.id, c.name).catch(() => []))
            );
            const flat = works.flat();
            if (flat.length > 0) {
              setAssignments(flat);
            }
          }
        } catch (err) {
          console.warn('Classroom sync note:', err);
        }
      },
      () => {
        setUser(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        const liveCourses = await fetchLiveCourses();
        if (liveCourses.length > 0) {
          setCourses(liveCourses);
          const works = await Promise.all(
            liveCourses.map((c) => fetchCourseWork(c.id, c.name).catch(() => []))
          );
          const flat = works.flat();
          if (flat.length > 0) setAssignments(flat);
        }
      }
    } catch (err: any) {
      setAuthNotice(err.message || 'Could not connect to Google Classroom.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setCourses(MOCK_COURSES);
    setAssignments(MOCK_ASSIGNMENTS);
  };

  const handleProgressDelta = (delta: number) => {
    setCompletedStepsCount((prev) => {
      const next = Math.max(0, prev + delta);
      localStorage.setItem('taskscaffold_steps', String(next));
      return next;
    });
  };

  const buildFallbackScaffold = (assignment: Assignment): AssignmentScaffold => ({
    assignmentId: assignment.id,
    title: assignment.title,
    plainReframing: `Let's take ${assignment.title} one calm piece at a time—no need to solve it all right now.`,
    encouragement: 'Starting is the hardest part. Your 2-minute Quick Win gets you moving.',
    estimatedTotalMinutes: energyLevel === 'low' ? 20 : 35,
    quickWin: {
      title: 'Create your file and copy the prompt',
      durationMinutes: 2,
      instruction:
        'Open your editor or notebook, title the document, and paste the main question at the top.',
      whyItMatters: 'Removes the blank screen immediately.',
    },
    microTasks: [
      {
        id: 'm1',
        stepNumber: 1,
        title: 'Spot the 2–3 must-have requirements',
        durationMinutes: energyLevel === 'low' ? 5 : 8,
        category: 'setup',
        actionableTip: 'Jot down 2–3 specific things your final work needs to include.',
        deliverableCheck: 'A short bullet list of requirements.',
      },
      {
        id: 'm2',
        stepNumber: 2,
        title: 'Set up your starter outline',
        durationMinutes: energyLevel === 'low' ? 6 : 10,
        category: 'draft',
        actionableTip: 'Create section headings or function stubs with # TODO notes.',
        deliverableCheck: 'An outline with clear TODOs.',
      },
      {
        id: 'm3',
        stepNumber: 3,
        title: 'Build just the first small piece',
        durationMinutes: energyLevel === 'low' ? 8 : 12,
        category: 'refine',
        actionableTip: 'Focus on one tiny part—rough drafts are totally fine.',
        deliverableCheck: 'First working section or paragraph.',
      },
    ],
  });

  // Open an assignment into the focused workspace
  const handleSelectAssignment = async (
    assignment: Assignment,
    forceRefresh = false
  ) => {
    setActiveAssignment(assignment);
    setWorkspaceTab('roadmap');

    if (!scaffolds[assignment.id] || forceRefresh) {
      setIsGeneratingScaffold(true);
      try {
        const res = await fetch('/api/scaffold/breakdown', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: assignment.title,
            description: assignment.description,
            category: assignment.category,
            courseName: assignment.courseName,
            language,
            energyLevel,
          }),
        });

        if (!res.ok) throw new Error('Scaffold request failed');
        const data: AssignmentScaffold = await res.json();
        data.assignmentId = assignment.id;
        setScaffolds((prev) => ({ ...prev, [assignment.id]: data }));
      } catch {
        setScaffolds((prev) => ({
          ...prev,
          [assignment.id]: buildFallbackScaffold(assignment),
        }));
      } finally {
        setIsGeneratingScaffold(false);
      }
    }
  };

  // Open Starter Base tab
  const handleOpenStarter = async (
    assignment: Assignment,
    forceRegenerate = false
  ) => {
    setWorkspaceTab('starter');
    if (!starterBases[assignment.id] || forceRegenerate) {
      setIsGeneratingStarter(true);
      try {
        const res = await fetch('/api/scaffold/starter-base', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: assignment.title,
            description: assignment.description,
            category: assignment.category,
          }),
        });
        if (!res.ok) throw new Error('Starter base request failed');
        const data: StarterBase = await res.json();
        setStarterBases((prev) => ({ ...prev, [assignment.id]: data }));
      } catch {
        const fallback: StarterBase = {
          language: assignment.category === 'code' ? 'python' : 'markdown',
          filename: assignment.category === 'code' ? 'solution.py' : 'notes.md',
          content:
            assignment.category === 'code'
              ? `# Starter Scaffold for ${assignment.title}\n\ndef solve():\n    # TODO 1: Implement first small step\n    pass\n\nif __name__ == '__main__':\n    solve()\n`
              : `# ${assignment.title}\n\n## 1. Core Thesis / Question\n<!-- Write 1 sentence here -->\n\n## 2. Main Arguments & Evidence\n\n## 3. Conclusion\n`,
          explanation:
            'A clean starter blueprint with TODO comments so you never face a blank screen.',
          starterTips: ['Fill TODO 1 first.', 'Keep it simple on your first draft.'],
        };
        setStarterBases((prev) => ({ ...prev, [assignment.id]: fallback }));
      } finally {
        setIsGeneratingStarter(false);
      }
    }
  };

  // Open 60-Second Digest tab
  const handleOpenDigest = async (assignment: Assignment) => {
    setWorkspaceTab('digest');
    if (!digests[assignment.id]) {
      setIsGeneratingDigest(true);
      try {
        const res = await fetch('/api/scaffold/digest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: assignment.title,
            rawText: assignment.description,
            type: 'assignment',
            language,
          }),
        });
        if (!res.ok) throw new Error('Digest failed');
        const data: DigestResult = await res.json();
        setDigests((prev) => ({ ...prev, [assignment.id]: data }));
      } catch {
        setDigests((prev) => ({
          ...prev,
          [assignment.id]: {
            oneSentenceSummary: `Bottom line: Focus on the core goal of ${assignment.title}.`,
            keyTakeaways: [
              'Check the required format and submission details.',
              'Start with the 2-minute Quick Win to build momentum.',
            ],
            actionItems: ['Read the prompt (3 min)', 'Complete Step 0 Quick Win (2 min)'],
            commonPitfalls: ['Trying to make the first draft perfect.'],
            estimatedReadSeconds: 30,
          },
        }));
      } finally {
        setIsGeneratingDigest(false);
      }
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const newAssignment: Assignment = {
      id: `custom-${Date.now()}`,
      courseId: 'custom',
      courseName: 'My Personal Notebook',
      title: quickInput.trim().slice(0, 60),
      description: quickInput.trim(),
      category: 'general',
    };

    setAssignments((prev) => [newAssignment, ...prev]);
    setQuickInput('');
    handleSelectAssignment(newAssignment);
  };

  const filteredAssignments = assignments.filter(
    (a) => selectedCourseId === 'all' || a.courseId === selectedCourseId
  );

  const activeScaffold = activeAssignment ? scaffolds[activeAssignment.id] : null;
  const activeStarterBase = activeAssignment ? starterBases[activeAssignment.id] : null;
  const activeDigest = activeAssignment ? digests[activeAssignment.id] : null;

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 text-stone-800 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-emerald-100 dark:selection:bg-emerald-950">
      {/* Persistent Top Bar */}
      <Navbar
        user={user}
        isLoggingIn={isLoggingIn}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onToggleTheme={() => setIsDark(!isDark)}
        isDark={isDark}
        hasActiveAssignment={!!activeAssignment}
        onBackToOverview={() => setActiveAssignment(null)}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        onLockWorkspace={() => setIsLocked(true)}
        language={language}
        onChangeLanguage={(lang) => setLanguage(lang)}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((v) => !v)}
      />

      {/* Auth Notice */}
      {authNotice && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 py-3.5 px-6">
          <div className="max-w-4xl mx-auto flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">{authNotice}</p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-normal">
                  Add your student email under Test Users in{' '}
                  <a
                    href="https://console.cloud.google.com/apis/credentials/consent?project=gen-lang-client-0376465458"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold inline-flex items-center gap-0.5"
                  >
                    <span>Google Cloud Console</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  .
                </p>
              </div>
            </div>
            <button
              onClick={() => setAuthNotice(null)}
              className="min-w-[48px] min-h-[48px] flex items-center justify-center text-stone-500 hover:text-stone-800 cursor-pointer"
              aria-label="Dismiss notice"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {!activeAssignment ? (
          /* ============================================================
             VIEW A: HOME / ZERO BLANK-SCREEN PARALYSIS
             ============================================================ */
          <div className="space-y-8">
            {/* Hero */}
            <div className="space-y-2.5">
              <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight text-stone-900 dark:text-white">
                Start small. Finish proud.
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Turn scary rubrics into a 2-minute Quick Win, bite-sized steps, and a private starter base—with 100% of the thinking in your hands.
              </p>
            </div>

            {/* 3 Clear Primary Entry Actions Above the Fold */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => quickInputRef.current?.focus()}
                className="min-h-[56px] p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-left flex items-center gap-3 shadow-xs transition-colors cursor-pointer"
              >
                <ClipboardPaste className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Paste Assignment Prompt</div>
                  <div className="text-[11px] text-emerald-100">Instant 2-min Quick Win</div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-stone-400 dark:hover:border-slate-600 text-left flex items-center gap-3 shadow-xs transition-colors cursor-pointer"
              >
                <GraduationCap className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <div className="text-xs font-bold text-stone-900 dark:text-white">
                    {user ? 'Classroom Connected' : 'Sync Google Classroom'}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400">
                    {isLoggingIn ? 'Connecting…' : 'Pull active coursework'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  sampleSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="min-h-[56px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-stone-400 dark:hover:border-slate-600 text-left flex items-center gap-3 shadow-xs transition-colors cursor-pointer"
              >
                <BookOpenCheck className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <div className="text-xs font-bold text-stone-900 dark:text-white">
                    Try a Sample Course
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400">
                    CS, Lit, Bio Lab & Math
                  </div>
                </div>
              </button>
            </div>

            {/* Instant Custom Prompt Bar */}
            <form onSubmit={handleQuickSubmit} className="space-y-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs focus-within:border-emerald-500 transition-colors">
                <input
                  ref={quickInputRef}
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Paste any homework question, essay prompt, or rubric here…"
                  className="flex-1 min-h-[48px] px-4 py-2 text-sm bg-transparent text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="min-h-[48px] px-3.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Detailed Form</span>
                  </button>
                  <button
                    type="submit"
                    disabled={!quickInput.trim()}
                    className="min-h-[48px] px-5 text-xs font-semibold text-white bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 rounded-xl transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    Start Quick Win
                  </button>
                </div>
              </div>
            </form>

            {/* Momentum Plant / Focus Garden */}
            <MomentumPlant
              completedSteps={completedStepsCount}
              liteMode={liteMode}
            />

            {/* Course Filter & Assignment Cards */}
            <div ref={sampleSectionRef} className="space-y-5 pt-2">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
                <span className="font-semibold text-stone-700 dark:text-slate-200">
                  Your Assignments & Sample Courses
                </span>
                <span>{filteredAssignments.length} ready</span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCourseId('all')}
                  className={`min-h-[48px] text-xs px-4 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCourseId === 'all'
                      ? 'bg-stone-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                      : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  All Courses
                </button>
                {courses.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCourseId(c.id)}
                    className={`min-h-[48px] text-xs px-4 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCourseId === c.id
                        ? 'bg-stone-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                        : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {c.name.split(':')[0]}
                  </button>
                ))}
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
                  <p className="text-sm text-stone-600 dark:text-slate-300">
                    No assignments in this course yet—paste a prompt above whenever you’re ready!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredAssignments.map((assignment) => (
                    <AssignmentCard
                      key={assignment.id}
                      assignment={assignment}
                      onSelectScaffold={(a) => handleSelectAssignment(a)}
                      onRequestDelete={(a) => setAssignmentToDelete(a)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ============================================================
             VIEW B: FOCUSED WORKSPACE (Consistent 4-Tab Navigation)
             ============================================================ */
          <div className="space-y-6">
            {/* Assignment Heading */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {activeAssignment.courseName}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-stone-900 dark:text-white">
                {activeAssignment.title}
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                {activeAssignment.description}
              </p>
            </div>

            {/* Momentum Plant stays visible for calm encouragement */}
            <MomentumPlant
              completedSteps={completedStepsCount}
              liteMode={liteMode}
            />

            {/* Consistent 4-Tab Navigation Bar (48px+ touch targets) */}
            <nav
              aria-label="Workspace tabs"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-stone-200/60 dark:bg-slate-900 p-1.5 rounded-2xl border border-stone-200 dark:border-slate-800"
            >
              <button
                onClick={() => setWorkspaceTab('roadmap')}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  workspaceTab === 'roadmap'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <ListTodo className="w-4 h-4 shrink-0" />
                <span>Roadmap</span>
              </button>

              <button
                onClick={() => handleOpenStarter(activeAssignment)}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  workspaceTab === 'starter'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <FileCode className="w-4 h-4 shrink-0" />
                <span>Starter Base</span>
              </button>

              <button
                onClick={() => handleOpenDigest(activeAssignment)}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  workspaceTab === 'digest'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span>60s Digest</span>
              </button>

              <button
                onClick={() => setIsTutorOpen(true)}
                className="min-h-[48px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Ask Coach</span>
              </button>
            </nav>

            {/* TAB 1: ROADMAP */}
            {workspaceTab === 'roadmap' &&
              (isGeneratingScaffold ? (
                <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-12 text-center text-xs text-stone-500 dark:text-slate-400">
                  Turning this into a calm 2-minute Quick Win and bite-sized steps…
                </div>
              ) : activeScaffold ? (
                <MicroTaskTracker
                  assignment={activeAssignment}
                  scaffold={activeScaffold}
                  energyLevel={energyLevel}
                  onEnergyChange={(level) => {
                    setEnergyLevel(level);
                  }}
                  onOpenTutorWithTask={(task) => {
                    setTutorActiveTask(task);
                    setIsTutorOpen(true);
                  }}
                  onGoToStarterBase={() => handleOpenStarter(activeAssignment)}
                  onProgressDelta={handleProgressDelta}
                  splitTaskTrigger={splitTaskTrigger}
                  liteMode={liteMode}
                />
              ) : null)}

            {/* TAB 2: STARTER BASE */}
            {workspaceTab === 'starter' && (
              <StarterBaseStudio
                assignment={activeAssignment}
                starterBase={activeStarterBase || null}
                isLoading={isGeneratingStarter}
                onRegenerate={() => handleOpenStarter(activeAssignment, true)}
                onAskTutorAboutCode={() => setIsTutorOpen(true)}
              />
            )}

            {/* TAB 3: 60s DIGEST */}
            {workspaceTab === 'digest' && (
              <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                      60-Second Digest
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-slate-400">
                      The bottom line without the wall of text.
                    </p>
                  </div>
                  {activeDigest && (
                    <button
                      onClick={() => {
                        const text = `${activeAssignment.title}\n\nBottom Line: ${activeDigest.oneSentenceSummary}\n\nKey Points:\n${activeDigest.keyTakeaways.map((t) => `• ${t}`).join('\n')}`;
                        navigator.clipboard.writeText(text);
                        setDigestCopied(true);
                        setTimeout(() => setDigestCopied(false), 2000);
                      }}
                      className="min-h-[48px] px-4 rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      {digestCopied ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{digestCopied ? 'Copied!' : 'Copy Digest'}</span>
                    </button>
                  )}
                </div>

                {isGeneratingDigest ? (
                  <div className="py-8 text-center text-xs text-stone-500 dark:text-slate-400">
                    Summarizing into a 60-second read…
                  </div>
                ) : activeDigest ? (
                  <div className="space-y-4 text-xs">
                    <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 rounded-xl space-y-1">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300 block">
                        Bottom Line
                      </span>
                      <p className="text-stone-700 dark:text-slate-200 leading-relaxed text-sm">
                        {activeDigest.oneSentenceSummary}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <span className="font-semibold text-stone-800 dark:text-slate-200 block">
                        Key Points You Can’t Miss
                      </span>
                      <ul className="space-y-1.5 text-stone-600 dark:text-slate-300">
                        {activeDigest.keyTakeaways.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {activeDigest.actionItems.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-slate-800">
                        <span className="font-semibold text-stone-800 dark:text-slate-200 block">
                          Quick Action Checklist
                        </span>
                        <ul className="space-y-1.5 text-stone-600 dark:text-slate-300">
                          {activeDigest.actionItems.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-emerald-600">→</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Persistent Floating Socratic Coach Trigger (same position across views) */}
      <button
        onClick={() => setIsTutorOpen(true)}
        className="fixed bottom-5 right-5 z-40 min-h-[48px] bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 text-white rounded-full shadow-lg px-5 py-3 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
      >
        <Sparkles className="w-4 h-4 text-emerald-400 dark:text-white" />
        <span>Ask Coach</span>
      </button>

      {/* Socratic Tutor Drawer */}
      <SocraticTutorDrawer
        isOpen={isTutorOpen}
        onClose={() => setIsTutorOpen(false)}
        assignment={activeAssignment}
        currentTask={tutorActiveTask}
        language={language}
      />

      {/* Custom Assignment Modal */}
      <CustomAssignmentModal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onSubmit={(newA) => {
          setAssignments((prev) => [newA, ...prev]);
          handleSelectAssignment(newA);
        }}
      />

      {/* Overwhelmed? 2-Min Reset Modal */}
      <OverwhelmResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        hasActiveTask={!!activeAssignment}
        activeTaskTitle={activeAssignment?.title}
        onSplitCurrentTask={() => setSplitTaskTrigger((n) => n + 1)}
        liteMode={liteMode}
      />

      {/* Shared-Device Quick Lock Overlay */}
      <QuickLockOverlay
        isLocked={isLocked}
        pin={lockPin}
        onSetPin={(newPin) => {
          setLockPin(newPin);
          localStorage.setItem('taskscaffold_pin', newPin);
        }}
        onUnlock={() => setIsLocked(false)}
      />

      {/* Mistake Prevention: Delete Assignment Confirmation */}
      <ConfirmDialog
        isOpen={!!assignmentToDelete}
        title="Remove this assignment?"
        message={`This will remove "${assignmentToDelete?.title}" from your current list.`}
        confirmLabel="Yes, remove"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (assignmentToDelete) {
            setAssignments((prev) =>
              prev.filter((a) => a.id !== assignmentToDelete.id)
            );
            if (activeAssignment?.id === assignmentToDelete.id) {
              setActiveAssignment(null);
            }
          }
          setAssignmentToDelete(null);
        }}
        onCancel={() => setAssignmentToDelete(null)}
      />

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-stone-200/60 dark:border-slate-800 py-6 text-center text-xs text-stone-400">
        TaskScaffold · Calm, Original, 100% Yours
      </footer>
    </div>
  );
}
