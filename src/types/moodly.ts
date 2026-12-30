export type UILanguage = 'ar-EG' | 'ar' | 'en';

export type TextLanguageOption = 'auto' | 'Egyptian Arabic' | 'Modern Standard Arabic' | 'English';

export type DetectedLanguage = 'Egyptian Arabic' | 'Modern Standard Arabic' | 'English' | 'Mixed';

export enum EmotionKey {
  Happiness = 'Happiness',
  Sadness = 'Sadness',
  Anger = 'Anger',
  Fear = 'Fear',
  Anxiety = 'Anxiety',
  Love = 'Love',
  Excitement = 'Excitement',
  Frustration = 'Frustration',
  Disappointment = 'Disappointment',
  Hope = 'Hope',
  Surprise = 'Surprise',
  Neutral = 'Neutral',
}

export const ALL_EMOTIONS: EmotionKey[] = [
  EmotionKey.Happiness,
  EmotionKey.Sadness,
  EmotionKey.Anger,
  EmotionKey.Fear,
  EmotionKey.Anxiety,
  EmotionKey.Love,
  EmotionKey.Excitement,
  EmotionKey.Frustration,
  EmotionKey.Disappointment,
  EmotionKey.Hope,
  EmotionKey.Surprise,
  EmotionKey.Neutral,
];

export type MimiMood =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'worried'
  | 'excited'
  | 'thinking'
  | 'neutral'
  | 'caring'
  | 'celebrating'
  | 'safety';

export type TalkMode = 'listen' | 'understand' | 'solve' | 'encourage';

export type AppRoute = 'home' | 'analyze' | 'results' | 'history' | 'stats' | 'talk' | 'settings';

export interface EmotionMeta {
  key: EmotionKey;
  color: string;
  softBg: string;
  textColor: string;
  mimiMood: MimiMood;
}

export const EMOTION_META: Record<EmotionKey, EmotionMeta> = {
  [EmotionKey.Happiness]: {
    key: EmotionKey.Happiness,
    color: '#F2B84B',
    softBg: '#FEF5DC',
    textColor: '#7A5610',
    mimiMood: 'happy',
  },
  [EmotionKey.Sadness]: {
    key: EmotionKey.Sadness,
    color: '#7EA6E0',
    softBg: '#EBF2FC',
    textColor: '#2B4C7E',
    mimiMood: 'sad',
  },
  [EmotionKey.Anger]: {
    key: EmotionKey.Anger,
    color: '#E06D7E',
    softBg: '#FCECEF',
    textColor: '#822737',
    mimiMood: 'angry',
  },
  [EmotionKey.Fear]: {
    key: EmotionKey.Fear,
    color: '#9B82C9',
    softBg: '#F1ECFA',
    textColor: '#4A3573',
    mimiMood: 'worried',
  },
  [EmotionKey.Anxiety]: {
    key: EmotionKey.Anxiety,
    color: '#B589D6',
    softBg: '#F5ECFA',
    textColor: '#563173',
    mimiMood: 'worried',
  },
  [EmotionKey.Love]: {
    key: EmotionKey.Love,
    color: '#EC7AA8',
    softBg: '#FDECF3',
    textColor: '#872951',
    mimiMood: 'happy',
  },
  [EmotionKey.Excitement]: {
    key: EmotionKey.Excitement,
    color: '#F29A63',
    softBg: '#FEF0E6',
    textColor: '#823D17',
    mimiMood: 'excited',
  },
  [EmotionKey.Frustration]: {
    key: EmotionKey.Frustration,
    color: '#D9806C',
    softBg: '#FCEEEB',
    textColor: '#7A3222',
    mimiMood: 'angry',
  },
  [EmotionKey.Disappointment]: {
    key: EmotionKey.Disappointment,
    color: '#9299B8',
    softBg: '#EFF0F6',
    textColor: '#3C415C',
    mimiMood: 'sad',
  },
  [EmotionKey.Hope]: {
    key: EmotionKey.Hope,
    color: '#5DB89A',
    softBg: '#E7F6F0',
    textColor: '#1E5E49',
    mimiMood: 'happy',
  },
  [EmotionKey.Surprise]: {
    key: EmotionKey.Surprise,
    color: '#D98AC9',
    softBg: '#FAEEF8',
    textColor: '#6E2E61',
    mimiMood: 'excited',
  },
  [EmotionKey.Neutral]: {
    key: EmotionKey.Neutral,
    color: '#A59EB3',
    softBg: '#F2F0F5',
    textColor: '#4F495C',
    mimiMood: 'neutral',
  },
};

export interface AnalysisResult {
  language: DetectedLanguage;
  primary_emotion: EmotionKey;
  secondary_emotions: EmotionKey[];
  confidence: Record<string, number>;
  explanation: string;
  evidence_phrases: string[];
  nuance_notes?: string;
}

export interface SavedAnalysis {
  id: string;
  ownerId: string;
  originalText: string | null;
  textSaved: boolean;
  language: DetectedLanguage;
  primaryEmotion: EmotionKey;
  secondaryEmotions: EmotionKey[];
  confidence: Record<string, number>;
  explanation: string;
  evidencePhrases: string[];
  nuanceNotes?: string;
  wordCount: number;
  charCount: number;
  isDemo?: boolean;
  createdAt: string; // ISO string for UI display
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mimiMood?: MimiMood;
  safetyAlert?: boolean;
  createdAt: string;
}

export interface SavedConversation {
  id: string;
  ownerId: string;
  title: string;
  mode: TalkMode;
  language: UILanguage;
  messageCount: number;
  includeInStats: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  uiLanguage: UILanguage;
  saveAnalysesByDefault: boolean;
  saveOriginalText: boolean;
  saveConversations: boolean;
  hasConsentedToSaveChats: boolean;
  includeChatsInStats: boolean;
}

export interface UserProfileDoc {
  ownerId: string;
  displayName: string;
  uiLanguage: UILanguage;
  saveAnalysesByDefault: boolean;
  saveOriginalText: boolean;
  saveConversations: boolean;
  hasConsentedToSaveChats: boolean;
  includeChatsInStats: boolean;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  uiLanguage: 'ar-EG',
  saveAnalysesByDefault: true,
  saveOriginalText: false,
  saveConversations: false,
  hasConsentedToSaveChats: false,
  includeChatsInStats: false,
};

export function emotionToMimiMood(emotion: EmotionKey): MimiMood {
  return EMOTION_META[emotion]?.mimiMood ?? 'neutral';
}

export function countWordsAndChars(text: string): { words: number; chars: number } {
  const trimmed = text.trim();
  if (!trimmed) return { words: 0, chars: 0 };
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  return { words, chars: text.length };
}

export function normalizeConfidenceKey(key: string): string {
  return key.trim().toLowerCase();
}
