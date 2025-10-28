// API Types
export * from './api/auth';
export * from './api/common';
export * from './api/family';
export * from './api/gamification';
export * from './api/missions';

// Domain Types
export * from './achievement';
export * from './chat';
export * from './common';
export * from './family';
export * from './goal';
export * from './mission';
export * from './renewal';
export * from './reward';
export * from './settings';

// Utility Types
export * from '../utils/pagination';
export * from '../utils/result';
export * from '../utils/validation';

// i18n Types
export * from '../i18n';

// Mobile-specific types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'PARENT' | 'CHILD' | 'GUARDIAN';
  familyId?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AppState {
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  language: string;
}
