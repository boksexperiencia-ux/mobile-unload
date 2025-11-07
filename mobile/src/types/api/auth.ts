// Authentication API contracts

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  familyCode?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'PARENT' | 'CHILD' | 'GUARDIAN';
    familyId?: string;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  username?: string;
  email?: string;
  bio?: string;
  favoriteColor?: string;
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai';
  preferences?: {
    mode?: 'pro' | 'play';
    theme?: 'light' | 'dark' | 'system';
    language?: 'en' | 'es' | 'fr';
    notifications?: {
      enabled?: boolean;
      push?: boolean;
      sound?: boolean;
      vibration?: boolean;
      categories?: {
        tasks?: boolean;
        calendar?: boolean;
        budget?: boolean;
        health?: boolean;
        chat?: boolean;
        achievements?: boolean;
        family?: boolean;
      };
      quietHours?: {
        enabled?: boolean;
        start?: string;
        end?: string;
      };
    };
  };
  privacySettings?: {
    profileVisibility?: 'public' | 'family' | 'private';
    showActivityFeed?: boolean;
    showAchievements?: boolean;
    showStats?: boolean;
    allowFamilyChat?: boolean;
    allowDirectMessages?: boolean;
  };
}

export interface UserProfileResponse {
  id: string;
  email: string;
  name: string;
  username?: string;
  bio?: string;
  favoriteColor?: string;
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai';
  role: 'PARENT' | 'CHILD' | 'GUARDIAN' | 'HELPER' | 'GUEST';
  familyId?: string;
  isActive: boolean;
  level: number;
  xp: number;
  tickets: number;
  profileCompletionPercentage?: number;
  preferences?: {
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
  };
  privacySettings?: {
    profileVisibility: 'public' | 'family' | 'private';
    showActivityFeed: boolean;
    showAchievements: boolean;
    showStats: boolean;
    allowFamilyChat: boolean;
    allowDirectMessages: boolean;
  };
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

// Auth API endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: {
    method: 'POST' as const,
    path: '/api/auth/login',
    description: 'User login',
  },
  REGISTER: {
    method: 'POST' as const,
    path: '/api/auth/register',
    description: 'User registration',
  },
  REFRESH: {
    method: 'POST' as const,
    path: '/api/auth/refresh',
    description: 'Refresh access token',
  },
  LOGOUT: {
    method: 'POST' as const,
    path: '/api/auth/logout',
    description: 'User logout',
  },
  FORGOT_PASSWORD: {
    method: 'POST' as const,
    path: '/api/auth/forgot-password',
    description: 'Request password reset',
  },
  RESET_PASSWORD: {
    method: 'POST' as const,
    path: '/api/auth/reset-password',
    description: 'Reset password',
  },
  CHANGE_PASSWORD: {
    method: 'PUT' as const,
    path: '/api/auth/change-password',
    description: 'Change password',
  },
  GET_PROFILE: {
    method: 'GET' as const,
    path: '/api/auth/profile',
    description: 'Get user profile',
  },
  UPDATE_PROFILE: {
    method: 'PUT' as const,
    path: '/api/auth/profile',
    description: 'Update user profile',
  },
} as const;