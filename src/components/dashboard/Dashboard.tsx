import { Plus, Flame, ArrowRight, Sparkles, TrendingUp, TrendingDown, Minus, Sunrise } from 'lucide-react';
import { useMemo } from 'react';
import { useWellness } from '../../context/WellnessContext';
import { MentalScoreRing } from './MentalScoreRing';
import {
  computeStats,
  getRiskColor,
  getRiskLabel,
  getEmotionLabel,
  getEmotionEmoji,
  formatDate,
  cn,
} from '../../lib/utils';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { ExamPressureCard } from './ExamPressureCard';
import { format, parseISO } from 'date-fns';

export function Dashboard() {
  const { entries, setView, loadSeedData, viewEntry } = useWellness();
  const stats = useMemo(() => computeStats(entries), [entries]);
  const recentEntries = useMemo(
    () => entries
      .toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5),
    [entries],
  );
  const latestEntry = recentEntries[0];
  const latestAnalysis = latestEntry?.aiAnalysis;

  const chartData = useMemo(
    () => entries
      .filter(e => e.aiAnalysis)
      .toSorted((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7)
      .map(e => ({
        date: format(parseISO(e.date), 'MMM d'),
        score: e.aiAnalysis?.mentalScore ?? 0,
      })),
    [entries],
  );

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[72vh] text-center px-4 fade-in-up">
        <div className="w-16 h-16 rounded-3xl dawn-fill flex items-center justify-center mb-7 shadow-xl shadow-coral/25">
          <Sunrise className="w-8 h-8 text-night" strokeWidth={2.2} />
        </div>
        <p className="eyebrow mb-4">For the long study nights</p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-cream mb-4 max-w-xl leading-[1.08]">
          The night feels long.<br /><span className="dawn-text">Morning still comes.</span>
        </h2>
        <p className="text-mist max-w-md mb-9 leading-relaxed">
          A quiet place to set down what you're carrying. Check in, write freely, and let it
          read your words back with care — then point you to one steady next step.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setView('checkin')}
            className="px-6 py-3 dawn-fill rounded-xl font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/25"
          >
            Begin your first check-in
          </button>
          <button
            onClick={loadSeedData}
            className="px-6 py-3 rounded-xl font-medium text-mist hover:text-cream border border-white/10 hover:border-white/20 transition-all"
          >
            Explore with sample data
          </button>
        </div>
        <p className="eyebrow mt-7">No account · Everything stays on your device</p>
      </div>
    );
  }

  const score = stats.averageMentalScore || latestAnalysis?.mentalScore || 0;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 fade-in-up">
        <div>
          <p className="eyebrow mb-2">{getGreeting()}</p>
          <h2 className="font-display text-3xl font-semibold text-cream leading-tight">
            How are you, really?
          </h2>
          <p className="text-faint text-sm mt-1.5">
            {latestEntry ? `Last reflection · ${formatDate(latestEntry.date)}` : 'Let’s take your pulse today'}
          </p>
        </div>
        <button
          onClick={() => setView('checkin')}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 dawn-fill rounded-xl text-sm font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/20"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} /> Check-In
        </button>
      </div>

      {/* Hero: the Dawn Dial */}
      <div className="grid lg:grid-cols-5 gap-4 fade-in-up-1">
        <div className="lg:col-span-3 rounded-3xl border border-white/8 bg-dusk/50 glow-purple p-6 sm:p-8">
          <div className="flex items-center justify-between mb-2">
            <p className="eyebrow">Wellness reading</p>
            <span className={cn(
              'text-xs font-medium px-2.5 py-1 rounded-full border bg-current/10 border-current/30',
              latestAnalysis ? getRiskColor(latestAnalysis.riskLevel) : 'text-faint border-white/10'
            )}>
              {latestAnalysis ? getRiskLabel(latestAnalysis.riskLevel) : 'Awaiting reading'}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-7">
            <MentalScoreRing score={score} />
            <div className="flex-1 w-full space-y-4">
              <StatBar label="Mood" value={stats.averageMood * 10} tone="jade" />
              <StatBar label="Calm" value={100 - stats.averageStress * 10} tone="marigold" />
              <StatBar label="Consistency" value={Math.min(100, (stats.totalEntries / 30) * 100)} tone="coral" />
            </div>
          </div>
        </div>

        {/* Streak + emotion */}
        <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-5 hover-lift">
            <Flame className="w-6 h-6 text-marigold mb-2" strokeWidth={2} />
            <p className="font-display text-3xl font-semibold text-cream tnum">{stats.streak}</p>
            <p className="text-faint text-sm">day streak</p>
            <p className="text-mist/70 text-xs mt-1.5">
              {stats.streak >= 7 ? 'Remarkable steadiness' : stats.streak >= 3 ? 'A rhythm is forming' : 'One day at a time'}
            </p>
          </div>
          <div className="rounded-3xl border border-white/8 bg-dusk/50 p-5 hover-lift">
            <div className="text-2xl mb-1.5" aria-hidden="true">{stats.dominantEmotion ? getEmotionEmoji(stats.dominantEmotion) : '🌙'}</div>
            <p className="text-base font-semibold text-cream">
              {stats.dominantEmotion ? getEmotionLabel(stats.dominantEmotion) : 'No reading yet'}
            </p>
            <p className="text-faint text-sm">most present lately</p>
            <TrendPill trend={stats.riskTrend} />
          </div>
        </div>
      </div>

      {/* Timeline */}
      {chartData.length > 1 ? (
        <div className="rounded-3xl border border-white/8 bg-dusk/50 p-6 fade-in-up-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="eyebrow mb-1.5">The arc of your days</p>
              <h3 className="font-display text-lg font-semibold text-cream">Wellness over time</h3>
            </div>
            <button onClick={() => setView('insights')} className="flex items-center gap-1 text-xs text-marigold hover:text-coral transition-colors">
              All patterns <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} accessibilityLayer>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f6a345" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#f6a345" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#8b85a0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'rgba(21,19,30,0.96)', border: '1px solid #3a3352', borderRadius: 12, color: '#f4efe8' }}
                labelStyle={{ color: '#b7b0c6' }}
              />
              <Area type="monotone" dataKey="score" stroke="#f6a345" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ fill: '#ef7359', r: 3.5 }} name="Wellness" />
            </AreaChart>
          </ResponsiveContainer>
          <p className="sr-only">
            Wellness score over your last {chartData.length} reflections, from {chartData[0]?.score} on {chartData[0]?.date} to {chartData[chartData.length - 1]?.score} on {chartData[chartData.length - 1]?.date}.
          </p>
        </div>
      ) : null}

      {/* Latest reflection */}
      {latestAnalysis ? (
        <div className="rounded-3xl border border-marigold/18 bg-dusk/50 glow-purple p-6 fade-in-up-3">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-marigold" strokeWidth={2} />
            <p className="eyebrow">What it heard last time</p>
            <span className="ml-auto text-xs text-faint tnum">{formatDate(latestEntry.date)}</span>
          </div>
          <p className="font-display text-cream/90 text-lg leading-relaxed mb-4">{latestAnalysis.summary}</p>
          {latestAnalysis.keyThemes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {latestAnalysis.keyThemes.map(theme => (
                <span key={theme} className="px-2.5 py-1 bg-marigold/10 text-marigold rounded-full text-xs border border-marigold/20">
                  {theme}
                </span>
              ))}
            </div>
          ) : null}
          <button onClick={() => setView('journal')} className="mt-4 flex items-center gap-1 text-xs text-marigold hover:text-coral transition-colors">
            Read full reflection <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}

      <div className="fade-in-up-4"><ExamPressureCard /></div>

      {/* Recent entries */}
      <div className="rounded-3xl border border-white/8 bg-dusk/50 p-6 fade-in-up-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold text-cream">Recent entries</h3>
          <button onClick={() => setView('history')} className="flex items-center gap-1 text-xs text-marigold hover:text-coral transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-2.5">
          {recentEntries.map(entry => (
            <button
              key={entry.id}
              onClick={() => viewEntry(entry)}
              className="w-full flex items-center gap-4 p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-left border border-transparent hover:border-white/8"
            >
              <span className="text-2xl shrink-0" aria-hidden="true">{entry.moodEmoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-cream text-sm font-medium">{formatDate(entry.date)}</span>
                  {entry.aiAnalysis ? (
                    <span className={cn('text-xs px-2 py-0.5 rounded-full border bg-current/10 border-current/30', getRiskColor(entry.aiAnalysis.riskLevel))}>
                      {getRiskLabel(entry.aiAnalysis.riskLevel)}
                    </span>
                  ) : null}
                  {entry.isAnalyzing ? (
                    <span className="text-xs text-marigold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-marigold animate-pulse" /> Reading…
                    </span>
                  ) : null}
                </div>
                <p className="text-faint text-xs truncate mt-0.5">{entry.journalText || 'No journal entry'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-cream font-semibold text-base tnum">{entry.aiAnalysis?.mentalScore ?? '—'}</p>
                <p className="eyebrow text-[0.6rem]">score</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, tone }: { label: string; value: number; tone: 'jade' | 'marigold' | 'coral' }) {
  const v = Math.max(0, Math.min(100, value));
  const fill = { jade: 'bg-jade', marigold: 'bg-marigold', coral: 'bg-coral' }[tone];
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-mist">{label}</span>
        <span className="tnum text-cream/80">{Math.round(v)}%</span>
      </div>
      <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all duration-1000', fill)} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

function TrendPill({ trend }: { trend: 'improving' | 'stable' | 'declining' }) {
  const map = {
    improving: { icon: TrendingUp, text: 'Lifting', cls: 'text-jade' },
    declining: { icon: TrendingDown, text: 'Needs care', cls: 'text-ember' },
    stable: { icon: Minus, text: 'Steady', cls: 'text-faint' },
  } as const;
  const { icon: Icon, text, cls } = map[trend];
  return (
    <div className={cn('mt-2 inline-flex items-center gap-1 text-xs font-medium', cls)}>
      <Icon className="w-3.5 h-3.5" /> {text}
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Late night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Winding down';
}
