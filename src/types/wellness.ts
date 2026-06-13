export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type EmotionType =
  | 'calm'
  | 'motivated'
  | 'anxious'
  | 'stressed'
  | 'burned_out'
  | 'confused'
  | 'hopeful'
  | 'overwhelmed'
  | 'self_doubt'
  | 'determined';

export type MoodEmoji = '😄' | '🙂' | '😐' | '😔' | '😰' | '😤' | '🥺' | '😓' | '💪' | '🤯';

export interface AIAnalysis {
  detectedEmotion: EmotionType;
  riskLevel: RiskLevel;
  mentalScore: number; // 0-100
  copingStrategies: string[];
  mirrorReflection: string;
  motivationalMessage: string;
  keyThemes: string[];
  stressFactors: string[];
  summary: string;
}

export interface WellnessEntry {
  id: string;
  date: string; // ISO string
  moodScore: number; // 1-10
  moodEmoji: MoodEmoji;
  energyLevel: number; // 1-10
  stressLevel: number; // 1-10
  journalText: string;
  examFocus: string; // which exam they're studying for
  aiAnalysis: AIAnalysis | null;
  isAnalyzing?: boolean;
}

export interface CheckInData {
  moodScore: number;
  moodEmoji: MoodEmoji;
  energyLevel: number;
  stressLevel: number;
  journalText: string;
  examFocus: string;
}

export interface WellnessStats {
  averageMentalScore: number;
  averageStress: number;
  averageMood: number;
  streak: number;
  totalEntries: number;
  dominantEmotion: EmotionType | null;
  riskTrend: 'improving' | 'stable' | 'declining';
}

export type AppView = 'dashboard' | 'checkin' | 'journal' | 'insights' | 'history';
