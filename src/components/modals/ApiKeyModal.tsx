import { useEffect, useId, useRef, useState } from 'react';
import { KeyRound, X, Eye, EyeOff, Lock } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { cn } from '../../lib/utils';

export function ApiKeyModal() {
  const { showApiModal, toggleApiModal, apiKey, setApiKey, setUseDemo } = useWellness();
  const [inputKey, setInputKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const inputId = useId();

  // Manage focus + Escape + focus trap while the dialog is open.
  useEffect(() => {
    if (!showApiModal) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        toggleApiModal(false);
        return;
      }
      if (e.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [showApiModal, toggleApiModal]);

  if (!showApiModal) return null;

  const handleSave = () => {
    setApiKey(inputKey.trim());
    toggleApiModal(false);
  };

  const handleDemo = () => {
    setUseDemo(true);
    toggleApiModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-night/70 backdrop-blur-sm"
        onClick={() => toggleApiModal(false)}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative rounded-3xl p-6 w-full max-w-md border border-white/10 bg-dusk shadow-2xl fade-in-up"
      >
        <button
          onClick={() => toggleApiModal(false)}
          aria-label="Close dialog"
          className="absolute top-3 right-3 grid place-items-center w-9 h-9 rounded-lg text-faint hover:text-cream hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-marigold/14 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-marigold" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h2 id={titleId} className="font-display text-lg font-semibold text-cream">Connect the AI</h2>
            <p id={descId} className="text-faint text-xs">Use your own Gemini key for live reflections</p>
          </div>
        </div>

        <div className={cn(
          'flex items-center gap-2 p-3 rounded-xl border mb-5 text-sm',
          apiKey ? 'bg-jade/8 border-jade/20 text-jade' : 'bg-marigold/8 border-marigold/20 text-marigold'
        )}>
          <span className={cn('w-2 h-2 rounded-full', apiKey ? 'bg-jade' : 'bg-marigold animate-pulse')} aria-hidden="true" />
          {apiKey ? 'Gemini connected' : 'Running in demo mode'}
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor={inputId} className="eyebrow block mb-2">Google Gemini API key</label>
            <div className="relative">
              <input
                id={inputId}
                ref={inputRef}
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={e => setInputKey(e.target.value)}
                placeholder="AIzaSy…"
                autoComplete="off"
                className="w-full bg-night/50 border border-white/10 rounded-xl px-4 py-3 pr-12 text-cream/90 placeholder-faint text-sm focus:outline-none focus:border-marigold/40 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(v => !v)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                aria-pressed={showKey}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded-lg text-faint hover:text-cream hover:bg-white/5 transition-colors"
              >
                {showKey ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <div className="bg-white/3 rounded-xl p-4 border border-white/6">
            <p className="eyebrow mb-2">Getting a key</p>
            <ol className="text-mist text-xs leading-relaxed space-y-1 list-decimal list-inside">
              <li>Open <span className="text-marigold">aistudio.google.com</span></li>
              <li>Sign in with your Google account</li>
              <li>Choose “Get API key” → “Create API key”</li>
              <li>Paste it above</li>
            </ol>
            <p className="text-faint text-xs mt-2">Free tier · Gemini 1.5 Flash · ~1500 requests a day</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDemo}
              className="flex-1 px-4 py-3 rounded-xl text-mist hover:text-cream text-sm font-medium border border-white/10 hover:border-white/20 transition-all"
            >
              Stay in demo
            </button>
            <button
              onClick={handleSave}
              disabled={!inputKey.trim()}
              className={cn(
                'flex-1 px-4 py-3 rounded-xl text-sm font-semibold transition-all',
                inputKey.trim() ? 'dawn-fill text-night hover:brightness-105 shadow-lg shadow-coral/20' : 'bg-white/5 text-faint cursor-not-allowed'
              )}
            >
              Save key
            </button>
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-faint text-xs mt-4">
          <Lock className="w-3 h-3" aria-hidden="true" /> Stored only in this browser
        </p>
      </div>
    </div>
  );
}
