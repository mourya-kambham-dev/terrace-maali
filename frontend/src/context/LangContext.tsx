import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from '../locales/en.json';

type LocaleDict = typeof en;

const LOCALES: Record<string, LocaleDict> = {
  en,
};

const STORAGE_KEY = 'app_lang';

interface LangContextValue {
  lang: string;
  setLang: (nextLang: string) => void;
  t: LocaleDict;
}

const LangContext = createContext<LangContextValue | undefined>(undefined);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved && LOCALES[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }, [lang]);

  const setLang = useCallback((nextLang: string) => {
    if (LOCALES[nextLang]) {
      setLangState(nextLang);
    }
  }, []);

  const t = LOCALES[lang] ?? en;
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) {
    throw new Error('useLang must be used within a LangProvider');
  }
  return ctx;
}

