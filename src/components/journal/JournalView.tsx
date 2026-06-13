import { useMemo } from 'react';
import { Plus, BookHeart } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { AIResponseCard } from './AIResponseCard';
import { cn, formatDate, getRiskColor, getRiskLabel } from '../../lib/utils';

export function JournalView() {
  const { entries, setView, lastAnalyzedEntry, viewEntry } = useWellness();
  const sortedEntries = useMemo(
    () => entries.toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [entries],
  );
  const latestEntry = lastAnalyzedEntry ?? sortedEntries[0];

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[62vh] text-center fade-in-up">
        <div className="w-14 h-14 rounded-2xl bg-marigold/12 border border-marigold/20 flex items-center justify-center mb-5">
          <BookHeart className="w-7 h-7 text-marigold" strokeWidth={1.8} />
        </div>
        <h3 className="font-display text-2xl font-semibold text-cream mb-2">Nothing written yet</h3>
        <p className="text-mist text-sm mb-6 max-w-sm">Finish a check-in and your reflection will appear here, read back to you with care.</p>
        <button onClick={() => setView('checkin')} className="px-6 py-3 dawn-fill rounded-xl font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/25">
          Start a check-in
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 fade-in-up">
        <div>
          <p className="eyebrow mb-2">Reflection</p>
          <h2 className="font-display text-3xl font-semibold text-cream">Your words, read back</h2>
        </div>
        <button
          onClick={() => setView('checkin')}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 dawn-fill rounded-xl text-sm font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/20"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} /> New entry
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 fade-in-up-1">
          {latestEntry ? <AIResponseCard entry={latestEntry} /> : null}
        </div>

        <div className="space-y-3 fade-in-up-2">
          <p className="eyebrow px-1" id="all-entries-label">All entries</p>
          <div className="space-y-3" role="group" aria-labelledby="all-entries-label">
          {sortedEntries.map(entry => {
            const selected = latestEntry?.id === entry.id;
            return (
            <button
              key={entry.id}
              onClick={() => viewEntry(entry)}
              aria-current={selected ? 'true' : undefined}
              className={cn(
                'w-full text-left rounded-2xl p-4 border transition-all hover-lift',
                selected ? 'border-marigold/30 bg-marigold/6' : 'border-white/7 bg-dusk/40 hover:border-white/15'
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">{entry.moodEmoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-cream text-sm font-medium">{formatDate(entry.date)}</p>
                  {entry.aiAnalysis ? (
                    <span className={cn('text-xs', getRiskColor(entry.aiAnalysis.riskLevel))}>
                      {getRiskLabel(entry.aiAnalysis.riskLevel)} · {entry.aiAnalysis.mentalScore}
                    </span>
                  ) : null}
                  {entry.isAnalyzing ? (
                    <span className="text-xs text-marigold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-marigold rounded-full animate-pulse" aria-hidden="true" /> Reading…
                    </span>
                  ) : null}
                </div>
              </div>
              {entry.journalText ? (
                <p className="text-faint text-xs mt-2 line-clamp-2 leading-relaxed">{entry.journalText}</p>
              ) : null}
            </button>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}
