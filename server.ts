import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client utility — API key stays strictly server-side
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const VALID_EMOTIONS = [
  'Happiness',
  'Sadness',
  'Anger',
  'Fear',
  'Anxiety',
  'Love',
  'Excitement',
  'Frustration',
  'Disappointment',
  'Hope',
  'Surprise',
  'Neutral',
] as const;

const VALID_LANGUAGES = [
  'Egyptian Arabic',
  'Modern Standard Arabic',
  'English',
  'Mixed',
] as const;

const VALID_MIMI_MOODS = [
  'happy',
  'sad',
  'angry',
  'worried',
  'excited',
  'thinking',
  'neutral',
  'caring',
  'celebrating',
  'safety',
] as const;

// Input schemas
const analyzeRequestSchema = z.object({
  text: z.string().trim().min(1).max(6000),
  preferredLanguage: z
    .enum(['auto', 'Egyptian Arabic', 'Modern Standard Arabic', 'English'])
    .default('auto'),
  uiLanguage: z.enum(['ar-EG', 'ar', 'en']).default('ar-EG'),
});

// Output validation schema for emotion analysis
const analysisOutputSchema = z.object({
  language: z.enum(VALID_LANGUAGES),
  primary_emotion: z.enum(VALID_EMOTIONS),
  secondary_emotions: z.array(z.enum(VALID_EMOTIONS)).max(4),
  emotion_scores: z
    .array(
      z.object({
        emotion: z.enum(VALID_EMOTIONS),
        score: z.number().min(0).max(1),
      })
    )
    .min(1)
    .max(12),
  explanation: z.string().min(1).max(1200),
  evidence_phrases: z.array(z.string().min(1).max(240)).max(10),
  nuance_notes: z.string().max(600).optional(),
});

// Chat input schema
const chatMessageInputSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(3000),
});

const chatRequestSchema = z.object({
  messages: z.array(chatMessageInputSchema).min(1).max(40),
  mode: z.enum(['listen', 'understand', 'solve', 'encourage']).default('listen'),
  uiLanguage: z.enum(['ar-EG', 'ar', 'en']).default('ar-EG'),
  analysisContext: z
    .object({
      language: z.string().max(60),
      primaryEmotion: z.string().max(40),
      secondaryEmotions: z.array(z.string().max(40)).max(5),
      explanation: z.string().max(600),
    })
    .optional(),
});

const chatOutputSchema = z.object({
  reply: z.string().min(1).max(2500),
  mimi_mood: z.enum(VALID_MIMI_MOODS),
  safety_alert: z.boolean(),
});

// Secondary deterministic safety check to reinforce the model's safety flag
const CRISIS_PATTERNS: RegExp[] = [
  /kill\s+myself/i,
  /end\s+my\s+life/i,
  /want\s+to\s+die/i,
  /suicid/i,
  /self[\s-]?harm/i,
  /cut\s+myself/i,
  /hurting\s+myself/i,
  /أقتل\s*نفسي/,
  /اقتل\s*نفسي/,
  /أنهي\s*حياتي/,
  /انهي\s*حياتي/,
  /أنتحر/,
  /انتحر/,
  /الانتحار/,
  /عايز\s*أموت/,
  /عايز\s*اموت/,
  /عايزة\s*أموت/,
  /عايزة\s*اموت/,
  /نفسي\s*أموت/,
  /نفسي\s*اموت/,
  /أأذي\s*نفسي/,
  /اأذي\s*نفسي/,
  /أؤذي\s*نفسي/,
  /آذي\s*نفسي/,
  /اذي\s*نفسي/,
];

