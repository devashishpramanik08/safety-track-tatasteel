/**
 * i18n.js — Feature 10: Multi-language support (English + Hindi)
 * Configured to persist language choice in localStorage,
 * mirroring the ShiftThemeContext localStorage pattern.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import hi from './locales/hi.json';

// Read saved preference from localStorage (same pattern as shiftThemePreference)
const savedLang = localStorage.getItem('preferredLanguage') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
    },
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes by default
    },
  });

export default i18n;
