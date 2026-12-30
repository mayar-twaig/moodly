import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  where,
} from 'firebase/firestore';
import {
  ALL_EMOTIONS,
  AnalysisResult,
  ChatMessage,
  DEFAULT_PREFERENCES,
  DetectedLanguage,
  EmotionKey,
  MimiMood,
  SavedAnalysis,
  SavedConversation,
  TalkMode,
  UILanguage,
  UserPreferences,
  UserProfileDoc,
} from '../types/moodly';
import { db, handleFirestoreError, OperationType } from './firebase';

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.slice(0, 64);
}

function toIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function sanitizeEmotion(raw: unknown): EmotionKey {
  if (typeof raw === 'string' && ALL_EMOTIONS.includes(raw as EmotionKey)) {
    return raw as EmotionKey;
  }
  return EmotionKey.Neutral;
}

function sanitizeLanguage(raw: unknown): DetectedLanguage {
  if (
    raw === 'Egyptian Arabic' ||
    raw === 'Modern Standard Arabic' ||
    raw === 'English' ||
    raw === 'Mixed'
  ) {
    return raw;
  }
  return 'Mixed';
}

// ---------- User Profile & Preferences ----------

export async function getOrCreateUserProfile(
  uid: string,
  fallbackDisplayName: string,
  defaultLanguage: UILanguage
): Promise<UserProfileDoc> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        ownerId: uid,
        displayName: typeof d.displayName === 'string' ? d.displayName : fallbackDisplayName,
        uiLanguage:
          d.uiLanguage === 'ar-EG' || d.uiLanguage === 'ar' || d.uiLanguage === 'en'
            ? d.uiLanguage
            : defaultLanguage,
        saveAnalysesByDefault:
          typeof d.saveAnalysesByDefault === 'boolean'
            ? d.saveAnalysesByDefault
            : DEFAULT_PREFERENCES.saveAnalysesByDefault,
        saveOriginalText:
          typeof d.saveOriginalText === 'boolean'
            ? d.saveOriginalText
            : DEFAULT_PREFERENCES.saveOriginalText,
        saveConversations:
          typeof d.saveConversations === 'boolean'
            ? d.saveConversations
            : DEFAULT_PREFERENCES.saveConversations,
        hasConsentedToSaveChats:
          typeof d.hasConsentedToSaveChats === 'boolean'
            ? d.hasConsentedToSaveChats
            : DEFAULT_PREFERENCES.hasConsentedToSaveChats,
        includeChatsInStats:
          typeof d.includeChatsInStats === 'boolean'
            ? d.includeChatsInStats
            : DEFAULT_PREFERENCES.includeChatsInStats,
      };
    }

    const cleanName = fallbackDisplayName.trim().slice(0, 80) || 'Friend';
    const newDoc = {
      ownerId: uid,
      displayName: cleanName,
      uiLanguage: defaultLanguage,
      saveAnalysesByDefault: DEFAULT_PREFERENCES.saveAnalysesByDefault,
      saveOriginalText: DEFAULT_PREFERENCES.saveOriginalText,
      saveConversations: DEFAULT_PREFERENCES.saveConversations,
      hasConsentedToSaveChats: DEFAULT_PREFERENCES.hasConsentedToSaveChats,
      includeChatsInStats: DEFAULT_PREFERENCES.includeChatsInStats,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newDoc);

    return {
      ownerId: uid,
      displayName: cleanName,
      uiLanguage: defaultLanguage,
      saveAnalysesByDefault: DEFAULT_PREFERENCES.saveAnalysesByDefault,
      saveOriginalText: DEFAULT_PREFERENCES.saveOriginalText,
      saveConversations: DEFAULT_PREFERENCES.saveConversations,
      hasConsentedToSaveChats: DEFAULT_PREFERENCES.hasConsentedToSaveChats,
      includeChatsInStats: DEFAULT_PREFERENCES.includeChatsInStats,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserPreferences & { displayName: string }>
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  // Build strict allowed payload matching firestore.rules affectedKeys().hasOnly(...)
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof updates.displayName === 'string') {
    payload.displayName = updates.displayName.trim().slice(0, 80);
  }
  if (
    updates.uiLanguage === 'ar-EG' ||
    updates.uiLanguage === 'ar' ||
    updates.uiLanguage === 'en'
  ) {
    payload.uiLanguage = updates.uiLanguage;
  }
  if (typeof updates.saveAnalysesByDefault === 'boolean') {
    payload.saveAnalysesByDefault = updates.saveAnalysesByDefault;
  }
  if (typeof updates.saveOriginalText === 'boolean') {
    payload.saveOriginalText = updates.saveOriginalText;
  }
  if (typeof updates.saveConversations === 'boolean') {
    payload.saveConversations = updates.saveConversations;
  }
  if (typeof updates.hasConsentedToSaveChats === 'boolean') {
    payload.hasConsentedToSaveChats = updates.hasConsentedToSaveChats;
  }
  if (typeof updates.includeChatsInStats === 'boolean') {
    payload.includeChatsInStats = updates.includeChatsInStats;
  }

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Emotion Analyses ----------

