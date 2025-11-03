import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_LANGUAGE,
  FALLBACK_LANGUAGE,
  isSupportedLanguage,
} from './utils';

// Import translation resources
import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
import enMissions from './locales/en/missions.json';

import esCommon from './locales/es/common.json';
import esNavigation from './locales/es/navigation.json';
import esMissions from './locales/es/missions.json';

import frCommon from './locales/fr/common.json';
import frNavigation from './locales/fr/navigation.json';
import frMissions from './locales/fr/missions.json';

// Translation resources
const resources = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    missions: enMissions,
  },
  es: {
    common: esCommon,
    navigation: esNavigation,
    missions: esMissions,
  },
  fr: {
    common: frCommon,
    navigation: frNavigation,
    missions: frMissions,
  },
};

// Language detection for React Native
const languageDetector = {
  type: 'languageDetector' as const,
  async: true,
  detect: async (callback: (lng: string) => void) => {
    try {
      // Try to get saved language from AsyncStorage
      const savedLanguage = await AsyncStorage.getItem('nestquest_language');
      if (savedLanguage && isSupportedLanguage(savedLanguage)) {
        callback(savedLanguage);
        return;
      }

      // Fall back to device locale
      const locales = Localization.getLocales();
      const deviceLocale = locales[0]?.languageCode || DEFAULT_LANGUAGE;
      if (isSupportedLanguage(deviceLocale)) {
        callback(deviceLocale);
        return;
      }

      // Fall back to default language
      callback(DEFAULT_LANGUAGE);
    } catch (error) {
      console.warn('Error detecting language:', error);
      callback(DEFAULT_LANGUAGE);
    }
  },
  init: () => {},
  cacheUserLanguage: async (lng: string) => {
    try {
      await AsyncStorage.setItem('nestquest_language', lng);
    } catch (error) {
      console.warn('Error saving language:', error);
    }
  },
};

// Initialize i18next
i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: FALLBACK_LANGUAGE,

    // Namespace configuration
    defaultNS: 'common',
    ns: ['common', 'navigation', 'missions'],

    // Interpolation configuration
    interpolation: {
      escapeValue: false, // React Native already escapes values
    },

    // Development configuration
    debug: __DEV__,

    // React configuration
    react: {
      useSuspense: false,
    },

    // Compatibility with React Native
    compatibilityJSON: 'v3',
  });

export default i18n;
