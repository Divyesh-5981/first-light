import { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Sparkles, Zap, BatteryMedium, Moon, Flame, Waves, Wind } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import type { MoodEmoji } from '../../types/wellness';
import { cn } from '../../lib/utils';

const MOOD_OPTIONS: { emoji: MoodEmoji; label: string; score: number }[] = [
  { emoji: '😄', label: 'Bright', score: 10 },
  { emoji: '🙂', label: 'Okay', score: 7 },
  { emoji: '😐', label: 'Flat', score: 5 },
  { emoji: '😔', label: 'Low', score: 3 },
  { emoji: '😰', label: 'Anxious', score: 2 },
  { emoji: '😤', label: 'Frustrated', score: 3 },
  { emoji: '🥺', label: 'Lost', score: 2 },
  { emoji: '😓', label: 'Spent', score: 2 },
  { emoji: '💪', label: 'Determined', score: 8 },
  { emoji: '🤯', label: 'Overwhelmed', score: 1 },
];

const EXAMS = ['NEET', 'JEE', 'CUET', 'CAT', 'UPSC', 'GATE', 'Other'];

const JOURNAL_PROMPTS = [
  "What's sitting heaviest on your mind tonight?",
  'How did today’s study actually go — what felt hard?',
  'What are you quietly worried about right now?',
  'Tell the last few hours in three honest sentences.',
  'What do you wish someone understood about this journey?',
  'How are you really — not the version you tell others?',
];

const STEP_LABELS = ['How you feel', 'Energy & stress', 'In your words'];

