import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS, Translations } from '../locales/translations';
import { UILanguage } from '../types/moodly';

const STORAGE_KEY = 'moodly_ui_lang';

interface LanguageContextValue {
  language: UILanguage;
  setLanguage: (lang: UILanguage) => void;
  t: Translations;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): UILanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ar-EG' || saved === 'ar' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'ar-EG';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<UILanguage>(readInitialLanguage);

  const setLanguage = (lang: UILanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage access issues
    }
  };

  const t = useMemo(() => TRANSLATIONS[language], [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = t.dir;
  }, [language, t.dir]);

  const value = useMemo(
    () => ({ language, setLanguage, t, dir: t.dir }),
    [language, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
