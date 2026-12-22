import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { uz } from '../data/uz';
import { ru } from '../data/ru';
import { en } from '../data/en';
import { getLocalizedLetterType } from '../data/categoriesI18n';
import type { LetterTypeItem } from '../data/categories';

export type LangCode = 'uz' | 'ru' | 'en';

const LANG_STORAGE_KEY = 'xat_lang_v1';

const DICTS = { uz, ru, en } as const;

interface LanguageContextValue {
  lang: LangCode;
  setLang: (next: LangCode) => void;
  dict: typeof uz | typeof ru | typeof en;
  localizeType: (item: LetterTypeItem) => LetterTypeItem;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLang(): LangCode {
  if (typeof window === 'undefined') return 'uz';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ru' || saved === 'en' || saved === 'uz') return saved;
  } catch {
    // Ignore storage restriction.
  }
  return 'uz';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(readInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage restriction.
    }
  }, [lang]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
  }, []);

  const localizeType = useCallback(
    (item: LetterTypeItem) => getLocalizedLetterType(item, lang),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      dict: DICTS[lang],
      localizeType,
    }),
    [lang, setLang, localizeType]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'uz',
      setLang: () => {},
      dict: uz,
      localizeType: (item) => item,
    };
  }
  return ctx;
}
