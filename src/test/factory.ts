import type { AIAnalysis, WellnessEntry } from '../types/wellness';

let seq = 0;

export function makeAnalysis(overrides: Partial<AIAnalysis> = {}): AIAnalysis {
  return {
    detectedEmotion: 'anxious',
    riskLevel: 'medium',
    mentalScore: 60,
    copingStrategies: ['Breathe', 'Walk', 'Rest', 'Review'],
    mirrorReflection: 'You showed up, and that matters.',
    motivationalMessage: 'Keep going, one step at a time.',
    keyThemes: ['exam anxiety'],
    stressFactors: ['time pressure'],
    summary: 'A steady, honest day.',
    ...overrides,
  };
}

export function makeEntry(overrides: Partial<WellnessEntry> = {}): WellnessEntry {
  seq += 1;
  return {
    id: `entry-${seq}`,
    date: new Date().toISOString(),
    moodScore: 6,
    moodEmoji: '🙂',
    energyLevel: 5,
    stressLevel: 5,
    journalText: 'Studied for a while, felt okay.',
    examFocus: 'NEET',
    aiAnalysis: makeAnalysis(),
    ...overrides,
  };
}

/** ISO timestamp for `n` days before now. */
export function daysAgo(n: number): string {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}
