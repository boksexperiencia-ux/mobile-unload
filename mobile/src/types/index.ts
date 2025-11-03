// API Types
export * from './api/auth';
export * from './api/common';
export * from './api/family';
export * from './api/gamification';
export * from './api/missions';

// Domain Types
export * from './achievement';
export * from './chat';
// Export common types selectively to avoid conflicts with achievement and reward
export {
  EntityId,
  BaseEntity,
  AuditableEntity,
  DifficultyLevel,
  UserRole,
  MissionStatus,
  Rarity,
  Theme,
  RecurrenceFrequency,
  XPSource,
  ActivityType,
  PurchaseStatus,
  DateRange,
  Coordinates,
  Address,
  ContactInfo,
  Notification,
  // Note: AchievementCategory exported from ./achievement (interface version)
  // Note: RewardCategory exported from ./reward (interface version)
} from './common';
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
