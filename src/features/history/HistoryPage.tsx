import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, Trash2 } from 'lucide-react';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  ALL_EMOTIONS,
  EMOTION_META,
  EmotionKey,
  SavedAnalysis,
} from '../../types/moodly';

interface HistoryPageProps {
  analyses: SavedAnalysis[];
  loading: boolean;
  onOpenAnalysis: (analysis: SavedAnalysis) => void;
  onDeleteAnalysis: (analysis: SavedAnalysis) => Promise<void>;
  onStartAnalyze: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  analyses,
  loading,
  onOpenAnalysis,
  onDeleteAnalysis,
  onStartAnalyze,
}) => {
  const { t, dir, language } = useLanguage();
  const { user, isDemoMode, openAuthModal } = useAuth();

  const [search, setSearch] = useState('');
  const [emotionFilter, setEmotionFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return analyses.filter((item) => {
      if (emotionFilter !== 'all' && item.primaryEmotion !== emotionFilter) {
        return false;
      }
      if (langFilter !== 'all' && item.language !== langFilter) {
        return false;
      }
      if (dateFilter !== 'all') {
        const diffDays = (now - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        if (dateFilter === '7d' && diffDays > 7) return false;
        if (dateFilter === '30d' && diffDays > 30) return false;
      }
      if (q) {
        const haystack = [
          item.originalText ?? '',
          item.explanation,
          item.evidencePhrases.join(' '),
          t.emotions[item.primaryEmotion],
          item.primaryEmotion,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [analyses, search, emotionFilter, langFilter, dateFilter, t.emotions]);

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  const handleConfirmDelete = async (item: SavedAnalysis) => {
    setDeletingId(item.id);
    try {
      await onDeleteAnalysis(item);
      setConfirmId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.history.title}</h1>
          <p className="text-sm text-[#6C5B80]">{t.history.subtitle}</p>
        </div>
        <span className="text-xs font-medium text-[#6C5B80] tabular-nums">
          {filtered.length} {t.history.resultsCount}
        </span>
      </div>

      {/* Sign-in prompt if guest not in demo */}
      {!user && !isDemoMode && (
        <div className="moodly-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F1ECFB]/60">
          <p className="text-sm text-[#4E3775] text-center sm:text-start">
            {t.history.signInPrompt}
          </p>
          <button
            type="button"
            onClick={openAuthModal}
            className="min-h-[40px] px-5 py-2 rounded-full bg-[#7A58BD] text-white text-xs font-semibold hover:bg-[#6A49AC] cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.nav.signIn}
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="moodly-card p-4 md:p-5 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8B76A4] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-sm text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={emotionFilter}
            onChange={(e) => setEmotionFilter(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-xs font-medium text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
          >
            <option value="all">{t.history.allEmotions}</option>
            {ALL_EMOTIONS.map((em: EmotionKey) => (
              <option key={em} value={em}>
                {t.emotions[em]}
              </option>
            ))}
          </select>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-xs font-medium text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
          >
            <option value="all">{t.history.allLanguages}</option>
            <option value="Egyptian Arabic">{t.languages['Egyptian Arabic']}</option>
            <option value="Modern Standard Arabic">{t.languages['Modern Standard Arabic']}</option>
            <option value="English">{t.languages.English}</option>
            <option value="Mixed">{t.languages.Mixed}</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as 'all' | '7d' | '30d')}
            className="min-h-[42px] px-3 rounded-xl bg-[#FFFBF7] border border-[#EADFF0] text-xs font-medium text-[#352747] focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35"
          >
            <option value="all">{t.history.allDates}</option>
            <option value="7d">{t.history.last7Days}</option>
            <option value="30d">{t.history.last30Days}</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="moodly-card h-28 animate-pulse bg-white/60" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div className="moodly-card p-10 text-center flex flex-col items-center gap-4">
          <MimiMascot mood="neutral" size="md" dir={dir} />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#4E3775]">{t.history.emptyTitle}</h2>
            <p className="text-sm text-[#6C5B80]">{t.history.emptyBody}</p>
          </div>
          <button
            type="button"
            onClick={onStartAnalyze}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#7A58BD] text-white text-sm font-medium hover:bg-[#6A49AC] cursor-pointer"
          >
            {t.home.startAnalysis}
          </button>
        </div>
      )}

      {/* History List */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = EMOTION_META[item.primaryEmotion];
            const isConfirming = confirmId === item.id;
            return (
              <article
                key={item.id}
                className="moodly-card p-5 transition-colors hover:bg-white"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C5B80] tabular-nums">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="font-bold text-sm" style={{ color: meta.textColor }}>
                        {t.emotions[item.primaryEmotion]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.languages[item.language]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(item.createdAt)}</span>
                      {item.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#872951]">{t.common.demoTag}</span>
                        </>
                      )}
                    </div>

                    {item.originalText ? (
                      <p className="text-sm text-[#352747] line-clamp-2 leading-relaxed">
                        {item.originalText}
                      </p>
                    ) : (
                      <p className="text-xs italic text-[#8B76A4]">{t.history.textHiddenNote}</p>
                    )}

                    <p className="text-xs text-[#6C5B80] line-clamp-2 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleConfirmDelete(item)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#DC2626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === item.id ? t.common.loading : t.common.confirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F1ECFB] text-[#5E4585] text-xs font-medium cursor-pointer"
                        >
                          {t.common.cancel}
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenAnalysis(item)}
                          className="min-h-[40px] px-4 py-2 rounded-full bg-[#F1ECFB] text-[#4E3775] hover:bg-[#E4DAF7] transition-colors text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span>{t.history.openBtn}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={t.history.deleteBtn}
                          onClick={() => setConfirmId(item.id)}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#8B76A4] hover:bg-[#FCECEF] hover:text-[#822737] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
