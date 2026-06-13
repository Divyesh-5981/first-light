import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react';
import type { WellnessEntry, AppView, CheckInData, AIAnalysis } from '../types/wellness';
import { loadEntries, saveEntries, addEntry, updateEntry, loadApiKey, saveApiKey } from '../lib/storage';
import { analyzeWellness, getDemoAnalysis } from '../lib/ai';
import { generateId } from '../lib/utils';
import { generateSeedData } from '../lib/seedData';

interface WellnessState {
  entries: WellnessEntry[];
  currentView: AppView;
  apiKey: string;
  isAnalyzing: boolean;
  error: string | null;
  lastAnalyzedEntry: WellnessEntry | null;
  showApiModal: boolean;
  useDemo: boolean;
}

type WellnessAction =
  | { type: 'SET_ENTRIES'; payload: WellnessEntry[] }
  | { type: 'SET_VIEW'; payload: AppView }
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'SET_ANALYZING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LAST_ANALYZED'; payload: WellnessEntry | null }
  | { type: 'TOGGLE_API_MODAL'; payload: boolean }
  | { type: 'SET_USE_DEMO'; payload: boolean };

const initialState: WellnessState = {
  entries: [],
  currentView: 'dashboard',
  apiKey: '',
  isAnalyzing: false,
  error: null,
  lastAnalyzedEntry: null,
  showApiModal: false,
  useDemo: false,
};

function reducer(state: WellnessState, action: WellnessAction): WellnessState {
  switch (action.type) {
    case 'SET_ENTRIES': return { ...state, entries: action.payload };
    case 'SET_VIEW': return { ...state, currentView: action.payload };
    case 'SET_API_KEY': return { ...state, apiKey: action.payload };
    case 'SET_ANALYZING': return { ...state, isAnalyzing: action.payload };
    case 'SET_ERROR': return { ...state, error: action.payload };
    case 'SET_LAST_ANALYZED': return { ...state, lastAnalyzedEntry: action.payload };
    case 'TOGGLE_API_MODAL': return { ...state, showApiModal: action.payload };
    case 'SET_USE_DEMO': return { ...state, useDemo: action.payload };
    default: return state;
  }
}

interface WellnessContextType extends WellnessState {
  setView: (view: AppView) => void;
  setApiKey: (key: string) => void;
  submitCheckIn: (data: CheckInData) => Promise<void>;
  deleteEntry: (id: string) => void;
  viewEntry: (entry: WellnessEntry) => void;
  toggleApiModal: (open: boolean) => void;
  loadSeedData: () => void;
  clearError: () => void;
  setUseDemo: (val: boolean) => void;
}

const WellnessContext = createContext<WellnessContextType | null>(null);

export function WellnessProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const saved = loadEntries();
    const key = loadApiKey();
    dispatch({ type: 'SET_ENTRIES', payload: saved });
    if (key) dispatch({ type: 'SET_API_KEY', payload: key });
  }, []);

  const setView = useCallback((view: AppView) => {
    dispatch({ type: 'SET_VIEW', payload: view });
  }, []);

  const setApiKey = useCallback((key: string) => {
    saveApiKey(key);
    dispatch({ type: 'SET_API_KEY', payload: key });
    dispatch({ type: 'SET_USE_DEMO', payload: false });
  }, []);

  const toggleApiModal = useCallback((open: boolean) => {
    dispatch({ type: 'TOGGLE_API_MODAL', payload: open });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const setUseDemo = useCallback((val: boolean) => {
    dispatch({ type: 'SET_USE_DEMO', payload: val });
  }, []);

  const submitCheckIn = useCallback(async (data: CheckInData) => {
    dispatch({ type: 'SET_ANALYZING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    const newEntry: WellnessEntry = {
      id: generateId(),
      date: new Date().toISOString(),
      moodScore: data.moodScore,
      moodEmoji: data.moodEmoji,
      energyLevel: data.energyLevel,
      stressLevel: data.stressLevel,
      journalText: data.journalText,
      examFocus: data.examFocus,
      aiAnalysis: null,
      isAnalyzing: true,
    };

    // Add entry immediately
    const updatedEntries = addEntry(newEntry);
    dispatch({ type: 'SET_ENTRIES', payload: updatedEntries });
    dispatch({ type: 'SET_VIEW', payload: 'journal' });

    // Simulate a brief delay so the demo reflection feels considered.
    const DEMO_ANALYSIS_DELAY_MS = 2000;

    try {
      let analysis: AIAnalysis;
      if (state.apiKey && !state.useDemo) {
        analysis = await analyzeWellness(data, state.apiKey);
      } else {
        // Simulate delay for demo
        await new Promise(r => setTimeout(r, DEMO_ANALYSIS_DELAY_MS));
        analysis = getDemoAnalysis(data);
      }

      const finalEntries = updateEntry(newEntry.id, { aiAnalysis: analysis, isAnalyzing: false });
      dispatch({ type: 'SET_ENTRIES', payload: finalEntries });
      dispatch({ type: 'SET_LAST_ANALYZED', payload: { ...newEntry, aiAnalysis: analysis, isAnalyzing: false } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to analyze. Please check your API key.';
      dispatch({ type: 'SET_ERROR', payload: msg });

      // Fall back to demo
      const analysis = getDemoAnalysis(data);
      const finalEntries = updateEntry(newEntry.id, { aiAnalysis: analysis, isAnalyzing: false });
      dispatch({ type: 'SET_ENTRIES', payload: finalEntries });
      dispatch({ type: 'SET_LAST_ANALYZED', payload: { ...newEntry, aiAnalysis: analysis, isAnalyzing: false } });
    } finally {
      dispatch({ type: 'SET_ANALYZING', payload: false });
    }
  }, [state.apiKey, state.useDemo]);

  const handleDeleteEntry = useCallback((id: string) => {
    const entries = loadEntries().filter(e => e.id !== id);
    saveEntries(entries);
    dispatch({ type: 'SET_ENTRIES', payload: entries });
  }, []);

  const viewEntry = useCallback((entry: WellnessEntry) => {
    dispatch({ type: 'SET_LAST_ANALYZED', payload: entry });
    dispatch({ type: 'SET_VIEW', payload: 'journal' });
  }, []);

  const loadSeedData = useCallback(() => {
    const seed = generateSeedData();
    saveEntries(seed);
    dispatch({ type: 'SET_ENTRIES', payload: seed });
  }, []);

  const value = useMemo<WellnessContextType>(() => ({
    ...state,
    setView,
    setApiKey,
    submitCheckIn,
    deleteEntry: handleDeleteEntry,
    viewEntry,
    toggleApiModal,
    loadSeedData,
    clearError,
    setUseDemo,
  }), [state, setView, setApiKey, submitCheckIn, handleDeleteEntry, viewEntry, toggleApiModal, loadSeedData, clearError, setUseDemo]);

  return (
    <WellnessContext.Provider value={value}>
      {children}
    </WellnessContext.Provider>
  );
}

export function useWellness() {
  const ctx = useContext(WellnessContext);
  if (!ctx) throw new Error('useWellness must be used within WellnessProvider');
  return ctx;
}
