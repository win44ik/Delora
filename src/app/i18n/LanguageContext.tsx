import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { translations, type Lang, type TranslationKey } from "./translations";
import { startDomTranslation, stopDomTranslation } from "./domTranslator";

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
};

const LangContext = createContext<LangContextValue | null>(null);

const STORAGE_KEY = "delora_lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ru" || saved === "by") return saved;
    } catch {}
    return "ru";
  });

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const setLang = (next: Lang) => {
    langRef.current = next;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    document.documentElement.lang = next === "by" ? "be" : "ru";
  };

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang === "by" ? "be" : "ru";
    if (lang === "by") {
      // Дочерние компоненты уже отрендерены — переводим DOM и включаем наблюдение за новыми узлами
      startDomTranslation();
    } else {
      stopDomTranslation();
    }
  }, [lang]);

  useEffect(() => {
    return () => {
      stopDomTranslation();
    };
  }, []);

  const t = useMemo(() => {
    return (key: TranslationKey) => translations[lang][key] ?? translations.ru[key] ?? key;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) {
    return {
      lang: "ru" as Lang,
      setLang: (_: Lang) => {},
      t: (key: TranslationKey) => translations.ru[key] ?? key,
    };
  }
  return ctx;
}