export function CheckIn() {
  const { submitCheckIn, isAnalyzing, setView } = useWellness();
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<typeof MOOD_OPTIONS[0] | null>(null);
  const [energyLevel, setEnergyLevel] = useState(5);
  const [stressLevel, setStressLevel] = useState(5);
  const [journalText, setJournalText] = useState('');
  const [examFocus, setExamFocus] = useState('NEET');
  const [promptIdx] = useState(() => Math.floor(Math.random() * JOURNAL_PROMPTS.length));

  const canProceed = step === 1 ? !!selectedMood : step === 2 ? true : journalText.length >= 10;

  const handleSubmit = async () => {
    if (!selectedMood) return;
    await submitCheckIn({
      moodScore: selectedMood.score,
      moodEmoji: selectedMood.emoji,
      energyLevel,
      stressLevel,
      journalText,
      examFocus,
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-7 fade-in-up">
        <p className="eyebrow mb-2">Daily check-in · about two minutes</p>
        <h2 className="font-display text-3xl font-semibold text-cream">{STEP_LABELS[step - 1]}</h2>
        <p className="sr-only" role="status" aria-live="polite">
          Step {step} of 3: {STEP_LABELS[step - 1]}
        </p>
      </div>

      {/* Progress */}
      <div
        className="flex items-center gap-3 mb-8"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={step}
        aria-label={`Check-in progress, step ${step} of 3`}
      >
        {[1, 2, 3].map(sNum => (
          <div key={sNum} className="flex-1">
            <div className={cn('h-1 rounded-full transition-all duration-500', step >= sNum ? 'dawn-fill' : 'bg-white/8')} />
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 ? (
        <div className="fade-in-up space-y-4">
          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-6">
            <h3 className="font-display text-xl font-semibold text-cream mb-1.5">Where are you right now?</h3>
            <p className="text-faint text-sm mb-6">Pick the face that feels closest. There's no wrong answer.</p>
            <div className="grid grid-cols-5 gap-2.5" role="group" aria-label="How you feel right now">
              {MOOD_OPTIONS.map(mood => (
                <button
                  key={mood.emoji}
                  type="button"
                  onClick={() => setSelectedMood(mood)}
                  aria-pressed={selectedMood?.emoji === mood.emoji}
                  aria-label={mood.label}
                  className={cn(
                    'flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200',
                    selectedMood?.emoji === mood.emoji
                      ? 'bg-marigold/12 border-marigold/40 scale-105'
                      : 'border-white/6 hover:border-white/20 hover:bg-white/4'
                  )}
                >
                  <span className="text-3xl" aria-hidden="true">{mood.emoji}</span>
                  <span className="text-[0.7rem] text-mist font-medium">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-5">
            <p className="eyebrow mb-3">What you're preparing for</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Exam you are preparing for">
              {EXAMS.map(exam => (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setExamFocus(exam)}
                  aria-pressed={examFocus === exam}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium border transition-all',
                    examFocus === exam
                      ? 'bg-marigold/14 border-marigold/40 text-marigold'
                      : 'border-white/10 text-faint hover:border-white/20 hover:text-mist'
                  )}
                >
                  {exam}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Step 2 */}
      {step === 2 ? (
        <div className="fade-in-up space-y-4">
          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-6">
            <h3 className="font-display text-xl font-semibold text-cream mb-6">How's your energy and stress?</h3>
            <SliderInput
              label="Energy"
              value={energyLevel}
              onChange={setEnergyLevel}
              lowLabel="Drained" highLabel="Charged"
              icon={energyLevel >= 7 ? Zap : energyLevel >= 4 ? BatteryMedium : Moon}
            />
            <div className="my-6 border-t border-white/6" />
            <SliderInput
              label="Stress"
              value={stressLevel}
              onChange={setStressLevel}
              lowLabel="At ease" highLabel="Overwhelmed"
              icon={stressLevel >= 7 ? Flame : stressLevel >= 4 ? Wind : Waves}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <ReadingCard label="Energy" value={energyLevel} tone={energyLevel >= 7 ? 'jade' : energyLevel >= 4 ? 'marigold' : 'ember'} />
            <ReadingCard label="Stress" value={stressLevel} tone={stressLevel >= 7 ? 'crimson' : stressLevel >= 4 ? 'marigold' : 'jade'} />
          </div>
        </div>
      ) : null}

      {/* Step 3 */}
      {step === 3 ? (
        <div className="fade-in-up space-y-4">
          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-6">
            <h3 id="journal-prompt" className="font-display text-xl font-semibold text-cream leading-snug mb-1.5">{JOURNAL_PROMPTS[promptIdx]}</h3>
            <p id="journal-hint" className="text-faint text-xs mb-4">Write freely. No grades, no judgment — only you can see this.</p>
            <textarea
              value={journalText}
              onChange={e => setJournalText(e.target.value)}
              placeholder="Start anywhere. Let it out…"
              aria-labelledby="journal-prompt"
              aria-describedby="journal-hint"
              className="w-full bg-night/40 border border-white/10 rounded-2xl p-4 text-cream/90 placeholder-faint text-[0.95rem] leading-relaxed focus:outline-none focus:border-marigold/40 focus:bg-night/60 transition-all min-h-[190px]"
            />
            <div className="flex items-center justify-between mt-3">
              <p className="eyebrow" aria-live="polite">{journalText.length} characters</p>
              {journalText.length < 10 ? (
                <p className="text-xs text-marigold">A few sentences help it understand you</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-jade/6 border border-jade/15">
            <Lock className="w-4 h-4 text-jade shrink-0" />
            <p className="text-xs text-mist leading-relaxed">
              Entries live only on this device, sent nowhere except the AI service you choose to connect.
            </p>
          </div>
        </div>
      ) : null}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-7">
        <button
          onClick={() => (step > 1 ? setStep(s => s - 1) : setView('dashboard'))}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-mist hover:text-cream text-sm font-medium border border-white/10 hover:border-white/20 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> {step === 1 ? 'Cancel' : 'Back'}
        </button>

        {step < 3 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed}
            className={cn(
              'flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all',
              canProceed ? 'dawn-fill text-night hover:brightness-105 shadow-lg shadow-coral/20' : 'bg-white/5 text-faint cursor-not-allowed'
            )}
          >
            Continue <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isAnalyzing || journalText.length < 5}
            className={cn(
              'flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all',
              !isAnalyzing && journalText.length >= 5 ? 'dawn-fill text-night hover:brightness-105 shadow-lg shadow-coral/20' : 'bg-white/5 text-faint cursor-not-allowed'
            )}
          >
            {isAnalyzing ? (
              <>
                <span className="flex gap-1" aria-hidden="true">
                  {[0, 1, 2].map(i => (
                    <span key={i} className="loading-dot w-1.5 h-1.5 rounded-full bg-night" />
                  ))}
                </span>
                Reading your words…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" /> Reflect with AI
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  lowLabel: string;
  highLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

function SliderInput({ label, value, onChange, lowLabel, highLabel, icon: Icon }: SliderProps) {
  const pct = ((value - 1) / 9) * 100;
  const sliderId = useId();
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label htmlFor={sliderId} className="text-mist text-sm font-medium">{label}</label>
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-marigold" strokeWidth={2} aria-hidden="true" />
          <span className="font-display text-cream font-semibold text-xl tnum">{value}</span>
          <span className="text-faint text-sm">/ 10</span>
        </div>
      </div>
      <input
        id={sliderId}
        type="range" min={1} max={10} value={value}
        onChange={e => onChange(Number(e.target.value))}
        aria-valuetext={`${value} out of 10 — ${lowLabel} to ${highLabel}`}
        className="w-full"
        style={{ background: `linear-gradient(to right, #f6a345 ${pct}%, rgba(255,255,255,0.08) ${pct}%)` }}
      />
      <div className="flex justify-between text-xs text-faint mt-2">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

function ReadingCard({ label, value, tone }: { label: string; value: number; tone: 'jade' | 'marigold' | 'ember' | 'crimson' }) {
  const cls = { jade: 'text-jade border-jade/20', marigold: 'text-marigold border-marigold/20', ember: 'text-ember border-ember/20', crimson: 'text-crimson border-crimson/20' }[tone];
  return (
    <div className={cn('rounded-2xl border bg-dusk/50 p-4 text-center', cls)}>
      <p className="eyebrow mb-1">{label}</p>
      <p className="font-display font-semibold text-2xl tnum">{value}<span className="text-faint text-base">/10</span></p>
    </div>
  );
}
