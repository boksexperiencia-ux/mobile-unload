/**
 * Migration v001: Initial Schema
 *
 * Sets up the initial data structure for NestQuest.
 * This migration handles fresh installs and establishes
 * the baseline schema version.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Migration } from './migrationManager';

const KEYS = {
  USER_PREFERENCES: '@nestquest:user_preferences',
  FAMILY_DATA: '@nestquest:family_data',
  APP_SETTINGS: '@nestquest:app_settings',
};

export const migration001: Migration = {
  version: 1,
  name: 'initial_schema',
  description: 'Initialize baseline data structures',

  up: async () => {
    // Initialize user preferences with defaults
    const existingPrefs = await AsyncStorage.getItem(KEYS.USER_PREFERENCES);
    if (!existingPrefs) {
      const defaultPreferences = {
        theme: 'system',
        language: 'en',
        notifications: {
          push: true,
          email: false,
          reminders: true,
          achievements: true,
        },
        privacy: {
          shareActivity: true,
          publicProfile: false,
        },
        accessibility: {
          reduceMotion: false,
          highContrast: false,
          fontSize: 'medium',
        },
        createdAt: new Date().toISOString(),
        version: 1,
      };
      await AsyncStorage.setItem(KEYS.USER_PREFERENCES, JSON.stringify(defaultPreferences));
    }

    // Initialize app settings
    const existingSettings = await AsyncStorage.getItem(KEYS.APP_SETTINGS);
    if (!existingSettings) {
      const defaultSettings = {
        onboardingCompleted: false,
        firstLaunch: true,
        lastSyncAt: null,
        offlineModeEnabled: true,
        analyticsEnabled: true,
        crashReportingEnabled: true,
        version: 1,
      };
      await AsyncStorage.setItem(KEYS.APP_SETTINGS, JSON.stringify(defaultSettings));
    }

    console.log('Migration v001: Initial schema setup complete');
  },

  down: async () => {
    // Rollback: Remove initialized data
    await AsyncStorage.multiRemove([
      KEYS.USER_PREFERENCES,
      KEYS.APP_SETTINGS,
    ]);

    console.log('Migration v001: Rolled back initial schema');
  },
};

export default migration001;
