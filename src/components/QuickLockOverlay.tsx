import React, { useState } from 'react';
import { Lock, Unlock, ShieldCheck } from 'lucide-react';

interface QuickLockOverlayProps {
  isLocked: boolean;
  pin: string;
  onSetPin: (newPin: string) => void;
  onUnlock: () => void;
}

export const QuickLockOverlay: React.FC<QuickLockOverlayProps> = ({
  isLocked,
  pin,
  onSetPin,
  onUnlock,
}) => {
  const [enteredPin, setEnteredPin] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [error, setError] = useState('');
  const [showPinSetup, setShowPinSetup] = useState(false);

  if (!isLocked) return null;

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || enteredPin === pin) {
      setEnteredPin('');
      setError('');
      onUnlock();
    } else {
      setError('PIN did not match. Try again.');
      setEnteredPin('');
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPinInput)) {
      setError('Enter exactly 4 digits.');
      return;
    }
    onSetPin(newPinInput);
    setNewPinInput('');
    setShowPinSetup(false);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-100/95 dark:bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Privacy Lock Screen"
    >
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-bold font-display text-stone-900 dark:text-white">
            Workspace Hidden
          </h2>
          <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
            Your assignment drafts and coach chat are tucked away safely for shared-device privacy.
          </p>
        </div>

        {showPinSetup ? (
          <form onSubmit={handleSavePin} className="space-y-3 text-left">
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300">
              Set optional 4-digit PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPinInput}
              onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full min-h-[48px] text-center tracking-[0.5em] font-mono text-base bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowPinSetup(false);
                  setError('');
                }}
                className="flex-1 min-h-[48px] rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-medium text-stone-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                Save PIN
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleUnlockSubmit} className="space-y-3">
            {pin ? (
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-digit PIN"
                className="w-full min-h-[48px] text-center tracking-[0.4em] font-mono text-base bg-stone-50 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl px-4 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            ) : null}

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-stone-900 dark:bg-emerald-600 hover:bg-stone-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock My Workspace</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPinSetup(true);
                setError('');
              }}
              className="w-full min-h-[48px] rounded-xl text-xs text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{pin ? 'Change 4-digit PIN' : 'Add optional 4-digit PIN'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
