import { create } from 'zustand';

export type AppLang = 'fr' | 'en';

const LANG_STORAGE_KEY = 'omnipay.lang';

function getInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') {
      return saved;
    }
  } catch {
    // Ignore storage restriction
  }
  return 'fr';
}

interface I18nState {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
}

function applyDocumentLang(lang: AppLang) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.title =
    lang === 'en'
      ? 'OmniPay Zero-Trust · Private Banking'
      : 'OmniPay Zero-Trust · Banque Privée';
}

export const useI18nStore = create<I18nState>((set) => {
  const initial = getInitialLang();
  applyDocumentLang(initial);

  return {
    lang: initial,
    setLang: (lang) => {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage restriction
      }
      applyDocumentLang(lang);
      set({ lang });
    },
    toggleLang: () =>
      set((state) => {
        const next: AppLang = state.lang === 'fr' ? 'en' : 'fr';
        try {
          localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch {
          // Ignore storage restriction
        }
        applyDocumentLang(next);
        return { lang: next };
      }),
  };
});

export function useI18n() {
  const lang = useI18nStore((s) => s.lang);
  const setLang = useI18nStore((s) => s.setLang);
  const toggleLang = useI18nStore((s) => s.toggleLang);
  const isEn = lang === 'en';
  const locale = isEn ? 'en-US' : 'fr-FR';

  const t = (fr: string, en: string): string => (isEn ? en : fr);

  return { lang, isEn, locale, setLang, toggleLang, t };
}
