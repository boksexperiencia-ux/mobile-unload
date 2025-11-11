export type AppTheme = 'Pro' | 'Play';
export type Theme = 'light' | 'dark' | 'system'; // Standard theme options
export type Language = 'en' | 'es' | 'fr' | 'de';

// Extended Language type with metadata (used by some screens)
export interface LanguageInfo {
  code: Language;
  name: string;
  nativeName: string;
  flag?: string;
}

// Notification Preferences
export interface NotificationChannelSettings {
  enabled: boolean;
  sound: boolean;
  vibration: boolean;
  badge: boolean;
}

export interface NotificationPreferences {
  enabled: boolean;
  missions?: NotificationChannelSettings;
  budget?: NotificationChannelSettings;
  calendar?: NotificationChannelSettings;
  chat?: NotificationChannelSettings;
  achievements?: NotificationChannelSettings;
  reminders?: NotificationChannelSettings;
  quietHours?: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string;
  };
  [key: string]: boolean | NotificationChannelSettings | { enabled: boolean; startTime: string; endTime: string } | undefined;
}

export interface UserSettings {
  userId: string;
  householdId: string;
  role: 'admin' | 'user' | 'child';
  theme: AppTheme;
  language: Language;
  timezone: string;
  autoSave: boolean;
  extendedAnalytics: boolean;
  notifications: NotificationPreferences;
  privacy: {
    shareData: boolean;
    analytics: boolean;
  };
}

export interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  contrast: 'normal' | 'high' | 'max';
  highContrast: boolean;
  reduceMotion: boolean;
  reducedMotion: boolean;
  screenReader: boolean;
  screenReaderEnabled: boolean;
  voiceOver: boolean;
  hapticFeedback: boolean;
  largeButtons: boolean;
  simplifiedLayout: boolean;
  keyboardNavigationEnabled: boolean;
  captions: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  loginAlerts: boolean;
  unusualActivityAlert: boolean;
  sessionTimeout: number;
}

export interface ActiveSession {
  id: string;
  deviceName: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  estimatedLocation: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface TrustedDevice {
  id: string;
  deviceName: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  addedAt: string;
  lastUsed: string;
}

export interface HouseholdSettings {
  householdId: string;
  name: string;
  adminId: string;
  language: Language;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  generalPrivacy: {
    allowAnalytics: boolean;
    allowThirdPartySharing: boolean;
  };
  ai: {
    intensity: 'low' | 'medium' | 'high';
    tone: 'formal' | 'casual' | 'friendly';
    requireConfirmationForSensitive: boolean;
    privacyMode: boolean;
  };
}

export type UserRole = 'parent' | 'child' | 'CHILD' | 'HELPER' | 'GUEST';

export interface ParentalControls {
  childId: string;
  screenTimeLimit: number;
  bedtimeRestrictions: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
  contentFiltering: {
    enabled: boolean;
    level: 'strict' | 'moderate' | 'relaxed';
  };
  allowedApps: string[];
  blockedWebsites: string[];
  ageTemplate?: string; // Age template identifier (e.g., 'toddler', 'child', 'preteen', 'teen')
  permissions?: Record<string, boolean>; // Custom permissions for various features
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  rolloutPercentage?: number;
}