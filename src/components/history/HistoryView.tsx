import { useMemo, useState } from 'react';
import { Plus, ChevronDown, Trash2, ListFilter, BrainCog, AlertTriangle, Sparkles, CalendarRange } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { formatDate, getRiskColor, getRiskLabel, getEmotionLabel, getEmotionEmoji, cn } from '../../lib/utils';
import type { WellnessEntry } from '../../types/wellness';

type Filter = 'all' | 'analyzed' | 'high-risk';

export function HistoryView() {
  const { entries, deleteEntry, setView } = useWellness();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  const sortedEntries = useMemo(
    () => entries.toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [entries],
  );
  const filtered = useMemo(
    () => sortedEntries.filter(e => {
      if (filter === 'analyzed') return !!e.aiAnalysis;
      if (filter === 'high-risk') return e.aiAnalysis?.riskLevel === 'high' || e.aiAnalysis?.riskLevel === 'critical';
      return true;
    }),
    [sortedEntries, filter],
  );

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[62vh] text-center fade-in-up">
        <div className="w-14 h-14 rounded-2xl bg-marigold/12 border border-marigold/20 flex items-center justify-center mb-5">
          <CalendarRange className="w-7 h-7 text-marigold" strokeWidth={1.8} />
        </div>
        <h3 className="font-display text-2xl font-semibold text-cream mb-2">No history yet</h3>
        <p className="text-mist text-sm mb-6 max-w-sm">Check in across a few days and your journey will gather here.</p>
        <button onClick={() => setView('checkin')} className="px-6 py-3 dawn-fill rounded-xl font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/25">
          First check-in
        </button>
      </div>
    );
  }

  const filterMeta: { key: Filter; label: string; Icon: typeof ListFilter; count: number }[] = [
    { key: 'all', label: 'All', Icon: ListFilter, count: entries.length },
    { key: 'analyzed', label: 'Reflected', Icon: BrainCog, count: entries.filter(e => e.aiAnalysis).length },
    { key: 'high-risk', label: 'Heavy days', Icon: AlertTriangle, count: entries.filter(e => e.aiAnalysis?.riskLevel === 'high' || e.aiAnalysis?.riskLevel === 'critical').length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 fade-in-up">
        <div>
          <p className="eyebrow mb-2">History</p>
          <h2 className="font-display text-3xl font-semibold text-cream">Where you've been</h2>
          <p className="text-faint text-sm mt-1.5">{entries.length} entries, in your own hand</p>
        </div>
        <button
          onClick={() => setView('checkin')}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 dawn-fill rounded-xl text-sm font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/20"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} /> New entry
        </button>
      </div>

      <div className="flex gap-2 flex-wrap fade-in-up-1">
        {filterMeta.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
              filter === f.key ? 'bg-marigold/14 border-marigold/40 text-marigold' : 'border-white/10 text-faint hover:border-white/20 hover:text-mist'
            )}
          >
            <f.Icon className="w-3.5 h-3.5" /> {f.label}
            <span className="tnum opacity-60">{f.count}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3 fade-in-up-2">
        {filtered.map(entry => (
          <EntryCard
            key={entry.id}
            entry={entry}
            isExpanded={expanded === entry.id}
            onToggle={() => setExpanded(expanded === entry.id ? null : entry.id)}
            onDelete={() => deleteEntry(entry.id)}
          />
        ))}
        {filtered.length === 0 ? (
          <div className="rounded-3xl p-8 text-center border border-white/8 bg-dusk/50">
            <p className="text-faint">Nothing matches this filter yet.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function EntryCard({ entry, isExpanded, onToggle, onDelete }: {
  entry: WellnessEntry;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const analysis = entry.aiAnalysis;
  return (
    <div className={cn('rounded-3xl border bg-dusk/50 transition-all duration-300', isExpanded ? 'border-marigold/30' : 'border-white/8 hover:border-white/15')}>
      <button className="w-full p-5 flex items-center gap-4 text-left" onClick={onToggle} aria-expanded={isExpanded}>
        <span className="text-2xl shrink-0">{entry.moodEmoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-cream font-medium text-sm">{formatDate(entry.date)}</span>
            {analysis ? (
              <span className={cn('text-xs px-2 py-0.5 rounded-full border bg-current/10 border-current/30', getRiskColor(analysis.riskLevel))}>
                {getRiskLabel(analysis.riskLevel)}
              </span>
            ) : null}
            {analysis ? (
              <span className="text-xs text-faint ml-auto flex items-center gap-1">
                {getEmotionEmoji(analysis.detectedEmotion)} {getEmotionLabel(analysis.detectedEmotion)}
              </span>
            ) : null}
          </div>
          {entry.journalText ? <p className="text-faint text-xs mt-1 truncate">{entry.journalText}</p> : null}
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {analysis ? (
            <div className="text-center hidden sm:block">
              <p className="font-display text-cream font-semibold tnum">{analysis.mentalScore}</p>
              <p className="eyebrow text-[0.58rem]">score</p>
            </div>
          ) : null}
          <ChevronDown className={cn('w-4 h-4 text-faint transition-transform duration-200', isExpanded && 'rotate-180')} />
        </div>
      </button>

      {isExpanded ? (
        <div className="border-t border-white/6 p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <MetricBadge label="Mood" value={entry.moodScore} tone="jade" />
            <MetricBadge label="Energy" value={entry.energyLevel} tone="marigold" />
            <MetricBadge label="Stress" value={entry.stressLevel} tone="ember" />
          </div>

          {entry.journalText ? (
            <div className="bg-white/3 rounded-2xl p-4 border border-white/6">
              <p className="eyebrow mb-2">Journal</p>
              <p className="text-mist text-sm leading-relaxed">{entry.journalText}</p>
            </div>
          ) : null}

          {analysis ? (
            <div className="space-y-3">
              <div className="bg-white/3 rounded-2xl p-4 border border-white/6">
                <p className="eyebrow mb-2">What it heard</p>
                <p className="text-mist text-sm leading-relaxed">{analysis.summary}</p>
              </div>
              {analysis.mirrorReflection ? (
                <div className="bg-marigold/6 rounded-2xl p-4 border border-marigold/15">
                  <p className="eyebrow mb-2 flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-marigold" /> The Mirror</p>
                  <p className="font-display italic text-cream/85 text-base leading-relaxed">{analysis.mirrorReflection}</p>
                </div>
              ) : null}
              {analysis.keyThemes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysis.keyThemes.map(t => (
                    <span key={t} className="px-2 py-1 bg-marigold/10 text-marigold rounded-lg text-xs border border-marigold/15">{t}</span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex justify-end pt-1">
            <button
              onClick={e => { e.stopPropagation(); onDelete(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-crimson/70 hover:text-crimson hover:bg-crimson/10 rounded-lg transition-all border border-transparent hover:border-crimson/20"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete entry
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MetricBadge({ label, value, tone }: { label: string; value: number; tone: 'jade' | 'marigold' | 'ember' }) {
  const cls = { jade: 'text-jade border-jade/20', marigold: 'text-marigold border-marigold/20', ember: 'text-ember border-ember/20' }[tone];
  return (
    <div className={cn('rounded-xl p-3 text-center border bg-white/2', cls)}>
      <p className="font-display font-semibold text-lg tnum">{value}<span className="text-faint text-sm">/10</span></p>
      <p className="eyebrow text-[0.58rem] mt-0.5">{label}</p>
    </div>
  );
}
