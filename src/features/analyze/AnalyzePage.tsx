import React, { useState } from 'react';
import { AlertCircle, ClipboardPaste, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { MimiMascot } from '../../components/mimi/MimiMascot';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  countWordsAndChars,
  SavedAnalysis,
  TextLanguageOption,
} from '../../types/moodly';

interface AnalyzePageProps {
  initialText?: string;
  onAnalyzeSubmit: (params: {
    text: string;
    preferredLanguage: TextLanguageOption;
    shouldSave: boolean;
    saveOriginalText: boolean;
  }) => Promise<SavedAnalysis | null>;
}

const LANGUAGE_OPTIONS: TextLanguageOption[] = [
  'auto',
  'Egyptian Arabic',
  'Modern Standard Arabic',
  'English',
];

export const AnalyzePage: React.FC<AnalyzePageProps> = ({
  initialText = '',
  onAnalyzeSubmit,
}) => {
  const { t, dir } = useLanguage();
  const { user, preferences, isDemoMode } = useAuth();

  const [text, setText] = useState(initialText);
  const [preferredLanguage, setPreferredLanguage] = useState<TextLanguageOption>('auto');
  const [shouldSave, setShouldSave] = useState(preferences.saveAnalysesByDefault);
  const [saveOriginalText, setSaveOriginalText] = useState(preferences.saveOriginalText);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [pasteHint, setPasteHint] = useState('');

  const { words, chars } = countWordsAndChars(text);

  const handlePaste = async () => {
    setPasteHint('');
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setText(clip.slice(0, 6000));
        setError('');
      }
    } catch {
      setPasteHint(t.analyze.pasteError);
    }
  };

  const handleClear = () => {
    setText('');
    setError('');
    setPasteHint('');
  };

  const runAnalysis = async () => {
    setError('');
    const trimmed = text.trim();
    if (!trimmed) {
      setError(t.analyze.emptyError);
      return;
    }
    if (text.length > 6000) {
      setError(t.analyze.tooLongError);
      return;
    }
    setAnalyzing(true);
    try {
      await onAnalyzeSubmit({
        text: trimmed,
        preferredLanguage,
        shouldSave: Boolean(user || isDemoMode) && shouldSave,
        saveOriginalText,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.analyze.errorTitle;
      setError(msg || t.analyze.errorTitle);
    } finally {
      setAnalyzing(false);
    }
  };

  if (analyzing) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center animate-fade-in-up">
        <div className="moodly-card p-10 max-w-md w-full text-center flex flex-col items-center gap-5">
          <MimiMascot mood="thinking" size="xl" dir={dir} />
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#4E3775]">{t.analyze.analyzingTitle}</h2>
            <p className="text-sm text-[#6C5B80] leading-relaxed">{t.analyze.analyzingBody}</p>
          </div>
          <div className="flex items-center gap-2 pt-2" aria-hidden="true">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#C8B6F0]"
              style={{ animation: 'mimiDotPulse 1.2s infinite ease-in-out' }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#F08EB7]"
              style={{ animation: 'mimiDotPulse 1.2s 0.2s infinite ease-in-out' }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#F7C5A8]"
              style={{ animation: 'mimiDotPulse 1.2s 0.4s infinite ease-in-out' }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl md:text-3xl font-bold text-[#4E3775]">{t.analyze.title}</h1>
          <p className="text-sm md:text-base text-[#6C5B80] leading-relaxed">
            {t.analyze.subtitle}
          </p>
        </div>
        <div className="hidden md:block shrink-0">
          <MimiMascot mood={text.trim() ? 'thinking' : 'neutral'} size="sm" dir={dir} />
        </div>
      </div>

      {/* Main Editor Card */}
      <div className="moodly-card p-5 md:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="moodly-text-input" className="text-sm font-semibold text-[#4E3775]">
            {t.analyze.inputLabel}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePaste}
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#F1ECFB] text-[#5E4585] hover:bg-[#E4DAF7] transition-colors text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>{t.analyze.pasteBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!text}
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#FDF0F5] text-[#872951] hover:bg-[#F9D8E6]/70 transition-colors text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.analyze.clearBtn}</span>
            </button>
          </div>
        </div>

        <textarea
          id="moodly-text-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          rows={7}
          maxLength={6000}
          placeholder={t.analyze.placeholder}
          className="w-full p-4 rounded-2xl bg-[#FFFBF7] border border-[#EADFF0] text-base text-[#352747] placeholder:text-[#9888AD] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#7A58BD]/35 resize-y"
        />

        {pasteHint && <p className="text-xs text-[#872951]">{pasteHint}</p>}

        {/* Word / Char Counters & Example Prompts */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-[#6C5B80] tabular-nums">
            <span>
              {words} {t.analyze.words}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {chars} / 6000 {t.analyze.chars}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6C5B80]">{t.analyze.examplesLabel}</span>
            {t.analyze.examples.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setText(ex.text);
                  setError('');
                }}
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#FEEFE6] text-[#7A3F23] hover:bg-[#F7D5C2]/70 transition-colors text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Language Selector */}
        <div className="pt-4 border-t border-[#EADFF0] space-y-2.5">
          <span className="block text-xs font-semibold text-[#5E4585]">
            {t.analyze.languageLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = preferredLanguage === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPreferredLanguage(opt)}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#7A58BD] text-white'
                      : 'bg-[#F1ECFB] text-[#5E4585] hover:bg-[#E5DBF7]'
                  }`}
                >
                  {t.languages[opt]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Privacy Save Controls */}
        <div className="pt-4 border-t border-[#EADFF0] space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={shouldSave}
              onChange={(e) => setShouldSave(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#7A58BD] rounded"
            />
            <span className="text-sm text-[#352747] font-medium">{t.analyze.saveToggle}</span>
          </label>

          {shouldSave && (
            <label className="flex items-start gap-3 cursor-pointer ps-7">
              <input
                type="checkbox"
                checked={saveOriginalText}
                onChange={(e) => setSaveOriginalText(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#D9578C] rounded"
              />
              <span className="space-y-0.5">
                <span className="block text-sm text-[#352747]">{t.analyze.saveOriginalToggle}</span>
                <span className="block text-xs text-[#6C5B80]">{t.analyze.saveOriginalHint}</span>
              </span>
            </label>
          )}
        </div>

        {/* Error Panel with Retry */}
        {error && (
          <div className="p-4 rounded-2xl bg-[#FCECEF] text-[#822737] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm space-y-0.5">
                <p className="font-semibold">{t.analyze.errorTitle}</p>
                <p className="text-xs leading-relaxed opacity-90">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={runAnalysis}
              className="min-h-[40px] px-4 py-2 rounded-full bg-white text-[#822737] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FFF5F7] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.analyze.retryBtn}</span>
            </button>
          </div>
        )}

        {/* Submit Row */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#6C5B80] leading-relaxed max-w-md">{t.analyze.estimateNote}</p>
          <button
            type="button"
            onClick={runAnalysis}
            className="min-h-[48px] px-7 py-3 rounded-full bg-[#7A58BD] text-white font-semibold text-sm hover:bg-[#6A49AC] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.analyze.analyzeBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
