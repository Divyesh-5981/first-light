import { describe, it, expect, vi, afterEach } from 'vitest';
import { getDemoAnalysis, analyzeWellness } from './ai';
import type { CheckInData } from '../types/wellness';

const base: CheckInData = {
  moodScore: 5,
  moodEmoji: '😐',
  energyLevel: 5,
  stressLevel: 5,
  journalText: 'A normal day of study.',
  examFocus: 'NEET',
};

describe('getDemoAnalysis', () => {
  it('flags an overwhelmed, high-risk state for high stress + low mood', () => {
    const a = getDemoAnalysis({ ...base, moodScore: 2, stressLevel: 9 });
    expect(a.detectedEmotion).toBe('overwhelmed');
    expect(a.riskLevel).toBe('high');
  });

  it('reads a positive day as motivated and low-risk', () => {
    const a = getDemoAnalysis({ ...base, moodScore: 8, stressLevel: 2, energyLevel: 8 });
    expect(a.detectedEmotion).toBe('motivated');
    expect(a.riskLevel).toBe('low');
  });

  it('defaults to an anxious, medium-risk reading in between', () => {
    const a = getDemoAnalysis({ ...base, moodScore: 5, stressLevel: 5 });
    expect(a.detectedEmotion).toBe('anxious');
    expect(a.riskLevel).toBe('medium');
  });

  it('always returns a mentalScore within 0-100 and four coping strategies', () => {
    for (const mood of [1, 5, 10]) {
      for (const stress of [1, 5, 10]) {
        const a = getDemoAnalysis({ ...base, moodScore: mood, stressLevel: stress });
        expect(a.mentalScore).toBeGreaterThanOrEqual(0);
        expect(a.mentalScore).toBeLessThanOrEqual(100);
        expect(a.copingStrategies).toHaveLength(4);
      }
    }
  });
});

describe('analyzeWellness', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockFetch(payload: unknown, ok = true, status = 200) {
    const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok,
        status,
        json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }),
      })),
    );
  }

  it('parses and sanitizes a valid AI response', async () => {
    mockFetch({
      detectedEmotion: 'determined',
      riskLevel: 'low',
      mentalScore: 150, // out of range on purpose
      summary: 'Strong day.',
      copingStrategies: ['a', 'b', 'c', 'd', 'e'], // too many on purpose
      mirrorReflection: 'You are doing the work.',
      motivationalMessage: 'Keep at it.',
      keyThemes: ['focus'],
      stressFactors: [],
    });

    const result = await analyzeWellness(base, 'fake-key');
    expect(result.detectedEmotion).toBe('determined');
    expect(result.mentalScore).toBe(100); // clamped
    expect(result.copingStrategies).toHaveLength(4); // trimmed
  });

  it('throws when the API responds with a non-OK status', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 401,
        json: async () => ({ error: { message: 'Invalid API key' } }),
      })),
    );
    await expect(analyzeWellness(base, 'bad-key')).rejects.toThrow(/Invalid API key/);
  });

  it('throws when the response contains no text', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ candidates: [] }) })),
    );
    await expect(analyzeWellness(base, 'fake-key')).rejects.toThrow();
  });
});
