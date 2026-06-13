import { describe, it, expect } from 'vitest';
import {
  cn,
  generateId,
  formatDate,
  getRiskColor,
  getRiskBg,
  getRiskLabel,
  getScoreColor,
  getScoreGradient,
  getEmotionLabel,
  getEmotionEmoji,
  calculateStreak,
  computeStats,
} from './utils';
import type { RiskLevel } from '../types/wellness';
import { makeEntry, makeAnalysis, daysAgo } from '../test/factory';

describe('cn', () => {
  it('merges class names and resolves Tailwind conflicts', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-cream', false && 'hidden', 'font-display')).toBe('text-cream font-display');
  });
});

describe('generateId', () => {
  it('produces unique, non-empty ids', () => {
    const ids = new Set(Array.from({ length: 200 }, () => generateId()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id.length).toBeGreaterThan(0);
  });
});

describe('formatDate', () => {
  it('formats a valid ISO date', () => {
    expect(formatDate('2026-01-15')).toBe('Jan 15, 2026');
  });

  it('returns the input unchanged when it cannot be parsed', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});

describe('risk helpers', () => {
  const levels: RiskLevel[] = ['low', 'medium', 'high', 'critical'];

  it('maps every risk level to a color, background and label', () => {
    for (const level of levels) {
      expect(getRiskColor(level)).toMatch(/^text-/);
      expect(getRiskBg(level)).toContain('border-');
      expect(getRiskLabel(level).length).toBeGreaterThan(0);
    }
  });

  it('uses jade for low risk and crimson for critical', () => {
    expect(getRiskColor('low')).toBe('text-jade');
    expect(getRiskColor('critical')).toBe('text-crimson');
  });
});

describe('score helpers', () => {
  it('chooses color by threshold bands', () => {
    expect(getScoreColor(90)).toBe('text-jade');
    expect(getScoreColor(60)).toBe('text-marigold');
    expect(getScoreColor(30)).toBe('text-ember');
    expect(getScoreColor(10)).toBe('text-crimson');
  });

  it('returns a gradient for each band', () => {
    expect(getScoreGradient(80)).toContain('from-');
    expect(getScoreGradient(10)).toContain('from-crimson');
  });
});

describe('emotion helpers', () => {
  it('returns a human label and an emoji for known emotions', () => {
    expect(getEmotionLabel('determined')).toBe('Determined');
    expect(getEmotionEmoji('motivated')).toBe('🚀');
  });
});

describe('calculateStreak', () => {
  it('returns 0 for no entries', () => {
    expect(calculateStreak([])).toBe(0);
  });

  it('counts consecutive days', () => {
    const entries = [makeEntry({ date: daysAgo(0) }), makeEntry({ date: daysAgo(1) }), makeEntry({ date: daysAgo(2) })];
    expect(calculateStreak(entries)).toBe(3);
  });

  it('breaks the streak on a gap', () => {
    const entries = [makeEntry({ date: daysAgo(0) }), makeEntry({ date: daysAgo(4) })];
    expect(calculateStreak(entries)).toBe(1);
  });
});

describe('computeStats', () => {
  it('returns a neutral baseline for no entries', () => {
    const stats = computeStats([]);
    expect(stats).toMatchObject({
      averageMentalScore: 0,
      totalEntries: 0,
      dominantEmotion: null,
      riskTrend: 'stable',
    });
  });

  it('averages metrics and finds the dominant emotion', () => {
    const entries = [
      makeEntry({ moodScore: 8, stressLevel: 2, aiAnalysis: makeAnalysis({ mentalScore: 80, detectedEmotion: 'hopeful' }) }),
      makeEntry({ moodScore: 6, stressLevel: 4, aiAnalysis: makeAnalysis({ mentalScore: 60, detectedEmotion: 'hopeful' }) }),
      makeEntry({ moodScore: 4, stressLevel: 6, aiAnalysis: makeAnalysis({ mentalScore: 40, detectedEmotion: 'anxious' }) }),
    ];
    const stats = computeStats(entries);
    expect(stats.totalEntries).toBe(3);
    expect(stats.averageMentalScore).toBe(60);
    expect(stats.averageMood).toBe(6);
    expect(stats.dominantEmotion).toBe('hopeful');
  });

  it('detects an improving trend when recent scores beat older ones', () => {
    const recent = Array.from({ length: 3 }, () => makeEntry({ date: daysAgo(0), aiAnalysis: makeAnalysis({ mentalScore: 85 }) }));
    const older = Array.from({ length: 3 }, () => makeEntry({ date: daysAgo(5), aiAnalysis: makeAnalysis({ mentalScore: 50 }) }));
    expect(computeStats([...recent, ...older]).riskTrend).toBe('improving');
  });

  it('detects a declining trend when recent scores fall', () => {
    const recent = Array.from({ length: 3 }, () => makeEntry({ aiAnalysis: makeAnalysis({ mentalScore: 40 }) }));
    const older = Array.from({ length: 3 }, () => makeEntry({ aiAnalysis: makeAnalysis({ mentalScore: 75 }) }));
    expect(computeStats([...recent, ...older]).riskTrend).toBe('declining');
  });
});
