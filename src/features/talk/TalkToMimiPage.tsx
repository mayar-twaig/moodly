import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  MessageCircle,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { ChatApiContext, sendChatMessageApi } from '../../services/apiService';
import {
  appendChatTurn,
  createConversation,
  deleteConversation,
  listConversationMessages,
  listConversations,
} from '../../services/storageService';
import {
  ChatMessage,
  MimiMood,
  SavedAnalysis,
  SavedConversation,
  TalkMode,
} from '../../types/moodly';

interface TalkToMimiPageProps {
  linkedAnalysis: SavedAnalysis | null;
  onClearLinkedAnalysis: () => void;
}

const MODE_ORDER: TalkMode[] = ['listen', 'understand', 'solve', 'encourage'];

export const TalkToMimiPage: React.FC<TalkToMimiPageProps> = ({
  linkedAnalysis,
  onClearLinkedAnalysis,
}) => {
  const { t, dir, language } = useLanguage();
  const { user, preferences, updatePreferences, openAuthModal } = useAuth();

  const [mode, setMode] = useState<TalkMode>('listen');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [mimiMood, setMimiMood] = useState<MimiMood>('caring');
  const [safetyActive, setSafetyActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);

  // Conversation persistence state (strictly opt-in with explicit consent)
  const [conversations, setConversations] = useState<SavedConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  const canPersist = Boolean(user && preferences.saveConversations && preferences.hasConsentedToSaveChats);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (messages.length > 0 || sending) {
      scrollToBottom();
    }
  }, [messages.length, sending, scrollToBottom]);

  // Load saved conversations ONLY when user is signed in AND consented to saving
  useEffect(() => {
    if (!canPersist || !user) {
      setConversations([]);
      return;
    }
    let cancelled = false;
    listConversations(user.uid)
      .then((list) => {
        if (!cancelled) setConversations(list);
      })
      .catch(() => {
        // surfaced cleanly without leaking sensitive info
      });
    return () => {
      cancelled = true;
    };
  }, [canPersist, user]);

  const startNewChat = () => {
    setMessages([]);
    setActiveConversationId(null);
    setMimiMood('caring');
    setSafetyActive(false);
    setErrorMsg('');
    setLastFailedText(null);
    setDrawerOpen(false);
  };

  const openSavedConversation = async (conv: SavedConversation) => {
    if (!user) return;
    try {
      const loaded = await listConversationMessages(user.uid, conv.id);
      setMessages(loaded);
      setActiveConversationId(conv.id);
      setMode(conv.mode);
      const lastAi = [...loaded].reverse().find((m) => m.role === 'assistant');
      setMimiMood(lastAi?.mimiMood ?? 'caring');
      setSafetyActive(Boolean(lastAi?.safetyAlert));
      setErrorMsg('');
      setDrawerOpen(false);
    } catch {
      setErrorMsg(t.talk.errorBanner);
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    if (!user) return;
    try {
      await deleteConversation(user.uid, convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversationId === convId) {
        startNewChat();
      }
      setConfirmDeleteId(null);
    } catch {
      setErrorMsg(t.talk.errorBanner);
    }
  };

  const handleEnableSaveToggle = () => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!preferences.hasConsentedToSaveChats || !preferences.saveConversations) {
      setShowConsentModal(true);
    } else {
      void updatePreferences({ saveConversations: false });
    }
  };

  const confirmEnableSaving = async () => {
    await updatePreferences({
      hasConsentedToSaveChats: true,
      saveConversations: true,
    });
    setShowConsentModal(false);
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || sending) return;

    setErrorMsg('');
    setLastFailedText(null);

    const tempUserMsg: ChatMessage = {
      id: `tmp_u_${Date.now()}`,
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, tempUserMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);
    if (!safetyActive) {
      setMimiMood('thinking');
    }

    const analysisContext: ChatApiContext | undefined = linkedAnalysis
      ? {
          language: linkedAnalysis.language,
          primaryEmotion: linkedAnalysis.primaryEmotion,
          secondaryEmotions: linkedAnalysis.secondaryEmotions,
          explanation: linkedAnalysis.explanation,
        }
      : undefined;

    try {
      const response = await sendChatMessageApi({
        messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        mode,
        uiLanguage: language,
        analysisContext,
      });

      const nextMood: MimiMood = response.safety_alert ? 'safety' : response.mimi_mood;
      const aiMsg: ChatMessage = {
        id: `tmp_a_${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        mimiMood: nextMood,
        safetyAlert: response.safety_alert,
        createdAt: new Date().toISOString(),
      };

      setMimiMood(nextMood);
      if (response.safety_alert) {
        setSafetyActive(true);
      }

      if (canPersist && user) {
        let convId = activeConversationId;
        const firstTitle = clean.slice(0, 60);
        if (!convId) {
          const created = await createConversation({
            uid: user.uid,
            title: firstTitle,
            mode,
            language,
            includeInStats: false, // Never automatically included in Statistics
          });
          convId = created.id;
          setActiveConversationId(convId);
          setConversations((prev) => [created, ...prev]);
        }

        const saved = await appendChatTurn({
          uid: user.uid,
          conversationId: convId,
          userMessage: clean,
          assistantMessage: response.reply,
          mimiMood: nextMood,
          safetyAlert: response.safety_alert,
          newTotalCount: nextHistory.length + 1,
          mode,
          title: messages.length === 0 ? firstTitle : undefined,
        });

        setMessages([...messages, saved.userMsg, saved.assistantMsg]);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messageCount: nextHistory.length + 1,
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
        );
      } else {
        setMessages([...nextHistory, aiMsg]);
      }
    } catch {
      // Restore the user's message so nothing is lost on error
      setMessages(messages);
      setInput(clean);
      setLastFailedText(clean);
      setErrorMsg(t.talk.errorBanner);
      setMimiMood(safetyActive ? 'safety' : 'worried');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const formatShortDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'ar-EG', {
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.talk.title}</h1>
          <p className="text-xs md:text-sm text-[#6C5B80]">{t.talk.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEnableSaveToggle}
            className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              canPersist
                ? 'bg-[#E7F6F0] text-[#1E5E49]'
                : 'bg-[#F1ECFB] text-[#5E4585] hover:bg-[#E4DAF7]'
            }`}
          >
            {canPersist ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{canPersist ? t.talk.savedMode : t.talk.unsavedMode}</span>
          </button>

          {canPersist && (
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="lg:hidden min-h-[40px] px-3.5 py-2 rounded-full bg-white border border-[#EADFF0] text-[#4E3775] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.talk.conversationsTitle}</span>
            </button>
          )}

          <button
            type="button"
            onClick={startNewChat}
            className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#FDF0F5] border border-[#F2D2E1] text-[#872951] hover:bg-[#F9D8E6]/70 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.talk.newChat}</span>
          </button>
        </div>
      </div>

      {/* Main Layout: optional saved sidebar + chat canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Saved conversations sidebar (desktop when saving is enabled) */}
        {canPersist && (
          <aside className="hidden lg:flex lg:col-span-3 moodly-card p-4 flex-col gap-3 max-h-[68dvh]">
            <h2 className="text-xs font-bold text-[#5E4585] px-1">{t.talk.conversationsTitle}</h2>
            {conversations.length === 0 ? (
              <p className="text-xs text-[#8B76A4] px-1 py-4">{t.talk.noConversations}</p>
            ) : (
              <div className="space-y-1.5 overflow-y-auto flex-1 pe-1">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`rounded-xl p-2.5 transition-colors flex items-start justify-between gap-2 ${
                      activeConversationId === conv.id
                        ? 'bg-[#F1ECFB] text-[#4E3775]'
                        : 'hover:bg-[#FFFBF7] text-[#352747]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void openSavedConversation(conv)}
                      className="text-start min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-semibold truncate">{conv.title}</p>
                      <p className="text-[11px] text-[#6C5B80] tabular-nums mt-0.5">
                        {formatShortDate(conv.updatedAt)} · {conv.messageCount}
                      </p>
                    </button>
                    {confirmDeleteId === conv.id ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteConversation(conv.id)}
                        className="text-[10px] font-bold text-[#DC2626] px-1.5 py-1 cursor-pointer shrink-0"
                      >
                        {t.common.confirm}
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={t.talk.deleteChat}
                        onClick={() => setConfirmDeleteId(conv.id)}
                        className="text-[#9A89B0] hover:text-[#822737] p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-[#6C5B80] pt-2 border-t border-[#EADFF0] leading-relaxed">
              {t.talk.statsSeparateNote}
            </p>
          </aside>
        )}

        {/* Chat Workspace */}
        <section
          className={`${
            canPersist ? 'lg:col-span-9' : 'lg:col-span-12'
          } moodly-card flex flex-col min-h-[60dvh] max-h-[76dvh] md:max-h-[72dvh] overflow-hidden`}
        >
          {/* Optional linked analysis context strip */}
          {linkedAnalysis && (
            <div className="px-4 py-2.5 bg-[#FEEFE6]/75 border-b border-[#F2D5C4] flex items-center justify-between gap-3 text-xs text-[#6B3A20]">
              <span className="truncate">
                {t.talk.aboutContextLabel}: <strong>{t.emotions[linkedAnalysis.primaryEmotion]}</strong>
              </span>
              <button
                type="button"
                onClick={onClearLinkedAnalysis}
                className="font-semibold underline whitespace-nowrap cursor-pointer shrink-0"
              >
                {t.talk.clearContext}
              </button>
            </div>
          )}

          {/* Safety Banner (shown calmly when crisis/self-harm detected) */}
          {safetyActive && (
            <div className="px-5 py-4 bg-[#FDF2F5] border-b border-[#E7C2CE] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#9C2F51] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs md:text-sm text-[#4F2131] leading-relaxed">
                <p className="font-bold">{t.talk.safetyTitle}</p>
                <p>{t.talk.safetyBody}</p>
                <p className="font-semibold">{t.talk.safetyEgyptLine}</p>
                <p className="text-xs opacity-90">{t.talk.safetyGlobalLine}</p>
              </div>
            </div>
          )}

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
            {messages.length === 0 ? (
              /* Warm Welcome Start Screen with Mimi + 4 Mode Choices */
              <div className="flex flex-col items-center text-center max-w-xl mx-auto py-4 space-y-6">
                <MimiMascot
                  mood="caring"
                  size="lg"
                  bubble={t.talk.welcomeMessage}
                  dir={dir}
                />

                <div className="w-full space-y-3">
                  <p className="text-xs font-semibold text-[#5E4585]">{t.talk.modesTitle}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MODE_ORDER.map((m) => {
                      const active = mode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMode(m)}
                          className={`p-3.5 rounded-2xl text-start border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FDF0F5] border-[#E7A8C4] text-[#5C223D]'
                              : 'bg-white border-[#EADFF0] text-[#352747] hover:bg-[#F1ECFB]/50'
                          }`}
                        >
                          <p className="text-sm font-bold">{t.talk.modes[m].label}</p>
                          <p className="text-xs text-[#6C5B80] mt-1 leading-relaxed">
                            {t.talk.modes[m].desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!user && (
                  <p className="text-xs text-[#6C5B80]">{t.talk.demoSaveNotice}</p>
                )}
              </div>
            ) : (
              <>
                {/* Compact reactive Mimi header bar inside active chat */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EADFF0]">
                  <div className="flex items-center gap-3">
                    <MimiMascot mood={mimiMood} size="xs" speaking={sending} dir={dir} />
                    <div>
                      <p className="text-sm font-bold text-[#4E3775]">Mimi</p>
                      <p className="text-[11px] text-[#6C5B80]">{t.talk.modes[mode].label}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MODE_ORDER.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`min-h-[32px] px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          mode === m
                            ? 'bg-[#7A58BD] text-white'
                            : 'bg-[#F1ECFB] text-[#5E4585] hover:bg-[#E4DAF7]'
                        }`}
                      >
                        {t.talk.modes[m].label}
                      </button>
                    ))}
                  </div>
                </div>

                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] md:max-w-[75%] rounded-3xl px-4 py-3 text-sm md:text-[15px] leading-relaxed whitespace-pre-wrap ${
                          isUser
                            ? 'bg-[#7A58BD] text-white rounded-ee-md'
                            : msg.safetyAlert
                              ? 'bg-[#FDF2F5] border border-[#E7C2CE] text-[#4F2131] rounded-es-md'
                              : 'bg-[#F7F1FC] text-[#352747] rounded-es-md'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex justify-start">
                    <div className="rounded-3xl rounded-es-md bg-[#F7F1FC] px-4 py-3 flex items-center gap-2 text-xs text-[#6C5B80]">
                      <span>{t.talk.typingLabel}</span>
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#A88CE0]"
                          style={{ animation: 'mimiDotPulse 1s infinite ease-in-out' }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#EA8BB4]"
                          style={{ animation: 'mimiDotPulse 1s 0.2s infinite ease-in-out' }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#F5B994]"
                          style={{ animation: 'mimiDotPulse 1s 0.4s infinite ease-in-out' }}
                        />
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={endRef} />
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mx-4 mb-2 px-4 py-2.5 rounded-2xl bg-[#FCECEF] text-[#822737] text-xs flex items-center justify-between gap-3">
              <span>{errorMsg}</span>
              {lastFailedText && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedText)}
                  className="inline-flex items-center gap-1 font-semibold underline whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.talk.retryBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 md:p-4 bg-[#FFFBF7] border-t border-[#EADFF0] flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              maxLength={3000}
              placeholder={t.talk.inputPlaceholder}
              className="flex-1 min-h-[44px] max-h-32 px-4 py-2.5 rounded-2xl bg-white border border-[#EADFF0] text-sm md:text-base text-[#352747] placeholder:text-[#9888AD] resize-none focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t.talk.sendBtn}
              className="min-h-[44px] min-w-[44px] px-4 rounded-2xl bg-[#D9578C] text-white hover:bg-[#C6457A] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">{t.talk.sendBtn}</span>
            </button>
          </form>

          <p className="px-4 py-2 bg-[#FFFBF7] text-[11px] text-[#7D6C91] text-center">
            {t.talk.nonDiagnosticNote}
          </p>
        </section>
      </div>

      {/* Explicit Save Consent Modal */}
      {showConsentModal && (
        <div
          dir={dir}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#352747]/35 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="moodly-card max-w-md w-full p-6 space-y-4 animate-fade-in-up">
            <h3 className="text-lg font-bold text-[#4E3775]">{t.talk.saveConsentTitle}</h3>
            <p className="text-sm text-[#544369] leading-relaxed">{t.talk.saveConsentBody}</p>
            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="min-h-[42px] px-4 py-2 rounded-full bg-[#F1ECFB] text-[#5E4585] text-xs font-semibold cursor-pointer"
              >
                {t.talk.keepUnsaved}
              </button>
              <button
                type="button"
                onClick={() => void confirmEnableSaving()}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#7A58BD] text-white text-xs font-semibold hover:bg-[#6A49AC] cursor-pointer"
              >
                {t.talk.enableSaving}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Conversations Drawer */}
      {drawerOpen && canPersist && (
        <div
          dir={dir}
          className="lg:hidden fixed inset-0 z-50 bg-[#352747]/35 backdrop-blur-sm flex items-end"
        >
          <div className="w-full max-h-[75dvh] bg-[#FFFBF7] rounded-t-3xl p-5 flex flex-col gap-3 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#4E3775]">{t.talk.conversationsTitle}</h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.results.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F1ECFB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 overflow-y-auto flex-1">
              {conversations.length === 0 ? (
                <p className="text-sm text-[#6C5B80] py-6 text-center">{t.talk.noConversations}</p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="p-3 rounded-2xl bg-white border border-[#EADFF0] flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => void openSavedConversation(conv)}
                      className="text-start min-w-0 flex-1"
                    >
                      <p className="text-sm font-semibold truncate">{conv.title}</p>
                      <p className="text-xs text-[#6C5B80] tabular-nums">
                        {formatShortDate(conv.updatedAt)} · {conv.messageCount}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteConversation(conv.id)}
                      aria-label={t.talk.deleteChat}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#822737] hover:bg-[#FCECEF]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
