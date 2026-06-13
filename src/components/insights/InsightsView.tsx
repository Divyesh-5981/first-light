import { useMemo } from 'react';
import { TrendingUp, TrendingDown, MoveRight, ChartLine } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { computeStats, getEmotionLabel, getEmotionEmoji, cn } from '../../lib/utils';
import type { EmotionType } from '../../types/wellness';
import {
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend, LineChart, Line, Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';

const TOOLTIP_STYLE = { background: 'rgba(21,19,30,0.96)', border: '1px solid #3a3352', borderRadius: 12, color: '#f4efe8' } as const;

export function InsightsView() {
  const { entries, setView } = useWellness();
  const stats = useMemo(() => computeStats(entries), [entries]);

  const derived = useMemo(() => {
    const analyzed = entries.filter(e => e.aiAnalysis);

    const last7 = analyzed
      .toSorted((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7)
      .map(e => ({
        date: format(parseISO(e.date), 'MMM d'),
        score: e.aiAnalysis!.mentalScore,
        mood: e.moodScore * 10,
        stress: e.stressLevel * 10,
      }));

    const emotionCount: Partial<Record<EmotionType, number>> = {};
    for (const e of analyzed) {
      if (e.aiAnalysis) emotionCount[e.aiAnalysis.detectedEmotion] = (emotionCount[e.aiAnalysis.detectedEmotion] ?? 0) + 1;
    }
    const emotionData = Object.entries(emotionCount)
      .toSorted((a, b) => b[1] - a[1])
      .map(([emotion, count]) => ({
        emotion: getEmotionLabel(emotion as EmotionType),
        emoji: getEmotionEmoji(emotion as EmotionType),
        count,
        pct: Math.round((count / analyzed.length) * 100),
      }));

    const riskCount = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const e of analyzed) if (e.aiAnalysis) riskCount[e.aiAnalysis.riskLevel]++;
    const riskData = [
      { name: 'Steady', value: riskCount.low, color: '#6fb79b' },
      { name: 'Some weight', value: riskCount.medium, color: '#f6a345' },
      { name: 'Heavy', value: riskCount.high, color: '#e8623d' },
      { name: 'Reach out', value: riskCount.critical, color: '#d6455d' },
    ].filter(d => d.value > 0);

    const radarData = [
      { subject: 'Wellness', value: stats.averageMentalScore },
      { subject: 'Mood', value: stats.averageMood * 10 },
      { subject: 'Energy', value: Math.round(analyzed.reduce((s, e) => s + e.energyLevel * 10, 0) / (analyzed.length || 1)) },
      { subject: 'Calm', value: 100 - stats.averageStress * 10 },
      { subject: 'Rhythm', value: Math.min(100, stats.streak * 14) },
    ];

    const themeCount: Record<string, number> = {};
    for (const e of analyzed) for (const t of e.aiAnalysis?.keyThemes ?? []) themeCount[t] = (themeCount[t] ?? 0) + 1;
    const topThemes = Object.entries(themeCount).toSorted((a, b) => b[1] - a[1]).slice(0, 8);

    return { analyzed, last7, emotionData, riskData, radarData, topThemes };
  }, [entries, stats]);

  if (entries.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[62vh] text-center fade-in-up">
        <div className="w-14 h-14 rounded-2xl bg-marigold/12 border border-marigold/20 flex items-center justify-center mb-5">
          <ChartLine className="w-7 h-7 text-marigold" strokeWidth={1.8} />
        </div>
        <h3 className="font-display text-2xl font-semibold text-cream mb-2">A little more to go on</h3>
        <p className="text-mist text-sm mb-6 max-w-sm">Two check-ins is enough to start seeing the shape of your days.</p>
        <button onClick={() => setView('checkin')} className="px-6 py-3 dawn-fill rounded-xl font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/25">
          Add a check-in
        </button>
      </div>
    );
  }

  const { analyzed, last7, emotionData, riskData, radarData, topThemes } = derived;

  const summaryCards = [
    { label: 'Avg wellness', value: `${stats.averageMentalScore}`, tone: 'text-marigold' },
    { label: 'Avg mood', value: `${stats.averageMood}/10`, tone: 'text-jade' },
    { label: 'Avg stress', value: `${stats.averageStress}/10`, tone: 'text-ember' },
    { label: 'Day streak', value: `${stats.streak}`, tone: 'text-coral' },
  ];

  const trend = {
    improving: { Icon: TrendingUp, title: 'Lifting toward light', body: 'Your recent days trend upward. Whatever you’re doing, it’s working — keep going.', cls: 'border-jade/20', tone: 'text-jade' },
    declining: { Icon: TrendingDown, title: 'Carrying more lately', body: 'Recent readings point to rising strain. A mindful pause, or a word with someone you trust, could help.', cls: 'border-ember/20', tone: 'text-ember' },
    stable: { Icon: MoveRight, title: 'Holding steady', body: 'Your wellness has stayed even. Keeping your balance through exam prep is itself a quiet win.', cls: 'border-white/8', tone: 'text-faint' },
  }[stats.riskTrend];

  return (
    <div className="space-y-6">
      <div className="fade-in-up">
        <p className="eyebrow mb-2">Patterns</p>
        <h2 className="font-display text-3xl font-semibold text-cream">The shape of your days</h2>
        <p className="text-faint text-sm mt-1.5">Drawn from {analyzed.length} reflections you’ve written</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 fade-in-up-1">
        {summaryCards.map(s => (
          <div key={s.label} className="rounded-3xl border border-white/8 bg-dusk/50 p-5 hover-lift">
            <p className="eyebrow mb-2">{s.label}</p>
            <p className={cn('font-display text-3xl font-semibold tnum', s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Trend */}
      <div className={cn('rounded-3xl p-5 border bg-dusk/50 flex items-center gap-4 fade-in-up-2', trend.cls)}>
        <div className={cn('w-12 h-12 rounded-2xl bg-white/4 flex items-center justify-center shrink-0', trend.tone)}>
          <trend.Icon className="w-6 h-6" strokeWidth={2} />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-cream">{trend.title}</p>
          <p className="text-mist text-sm leading-relaxed">{trend.body}</p>
        </div>
      </div>

      {/* Timeline */}
      {last7.length > 1 ? (
        <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50 fade-in-up-3">
          <h3 className="font-display text-lg font-semibold text-cream mb-5">Wellness, mood & stress</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={last7} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} accessibilityLayer>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#8b85a0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b85a0', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ color: '#b7b0c6', fontSize: 12 }} />
              <Line type="monotone" dataKey="score" stroke="#f6a345" strokeWidth={2.5} dot={{ fill: '#f6a345', r: 4 }} name="Wellness" />
              <Line type="monotone" dataKey="mood" stroke="#6fb79b" strokeWidth={2} dot={{ fill: '#6fb79b', r: 3 }} name="Mood" strokeDasharray="5 5" />
              <Line type="monotone" dataKey="stress" stroke="#e8623d" strokeWidth={2} dot={{ fill: '#e8623d', r: 3 }} name="Stress" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
          <p className="sr-only">
            Line chart tracking wellness, mood, and stress across your last {last7.length} reflections.
          </p>
        </div>
      ) : null}

      <div className="grid lg:grid-cols-2 gap-6 fade-in-up-4">
        <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50">
          <h3 className="font-display text-lg font-semibold text-cream mb-4">Your balance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#b7b0c6', fontSize: 11 }} />
              <Radar name="You" dataKey="value" stroke="#f6a345" fill="#f6a345" fillOpacity={0.18} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <p className="sr-only">
            Radar chart of your balance: {radarData.map(d => `${d.subject} ${Math.round(d.value)}`).join(', ')}.
          </p>
        </div>

        <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50">
          <h3 className="font-display text-lg font-semibold text-cream mb-4">How you've felt</h3>
          <div className="space-y-3">
            {emotionData.slice(0, 5).map(em => (
              <div key={em.emotion} className="flex items-center gap-3">
                <span className="text-lg w-6 text-center" aria-hidden="true">{em.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-mist">{em.emotion}</span>
                    <span className="tnum text-faint">{em.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/6 rounded-full">
                    <div className="h-full dawn-fill rounded-full transition-all duration-1000" style={{ width: `${em.pct}%` }} />
                  </div>
                </div>
                <span className="tnum text-faint text-xs w-8 text-right">{em.count}×</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {riskData.length > 1 ? (
        <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50 fade-in-up-5">
          <h3 className="font-display text-lg font-semibold text-cream mb-5">How the days have weighed</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={riskData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} accessibilityLayer>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#8b85a0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b85a0', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="value" name="Days" radius={[6, 6, 0, 0]}>
                {riskData.map(d => <Cell key={d.name} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="sr-only">
            Bar chart of how your days have weighed: {riskData.map(d => `${d.value} ${d.name}`).join(', ')}.
          </p>
        </div>
      ) : null}

      {topThemes.length > 0 ? (
        <div className="rounded-3xl p-6 border border-white/8 bg-dusk/50">
          <h3 className="font-display text-lg font-semibold text-cream mb-4">What keeps coming up</h3>
          <div className="flex flex-wrap gap-2">
            {topThemes.map(([theme, count]) => (
              <div key={theme} className="px-3 py-2 rounded-xl bg-marigold/10 border border-marigold/20 flex items-center gap-2" style={{ opacity: 0.55 + (count / (topThemes[0][1] || 1)) * 0.45 }}>
                <span className="text-marigold text-sm font-medium">{theme}</span>
                <span className="tnum text-marigold/70 text-xs bg-marigold/15 px-1.5 py-0.5 rounded-full">{count}×</span>
              </div>
            ))}
          </div>
          <p className="text-faint text-xs mt-4 leading-relaxed">Noticing a pattern is the first, quiet step toward changing it.</p>
        </div>
      ) : null}
    </div>
  );
}
