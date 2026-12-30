import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  HeartHandshake,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  ALL_EMOTIONS,
  EMOTION_META,
  emotionToMimiMood,
  SavedAnalysis,
} from '../../types/moodly';

interface ResultsPageProps {
  analysis: SavedAnalysis | null;
  wasSaved: boolean;
  onAnalyzeAnother: () => void;
  onEditAndReanalyze: (text: string) => void;
  onAskMimi: (analysis: SavedAnalysis) => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  analysis,
  wasSaved,
  onAnalyzeAnother,
  onEditAndReanalyze,
  onAskMimi,
}) => {
  const { t, dir, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareIncludeText, setShareIncludeText] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const chartData = useMemo(() => {
    if (!analysis) return [];
    const entries = Object.entries(analysis.confidence)
      .map(([key, score]) => {
        const matched = ALL_EMOTIONS.find((e) => e.toLowerCase() === key.toLowerCase());
        if (!matched) return null;
        return {
          emotion: matched,
          label: t.emotions[matched],
          percent: Math.round(score * 100),
          color: EMOTION_META[matched].color,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.percent - a.percent);

    if (entries.length === 0) {
      return [
        {
          emotion: analysis.primaryEmotion,
          label: t.emotions[analysis.primaryEmotion],
          percent: 65,
          color: EMOTION_META[analysis.primaryEmotion].color,
        },
      ];
    }
    return entries;
  }, [analysis, t.emotions]);

  if (!analysis) {
    return (
      <div className="moodly-card p-10 text-center flex flex-col items-center gap-4 animate-fade-in-up">
        <MimiMascot mood="neutral" size="md" dir={dir} />
        <h2 className="text-xl font-bold text-[#4E3775]">{t.results.noResultTitle}</h2>
        <p className="text-sm text-[#6C5B80] max-w-md">{t.results.noResultBody}</p>
        <button
          type="button"
          onClick={onAnalyzeAnother}
          className="mt-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#7A58BD] text-white text-sm font-medium hover:bg-[#6A49AC] cursor-pointer"
        >
          {t.home.startAnalysis}
        </button>
      </div>
    );
  }

  const primaryMeta = EMOTION_META[analysis.primaryEmotion];
  const mimiMood = emotionToMimiMood(analysis.primaryEmotion);
  const primaryScore =
    analysis.confidence[analysis.primaryEmotion.toLowerCase()] ??
    (chartData[0] ? chartData[0].percent / 100 : 0.7);
  const primaryPercent = Math.round(primaryScore * 100);

  const buildShareText = (includeText: boolean) => {
    const lines = [
      `Moodly — ${t.results.title}`,
      `${t.results.primaryLabel}: ${t.emotions[analysis.primaryEmotion]} (${primaryPercent}%)`,
    ];
    if (analysis.secondaryEmotions.length > 0) {
      lines.push(
        `${t.results.secondaryLabel}: ${analysis.secondaryEmotions
          .map((e) => t.emotions[e])
          .join(', ')}`
      );
    }
    lines.push(`${t.results.explanationTitle}: ${analysis.explanation}`);
    if (includeText && analysis.originalText) {
      lines.push(`\n"${analysis.originalText}"`);
    }
    lines.push(`\n(${t.common.disclaimerShort})`);
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(false));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard denied quietly
    }
  };

  const handleShareCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(shareIncludeText));
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const formattedDate = (() => {
    try {
      return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(analysis.createdAt));
    } catch {
      return '';
    }
  })();

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.results.title}</h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C5B80] tabular-nums">
            <span>{t.languages[analysis.language]}</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{analysis.isDemo ? t.common.demoTag : wasSaved ? t.results.savedBadge : t.results.notSavedBadge}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="min-h-[40px] px-4 py-2 rounded-full bg-white border border-[#EADFF0] text-[#4E3775] hover:bg-[#F1ECFB] transition-colors text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#1E5E49]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.results.copied : t.results.copyBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShareIncludeText(false);
              setShareCopied(false);
              setShareOpen(true);
            }}
            className="min-h-[40px] px-4 py-2 rounded-full bg-white border border-[#EADFF0] text-[#4E3775] hover:bg-[#F1ECFB] transition-colors text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.results.shareBtn}</span>
          </button>
        </div>
      </div>

      {/* Primary Emotion Showcase + Mimi */}
      <section className="moodly-card p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex justify-center">
          <MimiMascot mood={mimiMood} size="lg" dir={dir} />
        </div>

        <div className="md:col-span-8 space-y-5 text-center md:text-start">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#6C5B80]">{t.results.primaryLabel}</p>
            <div className="flex flex-wrap items-baseline justify-center md:justify-start gap-3">
              <h2
                className="text-3xl md:text-4xl font-bold"
                style={{ color: primaryMeta.textColor }}
              >
                {t.emotions[analysis.primaryEmotion]}
              </h2>
              <span className="text-lg font-mono font-medium text-[#6C5B80] tabular-nums">
                {primaryPercent}%
              </span>
            </div>
            <p className="text-xs text-[#6C5B80]">{t.results.confidenceLabel}</p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#EADFF0]">
            <p className="text-xs font-semibold text-[#5E4585]">{t.results.secondaryLabel}</p>
            {analysis.secondaryEmotions.length > 0 ? (
              <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2">
                {analysis.secondaryEmotions.map((em) => {
                  const score = analysis.confidence[em.toLowerCase()];
                  const meta = EMOTION_META[em];
                  return (
                    <div key={em} className="inline-flex items-center gap-2 text-sm">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="font-semibold text-[#352747]">{t.emotions[em]}</span>
                      {typeof score === 'number' && (
                        <span className="text-xs font-mono text-[#6C5B80] tabular-nums">
                          {Math.round(score * 100)}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#6C5B80]">{t.results.noneSecondary}</p>
            )}
          </div>
        </div>
      </section>

      {/* Chart & Explanation Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Emotion Distribution Chart */}
        <div className="lg:col-span-6 moodly-card p-6 space-y-4">
          <h3 className="text-base font-bold text-[#4E3775]">{t.results.distributionTitle}</h3>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 16, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#6C5B80', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={95}
                  tick={{ fill: '#352747', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [`${Number(value)}%`, t.results.confidenceLabel]}
                  contentStyle={{
                    borderRadius: 16,
                    border: '1px solid #EADFF0',
                    backgroundColor: '#FFFFFF',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="percent" radius={[0, 10, 10, 0]} barSize={24}>
                  {chartData.map((entry) => (
                    <Cell key={entry.emotion} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Explanation & Evidence Phrases */}
        <div className="lg:col-span-6 moodly-card p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#4E3775]">{t.results.explanationTitle}</h3>
              <p className="text-sm md:text-base text-[#352747] leading-relaxed">
                {analysis.explanation}
              </p>
            </div>

            {analysis.nuanceNotes && (
              <div className="pt-3 border-t border-[#EADFF0] space-y-1.5">
                <h4 className="text-xs font-semibold text-[#7A58BD]">{t.results.nuanceTitle}</h4>
                <p className="text-sm text-[#544369] leading-relaxed">{analysis.nuanceNotes}</p>
              </div>
            )}

            <div className="pt-3 border-t border-[#EADFF0] space-y-2.5">
              <h4 className="text-xs font-semibold text-[#5E4585]">{t.results.phrasesTitle}</h4>
              {analysis.evidencePhrases.length > 0 ? (
                <ul className="space-y-2">
                  {analysis.evidencePhrases.map((phrase, idx) => (
                    <li
                      key={`${phrase}-${idx}`}
                      className="text-sm text-[#352747] bg-[#FFFBF7] border border-[#EADFF0] rounded-xl px-3.5 py-2"
                    >
                      “{phrase}”
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#6C5B80]">{t.results.noPhrases}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Analyzed Text Card (respects privacy setting) */}
      <section className="moodly-card p-6 space-y-2">
        <h3 className="text-sm font-bold text-[#4E3775]">{t.results.originalTextTitle}</h3>
        {analysis.originalText ? (
          <p className="text-sm md:text-base text-[#352747] leading-relaxed whitespace-pre-wrap">
            {analysis.originalText}
          </p>
        ) : (
          <p className="text-sm text-[#6C5B80]">{t.results.textNotSavedNote}</p>
        )}
      </section>

      {/* Explicit non-diagnostic disclaimer */}
      <p className="text-xs text-[#6C5B80] text-center leading-relaxed max-w-2xl mx-auto">
        {t.results.disclaimer}
      </p>

      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onAnalyzeAnother}
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#7A58BD] text-white font-semibold text-sm hover:bg-[#6A49AC] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{t.results.analyzeAnother}</span>
        </button>

        {analysis.originalText && (
          <button
            type="button"
            onClick={() => onEditAndReanalyze(analysis.originalText || '')}
            className="min-h-[48px] px-5 py-3 rounded-full bg-white border border-[#EADFF0] text-[#4E3775] hover:bg-[#F1ECFB] transition-colors text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>{t.results.editAndReanalyze}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onAskMimi(analysis)}
          className="min-h-[48px] px-5 py-3 rounded-full bg-[#FDF0F5] border border-[#F2D2E1] text-[#872951] hover:bg-[#F9D8E6]/70 transition-colors text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>{t.results.askMimi}</span>
        </button>
      </div>

      {/* Review & Share Modal */}
      {shareOpen && (
        <div
          dir={dir}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#352747]/35 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="moodly-card max-w-md w-full p-6 space-y-4 relative animate-fade-in-up">
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              aria-label={t.results.close}
              className="absolute top-4 end-4 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full hover:bg-[#F1ECFB] text-[#6C5B80] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pe-8">
              <h3 className="text-lg font-bold text-[#4E3775]">{t.results.shareReviewTitle}</h3>
              <p className="text-xs text-[#6C5B80]">{t.results.shareReviewHint}</p>
            </div>

            {analysis.originalText && (
              <label className="flex items-center gap-2.5 text-sm text-[#352747] cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareIncludeText}
                  onChange={(e) => setShareIncludeText(e.target.checked)}
                  className="w-4 h-4 accent-[#7A58BD]"
                />
                <span>{t.results.shareIncludeText}</span>
              </label>
            )}

            <pre className="p-3.5 rounded-2xl bg-[#FFFBF7] border border-[#EADFF0] text-xs text-[#352747] whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto font-sans">
              {buildShareText(shareIncludeText)}
            </pre>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-full text-xs font-medium text-[#6C5B80] hover:bg-[#F1ECFB] cursor-pointer"
              >
                {t.results.close}
              </button>
              <button
                type="button"
                onClick={handleShareCopy}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#7A58BD] text-white text-xs font-semibold hover:bg-[#6A49AC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {shareCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{shareCopied ? t.results.copied : t.results.confirmCopyShare}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
