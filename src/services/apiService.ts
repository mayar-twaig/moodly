import {
  AnalysisResult,
  EmotionKey,
  MimiMood,
  TalkMode,
  TextLanguageOption,
  UILanguage,
} from '../types/moodly';

export interface ApiError {
  code: string;
  message: string;
  status: number;
}

function toApiError(status: number, body: unknown): ApiError {
  if (typeof body === 'object' && body !== null) {
    const maybe = body as { code?: unknown; message?: unknown };
    return {
      status,
      code: typeof maybe.code === 'string' ? maybe.code : 'REQUEST_FAILED',
      message:
        typeof maybe.message === 'string'
          ? maybe.message
          : 'Something went wrong. Please try again.',
    };
  }
  return {
    status,
    code: 'REQUEST_FAILED',
    message: 'Could not reach the server. Please try again.',
  };
}

export async function analyzeTextApi(params: {
  text: string;
  preferredLanguage: TextLanguageOption;
  uiLanguage: UILanguage;
}): Promise<AnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw toApiError(response.status, data);
  }

  return data as AnalysisResult;
}

export interface ChatApiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatApiContext {
  language: string;
  primaryEmotion: EmotionKey;
  secondaryEmotions: EmotionKey[];
  explanation: string;
}

export interface ChatApiResponse {
  reply: string;
  mimi_mood: MimiMood;
  safety_alert: boolean;
}

export async function sendChatMessageApi(params: {
  messages: ChatApiMessage[];
  mode: TalkMode;
  uiLanguage: UILanguage;
  analysisContext?: ChatApiContext;
}): Promise<ChatApiResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw toApiError(response.status, data);
  }

  return data as ChatApiResponse;
}
