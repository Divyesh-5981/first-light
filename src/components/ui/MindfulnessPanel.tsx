import { useEffect, useRef, useState } from 'react';
import { Wind, Sparkles, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const BREATHING_PHASES = [
  { label: 'Breathe in', duration: 4 },
  { label: 'Hold', duration: 4 },
  { label: 'Breathe out', duration: 4 },
  { label: 'Hold', duration: 4 },
];

// One phase to start the countdown on, and how long a full guided session runs.
const INITIAL_PHASE_SECONDS = BREATHING_PHASES[0].duration;
const SECONDS_PER_CYCLE = BREATHING_PHASES.reduce((total, p) => total + p.duration, 0);
const SESSION_CYCLES = 4;
const SESSION_DURATION_MS = SECONDS_PER_CYCLE * SESSION_CYCLES * 1000;

const AFFIRMATIONS = [
  'Every expert was once a beginner. You are exactly where you need to be.',
  'Your mind is growing right now — even when it doesn’t feel like it.',
  'Consistency compounds. Show up today, and tomorrow asks a little less.',
  'NEET, JEE, UPSC are hard. So are you. That’s the whole point.',
  'You are not behind. You are on your own timeline.',
  'Rest is part of the work, not a reward for finishing it.',
  'The exam tests knowledge. The preparation builds character. You’re building both.',
  'One small step today. One long stride by exam day.',
  'What you do quietly today is writing tomorrow’s story.',
  'It’s okay to not be okay. What matters is that you keep going.',
];

export function MindfulnessPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'breathe' | 'affirm'>('breathe');
  const [isBreathing, setIsBreathing] = useState(false);
  const [phase, setPhase] = useState(0);
  const [countdown, setCountdown] = useState(INITIAL_PHASE_SECONDS);
  const [affirmIdx, setAffirmIdx] = useState(() => Math.floor(Math.random() * AFFIRMATIONS.length));
  const timers = useRef<{ tick?: ReturnType<typeof setInterval>; stop?: ReturnType<typeof setTimeout> }>({});
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const stopBreathing = () => {
    if (timers.current.tick) clearInterval(timers.current.tick);
    if (timers.current.stop) clearTimeout(timers.current.stop);
    timers.current = {};
    setIsBreathing(false);
    setPhase(0);
    setCountdown(INITIAL_PHASE_SECONDS);
  };

  useEffect(() => stopBreathing, []);

  // Move focus into the panel on open, and restore it to the trigger on close.
  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsOpen(false);
          stopBreathing();
        }
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
  }, [isOpen]);

  const startBreathing = () => {
    setIsBreathing(true);
    setPhase(0);
    setCountdown(INITIAL_PHASE_SECONDS);

    let currentPhase = 0;
    let currentCount = INITIAL_PHASE_SECONDS;

    timers.current.tick = setInterval(() => {
      currentCount--;
      if (currentCount <= 0) {
        currentPhase = (currentPhase + 1) % BREATHING_PHASES.length;
        currentCount = BREATHING_PHASES[currentPhase].duration;
        setPhase(currentPhase);
      }
      setCountdown(currentCount);
    }, 1000);

    timers.current.stop = setTimeout(stopBreathing, SESSION_DURATION_MS);
  };

  if (!isOpen) {
    return (
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(true)}
        aria-label="Open mindfulness mode"
        className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-40 w-14 h-14 rounded-2xl dawn-fill flex items-center justify-center shadow-lg shadow-coral/30 hover:brightness-105 transition-all hover:scale-105"
        title="A moment to breathe"
      >
        <Wind className="w-6 h-6 text-night" strokeWidth={2.2} aria-hidden="true" />
      </button>
    );
  }

  const handleClose = () => {
    setIsOpen(false);
    stopBreathing();
    triggerRef.current?.focus();
  };

  return (
    <div
      className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-40 fade-in-up"
      role="dialog"
      aria-label="A moment to breathe"
    >
      <div className="rounded-3xl border border-marigold/20 bg-dusk shadow-2xl w-80 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/6">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-marigold" strokeWidth={2} aria-hidden="true" />
            <span className="font-display text-cream font-semibold text-sm">A moment to breathe</span>
          </div>
          <button ref={closeRef} onClick={handleClose} aria-label="Close mindfulness mode" className="grid place-items-center w-8 h-8 rounded-lg text-faint hover:text-cream hover:bg-white/5 transition-colors">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex border-b border-white/6" role="tablist" aria-label="Mindfulness tools">
          {(['breathe', 'affirm'] as const).map(tab => (
            <button
              key={tab}
              role="tab"
              id={`mindful-tab-${tab}`}
              aria-selected={activeTab === tab}
              aria-controls={`mindful-panel-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 py-2.5 text-xs font-medium transition-all',
                activeTab === tab ? 'text-marigold border-b-2 border-marigold' : 'text-faint hover:text-mist'
              )}
            >
              {tab === 'breathe' ? 'Box breathing' : 'A reminder'}
            </button>
          ))}
        </div>

        {activeTab === 'breathe' ? (
          <div className="p-6 flex flex-col items-center" role="tabpanel" id="mindful-panel-breathe" aria-labelledby="mindful-tab-breathe">
            {!isBreathing ? (
              <>
                <p className="text-mist text-xs text-center mb-5 leading-relaxed">
                  Four counts in, hold, out, hold. A minute of this settles a racing mind.
                </p>
                <div className="grid grid-cols-4 gap-2 w-full mb-5">
                  {BREATHING_PHASES.map((p, i) => (
                    <div key={`${p.label}-${i}`} className="text-center">
                      <div className="w-full h-1 rounded-full dawn-fill mb-1.5 opacity-70" aria-hidden="true" />
                      <p className="text-faint text-[0.62rem] leading-tight">{p.label}</p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={startBreathing}
                  className="w-full py-3 dawn-fill rounded-xl text-sm font-semibold text-night hover:brightness-105 transition-all"
                >
                  Begin
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center py-4">
                <div className={cn(
                  'w-28 h-28 rounded-full dawn-fill flex items-center justify-center mb-4 transition-transform duration-1000',
                  phase === 0 ? 'scale-110' : phase === 2 ? 'scale-90' : 'scale-100'
                )} aria-hidden="true">
                  <span className="font-display text-4xl font-semibold text-night tnum">{countdown}</span>
                </div>
                <p className="sr-only" role="status" aria-live="assertive">
                  {BREATHING_PHASES[phase].label}, {countdown} seconds
                </p>
                <p className="font-display text-cream font-semibold text-lg mb-1" aria-hidden="true">{BREATHING_PHASES[phase].label}</p>
                <p className="text-faint text-xs text-center">Follow the circle · let it lead</p>
                <button
                  onClick={stopBreathing}
                  className="mt-4 px-4 py-2 rounded-lg text-xs text-mist hover:text-cream border border-white/10 transition-all"
                >
                  Stop
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6" role="tabpanel" id="mindful-panel-affirm" aria-labelledby="mindful-tab-affirm">
            <div className="relative">
              <div className="absolute -left-1 top-1 bottom-1 w-[3px] dawn-fill rounded-full" aria-hidden="true" />
              <blockquote className="pl-5">
                <p className="font-display italic text-cream/90 text-base leading-relaxed">{AFFIRMATIONS[affirmIdx]}</p>
              </blockquote>
            </div>
            <button
              onClick={() => setAffirmIdx(i => (i + 1) % AFFIRMATIONS.length)}
              className="mt-5 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium text-marigold border border-marigold/20 hover:bg-marigold/8 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
