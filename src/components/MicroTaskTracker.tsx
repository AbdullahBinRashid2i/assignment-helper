import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileCode,
  BatteryLow,
  Zap,
  CheckCheck,
} from 'lucide-react';
import { AssignmentScaffold, MicroTask, Assignment, EnergyLevel } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface MicroTaskTrackerProps {
  assignment: Assignment;
  scaffold: AssignmentScaffold;
  energyLevel: EnergyLevel;
  onEnergyChange: (level: EnergyLevel) => void;
  onOpenTutorWithTask: (task: MicroTask) => void;
  onGoToStarterBase: () => void;
  onProgressDelta: (delta: number) => void;
  splitTaskTrigger?: number;
  liteMode?: boolean;
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch {
    // Ignore audio errors if blocked by browser
  }
}

export const MicroTaskTracker: React.FC<MicroTaskTrackerProps> = ({
  scaffold,
  energyLevel,
  onEnergyChange,
  onOpenTutorWithTask,
  onGoToStarterBase,
  onProgressDelta,
  splitTaskTrigger = 0,
  liteMode = false,
}) => {
  const [tasks, setTasks] = useState<MicroTask[]>(scaffold.microTasks);
  const [quickWinDone, setQuickWinDone] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Focus Sprint Timer (5 / 10 / 15 min)
  const [totalTimerSeconds, setTotalTimerSeconds] = useState(
    scaffold.quickWin.durationMinutes * 60
  );
  const [timerSeconds, setTimerSeconds] = useState(
    scaffold.quickWin.durationMinutes * 60
  );
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeTaskLabel, setActiveTaskLabel] = useState('Quick Win');
  const [confirmResetTimerOpen, setConfirmResetTimerOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setTasks(scaffold.microTasks);
    setQuickWinDone(false);
    const secs = scaffold.quickWin.durationMinutes * 60;
    setTotalTimerSeconds(secs);
    setTimerSeconds(secs);
    setActiveTaskLabel('Quick Win');
    setIsTimerRunning(false);
    setFeedbackToast(null);
  }, [scaffold]);

  // Split first incomplete task into a 2-min tiny step when triggered from 2-Min Reset
  useEffect(() => {
    if (splitTaskTrigger > 0) {
      setTasks((prev) => {
        const idx = prev.findIndex((t) => !t.completed);
        if (idx === -1) return prev;
        const target = prev[idx];
        const tinyStep: MicroTask = {
          id: `${target.id}-tiny-${Date.now()}`,
          stepNumber: target.stepNumber,
          title: `2-Min Tiny Start: ${target.title}`,
          durationMinutes: 2,
          category: 'setup',
          actionableTip:
            'Just open the file or write 2 bullet points—stop after 2 minutes if you want.',
          deliverableCheck: 'One tiny line or note written down.',
          completed: false,
        };
        const updated = [...prev];
        updated.splice(idx, 0, tinyStep);
        return updated.map((t, i) => ({ ...t, stepNumber: i + 1 }));
      });
      setFeedbackToast('Split into a gentle 2-minute step. Zero pressure.');
    }
  }, [splitTaskTrigger]);

  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setIsTimerRunning(false);
            if (!liteMode) {
              playGentleChime();
              confetti({ particleCount: 25, spread: 55, origin: { y: 0.8 } });
            }
            setFeedbackToast(
              `Sprint complete (${activeTaskLabel})! Take a breath or check off your step.`
            );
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
  }, [isTimerRunning, activeTaskLabel, liteMode]);

  const showWarmFeedback = (msg: string) => {
    setFeedbackToast(msg);
  };

  const toggleQuickWin = () => {
    const next = !quickWinDone;
    setQuickWinDone(next);
    onProgressDelta(next ? 1 : -1);
    if (next) {
      if (!liteMode) confetti({ particleCount: 30, spread: 50 });
      showWarmFeedback("Saved. Quick Win done — you've officially started!");
    }
  };

  const toggleTask = (taskId: string, stepNumber: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const next = !t.completed;
          onProgressDelta(next ? 1 : -1);
          if (next) {
            if (!liteMode) confetti({ particleCount: 30, spread: 50 });
            showWarmFeedback(`Saved. Step ${stepNumber} done — nice momentum!`);
          }
          return { ...t, completed: next };
        }
        return t;
      })
    );
  };

  const startSprint = (minutes: number, label: string) => {
    const secs = minutes * 60;
    setTotalTimerSeconds(secs);
    setTimerSeconds(secs);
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
  const progressPercent = Math.round((completed / total) * 100);

  // SVG Ring math
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const timerRatio = totalTimerSeconds > 0 ? timerSeconds / totalTimerSeconds : 0;
  const ringOffset = ringCircumference * (1 - timerRatio);

  const energyValue = energyLevel === 'low' ? 0 : energyLevel === 'balanced' ? 1 : 2;

  return (
    <div className="space-y-6">
      {/* Warm Feedback Toast */}
      {feedbackToast && (
        <div
          role="status"
          className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 rounded-2xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{feedbackToast}</span>
          </div>
          <button
            onClick={() => setFeedbackToast(null)}
            className="min-w-[48px] min-h-[48px] -my-2 -mr-2 flex items-center justify-center text-emerald-700 dark:text-emerald-300 hover:underline text-xs cursor-pointer"
          >
            Got it
          </button>
        </div>
      )}

      {/* Plain-English Reframing */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
          In Plain English
        </span>
        <p className="text-sm text-stone-700 dark:text-slate-200 leading-relaxed">
          {scaffold.plainReframing}
        </p>
        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
          {scaffold.encouragement}
        </p>
      </div>

      {/* Step 0: Start Your 2-Min Quick Win (Highlighted at the top) */}
      <div className="bg-emerald-50/70 dark:bg-emerald-950/25 border-2 border-emerald-300 dark:border-emerald-800/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <Sparkles className="w-4 h-4" />
            <span>Step 0: Start Your 2-Min Quick Win</span>
          </span>

          <button
            onClick={toggleQuickWin}
            className={`min-h-[48px] px-4 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              quickWinDone
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
            }`}
          >
            {quickWinDone ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Quick Win Done!</span>
              </>
            ) : (
              <>
                <Circle className="w-5 h-5" />
                <span>Mark 2-Min Win Done</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white">
            {scaffold.quickWin.title}
          </h3>
          <p className="text-sm text-stone-700 dark:text-slate-200 leading-relaxed">
            {scaffold.quickWin.instruction}
          </p>
        </div>
      </div>

      {/* Calm Focus Sprint Timer + Energy Slider */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Focus Sprint Timer with Calm SVG Ring */}
        <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-stone-200 dark:text-slate-800"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className={`text-emerald-600 dark:text-emerald-400 ${
                    liteMode ? '' : 'transition-all duration-700'
                  }`}
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold tabular-nums text-stone-800 dark:text-slate-100">
                {formatTimer(timerSeconds)}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-stone-900 dark:text-white">
                Focus Sprint · {activeTaskLabel}
              </p>
              <div className="flex items-center gap-1.5">
                {[5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => startSprint(mins, `${mins}m Sprint`)}
                    className="min-h-[48px] min-w-[48px] px-2.5 rounded-xl text-xs font-medium bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="min-h-[48px] min-w-[48px] px-3 rounded-xl bg-stone-900 dark:bg-emerald-600 text-white hover:bg-stone-800 dark:hover:bg-emerald-500 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start</span>
                </>
              )}
            </button>
            <button
              onClick={() => {
                if (isTimerRunning || timerSeconds !== totalTimerSeconds) {
                  setConfirmResetTimerOpen(true);
                }
              }}
              className="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border border-stone-200 dark:border-slate-700 text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-white flex items-center justify-center gap-1 text-xs cursor-pointer"
              title="Reset sprint timer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Energy / Sprint Slider (Left-to-Right: Low -> High) */}
        <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-center space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-800 dark:text-slate-200 flex items-center gap-1.5">
              <BatteryLow className="w-4 h-4 text-emerald-600" />
              <span>Energy & Step Pacing</span>
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              <span>
                {energyLevel === 'low'
                  ? 'Tiny steps (5m)'
                  : energyLevel === 'balanced'
                  ? 'Balanced (5–15m)'
                  : 'Ready to focus (15m)'}
              </span>
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={2}
            step={1}
            value={energyValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              onEnergyChange(v === 0 ? 'low' : v === 1 ? 'balanced' : 'focus');
            }}
            aria-label="Energy and sprint pacing slider"
            className="w-full h-3 bg-stone-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />

          <div className="flex justify-between text-[11px] text-stone-500 dark:text-slate-400">
            <span>Low energy: tiny steps</span>
            <span>Ready to focus</span>
          </div>
        </div>
      </div>

      {/* Micro-Tasks Sequence (Left-to-Right Progress) */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-600 dark:text-slate-300">
            <span className="font-semibold">
              Micro-Tasks ({completed} of {total} done)
            </span>
            <span>~{scaffold.estimatedTotalMinutes} min total</span>
          </div>
          <div className="h-2.5 w-full bg-stone-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full bg-emerald-600 dark:bg-emerald-500 rounded-full ${
                liteMode ? '' : 'transition-all duration-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {tasks.map((task) => {
            const isExpanded = expandedTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`bg-white dark:bg-slate-900/90 border rounded-2xl p-4 sm:p-5 shadow-xs transition-all ${
                  task.completed
                    ? 'border-stone-200/60 dark:border-slate-800/70 opacity-70'
                    : 'border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => toggleTask(task.id, task.stepNumber)}
                      className={`min-w-[48px] min-h-[48px] -ml-2 -mt-2 flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 ${
                        task.completed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-stone-400 hover:text-emerald-600 dark:text-slate-500'
                      }`}
                      aria-label={`Mark step ${task.stepNumber} complete`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <Circle className="w-6 h-6" />
                      )}
                    </button>

                    <div className="space-y-2 flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            task.completed
                              ? 'line-through text-stone-400 dark:text-slate-500'
                              : 'text-stone-900 dark:text-white'
                          }`}
                        >
                          {task.stepNumber}. {task.title}
                        </span>
                        <span className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                          · {task.durationMinutes}m
                        </span>
                      </div>

                      {/* Concrete Deliverable Check Badge */}
                      <div className="inline-flex items-center gap-1.5 text-[11px] bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 px-2.5 py-1 rounded-lg">
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Deliverable check: {task.deliverableCheck}</span>
                      </div>

                      {/* Collapsed by default */}
                      {isExpanded && (
                        <div className="pt-2 text-xs text-stone-600 dark:text-slate-300 bg-stone-50 dark:bg-slate-800/60 rounded-xl p-3 leading-relaxed">
                          {task.actionableTip}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 48px+ Action Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() =>
                        setExpandedTaskId(isExpanded ? null : task.id)
                      }
                      className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-medium text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide' : 'Details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      onClick={() => onOpenTutorWithTask(task)}
                      className="min-h-[48px] px-3 rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                    >
                      Ask Coach
                    </button>

                    <button
                      onClick={() =>
                        startSprint(
                          task.durationMinutes,
                          `Step ${task.stepNumber}`
                        )
                      }
                      className="min-h-[48px] px-3 rounded-xl bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 text-xs font-semibold text-stone-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      Start {task.durationMinutes}m
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Consistent Left-to-Right Flow: Step 0 -> Micro-Tasks -> Starter Base -> Final Check */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-stone-900 dark:text-white">
            Next in your flow: Starter Base & Final Check
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Grab your private starter skeleton with # TODO markers whenever you’re ready to build.
          </p>
        </div>
        <button
          onClick={onGoToStarterBase}
          className="min-h-[48px] px-5 rounded-xl bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <FileCode className="w-4 h-4" />
          <span>Open Starter Base</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmResetTimerOpen}
        title="Reset sprint timer?"
        message="This will clear your current sprint countdown back to the start."
        confirmLabel="Reset timer"
        cancelLabel="Keep running"
        onConfirm={() => {
          setIsTimerRunning(false);
          setTimerSeconds(totalTimerSeconds);
          setConfirmResetTimerOpen(false);
        }}
        onCancel={() => setConfirmResetTimerOpen(false)}
      />
    </div>
  );
};
