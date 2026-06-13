import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, differenceInDays } from 'date-fns';
import type { RiskLevel, EmotionType, WellnessEntry, WellnessStats } from '../types/wellness';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(date: string): string {
  try {
    return format(parseISO(date), 'MMM d, yyyy');
  } catch {
    return date;
  }
}

export function formatTime(date: string): string {
  try {
    return format(parseISO(date), 'h:mm a');
  } catch {
    return '';
  }
}

export function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case 'low': return 'text-jade';
    case 'medium': return 'text-marigold';
    case 'high': return 'text-ember';
    case 'critical': return 'text-crimson';
  }
}

export function getRiskBg(risk: RiskLevel): string {
  switch (risk) {
    case 'low': return 'bg-jade/12 border-jade/25';
    case 'medium': return 'bg-marigold/12 border-marigold/25';
    case 'high': return 'bg-ember/12 border-ember/25';
    case 'critical': return 'bg-crimson/12 border-crimson/25';
  }
}

export function getRiskLabel(risk: RiskLevel): string {
  switch (risk) {
    case 'low': return 'Steady';
    case 'medium': return 'Some weight';
    case 'high': return 'Heavy going';
    case 'critical': return 'Reach out';
  }
}

export function getScoreColor(score: number): string {
  if (score >= 75) return 'text-jade';
  if (score >= 50) return 'text-marigold';
  if (score >= 25) return 'text-ember';
  return 'text-crimson';
}

export function getScoreGradient(score: number): string {
  if (score >= 75) return 'from-jade to-jade';
  if (score >= 50) return 'from-marigold to-coral';
  if (score >= 25) return 'from-ember to-coral';
  return 'from-crimson to-ember';
}

export function getEmotionLabel(emotion: EmotionType): string {
  const labels: Record<EmotionType, string> = {
    calm: 'Calm & Centered',
    motivated: 'Motivated',
    anxious: 'Anxious',
    stressed: 'Stressed',
    burned_out: 'Burned Out',
    confused: 'Confused',
    hopeful: 'Hopeful',
    overwhelmed: 'Overwhelmed',
    self_doubt: 'Self-Doubt',
    determined: 'Determined',
  };
  return labels[emotion] || emotion;
}

export function getEmotionEmoji(emotion: EmotionType): string {
  const emojis: Record<EmotionType, string> = {
    calm: '😌',
    motivated: '🚀',
    anxious: '😰',
    stressed: '😤',
    burned_out: '🥱',
    confused: '😕',
    hopeful: '🌟',
    overwhelmed: '🤯',
    self_doubt: '🥺',
    determined: '💪',
  };
  return emojis[emotion] || '😐';
}

export function calculateStreak(entries: WellnessEntry[]): number {
  if (entries.length === 0) return 0;
  const sorted = entries.toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = differenceInDays(parseISO(sorted[i - 1].date), parseISO(sorted[i].date));
    if (diff <= 1) streak++;
    else break;
  }
  return streak;
}

export function computeStats(entries: WellnessEntry[]): WellnessStats {
  if (entries.length === 0) {
    return {
      averageMentalScore: 0,
      averageStress: 0,
      averageMood: 0,
      streak: 0,
      totalEntries: 0,
      dominantEmotion: null,
      riskTrend: 'stable',
    };
  }

  const analyzed = entries.filter(e => e.aiAnalysis);
  const avgMentalScore = analyzed.length > 0
    ? Math.round(analyzed.reduce((sum, e) => sum + (e.aiAnalysis?.mentalScore ?? 0), 0) / analyzed.length)
    : 0;
  const avgStress = Math.round(entries.reduce((sum, e) => sum + e.stressLevel, 0) / entries.length);
  const avgMood = Math.round(entries.reduce((sum, e) => sum + e.moodScore, 0) / entries.length);

  // Dominant emotion
  const emotionCount: Partial<Record<EmotionType, number>> = {};
  analyzed.forEach(e => {
    if (e.aiAnalysis) {
      emotionCount[e.aiAnalysis.detectedEmotion] = (emotionCount[e.aiAnalysis.detectedEmotion] ?? 0) + 1;
    }
  });
  const dominantEmotion = Object.entries(emotionCount).toSorted((a, b) => b[1] - a[1])[0]?.[0] as EmotionType | undefined ?? null;

  // Trend
  let riskTrend: 'improving' | 'stable' | 'declining' = 'stable';
  if (analyzed.length >= 3) {
    const recent = analyzed.slice(0, 3).map(e => e.aiAnalysis!.mentalScore);
    const older = analyzed.slice(3, 6).map(e => e.aiAnalysis!.mentalScore);
    if (older.length > 0) {
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
      if (recentAvg > olderAvg + 5) riskTrend = 'improving';
      else if (recentAvg < olderAvg - 5) riskTrend = 'declining';
    }
  }

  return {
    averageMentalScore: avgMentalScore,
    averageStress: avgStress,
    averageMood: avgMood,
    streak: calculateStreak(entries),
    totalEntries: entries.length,
    dominantEmotion,
    riskTrend,
  };
}
