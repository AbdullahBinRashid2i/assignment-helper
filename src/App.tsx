/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  Sparkles,
  ArrowRight,
  Plus,
  ArrowLeft,
  AlertCircle,
  FileCode,
  ListTodo,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AssignmentCard } from './components/AssignmentCard';
import { MicroTaskTracker } from './components/MicroTaskTracker';
import { StarterBaseStudio } from './components/StarterBaseStudio';
import { SocraticTutorDrawer } from './components/SocraticTutorDrawer';
import { DigestModal } from './components/DigestModal';
import { CustomAssignmentModal } from './components/CustomAssignmentModal';
import { initAuth, googleSignIn, logout } from './services/auth';
import { fetchLiveCourses, fetchCourseWork, fetchAnnouncements } from './services/classroom';
import { MOCK_COURSES, MOCK_ASSIGNMENTS } from './data/mockCourses';
import {
  Course,
  Assignment,
  AssignmentScaffold,
  StarterBase,
  DigestResult,
  MicroTask,
} from './types';

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        document.documentElement.classList.contains('dark') ||
        window.matchMedia('(prefers-color-scheme: dark)').matches
      );
    }
    return false;
  });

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

  // Navigation: null = Overview list; Assignment = Focused workspace
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<'tasks' | 'starter' | 'digest'>('tasks');

  // Quick prompt input on home
  const [quickInput, setQuickInput] = useState('');

  // Scaffolding & Starter Caches
  const [scaffolds, setScaffolds] = useState<Record<string, AssignmentScaffold>>({});
  const [isGeneratingScaffold, setIsGeneratingScaffold] = useState(false);
  const [starterBases, setStarterBases] = useState<Record<string, StarterBase>>({});
  const [isGeneratingStarter, setIsGeneratingStarter] = useState(false);

  // Socratic Tutor Drawer State
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorActiveTask, setTutorActiveTask] = useState<MicroTask | null>(null);

  // 60-Second Digest Modal State
  const [digestModalOpen, setDigestModalOpen] = useState(false);
  const [digestTitle, setDigestTitle] = useState('');
  const [digestResult, setDigestResult] = useState<DigestResult | null>(null);
  const [isGeneratingDigest, setIsGeneratingDigest] = useState(false);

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
        } catch (err: any) {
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

  // Open an assignment into the focused workspace
  const handleSelectAssignment = async (assignment: Assignment) => {
    setActiveAssignment(assignment);
    setWorkspaceTab('tasks');

    if (!scaffolds[assignment.id]) {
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
          }),
        });

        if (!res.ok) throw new Error('Scaffold request failed');
        const data: AssignmentScaffold = await res.json();
        data.assignmentId = assignment.id;
        setScaffolds((prev) => ({ ...prev, [assignment.id]: data }));
      } catch (err) {
        // Fallback scaffold
        const fallback: AssignmentScaffold = {
          assignmentId: assignment.id,
          title: assignment.title,
          plainReframing: `Focus on the first small step of ${assignment.title}.`,
          encouragement: 'Momentum starts with the very first 3 minutes.',
          estimatedTotalMinutes: 35,
          quickWin: {
            title: 'Create project file and copy prompt',
            durationMinutes: 2,
            instruction: 'Open your editor or notebook, create the document, and paste the primary question at the top.',
            whyItMatters: 'Removes the blank page immediately.',
          },
          microTasks: [
            {
              id: 'm1',
              stepNumber: 1,
              title: 'Identify core deliverables',
              durationMinutes: 8,
              category: 'setup',
              actionableTip: 'Jot down 2-3 specific things your submission must include.',
              deliverableCheck: 'A short bullet list of requirements.',
            },
            {
              id: 'm2',
              stepNumber: 2,
              title: 'Draft starter structure',
              durationMinutes: 10,
              category: 'draft',
              actionableTip: 'Outline your sections or create function headers with comments.',
              deliverableCheck: 'Document outline with TODOs.',
            },
            {
              id: 'm3',
              stepNumber: 3,
              title: 'Complete first section',
              durationMinutes: 15,
              category: 'refine',
              actionableTip: 'Focus on one specific sub-problem without worrying about perfection.',
              deliverableCheck: 'First working section or draft.',
            },
          ],
        };
        setScaffolds((prev) => ({ ...prev, [assignment.id]: fallback }));
      } finally {
        setIsGeneratingScaffold(false);
      }
    }
  };

  // Open Starter Studio
  const handleOpenStarter = async (assignment: Assignment) => {
    if (!starterBases[assignment.id]) {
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
      } catch (err) {
        const fallback: StarterBase = {
          language: assignment.category === 'code' ? 'python' : 'markdown',
          filename: assignment.category === 'code' ? 'solution.py' : 'notes.md',
          content:
            assignment.category === 'code'
              ? `# Starter Scaffold for ${assignment.title}\n\ndef solve():\n    # TODO 1: Implement first step\n    pass\n\nif __name__ == '__main__':\n    solve()\n`
              : `# ${assignment.title}\n\n## 1. Core Thesis / Question\n<!-- Write 1 sentence here -->\n\n## 2. Main Arguments & Evidence\n\n## 3. Conclusion\n`,
          explanation: 'A clean starter blueprint with TODO comments so you never face a blank screen.',
          starterTips: ['Fill TODO 1 first.', 'Keep it simple on your first draft.'],
        };
        setStarterBases((prev) => ({ ...prev, [assignment.id]: fallback }));
      } finally {
        setIsGeneratingStarter(false);
      }
    }
    setWorkspaceTab('starter');
  };

  // Open 60-Second Digest
  const handleOpenDigest = async (assignment: Assignment) => {
    setDigestTitle(assignment.title);
    setDigestResult(null);
    setDigestModalOpen(true);
    setIsGeneratingDigest(true);

    try {
      const res = await fetch('/api/scaffold/digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: assignment.title,
          rawText: assignment.description,
          type: 'assignment',
        }),
      });
      if (!res.ok) throw new Error('Digest failed');
      const data: DigestResult = await res.json();
      setDigestResult(data);
    } catch {
      setDigestResult({
        oneSentenceSummary: `Key takeaway: Understand the main goals of ${assignment.title}.`,
        keyTakeaways: [
          'Carefully check the instructions and required format.',
          'Start with the easiest requirement to build momentum.',
        ],
        actionItems: ['Read the prompt (3 min)', 'Complete the Quick Win (2 min)'],
        commonPitfalls: ['Waiting until the last night to start.'],
        estimatedReadSeconds: 30,
      });
    } finally {
      setIsGeneratingDigest(false);
    }
  };

  // Quick submit from home input
  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const newAssignment: Assignment = {
      id: `custom-${Date.now()}`,
      courseId: 'custom',
      courseName: 'My Assignment',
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

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 text-stone-800 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-emerald-100 dark:selection:bg-emerald-950">
      
      {/* Minimal Top Bar */}
      <Navbar
        user={user}
        isLoggingIn={isLoggingIn}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onToggleTheme={() => setIsDark(!isDark)}
        isDark={isDark}
        onOpenCustomModal={() => setCustomModalOpen(true)}
        hasActiveAssignment={!!activeAssignment}
        onBackToOverview={() => setActiveAssignment(null)}
      />

      {/* Auth Notice (Quiet, dismissible with direct fix instructions) */}
      {authNotice && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 py-3.5 px-6">
          <div className="max-w-3xl mx-auto flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">{authNotice}</p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-normal">
                  How to allow your student email: Open{' '}
                  <a
                    href="https://console.cloud.google.com/apis/credentials/consent?project=gen-lang-client-0376465458"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold hover:text-amber-900 dark:hover:text-white inline-flex items-center gap-0.5"
                  >
                    <span>Google Cloud Console</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  , scroll down to <strong>Test Users</strong>, click <strong>+ Add Users</strong>, enter your email (e.g. <code>2622-4cs-031@agu.edu.pk</code>), and click Save.
                </p>
              </div>
            </div>
            <button
              onClick={() => setAuthNotice(null)}
              className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer shrink-0 p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12">
        
        {/* ============================================================
            VIEW A: OVERVIEW / ASSIGNMENT SELECTOR (Clean & Spacious)
           ============================================================ */}
        {!activeAssignment ? (
          <div className="space-y-12">
            
            {/* Hero / Serene Welcoming */}
            <div className="space-y-3 pt-4">
              <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight text-stone-900 dark:text-white">
                Defeat blank page paralysis.
              </h1>
              <p className="text-base text-stone-500 dark:text-slate-400 leading-relaxed max-w-xl">
                Break daunting homework into 5-minute steps, get instant starter code, and start with a 2-minute quick win.
              </p>
            </div>

            {/* Clean Quick Input */}
            <form onSubmit={handleQuickSubmit} className="space-y-2">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs focus-within:border-stone-400 dark:focus-within:border-slate-600 transition-colors">
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Paste a homework question or assignment prompt..."
                  className="flex-1 px-4 py-2 text-sm bg-transparent text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!quickInput.trim()}
                  className="px-4 py-2 text-xs font-medium text-white bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 rounded-xl transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  Break Down
                </button>
              </div>
            </form>

            {/* Course Filter Tabs */}
            <div className="space-y-6 pt-4">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
                <span>Select an assignment below</span>
                <span>{assignments.length} available</span>
              </div>

              {/* Minimal Course Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCourseId('all')}
                  className={`text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCourseId === 'all'
                      ? 'bg-stone-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                      : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  All
                </button>
                {courses.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCourseId(c.id)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCourseId === c.id
                        ? 'bg-stone-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                        : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {c.name.split(':')[0]}
                  </button>
                ))}
              </div>

              {/* Assignment Cards Grid (Clean, generous spacing) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredAssignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    onSelectScaffold={handleSelectAssignment}
                  />
                ))}
              </div>
            </div>

          </div>
        ) : (
          /* ============================================================
             VIEW B: FOCUSED WORKSPACE (One Assignment at a Time)
             ============================================================ */
          <div className="space-y-8">
            
            {/* Assignment Heading */}
            <div className="space-y-2">
              <div className="text-xs text-stone-500 dark:text-slate-400">
                {activeAssignment.courseName}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-stone-900 dark:text-white">
                {activeAssignment.title}
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                {activeAssignment.description}
              </p>
            </div>

            {/* Minimal Sub-Navigation Tabs */}
            <div className="flex items-center gap-6 border-b border-stone-200/60 dark:border-slate-800 text-xs font-medium">
              <button
                onClick={() => setWorkspaceTab('tasks')}
                className={`pb-3 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  workspaceTab === 'tasks'
                    ? 'border-b-2 border-stone-900 dark:border-white text-stone-900 dark:text-white'
                    : 'text-stone-400 hover:text-stone-700 dark:hover:text-slate-200'
                }`}
              >
                <ListTodo className="w-3.5 h-3.5" />
                <span>Micro-Tasks</span>
              </button>

              <button
                onClick={() => handleOpenStarter(activeAssignment)}
                className={`pb-3 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  workspaceTab === 'starter'
                    ? 'border-b-2 border-stone-900 dark:border-white text-stone-900 dark:text-white'
                    : 'text-stone-400 hover:text-stone-700 dark:hover:text-slate-200'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Starter Base</span>
              </button>

              <button
                onClick={() => handleOpenDigest(activeAssignment)}
                className="pb-3 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 ml-auto"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>60s Digest</span>
              </button>
            </div>

            {/* TAB CONTENT */}
            {workspaceTab === 'tasks' && (
              isGeneratingScaffold ? (
                <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-12 text-center text-xs text-stone-500 dark:text-slate-400">
                  Breaking down assignment into bite-sized steps...
                </div>
              ) : activeScaffold ? (
                <MicroTaskTracker
                  assignment={activeAssignment}
                  scaffold={activeScaffold}
                  onOpenTutorWithTask={(task) => {
                    setTutorActiveTask(task);
                    setIsTutorOpen(true);
                  }}
                />
              ) : null
            )}

            {workspaceTab === 'starter' && (
              <StarterBaseStudio
                assignment={activeAssignment}
                starterBase={activeStarterBase || null}
                isLoading={isGeneratingStarter}
                onRegenerate={() => handleOpenStarter(activeAssignment)}
                onAskTutorAboutCode={() => setIsTutorOpen(true)}
              />
            )}

          </div>
        )}

      </main>

      {/* Floating Socratic Coach Trigger */}
      <button
        onClick={() => setIsTutorOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 text-white rounded-full shadow-md px-4 py-3 text-xs font-medium flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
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
      />

      {/* 60-Second Digest Modal */}
      <DigestModal
        isOpen={digestModalOpen}
        onClose={() => setDigestModalOpen(false)}
        title={digestTitle}
        digest={digestResult}
        isLoading={isGeneratingDigest}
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

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-stone-200/60 dark:border-slate-800 py-6 text-center text-xs text-stone-400">
        TaskScaffold · Empathetic Academic Companion
      </footer>

    </div>
  );
}
