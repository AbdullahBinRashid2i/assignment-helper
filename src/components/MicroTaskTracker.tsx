import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AssignmentScaffold, MicroTask, Assignment } from '../types';

interface MicroTaskTrackerProps {
  assignment: Assignment;
  scaffold: AssignmentScaffold;
  onOpenTutorWithTask: (task: MicroTask) => void;
}

export const MicroTaskTracker: React.FC<MicroTaskTrackerProps> = ({
  assignment,
  scaffold,
  onOpenTutorWithTask,
}) => {
  const [tasks, setTasks] = useState<MicroTask[]>(scaffold.microTasks);
  const [quickWinDone, setQuickWinDone] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Focus timer
  const [timerSeconds, setTimerSeconds] = useState(scaffold.quickWin.durationMinutes * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeTaskLabel, setActiveTaskLabel] = useState(`Quick Win`);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTasks(scaffold.microTasks);
    setQuickWinDone(false);
    setTimerSeconds(scaffold.quickWin.durationMinutes * 60);
    setActiveTaskLabel('Quick Win');
    setIsTimerRunning(false);
  }, [scaffold]);

  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current as NodeJS.Timeout);
            setIsTimerRunning(false);
            confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning]);

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const next = !t.completed;
          if (next) {
            confetti({ particleCount: 35, spread: 50 });
          }
          return { ...t, completed: next };
        }
        return t;
      })
    );
  };

  const startTimer = (seconds: number, label: string) => {
    setTimerSeconds(seconds);
    setActiveTaskLabel(label);
    setIsTimerRunning(true);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const completed = tasks.filter((t) => t.completed).length + (quickWinDone ? 1 : 0);
  const total = tasks.length + 1;

  return (
    <div className="space-y-8">
      
      {/* 1. Quick Win Box — Simple, calm, focused */}
      <div className="bg-white dark:bg-slate-800/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Step 0 · Quick Win (Under 3 min)
          </span>

          {/* Simple timer display */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold tabular-nums text-stone-700 dark:text-slate-300">
              {formatTimer(timerSeconds)}
            </span>
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="p-1.5 rounded-lg bg-stone-100 dark:bg-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-200 dark:hover:bg-slate-600 transition-colors cursor-pointer"
              title={isTimerRunning ? 'Pause' : 'Start'}
            >
              {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(scaffold.quickWin.durationMinutes * 60);
              }}
              className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-start justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-lg font-semibold text-stone-900 dark:text-white">
              {scaffold.quickWin.title}
            </h3>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {scaffold.quickWin.instruction}
            </p>
          </div>

          <button
            onClick={() => {
              const next = !quickWinDone;
              setQuickWinDone(next);
              if (next) confetti({ particleCount: 30, spread: 50 });
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
              quickWinDone
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-stone-300 hover:text-emerald-600 dark:text-slate-600'
            }`}
          >
            {quickWinDone ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
          </button>
        </div>
      </div>

      {/* 2. Micro-Tasks Sequence */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 pb-2 border-b border-stone-200/60 dark:border-slate-800">
          <span>Micro-tasks ({completed} of {total} completed)</span>
          <span>~{scaffold.estimatedTotalMinutes} min total</span>
        </div>

        <div className="space-y-3">
          {tasks.map((task) => {
            const isExpanded = expandedTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`bg-white dark:bg-slate-800/80 border rounded-xl p-5 transition-all ${
                  task.completed
                    ? 'border-stone-200/50 dark:border-slate-800 opacity-60'
                    : 'border-stone-200/80 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 flex-1">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`mt-0.5 p-0.5 transition-colors cursor-pointer ${
                        task.completed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-stone-300 hover:text-emerald-600 dark:text-slate-600'
                      }`}
                    >
                      {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </button>

                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-medium ${
                            task.completed
                              ? 'line-through text-stone-400 dark:text-slate-500'
                              : 'text-stone-900 dark:text-white'
                          }`}
                        >
                          {task.stepNumber}. {task.title}
                        </span>
                        <span className="text-xs text-stone-400 tabular-nums">
                          · {task.durationMinutes}m
                        </span>
                      </div>

                      {/* Expandable tip to prevent clutter */}
                      {isExpanded ? (
                        <div className="pt-2 text-xs text-stone-600 dark:text-slate-300 space-y-1.5">
                          <p className="leading-relaxed">{task.actionableTip}</p>
                          <p className="text-stone-400">
                            Deliverable: {task.deliverableCheck}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        setExpandedTaskId(isExpanded ? null : task.id)
                      }
                      className="text-xs text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 px-2 py-1 rounded transition-colors cursor-pointer"
                    >
                      {isExpanded ? 'Less' : 'Details'}
                    </button>

                    <button
                      onClick={() => onOpenTutorWithTask(task)}
                      className="text-xs text-stone-500 hover:text-emerald-600 dark:text-slate-400 px-2 py-1 rounded transition-colors cursor-pointer"
                    >
                      Hint
                    </button>

                    <button
                      onClick={() =>
                        startTimer(
                          task.durationMinutes * 60,
                          `Step ${task.stepNumber}`
                        )
                      }
                      className="text-xs font-medium text-stone-600 dark:text-slate-300 bg-stone-100 dark:bg-slate-700/80 hover:bg-stone-200 dark:hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {task.durationMinutes}m
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
