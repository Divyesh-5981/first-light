import { useState } from 'react';
import { KeyRound, X, Eye, EyeOff, Lock } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { cn } from '../../lib/utils';

export function ApiKeyModal() {
  const { showApiModal, toggleApiModal, apiKey, setApiKey, setUseDemo } = useWellness();
  const [inputKey, setInputKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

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
      <div className="absolute inset-0 bg-night/70 backdrop-blur-sm" onClick={() => toggleApiModal(false)} />

      <div className="relative rounded-3xl p-6 w-full max-w-md border border-white/10 bg-dusk shadow-2xl fade-in-up">
        <button
          onClick={() => toggleApiModal(false)}
          aria-label="Close"
          className="absolute top-4 right-4 text-faint hover:text-cream transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-marigold/14 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-marigold" strokeWidth={2} />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-cream">Connect the AI</h3>
            <p className="text-faint text-xs">Use your own Gemini key for live reflections</p>
          </div>
        </div>

        <div className={cn(
          'flex items-center gap-2 p-3 rounded-xl border mb-5 text-sm',
          apiKey ? 'bg-jade/8 border-jade/20 text-jade' : 'bg-marigold/8 border-marigold/20 text-marigold'
        )}>
          <span className={cn('w-2 h-2 rounded-full', apiKey ? 'bg-jade' : 'bg-marigold animate-pulse')} />
          {apiKey ? 'Gemini connected' : 'Running in demo mode'}
        </div>

        <div className="space-y-4">
          <div>
            <label className="eyebrow block mb-2">Google Gemini API key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={e => setInputKey(e.target.value)}
                placeholder="AIzaSy…"
                className="w-full bg-night/50 border border-white/10 rounded-xl px-4 py-3 text-cream/90 placeholder-faint text-sm focus:outline-none focus:border-marigold/40 transition-all"
              />
              <button
                onClick={() => setShowKey(v => !v)}
                aria-label={showKey ? 'Hide key' : 'Show key'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-cream transition-colors"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
          <Lock className="w-3 h-3" /> Stored only in this browser
        </p>
      </div>
    </div>
  );
}
