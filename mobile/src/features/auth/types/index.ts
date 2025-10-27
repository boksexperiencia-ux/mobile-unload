export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'parent' | 'child' | 'guardian';
  familyId: string;
  level: number;
  xp: number;
  tickets: number;
  preferences?: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: {
    missions: boolean;
    chat: boolean;
    calendar: boolean;
    budget: boolean;
    push: boolean;
    email: boolean;
  };
  privacy: {
    showOnlineStatus: boolean;
    allowDirectMessages: boolean;
    shareProgress: boolean;
  };
  biometric: {
    enabled: boolean;
    type?: 'fingerprint' | 'face' | 'iris';
  };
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