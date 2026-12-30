import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useLanguage } from '../../contexts/LanguageContext';
import { EMOTION_META, EmotionKey, SavedAnalysis } from '../../types/moodly';

interface StatsPageProps {
  analyses: SavedAnalysis[];
  onStartAnalyze: () => void;
}

type Period = '7d' | '30d' | 'all';

export const StatsPage: React.FC<StatsPageProps> = ({ analyses, onStartAnalyze }) => {
  const { t, dir, language } = useLanguage();
  const [period, setPeriod] = useState<Period>('30d');

  const { currentItems, previousItems } = useMemo(() => {
    const now = Date.now();
    const dayMs = 1000 * 60 * 60 * 24;
    if (period === 'all') {
      return { currentItems: analyses, previousItems: [] as SavedAnalysis[] };
    }
    const span = period === '7d' ? 7 : 30;
    const current = analyses.filter((a) => now - new Date(a.createdAt).getTime() <= span * dayMs);
    const previous = analyses.filter((a) => {
      const diff = (now - new Date(a.createdAt).getTime()) / dayMs;
      return diff > span && diff <= span * 2;
    });
    return { currentItems: current, previousItems: previous };
  }, [analyses, period]);

  const distribution = useMemo(() => {
    const map = new Map<EmotionKey, number>();
    currentItems.forEach((item) => {
      map.set(item.primaryEmotion, (map.get(item.primaryEmotion) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([emotion, count]) => ({
        emotion,
        label: t.emotions[emotion],
        count,
        color: EMOTION_META[emotion].color,
      }))
      .sort((a, b) => b.count - a.count);
  }, [currentItems, t.emotions]);

  const mostFrequent = distribution[0]?.emotion ?? null;

  const avgConfidence = useMemo(() => {
    if (currentItems.length === 0) return 0;
    const sum = currentItems.reduce((acc, item) => {
      const val =
        item.confidence[item.primaryEmotion.toLowerCase()] ??
        Object.values(item.confidence)[0] ??
        0;
      return acc + val;
    }, 0);
    return Math.round((sum / currentItems.length) * 100);
  }, [currentItems]);

  const timelineData = useMemo(() => {
    const byDate = new Map<string, number>();
    [...currentItems]
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .forEach((item) => {
        const d = new Date(item.createdAt);
        const key = new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'ar-EG', {
          month: 'short',
          day: 'numeric',
        }).format(d);
        byDate.set(key, (byDate.get(key) ?? 0) + 1);
      });
    return Array.from(byDate.entries()).map(([date, count]) => ({ date, count }));
  }, [currentItems, language]);

  const comparisonData = useMemo(() => {
    if (period === 'all' || (currentItems.length === 0 && previousItems.length === 0)) {
      return [];
    }
    const keys = new Set<EmotionKey>();
    currentItems.forEach((i) => keys.add(i.primaryEmotion));
    previousItems.forEach((i) => keys.add(i.primaryEmotion));
    return Array.from(keys)
      .slice(0, 6)
      .map((emotion) => ({
        label: t.emotions[emotion],
        current: currentItems.filter((i) => i.primaryEmotion === emotion).length,
        previous: previousItems.filter((i) => i.primaryEmotion === emotion).length,
      }));
  }, [currentItems, previousItems, period, t.emotions]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header + Period Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.stats.title}</h1>
          <p className="text-sm text-[#6C5B80]">{t.stats.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1ECFB] rounded-full self-start sm:self-auto">
          {(
            [
              ['7d', t.stats.period7d],
              ['30d', t.stats.period30d],
              ['all', t.stats.periodAll],
            ] as [Period, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPeriod(id)}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                period === id ? 'bg-white text-[#4E3775] shadow-sm' : 'text-[#6C5B80]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear non-mental-health disclaimer */}
      <div className="moodly-soft-panel p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#7A58BD] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-[#4E3775]">{t.stats.disclaimerTitle}</p>
          <p className="text-xs text-[#5B4A70] leading-relaxed">{t.stats.disclaimerBody}</p>
        </div>
      </div>

      {currentItems.length === 0 ? (
        <div className="moodly-card p-10 text-center flex flex-col items-center gap-4">
          <MimiMascot mood="neutral" size="md" dir={dir} />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#4E3775]">{t.stats.emptyTitle}</h2>
            <p className="text-sm text-[#6C5B80] max-w-md">{t.stats.emptyBody}</p>
          </div>
          <button
            type="button"
            onClick={onStartAnalyze}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#7A58BD] text-white text-sm font-medium hover:bg-[#6A49AC] cursor-pointer"
          >
            {t.stats.startNow}
          </button>
        </div>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="moodly-card p-6 space-y-2">
              <span className="text-xs font-medium text-[#6C5B80]">{t.stats.totalAnalyses}</span>
              <p className="text-3xl font-bold text-[#4E3775] tabular-nums">
                {currentItems.length}
              </p>
            </div>
            <div className="moodly-card p-6 space-y-2">
              <span className="text-xs font-medium text-[#6C5B80]">{t.stats.mostFrequent}</span>
              <p
                className="text-2xl font-bold"
                style={{
                  color: mostFrequent ? EMOTION_META[mostFrequent].textColor : '#6C5B80',
                }}
              >
                {mostFrequent ? t.emotions[mostFrequent] : '—'}
              </p>
            </div>
            <div className="moodly-card p-6 space-y-2">
              <span className="text-xs font-medium text-[#6C5B80]">{t.stats.avgConfidence}</span>
              <p className="text-3xl font-bold text-[#4E3775] tabular-nums">{avgConfidence}%</p>
            </div>
          </div>

          {/* Distribution & Timeline Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 moodly-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[#4E3775]">{t.stats.distributionTitle}</h2>
              <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {distribution.map((entry) => (
                        <Cell key={entry.emotion} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 16,
                        border: '1px solid #EADFF0',
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 border-t border-[#EADFF0]">
                {distribution.map((entry) => (
                  <div key={entry.emotion} className="inline-flex items-center gap-1.5 text-xs text-[#352747]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>{entry.label}</span>
                    <span className="text-[#6C5B80] tabular-nums">({entry.count})</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 moodly-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[#4E3775]">{t.stats.timelineTitle}</h2>
              <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="moodlyAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B6AD1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#F9D8E6" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE6F4" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#6C5B80', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#6C5B80', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 16,
                        border: '1px solid #EADFF0',
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#7A58BD"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#moodlyAreaFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Period Comparison */}
          {period !== 'all' && (
            <div className="moodly-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[#4E3775]">{t.stats.comparisonTitle}</h2>
              {comparisonData.length > 0 && previousItems.length > 0 ? (
                <div className="h-64 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFE6F4" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#352747', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: '#6C5B80', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 16,
                          border: '1px solid #EADFF0',
                          fontSize: 12,
                        }}
                      />
                      <Bar
                        dataKey="current"
                        name={t.stats.currentPeriod}
                        fill="#7A58BD"
                        radius={[8, 8, 0, 0]}
                        barSize={22}
                      />
                      <Bar
                        dataKey="previous"
                        name={t.stats.previousPeriod}
                        fill="#F0B5D0"
                        radius={[8, 8, 0, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-[#6C5B80] py-4">{t.stats.noComparisonData}</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
