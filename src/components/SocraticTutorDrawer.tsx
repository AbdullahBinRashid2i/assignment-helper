import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Sparkles } from 'lucide-react';
import { ChatMessage, Assignment, MicroTask } from '../types';

interface SocraticTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  assignment?: Assignment | null;
  currentTask?: MicroTask | null;
}

export const SocraticTutorDrawer: React.FC<SocraticTutorDrawerProps> = ({
  isOpen,
  onClose,
  assignment,
  currentTask,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hi there. I'm your Socratic coach.

I won't write answers or essays for you, but I'll help you break down tricky concepts, debug code, or brainstorm ideas step-by-step.

What part feels intimidating right now?`,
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
            content: `You're on Step ${currentTask.stepNumber}: "${currentTask.title}".
How would you like to get started on this?`,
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
            "Take a gentle breath. Let's look at one tiny piece of the problem at a time. What's the very first requirement?",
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
      className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-white dark:bg-slate-900 border-l border-stone-200 dark:border-slate-800 shadow-xl flex flex-col transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-stone-900 dark:text-white">
            Socratic Coach
          </h3>
          <p className="text-[11px] text-stone-400">
            Guided hints · Anti-plagiarism
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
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
            Thinking of a hint...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Minimal nudges */}
      <div className="px-4 py-2 border-t border-stone-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar">
        {nudges.map((n, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(n)}
            className="text-[11px] whitespace-nowrap bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 px-2.5 py-1 rounded-md text-stone-600 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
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
            placeholder="Ask a question..."
            className="flex-1 bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2 bg-stone-900 dark:bg-emerald-600 text-white rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
