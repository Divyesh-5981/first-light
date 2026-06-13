import { describe, it, expect, beforeEach } from 'vitest';
import {
  saveEntries,
  loadEntries,
  addEntry,
  updateEntry,
  deleteEntry,
  saveApiKey,
  loadApiKey,
  clearAllData,
} from './storage';
import { makeEntry } from '../test/factory';

beforeEach(() => {
  localStorage.clear();
});

describe('entry persistence', () => {
  it('returns an empty array when nothing is stored', () => {
    expect(loadEntries()).toEqual([]);
  });

  it('round-trips entries through localStorage', () => {
    const entries = [makeEntry(), makeEntry()];
    saveEntries(entries);
    expect(loadEntries()).toHaveLength(2);
  });

  it('recovers gracefully from corrupt storage', () => {
    localStorage.setItem('mindmap_wellness_entries', '{not valid json');
    expect(loadEntries()).toEqual([]);
  });

  it('prepends new entries with addEntry', () => {
    const first = makeEntry({ id: 'first' });
    const second = makeEntry({ id: 'second' });
    addEntry(first);
    const result = addEntry(second);
    expect(result[0].id).toBe('second');
    expect(result).toHaveLength(2);
  });

  it('merges fields with updateEntry', () => {
    const entry = makeEntry({ id: 'x', moodScore: 3 });
    saveEntries([entry]);
    const updated = updateEntry('x', { moodScore: 9 });
    expect(updated[0].moodScore).toBe(9);
  });

  it('removes an entry with deleteEntry', () => {
    saveEntries([makeEntry({ id: 'a' }), makeEntry({ id: 'b' })]);
    const remaining = deleteEntry('a');
    expect(remaining.map(e => e.id)).toEqual(['b']);
  });

  it('clears all entries', () => {
    saveEntries([makeEntry()]);
    clearAllData();
    expect(loadEntries()).toEqual([]);
  });
});

describe('api key persistence', () => {
  it('saves and loads the key', () => {
    expect(loadApiKey()).toBe('');
    saveApiKey('AIza-test');
    expect(loadApiKey()).toBe('AIza-test');
  });
});