export async function saveAnalysis(params: {
  uid: string;
  originalText: string;
  saveOriginalText: boolean;
  result: AnalysisResult;
  wordCount: number;
  charCount: number;
}): Promise<SavedAnalysis> {
  const id = makeSafeId('anl');
  const path = `users/${params.uid}/analyses/${id}`;
  const ref = doc(db, 'users', params.uid, 'analyses', id);

  const safeSecondary = params.result.secondary_emotions.slice(0, 4);
  const safeEvidence = params.result.evidence_phrases
    .map((p) => p.slice(0, 250))
    .slice(0, 12);
  const safeConfidenceEntries = Object.entries(params.result.confidence).slice(0, 12);
  const safeConfidence: Record<string, number> = {};
  for (const [k, v] of safeConfidenceEntries) {
    safeConfidence[k] = Math.max(0, Math.min(1, Number(v) || 0));
  }

  const docData: Record<string, unknown> = {
    ownerId: params.uid,
    originalText: params.saveOriginalText ? params.originalText.slice(0, 6000) : null,
    textSaved: params.saveOriginalText,
    language: params.result.language,
    primaryEmotion: params.result.primary_emotion,
    secondaryEmotions: safeSecondary,
    confidence: safeConfidence,
    explanation: params.result.explanation.slice(0, 1500),
    evidencePhrases: safeEvidence,
    wordCount: Math.min(5000, Math.max(0, Math.round(params.wordCount))),
    charCount: Math.min(6000, Math.max(0, Math.round(params.charCount))),
    createdAt: serverTimestamp(),
  };

  if (params.result.nuance_notes) {
    docData.nuanceNotes = params.result.nuance_notes.slice(0, 800);
  }

  try {
    await setDoc(ref, docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    ownerId: params.uid,
    originalText: params.saveOriginalText ? params.originalText.slice(0, 6000) : null,
    textSaved: params.saveOriginalText,
    language: params.result.language,
    primaryEmotion: params.result.primary_emotion,
    secondaryEmotions: safeSecondary,
    confidence: safeConfidence,
    explanation: params.result.explanation.slice(0, 1500),
    evidencePhrases: safeEvidence,
    nuanceNotes: params.result.nuance_notes?.slice(0, 800),
    wordCount: Math.min(5000, Math.max(0, Math.round(params.wordCount))),
    charCount: Math.min(6000, Math.max(0, Math.round(params.charCount))),
    createdAt: new Date().toISOString(),
  };
}

export async function listAnalyses(uid: string): Promise<SavedAnalysis[]> {
  const path = `users/${uid}/analyses`;
  try {
    const q = query(
      collection(db, 'users', uid, 'analyses'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: uid,
        originalText: typeof d.originalText === 'string' ? d.originalText : null,
        textSaved: Boolean(d.textSaved),
        language: sanitizeLanguage(d.language),
        primaryEmotion: sanitizeEmotion(d.primaryEmotion),
        secondaryEmotions: Array.isArray(d.secondaryEmotions)
          ? d.secondaryEmotions.map(sanitizeEmotion)
          : [],
        confidence:
          typeof d.confidence === 'object' && d.confidence !== null
            ? (d.confidence as Record<string, number>)
            : {},
        explanation: typeof d.explanation === 'string' ? d.explanation : '',
        evidencePhrases: Array.isArray(d.evidencePhrases)
          ? d.evidencePhrases.filter((x): x is string => typeof x === 'string')
          : [],
        nuanceNotes: typeof d.nuanceNotes === 'string' ? d.nuanceNotes : undefined,
        wordCount: typeof d.wordCount === 'number' ? d.wordCount : 0,
        charCount: typeof d.charCount === 'number' ? d.charCount : 0,
        createdAt: toIso(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAnalysis(uid: string, analysisId: string): Promise<void> {
  const path = `users/${uid}/analyses/${analysisId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'analyses', analysisId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Talk to Mimi (فضفضلي) Conversations ----------

export async function listConversations(uid: string): Promise<SavedConversation[]> {
  const path = `users/${uid}/conversations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: uid,
        title: typeof d.title === 'string' ? d.title : 'Conversation',
        mode:
          d.mode === 'listen' ||
          d.mode === 'understand' ||
          d.mode === 'solve' ||
          d.mode === 'encourage'
            ? d.mode
            : 'listen',
        language:
          d.language === 'ar-EG' || d.language === 'ar' || d.language === 'en'
            ? d.language
            : 'ar-EG',
        messageCount: typeof d.messageCount === 'number' ? d.messageCount : 0,
        includeInStats: Boolean(d.includeInStats),
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createConversation(params: {
  uid: string;
  title: string;
  mode: TalkMode;
  language: UILanguage;
  includeInStats: boolean;
}): Promise<SavedConversation> {
  const id = makeSafeId('chat');
  const path = `users/${params.uid}/conversations/${id}`;
  const ref = doc(db, 'users', params.uid, 'conversations', id);
  const cleanTitle = params.title.trim().slice(0, 120) || 'Talk to Mimi';

  try {
    await setDoc(ref, {
      ownerId: params.uid,
      title: cleanTitle,
      mode: params.mode,
      language: params.language,
      messageCount: 0,
      includeInStats: params.includeInStats,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const now = new Date().toISOString();
  return {
    id,
    ownerId: params.uid,
    title: cleanTitle,
    mode: params.mode,
    language: params.language,
    messageCount: 0,
    includeInStats: params.includeInStats,
    createdAt: now,
    updatedAt: now,
  };
}

export async function listConversationMessages(
  uid: string,
  conversationId: string
): Promise<ChatMessage[]> {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        role: d.role === 'assistant' ? 'assistant' : 'user',
        content: typeof d.content === 'string' ? d.content : '',
        mimiMood: typeof d.mimiMood === 'string' ? (d.mimiMood as MimiMood) : undefined,
        safetyAlert: Boolean(d.safetyAlert),
        createdAt: toIso(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function appendChatTurn(params: {
  uid: string;
  conversationId: string;
  userMessage: string;
  assistantMessage: string;
  mimiMood: MimiMood;
  safetyAlert: boolean;
  newTotalCount: number;
  mode: TalkMode;
  title?: string;
}): Promise<{ userMsg: ChatMessage; assistantMsg: ChatMessage }> {
  const convRef = doc(db, 'users', params.uid, 'conversations', params.conversationId);
  const userMsgId = makeSafeId('m_u');
  const aiMsgId = makeSafeId('m_a');
  const userMsgRef = doc(
    db,
    'users',
    params.uid,
    'conversations',
    params.conversationId,
    'messages',
    userMsgId
  );
  const aiMsgRef = doc(
    db,
    'users',
    params.uid,
    'conversations',
    params.conversationId,
    'messages',
    aiMsgId
  );

  const path = `users/${params.uid}/conversations/${params.conversationId}`;
  const cleanUser = params.userMessage.slice(0, 4000);
  const cleanAi = params.assistantMessage.slice(0, 4000);

  try {
    const batch = writeBatch(db);
    batch.set(userMsgRef, {
      ownerId: params.uid,
      role: 'user',
      content: cleanUser,
      safetyAlert: false,
      createdAt: serverTimestamp(),
    });
    batch.set(aiMsgRef, {
      ownerId: params.uid,
      role: 'assistant',
      content: cleanAi,
      mimiMood: params.mimiMood,
      safetyAlert: params.safetyAlert,
      createdAt: serverTimestamp(),
    });

    const convUpdate: Record<string, unknown> = {
      messageCount: Math.min(2000, params.newTotalCount),
      mode: params.mode,
      updatedAt: serverTimestamp(),
    };
    if (params.title) {
      convUpdate.title = params.title.trim().slice(0, 120);
    }
    batch.update(convRef, convUpdate);

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  const now = new Date().toISOString();
  return {
    userMsg: {
      id: userMsgId,
      role: 'user',
      content: cleanUser,
      safetyAlert: false,
      createdAt: now,
    },
    assistantMsg: {
      id: aiMsgId,
      role: 'assistant',
      content: cleanAi,
      mimiMood: params.mimiMood,
      safetyAlert: params.safetyAlert,
      createdAt: now,
    },
  };
}

export async function deleteConversation(uid: string, conversationId: string): Promise<void> {
  const path = `users/${uid}/conversations/${conversationId}`;
  try {
    const msgsQuery = query(
      collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const msgsSnap = await getDocs(msgsQuery);
    const batch = writeBatch(db);
    msgsSnap.docs.forEach((m) => batch.delete(m.ref));
    batch.delete(doc(db, 'users', uid, 'conversations', conversationId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Delete All User Data (for Account Deletion) ----------

export async function deleteAllUserData(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    // Delete all analyses (up to 200 per pass)
    const anlSnap = await getDocs(
      query(collection(db, 'users', uid, 'analyses'), where('ownerId', '==', uid), limit(200))
    );
    const batch1 = writeBatch(db);
    anlSnap.docs.forEach((d) => batch1.delete(d.ref));
    await batch1.commit();

    // Delete all conversations and their messages
    const convSnap = await getDocs(
      query(collection(db, 'users', uid, 'conversations'), where('ownerId', '==', uid), limit(100))
    );
    for (const c of convSnap.docs) {
      await deleteConversation(uid, c.id);
    }

    // Finally delete the user profile document
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
