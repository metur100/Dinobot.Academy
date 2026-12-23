import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { LANGUAGES, TRANSLATIONS, type Lang, type T } from "./i18n";
import voiceSource from "./voice-source.json";

export type VoiceSource = typeof voiceSource;
export const voiceLines = voiceSource.lines as Record<string, Record<Lang, string>>;
export const vocabulary = voiceSource.vocab as Record<string, Record<Lang, string>>;
export const numberWords = voiceSource.numbers as Record<Lang, string[]>;
export const animalCalls = voiceSource.animalCalls as Record<Lang, Record<string, string>>;
export const animalSentences = voiceSource.animalSentences as Record<string, Record<Lang, string>>;
export const syllableSets = voiceSource.syllables as Record<
  Lang,
  { id: string; vocab: string; parts: string[] }[]
>;

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: T;
  vt: (key: string) => string;
  word: (id: string) => string;
}

const LangContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: TRANSLATIONS.en,
  vt: (key) => voiceLines[key]?.en ?? key,
  word: (id) => vocabulary[id]?.en ?? id,
});

const STORAGE_KEY = "tala-language";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "de" || saved === "bs") return saved;
    const browser = navigator.language.toLowerCase();
    if (browser.startsWith("de")) return "de";
    if (browser.startsWith("bs") || browser.startsWith("hr") || browser.startsWith("sr")) return "bs";
  } catch {
    // Use English when storage or navigator is unavailable.
  }
  return "en";
}

export const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // Settings can still be used for this session.
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    const labels = LANGUAGES.find((l) => l.code === lang)?.label ?? lang;
    document.title = `Tala & Tiko — Play, Say, Grow (${labels})`;
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: TRANSLATIONS[lang],
      vt: (key: string) => voiceLines[key]?.[lang] ?? key,
      word: (id: string) => vocabulary[id]?.[lang] ?? id,
    }),
    [lang]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
};

export const useLang = () => useContext(LangContext);
