export interface User {
  id: string;
  email: string;
  name: string;
  username?: string;
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai';
  bio?: string;
  favoriteColor?: string;
  role: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  familyId: string;
  level: number;
  xp: number;
  totalXP?: number;
  tickets: number;
  preferences?: UserPreferences;
  privacySettings?: PrivacySettings;
  profileCompletionPercentage?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPreferences {
  mode: 'pro' | 'play';
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'es' | 'fr';
  notifications: {
    enabled: boolean;
    push: boolean;
    sound: boolean;
    vibration: boolean;
    categories: {
      tasks: boolean;
      calendar: boolean;
      budget: boolean;
      health: boolean;
      chat: boolean;
      achievements: boolean;
      family: boolean;
    };
    quietHours?: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  biometric?: {
    enabled: boolean;
    type?: 'fingerprint' | 'face' | 'iris';
  };
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'family' | 'private';
  showActivityFeed: boolean;
  showAchievements: boolean;
  showStats: boolean;
  allowFamilyChat: boolean;
  allowDirectMessages: boolean;
  showOnlineStatus?: boolean;
  shareProgress?: boolean;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
  familyId?: string;
  invitationCode?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface AuthError {
  code: string;
  message: string;
  details?: any;
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  biometryType?: 'TouchID' | 'FaceID' | 'Fingerprint' | 'FaceAuthentication';
}

export interface TokenValidationResult {
  valid: boolean;
  user?: User;
  error?: string;
}