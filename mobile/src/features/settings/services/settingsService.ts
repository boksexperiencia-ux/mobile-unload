import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  UserSettings, 
  Theme, 
  Language, 
  AccessibilitySettings, 
  HouseholdSettings,
  FeatureFlag 
} from '../../../types/settings';

const STORAGE_KEYS = {
  USER_SETTINGS: 'user_settings',
  ACCESSIBILITY_SETTINGS: 'accessibility_settings',
  HOUSEHOLD_SETTINGS: 'household_settings',
  FEATURE_FLAGS: 'feature_flags',
};

// Mock data for development
const DEFAULT_USER_SETTINGS: UserSettings = {
  userId: 'user_123',
  householdId: 'household_456',
  role: 'admin',
  theme: 'Pro',
  language: 'en',
  timezone: 'America/New_York',
  autoSave: true,
  extendedAnalytics: true,
};

const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  fontSize: 'medium',
  contrast: 'normal',
  highContrast: false,
  reduceMotion: false,
  reducedMotion: false,
  screenReader: false,
  screenReaderEnabled: false,
  voiceOver: false,
  hapticFeedback: true,
  largeButtons: false,
  simplifiedLayout: false,
  keyboardNavigationEnabled: false,
  captions: false,
};

const MOCK_FEATURE_FLAGS: FeatureFlag[] = [
  {
    id: 'advanced_analytics',
    name: 'Advanced Analytics',
    description: 'Enable detailed analytics and reporting features',
    category: 'Analytics',
    enabled: true,
  },
  {
    id: 'dark_mode',
    name: 'Dark Mode',
    description: 'Enable dark theme support',
    category: 'UI',
    enabled: false,
  },
  {
    id: 'push_notifications',
    name: 'Push Notifications',
    description: 'Enable push notification system',
    category: 'Notifications',
    enabled: true,
  },
  {
    id: 'offline_mode',
    name: 'Offline Mode',
    description: 'Enable offline functionality',
    category: 'Performance',
    enabled: true,
  },
];

export const getUserSettings = async (): Promise<{ success: boolean; data?: UserSettings; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    const settings = stored ? JSON.parse(stored) : DEFAULT_USER_SETTINGS;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(DEFAULT_USER_SETTINGS));
    }
    
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: 'Failed to load user settings' };
  }
};

export const updateTheme = async (theme: Theme): Promise<{ success: boolean; data?: UserSettings; error?: string }> => {
  try {
    const currentSettings = await getUserSettings();
    if (!currentSettings.success || !currentSettings.data) {
      return { success: false, error: 'Failed to load current settings' };
    }
    
    const updatedSettings = { ...currentSettings.data, theme };
    await AsyncStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(updatedSettings));
    
    return { success: true, data: updatedSettings };
  } catch (error) {
    return { success: false, error: 'Failed to update theme' };
  }
};

export const getAccessibilitySettings = async (): Promise<{ success: boolean; data?: AccessibilitySettings; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.ACCESSIBILITY_SETTINGS);
    const settings = stored ? JSON.parse(stored) : DEFAULT_ACCESSIBILITY_SETTINGS;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESSIBILITY_SETTINGS, JSON.stringify(DEFAULT_ACCESSIBILITY_SETTINGS));
    }
    
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: 'Failed to load accessibility settings' };
  }
};

export const updateAccessibilitySettings = async (
  settings: Partial<AccessibilitySettings>
): Promise<{ success: boolean; data?: AccessibilitySettings; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.ACCESSIBILITY_SETTINGS);
    const currentSettings = stored ? JSON.parse(stored) : DEFAULT_ACCESSIBILITY_SETTINGS;
    
    const updatedSettings = { ...currentSettings, ...settings };
    await AsyncStorage.setItem(STORAGE_KEYS.ACCESSIBILITY_SETTINGS, JSON.stringify(updatedSettings));
    
    return { success: true, data: updatedSettings };
  } catch (error) {
    return { success: false, error: 'Failed to update accessibility settings' };
  }
};

export const getAvailableLanguages = async (): Promise<{ success: boolean; data?: Language[]; error?: string }> => {
  try {
    const languages: Language[] = ['en', 'es', 'fr', 'de'];
    return { success: true, data: languages };
  } catch (error) {
    return { success: false, error: 'Failed to load languages' };
  }
};

export const getAvailableTimezones = async (): Promise<{ success: boolean; data?: string[]; error?: string }> => {
  try {
    const timezones = [
      'America/New_York',
      'America/Chicago',
      'America/Denver',
      'America/Los_Angeles',
      'Europe/London',
      'Europe/Paris',
      'Asia/Tokyo',
      'Australia/Sydney',
    ];
    return { success: true, data: timezones };
  } catch (error) {
    return { success: false, error: 'Failed to load timezones' };
  }
};

export const getAllFeatureFlags = async (): Promise<{ success: boolean; data?: FeatureFlag[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.FEATURE_FLAGS);
    const flags = stored ? JSON.parse(stored) : MOCK_FEATURE_FLAGS;
    
    // Save default if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.FEATURE_FLAGS, JSON.stringify(MOCK_FEATURE_FLAGS));
    }
    
    return { success: true, data: flags };
  } catch (error) {
    return { success: false, error: 'Failed to load feature flags' };
  }
};

export const toggleFeatureFlag = async (
  flagId: string, 
  enabled: boolean
): Promise<{ success: boolean; data?: FeatureFlag; error?: string }> => {
  try {
    const flagsResult = await getAllFeatureFlags();
    if (!flagsResult.success || !flagsResult.data) {
      return { success: false, error: 'Failed to load feature flags' };
    }
    
    const flags = flagsResult.data;
    const flagIndex = flags.findIndex(f => f.id === flagId);
    
    if (flagIndex === -1) {
      return { success: false, error: 'Feature flag not found' };
    }
    
    flags[flagIndex].enabled = enabled;
    await AsyncStorage.setItem(STORAGE_KEYS.FEATURE_FLAGS, JSON.stringify(flags));
    
    return { success: true, data: flags[flagIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to toggle feature flag' };
  }
};