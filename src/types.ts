export type EmotionCategory = 'Academic' | 'Career' | 'Relationships' | 'Personal' | 'General';

export type EmotionIntensity = 'Mild' | 'Moderate' | 'High';

export interface GroundingPrompt {
  title: string;
  description: string;
  type: 'breathing' | 'sensory54321' | 'affirmation' | 'reflection';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'confidant';
  text: string;
  timestamp: string;
}

export interface EmotionalAnalysis {
  primaryEmotion: string;
  moodScore: number; // 1 - 100
  intensity: EmotionIntensity;
  emotionalDrivers: string[];
  summary: string;
  empathyResponse: string;
  groundingPrompt: GroundingPrompt;
  reflectionQuestions: string[];
}

export interface JournalEntry {
  id: string;
  timestamp: string; // ISO String
  dateFormatted: string;
  rawInput: string;
  inputMethod: 'voice' | 'text';
  audioDurationSeconds?: number;
  category: EmotionCategory;
  analysis: EmotionalAnalysis;
  isFavorite?: boolean;
  chatThread?: ChatMessage[];
}

export interface QuickMoodCheckIn {
  id: string;
  timestamp: string;
  moodScore: number;
  primaryEmoji: string;
  emotionTag: string;
  note?: string;
}