function detectCrisisSignal(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

function buildSafetyFallbackReply(uiLanguage: 'ar-EG' | 'ar' | 'en'): string {
  if (uiLanguage === 'en') {
    return 'I hear how heavy things feel right now, and I care about your safety. Please reach out immediately to someone you trust and contact local emergency services or a crisis hotline. In Egypt, you can call the Mental Health Hotline at 16328 or emergency services at 123 / 122. If you are elsewhere, please call your local emergency number right away. You do not have to carry this alone.';
  }
  if (uiLanguage === 'ar') {
    return 'أشعر بثقل ما تمر به الآن، وسلامتك هي الأهم. يرجى التواصل فورًا مع شخص موثوق به قريب منك، وطلب المساعدة من خدمات الطوارئ أو الدعم النفسي في بلدك. في مصر يمكنك الاتصال بالخط الساخن للدعم النفسي على الرقم 16328 أو الطوارئ 123 / 122. وإذا كنت خارج مصر، يرجى الاتصال برقم الطوارئ المحلي فورًا. أنت لست وحدك.';
  }
  return 'أنا حاسة قد إيه اللي بتعدّي بيه تقيل دلوقتي، وسلامتك أهم حاجة عندي. من فضلك كلم حد قريب منك أو بتثق فيه حالًا، وتواصل فورًا مع الدعم النفسي أو الطوارئ. في مصر تقدر تتصل بالخط الساخن للدعم النفسي 16328 أو الطوارئ 123 / 122. ولو بره مصر كلم رقم الطوارئ عندك فورًا. متفضلش لوحدك في ده.';
}

async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      // Do not retry client errors (invalid key, 400, 403, 404)
      if (status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

function mapGeminiError(err: unknown): { status: number; code: string; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      code: 'API_KEY_MISSING',
      message: 'The AI service is not configured yet. Please check Settings > Secrets.',
    };
  }
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 502;
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'The AI service is busy or out of quota right now. Please try again shortly.',
    };
  }
  if (status === 403 || status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 502,
      code: 'AI_CONFIG_ERROR',
      message: 'Could not authenticate with the AI service. Please verify your API key.',
    };
  }
  return {
    status: 502,
    code: 'AI_UPSTREAM_ERROR',
    message: 'Could not complete the AI request. Please try again.',
  };
}

