import type { WellnessEntry } from '../types/wellness';

const STORAGE_KEY = 'mindmap_wellness_entries';
const API_KEY_STORAGE = 'mindmap_gemini_api_key';

export function saveEntries(entries: WellnessEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save entries:', e);
  }
}

export function loadEntries(): WellnessEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as WellnessEntry[];
  } catch {
    return [];
  }
}

export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key);
}

export function loadApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) ?? '';
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function addEntry(entry: WellnessEntry): WellnessEntry[] {
  const entries = loadEntries();
  const updated = [entry, ...entries];
  saveEntries(updated);
  return updated;
}

export function updateEntry(id: string, updates: Partial<WellnessEntry>): WellnessEntry[] {
  const entries = loadEntries();
  const updated = entries.map(e => e.id === id ? { ...e, ...updates } : e);
  saveEntries(updated);
  return updated;
}

export function deleteEntry(id: string): WellnessEntry[] {
  const entries = loadEntries();
  const updated = entries.filter(e => e.id !== id);
  saveEntries(updated);
  return updated;
}
