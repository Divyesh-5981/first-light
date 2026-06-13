import { useState } from 'react';
import { Sparkles, AlertTriangle, Wrench, Heart, CalendarDays, Target, Smile } from 'lucide-react';
import type { WellnessEntry } from '../../types/wellness';
import { cn, getRiskBg, getRiskColor, getRiskLabel, getEmotionEmoji, getEmotionLabel, formatDate } from '../../lib/utils';
import { MentalScoreRing } from '../dashboard/MentalScoreRing';

interface Props {
  entry: WellnessEntry;
}

export function AIResponseCard({ entry }: Props) {
  const [mirrorRevealed, setMirrorRevealed] = useState(false);
  const { aiAnalysis: analysis } = entry;

  if (entry.isAnalyzing || !analysis) {
    return (
      <div className="rounded-3xl p-8 border border-marigold/18 bg-dusk/50 glow-purple">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-marigold/12 border border-marigold/25 flex items-center justify-center mb-4 gentle-pulse">
            <Sparkles className="w-7 h-7 text-marigold" strokeWidth={1.8} />
          </div>
          <h3 className="font-display text-xl font-semibold text-cream mb-1.5">Reading between the lines…</h3>
          <p className="text-faint text-sm mb-6">Taking your words in, gently and without rush</p>
          <div className="flex gap-2">
            {[0, 1, 2].map(i => (
              <div key={i} className="loading-dot w-2.5 h-2.5 rounded-full bg-marigold" />
            ))}
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 w-full">
            {['Sensing emotion', 'Weighing the load', 'Finding words back'].map(stepLabel => (
              <div key={stepLabel} className="rounded-2xl border border-white/7 bg-white/3 p-3 text-center">
                <p className="eyebrow text-[0.58rem] leading-tight">{stepLabel}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className={cn('rounded-3xl p-6 border bg-dusk/50', getRiskBg(analysis.riskLevel))}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <MentalScoreRing score={analysis.mentalScore} size={128} />
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-3">
              <span className="text-2xl">{getEmotionEmoji(analysis.detectedEmotion)}</span>
              <div>
                <h3 className="font-display text-xl font-semibold text-cream leading-tight">{getEmotionLabel(analysis.detectedEmotion)}</h3>
                <span className={cn('text-xs font-medium', getRiskColor(analysis.riskLevel))}>{getRiskLabel(analysis.riskLevel)}</span>
              </div>
            </div>
            <p className="font-display text-cream/90 text-lg leading-relaxed">{analysis.summary}</p>
            <div className="flex items-center justify-center sm:justify-start flex-wrap gap-3 mt-4 text-xs text-faint">
              <span className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" /> {formatDate(entry.date)}</span>
              <span className="flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> {entry.examFocus}</span>
              <span className="flex items-center gap-1.5"><Smile className="w-3.5 h-3.5" /> Mood {entry.moodScore}/10</span>
            </div>
          </div>
        </div>
      </div>

      {/* Themes */}
      {analysis.keyThemes.length > 0 ? (
        <div className="rounded-3xl p-5 border border-white/8 bg-dusk/50">
          <p className="eyebrow mb-3">What surfaced</p>
          <div className="flex flex-wrap gap-2">
            {analysis.keyThemes.map(theme => (
              <span key={theme} className="px-3 py-1.5 bg-marigold/10 text-marigold rounded-full text-xs border border-marigold/20 font-medium">
                {theme}
              </span>
            ))}
          </div>
          {analysis.stressFactors.length > 0 ? (
            <div className="mt-4 pt-4 border-t border-white/6">
              <p className="eyebrow mb-2.5">Weighing on you</p>
              <div className="flex flex-wrap gap-2">
                {analysis.stressFactors.map(factor => (
                  <span key={factor} className="flex items-center gap-1.5 px-3 py-1.5 bg-ember/10 text-ember rounded-full text-xs border border-ember/20">
                    <AlertTriangle className="w-3 h-3" /> {factor}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* The Mirror — signature reveal */}
      <div className="rounded-3xl overflow-hidden border border-marigold/20 bg-dusk/50 glow-purple">
        <div className="p-5 border-b border-white/6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-marigold" strokeWidth={2} />
            <h3 className="font-display text-lg font-semibold text-cream">The Mirror</h3>
          </div>
          <p className="text-faint text-xs mt-1">Your own words, turned gently toward your strength</p>
        </div>

        {!mirrorRevealed ? (
          <div className="p-8 text-center">
            <p className="text-mist text-sm mb-5 max-w-sm mx-auto">It has set aside a reflection drawn from what you wrote. Open it when you're ready.</p>
            <button
              onClick={() => setMirrorRevealed(true)}
              className="inline-flex items-center gap-2 px-6 py-3 dawn-fill rounded-xl text-night font-semibold text-sm hover:brightness-105 transition-all shadow-lg shadow-coral/25"
            >
              <Sparkles className="w-4 h-4" strokeWidth={2.4} /> Reveal the reflection
            </button>
          </div>
        ) : (
          <div className="p-7 mirror-reveal">
            <div className="relative">
              <div className="absolute -left-1 top-1 bottom-1 w-[3px] dawn-fill rounded-full" />
              <blockquote className="pl-6">
                <p className="font-display italic text-cream/90 text-xl leading-relaxed">{analysis.mirrorReflection}</p>
              </blockquote>
            </div>
          </div>
        )}
      </div>

      {/* Coping strategies */}
      <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50">
        <div className="flex items-center gap-2 mb-5">
          <Wrench className="w-4 h-4 text-marigold" strokeWidth={2} />
          <h3 className="font-display text-lg font-semibold text-cream">One step at a time</h3>
        </div>
        <div className="space-y-2.5">
          {analysis.copingStrategies.map((strategy, i) => (
            <div key={strategy} className="flex items-start gap-3 p-4 rounded-2xl bg-white/3 border border-white/6">
              <div className="w-6 h-6 rounded-lg bg-marigold/15 flex items-center justify-center tnum text-xs font-semibold text-marigold shrink-0 mt-0.5">
                {i + 1}
              </div>
              <p className="text-mist text-sm leading-relaxed">{strategy}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Coach message */}
      <div className="relative overflow-hidden rounded-3xl p-6 border border-jade/18 bg-dusk/50 glow-green">
        <div className="flex items-center gap-2 mb-3">
          <Heart className="w-4 h-4 text-jade" strokeWidth={2} />
          <p className="eyebrow">A word before you go</p>
        </div>
        <p className="font-display text-cream/90 text-lg leading-relaxed">{analysis.motivationalMessage}</p>
      </div>
    </div>
  );
}
