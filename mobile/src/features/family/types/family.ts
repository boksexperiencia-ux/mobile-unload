export interface FamilyMember {
  id: string;
  family_id: string;
  userId?: string;
  name: string;
  role: 'parent' | 'child';
  avatar?: string;
  permissions?: string[];
  preferences?: UserPreferences;
  stats?: UserStats;
  joinedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Family {
  id: string;
  name: string;
  createdBy?: string;
  members?: FamilyMember[];
  settings: FamilySettings;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    enabled: boolean;
    quiet_hours: {
      start: string;
      end: string;
    };
    types: {
      missions: boolean;
      calendar: boolean;
      budget: boolean;
      chat: boolean;
      achievements: boolean;
    };
  };
  privacy: {
    showOnlineStatus: boolean;
    allowDirectMessages: boolean;
  };
  accessibility: {
    fontSize: 'small' | 'medium' | 'large';
    highContrast: boolean;
    reduceMotion: boolean;
  };
}

export interface UserStats {
  xp: number;
  level: number;
  missions_completed: number;
  achievements_unlocked: number;
  streak_days: number;
  last_active: string;
}

export interface FamilySettings {
  timezone: string;
  currency?: string;
  language: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  notifications: {
    enabled?: boolean;
    email?: boolean;
    push?: boolean;
    missions?: boolean;
    calendar?: boolean;
    budget?: boolean;
    achievements?: boolean;
  };
  privacy: {
    shareLocation?: boolean;
    shareCalendar?: boolean;
    shareBudget?: boolean;
    shareHealth?: boolean;
    allowInvites?: boolean;
  };
}