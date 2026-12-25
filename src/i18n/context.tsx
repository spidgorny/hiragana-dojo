import { createContext, useContext, useEffect, type ReactNode } from "react";
import { TRANSLATIONS, type Language, type TranslationDict } from "./translations";

interface I18nContextValue {
  lang: Language;
  t: TranslationDict;
  setLang: (lang: Language) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  t: TRANSLATIONS.en,
  setLang: () => {},
});

interface I18nProviderProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  children: ReactNode;
}

export function I18nProvider({
  language,
  onChangeLanguage,
  children,
}: I18nProviderProps) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.title = TRANSLATIONS[language].metaTitle;
    }
  }, [language]);

  return (
    <I18nContext.Provider
      value={{
        lang: language,
        t: TRANSLATIONS[language],
        setLang: onChangeLanguage,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
