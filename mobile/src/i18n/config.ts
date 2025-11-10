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
import enErrors from './locales/en/errors.json';
import enSettings from './locales/en/settings.json';
import enDashboard from './locales/en/dashboard.json';
import enAuth from './locales/en/auth.json';
import enOnboarding from './locales/en/onboarding.json';
import enBudget from './locales/en/budget.json';
import enMeals from './locales/en/meals.json';
import enHealth from './locales/en/health.json';
import enChat from './locales/en/chat.json';
import enArcade from './locales/en/arcade.json';
import enAchievements from './locales/en/achievements.json';
import enStore from './locales/en/store.json';
import enCalendar from './locales/en/calendar.json';
import enFamily from './locales/en/family.json';
import enAnalytics from './locales/en/analytics.json';
import enProfile from './locales/en/profile.json';
import enHelp from './locales/en/help.json';
import enNotifications from './locales/en/notifications.json';
import enDebug from './locales/en/debug.json';
import enMonetization from './locales/en/monetization.json';
import enActivities from './locales/en/activities.json';
import enSync from './locales/en/sync.json';
import enGamification from './locales/en/gamification.json';

import esCommon from './locales/es/common.json';
import esNavigation from './locales/es/navigation.json';
import esMissions from './locales/es/missions.json';
import esErrors from './locales/es/errors.json';
import esSettings from './locales/es/settings.json';
import esDashboard from './locales/es/dashboard.json';
import esAuth from './locales/es/auth.json';
import esOnboarding from './locales/es/onboarding.json';
import esBudget from './locales/es/budget.json';
import esMeals from './locales/es/meals.json';
import esHealth from './locales/es/health.json';
import esChat from './locales/es/chat.json';
import esArcade from './locales/es/arcade.json';
import esAchievements from './locales/es/achievements.json';
import esStore from './locales/es/store.json';
import esCalendar from './locales/es/calendar.json';
import esFamily from './locales/es/family.json';
import esAnalytics from './locales/es/analytics.json';
import esProfile from './locales/es/profile.json';
import esHelp from './locales/es/help.json';
import esNotifications from './locales/es/notifications.json';
import esDebug from './locales/es/debug.json';
import esMonetization from './locales/es/monetization.json';
import esActivities from './locales/es/activities.json';
import esSync from './locales/es/sync.json';
import esGamification from './locales/es/gamification.json';

import frCommon from './locales/fr/common.json';
import frNavigation from './locales/fr/navigation.json';
import frMissions from './locales/fr/missions.json';
import frErrors from './locales/fr/errors.json';
import frSettings from './locales/fr/settings.json';
import frDashboard from './locales/fr/dashboard.json';
import frAuth from './locales/fr/auth.json';
import frOnboarding from './locales/fr/onboarding.json';
import frBudget from './locales/fr/budget.json';
import frMeals from './locales/fr/meals.json';
import frHealth from './locales/fr/health.json';
import frChat from './locales/fr/chat.json';
import frArcade from './locales/fr/arcade.json';
import frAchievements from './locales/fr/achievements.json';
import frStore from './locales/fr/store.json';
import frCalendar from './locales/fr/calendar.json';
import frFamily from './locales/fr/family.json';
import frAnalytics from './locales/fr/analytics.json';
import frProfile from './locales/fr/profile.json';
import frHelp from './locales/fr/help.json';
import frNotifications from './locales/fr/notifications.json';
import frDebug from './locales/fr/debug.json';
import frMonetization from './locales/fr/monetization.json';
import frActivities from './locales/fr/activities.json';
import frSync from './locales/fr/sync.json';
import frGamification from './locales/fr/gamification.json';

// Translation resources
const resources = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    missions: enMissions,
    errors: enErrors,
    settings: enSettings,
    dashboard: enDashboard,
    auth: enAuth,
    onboarding: enOnboarding,
    budget: enBudget,
    meals: enMeals,
    health: enHealth,
    chat: enChat,
    arcade: enArcade,
    achievements: enAchievements,
    store: enStore,
    calendar: enCalendar,
    family: enFamily,
    analytics: enAnalytics,
    profile: enProfile,
    help: enHelp,
    notifications: enNotifications,
    debug: enDebug,
    monetization: enMonetization,
    activities: enActivities,
    sync: enSync,
    gamification: enGamification,
  },
  es: {
    common: esCommon,
    navigation: esNavigation,
    missions: esMissions,
    errors: esErrors,
    settings: esSettings,
    dashboard: esDashboard,
    auth: esAuth,
    onboarding: esOnboarding,
    budget: esBudget,
    meals: esMeals,
    health: esHealth,
    chat: esChat,
    arcade: esArcade,
    achievements: esAchievements,
    store: esStore,
    calendar: esCalendar,
    family: esFamily,
    analytics: esAnalytics,
    profile: esProfile,
    help: esHelp,
    notifications: esNotifications,
    debug: esDebug,
    monetization: esMonetization,
    activities: esActivities,
    sync: esSync,
    gamification: esGamification,
  },
  fr: {
    common: frCommon,
    navigation: frNavigation,
    missions: frMissions,
    errors: frErrors,
    settings: frSettings,
    dashboard: frDashboard,
    auth: frAuth,
    onboarding: frOnboarding,
    budget: frBudget,
    meals: frMeals,
    health: frHealth,
    chat: frChat,
    arcade: frArcade,
    achievements: frAchievements,
    store: frStore,
    calendar: frCalendar,
    family: frFamily,
    analytics: frAnalytics,
    profile: frProfile,
    help: frHelp,
    notifications: frNotifications,
    debug: frDebug,
    monetization: frMonetization,
    activities: frActivities,
    sync: frSync,
    gamification: frGamification,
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
    ns: ['common', 'navigation', 'missions', 'errors', 'settings', 'dashboard', 'auth', 'onboarding', 'budget', 'meals', 'health', 'chat', 'arcade', 'achievements', 'store', 'calendar', 'family', 'analytics', 'profile', 'help', 'notifications', 'debug', 'monetization', 'activities', 'sync', 'gamification'],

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
