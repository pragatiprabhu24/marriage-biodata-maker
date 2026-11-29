import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { LANGUAGE_CODES, type LanguageCode } from '@vivahcraft/shared';
import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import bn from './locales/bn.json';
import kn from './locales/kn.json';
import ml from './locales/ml.json';

const STORAGE_KEY = 'vivahcraft.lang';

export function detectLanguage(): LanguageCode {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved && (LANGUAGE_CODES as string[]).includes(saved)) return saved as LanguageCode;
  return 'en';
}

export function persistLanguage(code: LanguageCode) {
  localStorage.setItem(STORAGE_KEY, code);
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en }, hi: { translation: hi }, mr: { translation: mr },
    gu: { translation: gu }, ta: { translation: ta }, te: { translation: te },
    bn: { translation: bn }, kn: { translation: kn }, ml: { translation: ml },
  },
  lng: detectLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnObjects: false,
});

export default i18n;
