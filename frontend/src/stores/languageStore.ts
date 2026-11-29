import { create } from 'zustand';
import type { LanguageCode } from '@vivahcraft/shared';
import i18n, { detectLanguage, persistLanguage } from '@/i18n';

interface LanguageState {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
}

/** Interface language. Keeps i18next, <html lang> and localStorage in sync. */
export const useLanguageStore = create<LanguageState>((set) => ({
  language: detectLanguage(),
  setLanguage: (code) => {
    void i18n.changeLanguage(code);
    persistLanguage(code);
    document.documentElement.lang = code;
    set({ language: code });
  },
}));
