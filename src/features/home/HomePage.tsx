import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  AppRoute,
  EMOTION_META,
  EmotionKey,
  emotionToMimiMood,
  SavedAnalysis,
} from '../../types/moodly';

interface HomePageProps {
  analyses: SavedAnalysis[];
  onNavigate: (route: AppRoute) => void;
  onQuickAnalyze: (text: string) => void;
  onOpenAnalysis: (analysis: SavedAnalysis) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  analyses,
  onNavigate,
  onQuickAnalyze,
  onOpenAnalysis,
}) => {
  const { t, dir, language } = useLanguage();
  const { user, displayName, isDemoMode, setDemoMode } = useAuth();
  const [quickText, setQuickText] = useState('');
  const [msgIndex, setMsgIndex] = useState(0);

  const latest = analyses[0] ?? null;

  const topEmotion = useMemo<EmotionKey | null>(() => {
    if (analyses.length === 0) return null;
    const counts = new Map<EmotionKey, number>();
    analyses.forEach((a) => {
      counts.set(a.primaryEmotion, (counts.get(a.primaryEmotion) ?? 0) + 1);
    });
    let best: EmotionKey | null = null;
    let bestCount = 0;
    counts.forEach((count, key) => {
      if (count > bestCount) {
        best = key;
        bestCount = count;
      }
    });
    return best;
  }, [analyses]);

  const mimiMood = latest ? emotionToMimiMood(latest.primaryEmotion) : 'happy';
  const greeting = user
    ? `${t.home.greetingUser} ${displayName || t.nav.profile}`
    : t.home.greetingGuest;

  const currentMessage = t.home.mimiMessages[msgIndex % t.home.mimiMessages.length];
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) {
      onNavigate('analyze');
      return;
    }
    onQuickAnalyze(quickText.trim());
  };

  const formatDate = (iso: string) => {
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
    <div className="space-y-8 animate-fade-in-up">
      {/* Hero section featuring Mimi */}
      <section className="moodly-card p-6 md:p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-64 h-64 rounded-full bg-[#F9D8E6]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-16 w-64 h-64 rounded-full bg-[#DCD2F5]/45 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Copy & Actions */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-start">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#7A58BD]">{t.tagline}</p>
              <h1 className="text-3xl md:text-4xl font-bold text-[#4E3775] leading-tight [text-wrap:balance]">
                {greeting}
              </h1>
            </div>

            {/* Quick text input straight from home */}
            <form onSubmit={handleQuickSubmit} className="space-y-3">
              <div className="bg-white border border-[#EADFF0] rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-[#7A58BD]/30 transition-shadow">
                <textarea
                  value={quickText}
                  onChange={(e) => setQuickText(e.target.value)}
                  rows={2}
                  maxLength={6000}
                  placeholder={t.home.quickPlaceholder}
                  className="w-full px-3 py-2 bg-transparent text-sm md:text-base text-[#352747] placeholder:text-[#9686AA] resize-none focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
                  <span className="text-xs text-[#6C5B80]">
                    {t.languages['Egyptian Arabic']} · {t.languages['Modern Standard Arabic']} · {t.languages.English}
                  </span>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 py-2 rounded-full bg-[#7A58BD] text-white text-sm font-medium hover:bg-[#6A49AC] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{quickText.trim() ? t.home.quickAnalyzeBtn : t.home.startAnalysis}</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={() => onNavigate('talk')}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#FDF0F5] border border-[#F2D2E1] text-[#872951] hover:bg-[#F9D8E6]/70 transition-colors text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{t.home.openTalk}</span>
              </button>

              {!user && !isDemoMode && (
                <button
                  type="button"
                  onClick={() => setDemoMode(true)}
                  className="min-h-[44px] px-4 py-2.5 rounded-full text-[#6C5B80] hover:text-[#4E3775] hover:bg-[#F1ECFB] transition-colors text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.home.tryDemo}
                </button>
              )}
            </div>
          </div>

          {/* Central Mimi Mascot with clickable rotating greeting */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setMsgIndex((i) => i + 1)}
              className="group focus:outline-none cursor-pointer"
              aria-label="Next Mimi message"
            >
              <MimiMascot
                mood={mimiMood}
                size="xl"
                bubble={currentMessage}
                dir={dir}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Summary & Latest Analysis Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Latest Analysis */}
        <div className="lg:col-span-7 moodly-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold text-[#4E3775]">{t.home.latestTitle}</h2>
              {latest && (
                <span className="text-xs text-[#6C5B80] tabular-nums">
                  {formatDate(latest.createdAt)} · {t.languages[latest.language]}
                </span>
              )}
            </div>

            {latest ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: EMOTION_META[latest.primaryEmotion].softBg,
                    }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{
                        backgroundColor: EMOTION_META[latest.primaryEmotion].color,
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-[#352747]">
                      {t.emotions[latest.primaryEmotion]}
                    </p>
                    {latest.secondaryEmotions.length > 0 && (
                      <p className="text-xs text-[#6C5B80] truncate">
                        {latest.secondaryEmotions.map((e) => t.emotions[e]).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#4D3F61] leading-relaxed line-clamp-2">
                  {latest.explanation}
                </p>
              </div>
            ) : (
              <div className="py-4 space-y-1.5">
                <p className="text-base font-semibold text-[#4E3775]">{t.home.noLatestTitle}</p>
                <p className="text-sm text-[#6C5B80] leading-relaxed">{t.home.noLatestBody}</p>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EADFF0] flex justify-end">
            {latest ? (
              <button
                type="button"
                onClick={() => onOpenAnalysis(latest)}
                className="text-sm font-semibold text-[#7A58BD] hover:text-[#5E4585] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{t.history.openBtn}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('analyze')}
                className="text-sm font-semibold text-[#7A58BD] hover:text-[#5E4585] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{t.home.startAnalysis}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Compact Metrics */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="moodly-card p-6 flex flex-col justify-between">
            <span className="text-xs font-medium text-[#6C5B80]">{t.home.totalAnalyses}</span>
            <p className="text-4xl font-bold text-[#4E3775] tabular-nums mt-4">
              {analyses.length}
            </p>
          </div>
          <div className="moodly-card p-6 flex flex-col justify-between">
            <span className="text-xs font-medium text-[#6C5B80]">{t.home.topEmotion}</span>
            <p
              className="text-xl font-bold mt-4 leading-snug"
              style={{
                color: topEmotion ? EMOTION_META[topEmotion].textColor : '#6C5B80',
              }}
            >
              {topEmotion ? t.emotions[topEmotion] : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Shortcuts */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#4E3775] px-1">{t.home.shortcutsTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('talk')}
            className="moodly-card p-6 text-start hover:bg-[#FDF0F5]/80 transition-colors cursor-pointer group flex flex-col justify-between gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#FDF0F5] text-[#D9578C] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#4E3775]">{t.nav.talk}</h3>
              <p className="text-sm text-[#6C5B80] leading-relaxed">{t.home.talkShortcutDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="moodly-card p-6 text-start hover:bg-[#F1ECFB]/70 transition-colors cursor-pointer group flex flex-col justify-between gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#F1ECFB] text-[#7A58BD] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#4E3775]">{t.nav.history}</h3>
              <p className="text-sm text-[#6C5B80] leading-relaxed">{t.home.historyShortcutDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('stats')}
            className="moodly-card p-6 text-start hover:bg-[#FEEFE6]/80 transition-colors cursor-pointer group flex flex-col justify-between gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#FEEFE6] text-[#C86E43] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#4E3775]">{t.nav.stats}</h3>
              <p className="text-sm text-[#6C5B80] leading-relaxed">{t.home.statsShortcutDesc}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
