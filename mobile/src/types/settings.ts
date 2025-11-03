export type AppTheme = 'Pro' | 'Play';
export type Language = 'en' | 'es' | 'fr' | 'de';

export interface UserSettings {
  userId: string;
  householdId: string;
  role: 'admin' | 'user' | 'child';
  theme: AppTheme;
  language: Language;
  timezone: string;
  autoSave: boolean;
  extendedAnalytics: boolean;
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
  language: Language;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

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
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  rolloutPercentage?: number;
}