import { CloudLightning, ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { useWellness } from '../../context/WellnessContext';
import { cn } from '../../lib/utils';

const EXAM_TIPS: Record<string, string[]> = {
  NEET: [
    'Biology is half of NEET — strength here is your foundation',
    'Physics numericals: aim for 20 a day, every day',
    'Read NCERT until it feels like memory, not study',
  ],
  JEE: [
    'Maths speed is the quiet differentiator in JEE',
    'Physical Chemistry pays back faster than Organic',
    'Solve the last 10 years of papers before anything new',
  ],
  UPSC: [
    'Current affairs: two unbroken hours, daily',
    'Practice answer writing from month one, not month ten',
    'Your optional is 500 marks — choose it like it matters',
  ],
  CAT: [
    'VARC reading speed: train it 30 minutes a day',
    'DILR rewards variety — practice unfamiliar set types',
    'Analyse wrong answers before chasing more mocks',
  ],
  CUET: [
    'Domain subjects are 75% of the score — lead with them',
    'General test rewards speed and accuracy together',
    'Read one comprehension passage closely each day',
  ],
};

export function ExamPressureCard() {
  const { entries } = useWellness();

  const forecastData = useMemo(() => {
    const analyzed = entries
      .filter(e => e.aiAnalysis)
      .toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (analyzed.length < 2) return null;

    const recent = analyzed.slice(0, 3);
    const avgStress = recent.reduce((s, e) => s + e.stressLevel, 0) / recent.length;
    const avgScore = recent.reduce((s, e) => s + (e.aiAnalysis?.mentalScore ?? 50), 0) / recent.length;
    const pressureScore = Math.round(avgStress * 10 * 0.6 + (100 - avgScore) * 0.4);

    const examCount: Record<string, number> = {};
    for (const e of entries) examCount[e.examFocus] = (examCount[e.examFocus] ?? 0) + 1;
    const topExam = Object.entries(examCount).toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? 'NEET';
    const tips = EXAM_TIPS[topExam] ?? EXAM_TIPS.NEET;

    return { pressureScore, topExam, tips };
  }, [entries]);

  if (!forecastData) return null;

  const { pressureScore, topExam, tips } = forecastData;

  const forecast =
    pressureScore >= 75 ? { label: 'Storm front', tone: 'text-crimson', ring: 'border-crimson/20', bar: 'from-crimson to-ember' } :
    pressureScore >= 50 ? { label: 'Overcast', tone: 'text-ember', ring: 'border-ember/20', bar: 'from-ember to-coral' } :
    pressureScore >= 25 ? { label: 'Breezy', tone: 'text-marigold', ring: 'border-marigold/20', bar: 'from-marigold to-coral' } :
    { label: 'Clear skies', tone: 'text-jade', ring: 'border-jade/20', bar: 'from-jade to-jade' };

  return (
    <div className={cn('rounded-3xl border bg-dusk/50 p-6 hover-lift', forecast.ring)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CloudLightning className={cn('w-4 h-4', forecast.tone)} strokeWidth={2} />
          <p className="eyebrow">Weather ahead · pressure forecast</p>
        </div>
        <span className={cn('text-sm font-semibold', forecast.tone)}>{forecast.label}</span>
      </div>

      <div className="mb-5">
        <div className="flex justify-between text-xs text-faint mb-1.5">
          <span>Calm</span>
          <span className={cn('tnum font-medium', forecast.tone)}>{pressureScore}%</span>
          <span>Stormy</span>
        </div>
        <div className="h-2 bg-white/6 rounded-full overflow-hidden">
          <div className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-1000', forecast.bar)} style={{ width: `${pressureScore}%` }} />
        </div>
      </div>

      <div>
        <p className="eyebrow mb-2.5">{topExam} · three things that move the needle</p>
        <div className="space-y-2">
          {tips.map(tip => (
            <div key={tip} className="flex items-start gap-2.5 text-sm">
              <ArrowRight className="w-3.5 h-3.5 text-marigold mt-0.5 shrink-0" />
              <span className="text-mist leading-relaxed">{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
