export interface FamilyMember {
  id: string;
  family_id: string;
  name: string;
  role: 'parent' | 'child';
  avatar?: string;
  preferences: UserPreferences;
  stats: UserStats;
  createdAt: string;
  updatedAt: string;
}

export interface Family {
  id: string;
  name: string;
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
  currency: string;
  language: string;
  notifications: {
    missions: boolean;
    calendar: boolean;
    budget: boolean;
    achievements: boolean;
  };
  privacy: {
    shareLocation: boolean;
    shareCalendar: boolean;
    allowInvites: boolean;
  };
}