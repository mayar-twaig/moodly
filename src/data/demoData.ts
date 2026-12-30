import { EmotionKey, SavedAnalysis } from '../types/moodly';

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

/**
 * Clearly labeled sample data used ONLY when the user explicitly activates Demo Mode.
 * Never persisted to a user's Firestore account.
 */
export const DEMO_ANALYSES: SavedAnalysis[] = [
  {
    id: 'demo_1',
    ownerId: 'demo',
    originalText: 'I am exhausted, but I still believe things will get better.',
    textSaved: true,
    language: 'English',
    primaryEmotion: EmotionKey.Sadness,
    secondaryEmotions: [EmotionKey.Hope, EmotionKey.Frustration],
    confidence: {
      sadness: 0.82,
      hope: 0.71,
      frustration: 0.55,
    },
    explanation:
      'النص يعبر عن إرهاق وإحباط واضحين، مع الحفاظ على شعور صادق بالأمل والتفاؤل تجاه المستقبل.',
    evidencePhrases: ['I am exhausted', 'things will get better'],
    nuanceNotes: 'مزيج متوازن بين التعب الحالي والتطلع لما هو قادم.',
    wordCount: 11,
    charCount: 58,
    isDemo: true,
    createdAt: daysAgo(1),
  },
  {
    id: 'demo_2',
    ownerId: 'demo',
    originalText:
      'الحمد لله خلصت المشروع بعد شهور تعب! بجد مش مصدق نفسي وطاير من الفرحة بس لسه قلقان من رد فعل المدير.',
    textSaved: true,
    language: 'Egyptian Arabic',
    primaryEmotion: EmotionKey.Excitement,
    secondaryEmotions: [EmotionKey.Happiness, EmotionKey.Anxiety],
    confidence: {
      excitement: 0.86,
      happiness: 0.79,
      anxiety: 0.52,
    },
    explanation:
      'فرحة كبيرة وحماس بعد إنجاز مجهود طويل، مع لمسة قلق طبيعية حول التقييم القادم.',
    evidencePhrases: ['خلصت المشروع', 'طاير من الفرحة', 'قلقان من رد فعل المدير'],
    nuanceNotes: 'التعبير العامي "طاير من الفرحة" يعكس شدة الحماس والفرح.',
    wordCount: 20,
    charCount: 99,
    isDemo: true,
    createdAt: daysAgo(3),
  },
  {
    id: 'demo_3',
    ownerId: 'demo',
    originalText:
      'يا سلام على الحظ الجميل ده! الموبايل وقع واتكسر قبل الاجتماع بخمس دقايق، فعلًا يوم رائع.',
    textSaved: true,
    language: 'Egyptian Arabic',
    primaryEmotion: EmotionKey.Frustration,
    secondaryEmotions: [EmotionKey.Anger, EmotionKey.Disappointment],
    confidence: {
      frustration: 0.88,
      anger: 0.64,
      disappointment: 0.58,
    },
    explanation:
      'النص يستخدم السخرية في "حظ جميل" و"يوم رائع" للتعبير عن إحباط وغضب حقيقيين بسبب الموقف.',
    evidencePhrases: ['يا سلام على الحظ الجميل', 'وقع واتكسر قبل الاجتماع'],
    nuanceNotes: 'تم اكتشاف السخرية — المعنى المقصود معاكس للمعنى الحرفي.',
    wordCount: 16,
    charCount: 87,
    isDemo: true,
    createdAt: daysAgo(5),
  },
  {
    id: 'demo_4',
    ownerId: 'demo',
    originalText: 'شكرًا لكل كلمة دعم وصلتني اليوم، وجودكم بجانبي يمنحني طمأنينة ومحبة كبيرة.',
    textSaved: true,
    language: 'Modern Standard Arabic',
    primaryEmotion: EmotionKey.Love,
    secondaryEmotions: [EmotionKey.Happiness, EmotionKey.Hope],
    confidence: {
      love: 0.85,
      happiness: 0.74,
      hope: 0.49,
    },
    explanation: 'يعبر النص عن امتنان ومودة عميقين، مع شعور بالطمأنينة والدعم العاطفي.',
    evidencePhrases: ['كل كلمة دعم', 'طمأنينة ومحبة كبيرة'],
    wordCount: 12,
    charCount: 74,
    isDemo: true,
    createdAt: daysAgo(9),
  },
  {
    id: 'demo_5',
    ownerId: 'demo',
    originalText:
      'I really thought this week would go smoothly, yet nothing went according to plan.',
    textSaved: true,
    language: 'English',
    primaryEmotion: EmotionKey.Disappointment,
    secondaryEmotions: [EmotionKey.Frustration, EmotionKey.Sadness],
    confidence: {
      disappointment: 0.81,
      frustration: 0.68,
      sadness: 0.44,
    },
    explanation: 'Tone reflects unmet expectations and quiet frustration about a difficult week.',
    evidencePhrases: ['thought this week would go smoothly', 'nothing went according to plan'],
    wordCount: 14,
    charCount: 81,
    isDemo: true,
    createdAt: daysAgo(14),
  },
];