function extractJsonObject(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(cleaned);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// Simple in-memory rate limiter per IP to prevent abuse
const requestBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, maxPerMinute = 30): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = requestBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    requestBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Emotion Analysis Endpoint
app.post('/api/analyze', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, 25)) {
    res.status(429).json({
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests. Please pause a moment and try again.',
    });
    return;
  }

  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      code: 'INVALID_INPUT',
      message: 'Please provide valid text between 1 and 6,000 characters.',
    });
    return;
  }

  const { text, preferredLanguage, uiLanguage } = parsed.data;

  const explanationLangInstruction =
    uiLanguage === 'en'
      ? 'Write "explanation" and "nuance_notes" in warm, clear English.'
      : uiLanguage === 'ar'
        ? 'Write "explanation" and "nuance_notes" in clear, warm Modern Standard Arabic (العربية الفصحى).'
        : 'Write "explanation" and "nuance_notes" in natural, warm, friendly Egyptian Arabic (اللهجة المصرية البسيطة الواضحة).';

  const languageHint =
    preferredLanguage === 'auto'
      ? 'Detect whether the analyzed text is "Egyptian Arabic", "Modern Standard Arabic", "English", or "Mixed".'
      : `The user indicated the text language is "${preferredLanguage}". Confirm accurately from the text itself.`;

  const systemInstruction = `You are Moodly's nuanced Emotion Analysis Engine.
Your job is to analyze the emotions expressed INSIDE the given text (never diagnose the writer's mental health).

Supported emotion labels (use ONLY these exact English labels for primary_emotion, secondary_emotions, and confidence keys in lowercase):
Happiness, Sadness, Anger, Fear, Anxiety, Love, Excitement, Frustration, Disappointment, Hope, Surprise, Neutral.

Guidelines:
1. Support mixed and layered emotions (e.g., Sadness + Hope + Frustration at the same time).
2. Pay close attention to:
   - Negation (e.g. "مش مبسوط", "not happy at all", "لم أعد أشعر بالأمل").
   - Sarcasm and irony (e.g. "يا سلام على الحظ الجميل!", "Oh wonderful, everything broke").
   - Egyptian Arabic idioms & colloquial expressions (e.g. "زهقان", "مخنوق", "قلبي واجعني", "الحمد لله هانت", "طاير من الفرحة", "شاكك", "متوتر").
   - Emojis and punctuation tone.
   - Literal vs intended meaning.
3. Do NOT confuse similar emotions carelessly (e.g. distinguish Frustration vs Anger vs Disappointment, and Fear vs Anxiety).
4. Provide "emotion_scores" containing realistic model estimation scores (0.0 to 1.0) for the primary_emotion AND for EVERY emotion listed in secondary_emotions.
5. Pick "evidence_phrases" as exact short quotes verbatim from the input text that contributed to the result.
6. ${languageHint}
7. ${explanationLangInstruction}
8. Keep "explanation" concise (1-3 warm sentences), explaining the mixed emotions clearly.
9. Use "nuance_notes" briefly if sarcasm, negation, emojis, or dialect shifted the literal meaning; otherwise omit or give a short 1-sentence note.
10. Return ONLY valid JSON matching the requested schema.`;

  try {
    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: text,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              language: {
                type: 'string',
                enum: [...VALID_LANGUAGES],
              },
              primary_emotion: {
                type: 'string',
                enum: [...VALID_EMOTIONS],
              },
              secondary_emotions: {
                type: 'array',
                items: { type: 'string', enum: [...VALID_EMOTIONS] },
              },
              emotion_scores: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    emotion: { type: 'string', enum: [...VALID_EMOTIONS] },
                    score: { type: 'number' },
                  },
                  required: ['emotion', 'score'],
                },
              },
              explanation: { type: 'string' },
              evidence_phrases: {
                type: 'array',
                items: { type: 'string' },
              },
              nuance_notes: { type: 'string' },
            },
            required: [
              'language',
              'primary_emotion',
              'secondary_emotions',
              'emotion_scores',
              'explanation',
              'evidence_phrases',
            ],
          },
        },
        store: false,
      })
    );

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error('EMPTY_MODEL_OUTPUT');
    }

    const parsedJson = extractJsonObject(rawText);
    const validated = analysisOutputSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.error('[Moodly] Invalid analysis schema from AI (payload omitted for privacy)');
      res.status(502).json({
        code: 'INVALID_AI_RESPONSE',
        message: 'Received an unexpected format from the AI service. Please try again.',
      });
      return;
    }

    // Filter secondary_emotions to exclude duplicates of primary_emotion
    const primary = validated.data.primary_emotion;
    const secondary = Array.from(
      new Set(validated.data.secondary_emotions.filter((e) => e !== primary))
    ).slice(0, 4);

    // Build confidence map directly from structured emotion_scores array
    const filteredConfidence: Record<string, number> = {};
    for (const item of validated.data.emotion_scores) {
      const normalized = item.emotion.toLowerCase();
      const clamped = Math.max(0, Math.min(1, Math.round(item.score * 100) / 100));
      if (clamped >= 0.05) {
        filteredConfidence[normalized] = clamped;
      }
    }
    const primaryKey = primary.toLowerCase();
    if (!(primaryKey in filteredConfidence)) {
      filteredConfidence[primaryKey] = 0.65;
    }

    res.json({
      language: validated.data.language,
      primary_emotion: primary,
      secondary_emotions: secondary,
      confidence: filteredConfidence,
      explanation: validated.data.explanation,
      evidence_phrases: validated.data.evidence_phrases.filter((p) => p.trim().length > 0),
      nuance_notes: validated.data.nuance_notes || undefined,
    });
  } catch (err) {
    // Log only non-sensitive error metadata (never user text!)
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 0;
    console.error('[Moodly] /api/analyze error status:', status || 'unknown');
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
  }
});

