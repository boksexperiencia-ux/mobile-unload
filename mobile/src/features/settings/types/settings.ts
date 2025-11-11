export interface AppSettings {
  id: string;
  userId: string;
  familyId: string;
  theme: ThemeSettings;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  accessibility: AccessibilitySettings;
  parental: ParentalControlSettings;
  security: SecuritySettings;
  language: LanguageSettings;
  sync: SyncSettings;
  updatedAt: Date;
}

export interface ThemeSettings {
  mode: 'light' | 'dark' | 'auto';
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  compactMode: boolean;
  customTheme?: CustomTheme;
  familyTheme: boolean;
  corporateTheme: boolean;
}

export interface CustomTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  fonts: {
    regular: string;
    medium: string;
    bold: string;
    sizes: {
      small: number;
      medium: number;
      large: number;
      extraLarge: number;
    };
  };
}

export interface NotificationSettings {
  enabled: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  inAppNotifications: boolean;
  sound: boolean;
  vibration: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
  };
  categories: {
    missions: boolean;
    calendar: boolean;
    chat: boolean;
    budget: boolean;
    health: boolean;
    family: boolean;
    achievements: boolean;
    reminders: boolean;
    system: boolean;
  };
  frequency: {
    immediate: boolean;
    daily: boolean;
    weekly: boolean;
  };
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'family' | 'private';
  activitySharing: boolean;
  locationSharing: boolean;
  dataCollection: boolean;
  analytics: boolean;
  crashReporting: boolean;
  personalizedAds: boolean;
  thirdPartySharing: boolean;
  dataRetention: '1year' | '2years' | '5years' | 'indefinite';
  downloadData: boolean;
  deleteAccount: boolean;
}

export interface AccessibilitySettings {
  screenReader: boolean;
  highContrast: boolean;
  largeText: boolean;
  boldText: boolean;
  reduceMotion: boolean;
  voiceOver: boolean;
  hapticFeedback: boolean;
  colorBlindSupport: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  keyboardNavigation: boolean;
  focusIndicators: boolean;
  alternativeText: boolean;
  captionsEnabled: boolean;
}

export interface ParentalControlSettings {
  enabled: boolean;
  childProfiles: ChildProfile[];
  contentFiltering: {
    enabled: boolean;
    level: 'strict' | 'moderate' | 'permissive';
    blockedCategories: string[];
    allowedDomains: string[];
    blockedDomains: string[];
  };
  timeRestrictions: {
    enabled: boolean;
    dailyLimit: number; // minutes
    bedtime: string; // HH:MM format
    wakeTime: string; // HH:MM format
    weekendDifferent: boolean;
    weekendBedtime?: string;
    weekendWakeTime?: string;
  };
  appRestrictions: {
    enabled: boolean;
    allowedApps: string[];
    blockedApps: string[];
    requireApproval: boolean;
  };
  spendingLimits: {
    enabled: boolean;
    dailyLimit: number;
    weeklyLimit: number;
    monthlyLimit: number;
    requireApproval: boolean;
    approvalAmount: number;
  };
  monitoring: {
    activityReports: boolean;
    locationTracking: boolean;
    screenTimeReports: boolean;
    appUsageReports: boolean;
  };
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
  restrictions: {
    timeLimit: number;
    bedtime: string;
    allowedCategories: string[];
    spendingLimit: number;
  };
  permissions: {
    chat: boolean;
    addFriends: boolean;
    makeInAppPurchases: boolean;
    shareLocation: boolean;
    accessInternet: boolean;
  };
}

export interface SecuritySettings {
  twoFactorAuth: boolean;
  biometricAuth: boolean;
  pinCode: boolean;
  autoLock: boolean;
  autoLockTime: number; // minutes
  sessionTimeout: number; // minutes
  deviceTrust: boolean;
  loginAlerts: boolean;
  suspiciousActivityAlerts: boolean;
  dataEncryption: boolean;
  secureBackup: boolean;
  trustedDevices: TrustedDevice[];
  loginHistory: LoginHistoryEntry[];
}

export interface TrustedDevice {
  id: string;
  name: string;
  type: 'mobile' | 'tablet' | 'desktop' | 'web';
  lastUsed: Date;
  location?: string;
  isActive: boolean;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: Date;
  device: string;
  location?: string;
  ipAddress: string;
  success: boolean;
  method: 'password' | 'biometric' | 'pin' | 'social';
}

export interface LanguageSettings {
  primary: string;
  secondary?: string;
  region: string;
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
  currency: string;
  numberFormat: 'US' | 'EU' | 'IN';
  rtlSupport: boolean;
  autoDetect: boolean;
  translationEnabled: boolean;
}

export interface SyncSettings {
  enabled: boolean;
  autoSync: boolean;
  syncFrequency: 'realtime' | 'hourly' | 'daily' | 'manual';
  wifiOnly: boolean;
  backgroundSync: boolean;
  conflictResolution: 'server' | 'local' | 'manual';
  syncCategories: {
    missions: boolean;
    calendar: boolean;
    chat: boolean;
    budget: boolean;
    health: boolean;
    family: boolean;
    settings: boolean;
  };
  offlineMode: boolean;
  storageLimit: number; // MB
  autoCleanup: boolean;
  cleanupDays: number;
}

export interface FeatureFlags {
  betaFeatures: boolean;
  experimentalFeatures: boolean;
  debugMode: boolean;
  performanceMonitoring: boolean;
  crashReporting: boolean;
  analyticsCollection: boolean;
  featureUsageTracking: boolean;
  flags: { [key: string]: boolean };
}

export interface UpdateSettingsRequest {
  userId: string;
  category: 'theme' | 'notifications' | 'privacy' | 'accessibility' | 'parental' | 'security' | 'language' | 'sync';
  settings: any;
}

export interface ExportSettingsRequest {
  userId: string;
  categories?: string[];
  format: 'json' | 'csv';
}

export interface ImportSettingsRequest {
  userId: string;
  settings: any;
  overwrite: boolean;
}

export interface SettingsBackup {
  id: string;
  userId: string;
  settings: AppSettings;
  createdAt: Date;
  description?: string;
  isAutomatic: boolean;
}

export interface SettingsTemplate {
  id: string;
  name: string;
  description: string;
  category: 'family' | 'child' | 'teen' | 'adult' | 'senior' | 'accessibility' | 'privacy';
  settings: Partial<AppSettings>;
  isDefault: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface SettingsValidationResult {
  isValid: boolean;
  errors: SettingsValidationError[];
  warnings: SettingsValidationWarning[];
}

export interface SettingsValidationError {
  field: string;
  message: string;
  code: string;
}

export interface SettingsValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}
// Re-export core types from src/types/settings.ts
// Note: AccessibilitySettings and SecuritySettings are defined in this file, not re-exported
export type {
  UserSettings,
  HouseholdSettings,
  Language,
  AppTheme,
  ParentalControls,
  NotificationPreferences,
  UserRole
} from '@/types/settings';

// Additional exported types for compatibility
export type Theme = 'light' | 'dark' | 'system' | 'auto';
