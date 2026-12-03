import React, { useState, useRef, useEffect } from 'react';
import { Send, X, ShieldCheck, Lock } from 'lucide-react';
import { ChatMessage, Assignment, MicroTask, LanguageMode } from '../types';

interface SocraticTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  assignment?: Assignment | null;
  currentTask?: MicroTask | null;
  language?: LanguageMode;
}

export const SocraticTutorDrawer: React.FC<SocraticTutorDrawerProps> = ({
  isOpen,
  onClose,
  assignment,
  currentTask,
  language = 'en',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hey! I'm your study coach.

We'll figure this out together one small step at a time—no stress, no judgment. What part feels confusing or stuck right now?`,
      timestamp: Date.now(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (currentTask && isOpen) {
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.content.includes(currentTask.title)) return prev;
        return [
          ...prev,
          {
            id: `task-nudge-${Date.now()}`,
            role: 'assistant',
            content: `Looks like you're on Step ${currentTask.stepNumber}: "${currentTask.title}".
Want a quick analogy or a tiny 2-minute hint to kick it off?`,
            timestamp: Date.now(),
          },
        ];
      });
    }
  }, [currentTask, isOpen]);

  const handleSendMessage = async (text?: string) => {
    const toSend = text || inputValue.trim();
    if (!toSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: toSend,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          assignmentContext: assignment
            ? {
                title: assignment.title,
                category: assignment.category,
                description: assignment.description,
              }
            : null,
          currentTask: currentTask
            ? {
                stepNumber: currentTask.stepNumber,
                title: currentTask.title,
                tip: currentTask.actionableTip,
              }
            : null,
          language,
        }),
      });

      if (!response.ok) throw new Error('Coach unavailable');
      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.content,
          timestamp: Date.now(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            "Take a quick breath—let's look at just one tiny piece. What's the very first thing you already know about this question?",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const nudges = [
    'Break this into smaller steps',
    'Explain this with an analogy',
    'How do I test this?',
    'Review my thesis idea',
  ];

  return (
    <div
      className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[430px] bg-white dark:bg-slate-900 border-l border-stone-200 dark:border-slate-800 shadow-xl flex flex-col transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm text-stone-900 dark:text-white">
              Socratic Study Coach
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] text-stone-500 dark:text-slate-400 bg-stone-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              <Lock className="w-2.5 h-2.5" />
              <span>Private</span>
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400">
            Friendly hints · Never writes answers for you
          </p>
        </div>
        <button
          onClick={onClose}
          className="min-w-[48px] min-h-[48px] flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close coach"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Supportive Anti-Plagiarism Boundary Notice (Coral reserved for integrity/safety) */}
      <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/30 border-b border-rose-200/70 dark:border-rose-900/50 flex items-start gap-2 text-[11px] text-rose-800 dark:text-rose-200 leading-relaxed">
        <ShieldCheck className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
        <span>
          TaskScaffold supports your thinking—it never writes answers for you, keeping your work 100% original.
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  isUser
                    ? 'bg-stone-900 text-white dark:bg-emerald-600'
                    : 'bg-stone-100 dark:bg-slate-800 text-stone-800 dark:text-slate-100'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="text-stone-400 text-xs italic">
            Thinking of a helpful nudge…
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 48px+ Quick Nudge Chips */}
      <div className="px-4 py-2.5 border-t border-stone-100 dark:border-slate-800 flex gap-2 overflow-x-auto no-scrollbar">
        {nudges.map((n, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(n)}
            className="min-h-[48px] text-xs whitespace-nowrap bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 px-3.5 rounded-xl text-stone-700 dark:text-slate-200 font-medium transition-colors shrink-0 cursor-pointer"
          >
            {n}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-stone-200 dark:border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask what's confusing you…"
            className="flex-1 min-h-[48px] bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="min-h-[48px] min-w-[48px] px-4 bg-stone-900 dark:bg-emerald-600 text-white rounded-xl transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