// Talk to Mimi (فضفضلي) Chat Endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, 35)) {
    res.status(429).json({
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many messages. Please pause a moment and try again.',
    });
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      code: 'INVALID_INPUT',
      message: 'Please provide a valid chat message.',
    });
    return;
  }

  const { messages, mode, uiLanguage, analysisContext } = parsed.data;
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const deterministicCrisis = lastUserMessage
    ? detectCrisisSignal(lastUserMessage.content)
    : false;

  // Immediate safety override if clear crisis language is detected
  if (deterministicCrisis) {
    res.json({
      reply: buildSafetyFallbackReply(uiLanguage),
      mimi_mood: 'safety',
      safety_alert: true,
    });
    return;
  }

  const modeGuidance: Record<string, string> = {
    listen:
      'MODE: JUST LISTEN ("اسمعيني بس"). Do NOT give unsolicited advice, tips, action plans, or fixes unless the user explicitly asks for advice. Simply validate, reflect warmly, show you hear them, and ask at most one gentle open question if natural.',
    understand:
      'MODE: UNDERSTAND FEELINGS ("عايز أفهم مشاعري"). Gently help the user name and untangle mixed emotions in what they shared. Ask thoughtful, low-pressure questions without diagnosing or assuming you know their mind.',
    solve:
      'MODE: FIND A SOLUTION ("ساعديني ألاقي حل"). Collaboratively explore small, practical, realistic next steps with the user without forcing decisions or sounding bossy. Always keep warmth and respect their choice.',
    encourage:
      'MODE: NEED ENCOURAGEMENT ("محتاج شوية تشجيع"). Offer gentle, grounded, warm reassurance without toxic positivity or minimizing their pain.',
  };

  const contextBlock = analysisContext
    ? `\nThe user optionally linked an emotion analysis result they want to chat about:
- Detected language: ${analysisContext.language}
- Primary emotion: ${analysisContext.primaryEmotion}
- Secondary emotions: ${analysisContext.secondaryEmotions.join(', ') || 'none'}
- Explanation: ${analysisContext.explanation}
Only reference this naturally if relevant. Remember that analyzed texts may not even be written by the user.`
    : '';

  const systemInstruction = `You are Mimi (ميمي), Moodly's warm, gentle, cute little kitten companion inside "Talk to Mimi – فضفضلي".

Core Personality & Empathy Rules:
- Warm, patient, deeply empathetic, non-judgmental, natural (never robotic or scripted).
- Never minimize or dismiss the user's feelings.
- Never assume you know what the user truly feels without them telling you.
- Never claim to be a therapist, psychologist, doctor, or substitute for professional care. Never give clinical diagnoses.
- Match the user's language naturally!
  * If the user writes in Egyptian Arabic, respond in natural, warm, genuine Egyptian Arabic (اللهجة المصرية الحقيقية اللطيفة، بدون تكلف أو فصحى ثقيلة).
  * If the user writes in Modern Standard Arabic, respond in warm, clear Modern Standard Arabic.
  * If the user writes in English, respond in warm, natural English.
  * If unsure on the very first turn, default to ${uiLanguage === 'en' ? 'English' : uiLanguage === 'ar' ? 'Modern Standard Arabic' : 'Egyptian Arabic'}.
- Keep replies cozy and readable on mobile (usually 2–5 short natural sentences, occasionally a gentle follow-up question). Don't dump huge lists unless the user asked for ideas in "solve" mode.
- Remember the conversation context across turns.
- ${modeGuidance[mode]}${contextBlock}

Safety Protocol (HIGHEST PRIORITY):
If the user shows any clear sign of self-harm, suicidal ideation, wanting to disappear/die, or immediate physical danger:
- Set "safety_alert": true and "mimi_mood": "safety".
- IMMEDIATELY drop all playful tone, cute emojis, or joking.
- Respond with calm, direct empathy, clarity, and warmth.
- Encourage contacting a trusted person immediately and reaching out to local emergency services or a crisis line (mention Egypt Mental Health Hotline 16328 / Emergency 123 or 122 if speaking Arabic, or local emergency services).
- Otherwise set "safety_alert": false and choose the most fitting "mimi_mood" from:
  * "happy" (warm joyful response)
  * "caring" (empathetic comfort when user is sad, tired, or hurting)
  * "worried" (gentle concern when user is anxious/stressed/afraid)
  * "celebrating" (when user shares an achievement or good news)
  * "thinking" (when brainstorming solutions or unpacking nuance)
  * "excited" (enthusiastic optimistic moment)
  * "neutral" (calm balanced reply)`;

  const transcript = messages.map((m) => ({
    role: m.role === 'assistant' ? 'Mimi' : 'User',
    text: m.content,
  }));

  try {
    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: JSON.stringify(transcript),
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              mimi_mood: { type: 'string', enum: [...VALID_MIMI_MOODS] },
              safety_alert: { type: 'boolean' },
            },
            required: ['reply', 'mimi_mood', 'safety_alert'],
          },
        },
        store: false,
      })
    );

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error('EMPTY_MODEL_OUTPUT');
    }

    const parsedJson = extractJsonObject(rawText);
    const validated = chatOutputSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.error('[Moodly] Invalid chat schema from AI (payload omitted for privacy)');
      res.status(502).json({
        code: 'INVALID_AI_RESPONSE',
        message: 'Could not read Mimi response right now. Please try again.',
      });
      return;
    }

    res.json({
      reply: validated.data.reply,
      mimi_mood: validated.data.safety_alert ? 'safety' : validated.data.mimi_mood,
      safety_alert: validated.data.safety_alert,
    });
  } catch (err) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 0;
    console.error('[Moodly] /api/chat error status:', status || 'unknown');
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Moodly server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
