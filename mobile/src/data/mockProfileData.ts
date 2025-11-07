/**
 * Mock Profile Data for Development & Testing
 *
 * This file provides comprehensive mock data for testing the Profile feature
 * including users, achievements, family members, and gamification stats.
 */

import type { User, UserPreferences, PrivacySettings } from '@/features/auth/store/authSlice';
import type {
  UserStats,
  AvatarEvolutionState,
  Streak,
  LeaderboardEntry,
  Reward,
} from '@/features/gamification/store/gamificationSlice';
import type { Family, FamilyMember } from '@/features/family/store/familySlice';

// ============================================================================
// ACHIEVEMENTS DATA
// ============================================================================

export interface MockAchievement {
  id: string;
  title: string;
  description: string;
  category: 'missions' | 'social' | 'growth' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  xpReward: number;
  ticketReward: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  progress: {
    current: number;
    required: number;
  };
}

export const MOCK_ACHIEVEMENTS: MockAchievement[] = [
  // Unlocked Achievements (10)
  {
    id: 'ach_001',
    title: 'Welcome Home',
    description: 'Complete your first mission',
    category: 'missions',
    rarity: 'common',
    icon: '🏠',
    xpReward: 50,
    ticketReward: 5,
    isUnlocked: true,
    unlockedAt: '2025-01-15T10:30:00Z',
    progress: { current: 1, required: 1 },
  },
  {
    id: 'ach_002',
    title: 'Team Player',
    description: 'Complete 5 family missions',
    category: 'social',
    rarity: 'common',
    icon: '🤝',
    xpReward: 100,
    ticketReward: 10,
    isUnlocked: true,
    unlockedAt: '2025-01-20T14:00:00Z',
    progress: { current: 5, required: 5 },
  },
  {
    id: 'ach_003',
    title: 'Streak Master',
    description: 'Maintain a 7-day streak',
    category: 'growth',
    rarity: 'rare',
    icon: '🔥',
    xpReward: 200,
    ticketReward: 20,
    isUnlocked: true,
    unlockedAt: '2025-01-25T09:00:00Z',
    progress: { current: 7, required: 7 },
  },
  {
    id: 'ach_004',
    title: 'Early Bird',
    description: 'Complete 10 morning missions',
    category: 'missions',
    rarity: 'common',
    icon: '🌅',
    xpReward: 75,
    ticketReward: 8,
    isUnlocked: true,
    unlockedAt: '2025-02-01T08:00:00Z',
    progress: { current: 10, required: 10 },
  },
  {
    id: 'ach_005',
    title: 'Budget Master',
    description: 'Track expenses for a full month',
    category: 'growth',
    rarity: 'rare',
    icon: '💰',
    xpReward: 250,
    ticketReward: 25,
    isUnlocked: true,
    unlockedAt: '2025-02-15T18:00:00Z',
    progress: { current: 30, required: 30 },
  },
  {
    id: 'ach_006',
    title: 'Social Butterfly',
    description: 'Send 100 family chat messages',
    category: 'social',
    rarity: 'common',
    icon: '💬',
    xpReward: 100,
    ticketReward: 10,
    isUnlocked: true,
    unlockedAt: '2025-02-20T16:00:00Z',
    progress: { current: 100, required: 100 },
  },
  {
    id: 'ach_007',
    title: 'Level Up!',
    description: 'Reach Level 5',
    category: 'growth',
    rarity: 'rare',
    icon: '⭐',
    xpReward: 300,
    ticketReward: 30,
    isUnlocked: true,
    unlockedAt: '2025-02-28T12:00:00Z',
    progress: { current: 5, required: 5 },
  },
  {
    id: 'ach_008',
    title: 'Calendar Pro',
    description: 'Create 20 calendar events',
    category: 'missions',
    rarity: 'common',
    icon: '📅',
    xpReward: 80,
    ticketReward: 8,
    isUnlocked: true,
    unlockedAt: '2025-03-05T10:00:00Z',
    progress: { current: 20, required: 20 },
  },
  {
    id: 'ach_009',
    title: 'Meal Planner',
    description: 'Plan meals for 2 weeks',
    category: 'missions',
    rarity: 'rare',
    icon: '🍽️',
    xpReward: 150,
    ticketReward: 15,
    isUnlocked: true,
    unlockedAt: '2025-03-10T19:00:00Z',
    progress: { current: 14, required: 14 },
  },
  {
    id: 'ach_010',
    title: 'Avatar Customizer',
    description: 'Unlock 5 avatar accessories',
    category: 'special',
    rarity: 'epic',
    icon: '🎨',
    xpReward: 400,
    ticketReward: 40,
    isUnlocked: true,
    unlockedAt: '2025-03-15T15:00:00Z',
    progress: { current: 5, required: 5 },
  },

  // Locked Achievements (20)
  {
    id: 'ach_011',
    title: 'Mission Champion',
    description: 'Complete 50 missions',
    category: 'missions',
    rarity: 'epic',
    icon: '🏆',
    xpReward: 500,
    ticketReward: 50,
    isUnlocked: false,
    progress: { current: 23, required: 50 },
  },
  {
    id: 'ach_012',
    title: 'Legendary Streak',
    description: 'Maintain a 30-day streak',
    category: 'growth',
    rarity: 'legendary',
    icon: '🌟',
    xpReward: 1000,
    ticketReward: 100,
    isUnlocked: false,
    progress: { current: 12, required: 30 },
  },
  {
    id: 'ach_013',
    title: 'Family Leader',
    description: 'Coordinate 25 family events',
    category: 'social',
    rarity: 'rare',
    icon: '👨‍👩‍👧‍👦',
    xpReward: 300,
    ticketReward: 30,
    isUnlocked: false,
    progress: { current: 8, required: 25 },
  },
  {
    id: 'ach_014',
    title: 'Budget Guru',
    description: 'Save 20% of monthly budget for 3 months',
    category: 'growth',
    rarity: 'epic',
    icon: '💎',
    xpReward: 600,
    ticketReward: 60,
    isUnlocked: false,
    progress: { current: 1, required: 3 },
  },
  {
    id: 'ach_015',
    title: 'Health Tracker',
    description: 'Log health metrics for 30 days',
    category: 'missions',
    rarity: 'rare',
    icon: '❤️',
    xpReward: 250,
    ticketReward: 25,
    isUnlocked: false,
    progress: { current: 15, required: 30 },
  },
  {
    id: 'ach_016',
    title: 'Recipe Master',
    description: 'Cook 50 different recipes',
    category: 'missions',
    rarity: 'epic',
    icon: '👨‍🍳',
    xpReward: 450,
    ticketReward: 45,
    isUnlocked: false,
    progress: { current: 12, required: 50 },
  },
  {
    id: 'ach_017',
    title: 'Shopping Expert',
    description: 'Create 100 grocery lists',
    category: 'missions',
    rarity: 'rare',
    icon: '🛒',
    xpReward: 200,
    ticketReward: 20,
    isUnlocked: false,
    progress: { current: 34, required: 100 },
  },
  {
    id: 'ach_018',
    title: 'Event Coordinator',
    description: 'Organize 10 family celebrations',
    category: 'social',
    rarity: 'epic',
    icon: '🎉',
    xpReward: 500,
    ticketReward: 50,
    isUnlocked: false,
    progress: { current: 3, required: 10 },
  },
  {
    id: 'ach_019',
    title: 'Quest Completer',
    description: 'Complete all daily quests for a week',
    category: 'missions',
    rarity: 'rare',
    icon: '⚔️',
    xpReward: 300,
    ticketReward: 30,
    isUnlocked: false,
    progress: { current: 4, required: 7 },
  },
  {
    id: 'ach_020',
    title: 'Level 10 Legend',
    description: 'Reach Level 10',
    category: 'growth',
    rarity: 'epic',
    icon: '🌈',
    xpReward: 800,
    ticketReward: 80,
    isUnlocked: false,
    progress: { current: 5, required: 10 },
  },
  {
    id: 'ach_021',
    title: 'Communication Expert',
    description: 'Send 500 family messages',
    category: 'social',
    rarity: 'rare',
    icon: '📱',
    xpReward: 250,
    ticketReward: 25,
    isUnlocked: false,
    progress: { current: 203, required: 500 },
  },
  {
    id: 'ach_022',
    title: 'Collaboration King',
    description: 'Complete 100 collaborative missions',
    category: 'social',
    rarity: 'epic',
    icon: '🤴',
    xpReward: 600,
    ticketReward: 60,
    isUnlocked: false,
    progress: { current: 45, required: 100 },
  },
  {
    id: 'ach_023',
    title: 'Fitness Fanatic',
    description: 'Log 100 workout sessions',
    category: 'missions',
    rarity: 'epic',
    icon: '💪',
    xpReward: 500,
    ticketReward: 50,
    isUnlocked: false,
    progress: { current: 23, required: 100 },
  },
  {
    id: 'ach_024',
    title: 'Photo Memories',
    description: 'Upload 200 family photos',
    category: 'social',
    rarity: 'rare',
    icon: '📸',
    xpReward: 300,
    ticketReward: 30,
    isUnlocked: false,
    progress: { current: 78, required: 200 },
  },
  {
    id: 'ach_025',
    title: 'Perfect Week',
    description: 'Complete all missions for a week',
    category: 'missions',
    rarity: 'legendary',
    icon: '✨',
    xpReward: 1200,
    ticketReward: 120,
    isUnlocked: false,
    progress: { current: 0, required: 7 },
  },
  {
    id: 'ach_026',
    title: 'Avatar Master',
    description: 'Unlock all avatar accessories',
    category: 'special',
    rarity: 'legendary',
    icon: '👑',
    xpReward: 1500,
    ticketReward: 150,
    isUnlocked: false,
    progress: { current: 5, required: 20 },
  },
  {
    id: 'ach_027',
    title: 'Ultimate Organizer',
    description: 'Have 0 overdue tasks for a month',
    category: 'missions',
    rarity: 'epic',
    icon: '📋',
    xpReward: 700,
    ticketReward: 70,
    isUnlocked: false,
    progress: { current: 12, required: 30 },
  },
  {
    id: 'ach_028',
    title: 'Family Historian',
    description: 'Document 50 family milestones',
    category: 'social',
    rarity: 'epic',
    icon: '📖',
    xpReward: 550,
    ticketReward: 55,
    isUnlocked: false,
    progress: { current: 18, required: 50 },
  },
  {
    id: 'ach_029',
    title: 'Sleep Champion',
    description: 'Track sleep for 60 consecutive days',
    category: 'growth',
    rarity: 'rare',
    icon: '😴',
    xpReward: 350,
    ticketReward: 35,
    isUnlocked: false,
    progress: { current: 22, required: 60 },
  },
  {
    id: 'ach_030',
    title: 'Ultimate Champion',
    description: 'Complete all other achievements',
    category: 'special',
    rarity: 'legendary',
    icon: '🏅',
    xpReward: 5000,
    ticketReward: 500,
    isUnlocked: false,
    progress: { current: 10, required: 29 },
  },
];

// ============================================================================
// USER PREFERENCES & PRIVACY
// ============================================================================

const DEFAULT_USER_PREFERENCES: UserPreferences = {
  mode: 'play',
  theme: 'system',
  language: 'en',
  notifications: {
    enabled: true,
    push: true,
    sound: true,
    vibration: true,
    categories: {
      tasks: true,
      calendar: true,
      budget: true,
      health: true,
      chat: true,
      achievements: true,
      family: true,
    },
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '07:00',
    },
  },
};

const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  profileVisibility: 'family',
  showActivityFeed: true,
  showAchievements: true,
  showStats: true,
  allowFamilyChat: true,
  allowDirectMessages: true,
};

// ============================================================================
// FAMILY DATA
// ============================================================================

export const MOCK_FAMILY: Family = {
  id: 'fam_001',
  name: 'The Johnson Family',
  members: [],
  settings: {
    timezone: 'America/New_York',
    currency: 'USD',
    language: 'en',
    notifications: {
      missions: true,
      calendar: true,
      budget: true,
      achievements: true,
    },
    privacy: {
      shareLocation: true,
      shareCalendar: true,
      allowInvites: true,
    },
  },
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-03-15T12:00:00Z',
};

export const MOCK_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'user_001',
    family_id: 'fam_001',
    name: 'Sarah Johnson',
    role: 'parent',
    avatar: '👩',
    preferences: {
      theme: 'light',
      notifications: {
        enabled: true,
        quiet_hours: { start: '22:00', end: '07:00' },
        types: {
          missions: true,
          calendar: true,
          budget: true,
          chat: true,
          achievements: true,
        },
      },
      privacy: {
        showOnlineStatus: true,
        allowDirectMessages: true,
      },
      accessibility: {
        fontSize: 'medium',
        highContrast: false,
        reduceMotion: false,
      },
    },
    stats: {
      xp: 2850,
      level: 5,
      missions_completed: 47,
      achievements_unlocked: 10,
      streak_days: 12,
      last_active: new Date().toISOString(),
    },
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user_002',
    family_id: 'fam_001',
    name: 'Michael Johnson',
    role: 'parent',
    avatar: '👨',
    preferences: {
      theme: 'dark',
      notifications: {
        enabled: true,
        quiet_hours: { start: '23:00', end: '06:00' },
        types: {
          missions: true,
          calendar: true,
          budget: true,
          chat: true,
          achievements: false,
        },
      },
      privacy: {
        showOnlineStatus: true,
        allowDirectMessages: true,
      },
      accessibility: {
        fontSize: 'medium',
        highContrast: false,
        reduceMotion: false,
      },
    },
    stats: {
      xp: 1950,
      level: 4,
      missions_completed: 32,
      achievements_unlocked: 7,
      streak_days: 8,
      last_active: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    },
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user_003',
    family_id: 'fam_001',
    name: 'Emma Johnson',
    role: 'child',
    avatar: '👧',
    preferences: {
      theme: 'light',
      notifications: {
        enabled: true,
        quiet_hours: { start: '20:00', end: '07:00' },
        types: {
          missions: true,
          calendar: true,
          budget: false,
          chat: true,
          achievements: true,
        },
      },
      privacy: {
        showOnlineStatus: false,
        allowDirectMessages: false,
      },
      accessibility: {
        fontSize: 'large',
        highContrast: false,
        reduceMotion: false,
      },
    },
    stats: {
      xp: 3200,
      level: 6,
      missions_completed: 58,
      achievements_unlocked: 12,
      streak_days: 15,
      last_active: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    },
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user_004',
    family_id: 'fam_001',
    name: 'Oliver Johnson',
    role: 'child',
    avatar: '👦',
    preferences: {
      theme: 'system',
      notifications: {
        enabled: true,
        quiet_hours: { start: '20:00', end: '07:00' },
        types: {
          missions: true,
          calendar: true,
          budget: false,
          chat: true,
          achievements: true,
        },
      },
      privacy: {
        showOnlineStatus: false,
        allowDirectMessages: false,
      },
      accessibility: {
        fontSize: 'medium',
        highContrast: false,
        reduceMotion: true,
      },
    },
    stats: {
      xp: 1450,
      level: 3,
      missions_completed: 25,
      achievements_unlocked: 6,
      streak_days: 5,
      last_active: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    },
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: new Date().toISOString(),
  },
];

// ============================================================================
// GAMIFICATION DATA
// ============================================================================

export const MOCK_USER_STATS: UserStats = {
  userId: 'user_001',
  level: 5,
  xp: 850, // Current level XP
  totalXP: 2850,
  tickets: 245,
  streak: 12,
  longestStreak: 15,
  lastActivityDate: new Date().toISOString(),
  achievements: MOCK_ACHIEVEMENTS.filter(a => a.isUnlocked).map(a => a.id),
  badges: ['badge_newcomer', 'badge_team_player', 'badge_streak', 'badge_organizer'],
};

export const MOCK_AVATAR_EVOLUTION: AvatarEvolutionState = {
  userId: 'user_001',
  currentStage: 2,
  unlockedAccessories: ['hat_baseball', 'glasses_cool', 'shirt_casual', 'bg_sunset', 'pet_cat'],
  equippedAccessories: {
    hat: 'hat_baseball',
    glasses: 'glasses_cool',
    shirt: 'shirt_casual',
    background: 'bg_sunset',
    pet: null,
  },
  evolutionHistory: [
    {
      stage: 1,
      unlockedAt: '2025-01-15T10:00:00Z',
      accessories: ['hat_baseball', 'shirt_casual'],
    },
    {
      stage: 2,
      unlockedAt: '2025-02-20T15:00:00Z',
      accessories: ['glasses_cool', 'bg_sunset', 'pet_cat'],
    },
  ],
  lastEvolutionDate: '2025-02-20T15:00:00Z',
};

export const MOCK_STREAK: Streak = {
  userId: 'user_001',
  currentStreak: 12,
  longestStreak: 15,
  lastActivityDate: new Date().toISOString(),
  streakType: 'daily',
  bonusMultiplier: 2.2,
};

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    userId: 'user_003',
    userName: 'Emma Johnson',
    avatar: '👧',
    level: 6,
    xp: 3200,
    totalXP: 3200,
    rank: 1,
    weeklyXP: 450,
    monthlyXP: 1200,
  },
  {
    userId: 'user_001',
    userName: 'Sarah Johnson',
    avatar: '👩',
    level: 5,
    xp: 2850,
    totalXP: 2850,
    rank: 2,
    weeklyXP: 380,
    monthlyXP: 950,
  },
  {
    userId: 'user_002',
    userName: 'Michael Johnson',
    avatar: '👨',
    level: 4,
    xp: 1950,
    totalXP: 1950,
    rank: 3,
    weeklyXP: 220,
    monthlyXP: 650,
  },
  {
    userId: 'user_004',
    userName: 'Oliver Johnson',
    avatar: '👦',
    level: 3,
    xp: 1450,
    totalXP: 1450,
    rank: 4,
    weeklyXP: 150,
    monthlyXP: 480,
  },
];

export const MOCK_REWARDS: Reward[] = [
  {
    id: 'reward_001',
    title: 'Ice Cream Trip',
    description: 'Family trip to favorite ice cream shop',
    icon: '🍦',
    cost: 50,
    category: 'physical',
    isAvailable: true,
    isLimited: false,
  },
  {
    id: 'reward_002',
    title: 'Movie Night',
    description: 'Choose the family movie',
    icon: '🎬',
    cost: 30,
    category: 'privilege',
    isAvailable: true,
    isLimited: false,
  },
  {
    id: 'reward_003',
    title: 'Unicorn Avatar',
    description: 'Exclusive unicorn avatar accessory',
    icon: '🦄',
    cost: 100,
    category: 'avatar',
    isAvailable: true,
    isLimited: true,
    limitedQuantity: 5,
  },
];

// ============================================================================
// XP HISTORY
// ============================================================================

export const MOCK_XP_HISTORY = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toISOString(),
  xp: Math.floor(Math.random() * 200) + 50,
  source: ['mission', 'achievement', 'streak_bonus', 'collaboration'][Math.floor(Math.random() * 4)],
}));

// ============================================================================
// USER SCENARIOS
// ============================================================================

export const MOCK_USER_COMPLETE: User = {
  id: 'user_001',
  email: 'sarah.johnson@example.com',
  name: 'Sarah Johnson',
  username: 'sarahj',
  avatar: '👩',
  avatarType: 'preset',
  bio: 'Mom of two amazing kids. Organization enthusiast and meal planning expert. Love keeping our family connected!',
  favoriteColor: '#FF6B9D',
  role: 'parent',
  familyId: 'fam_001',
  level: 5,
  xp: 850,
  tickets: 245,
  preferences: DEFAULT_USER_PREFERENCES,
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  profileCompletionPercentage: 100,
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: new Date().toISOString(),
};

export const MOCK_USER_NEW: User = {
  id: 'user_new_001',
  email: 'newuser@example.com',
  name: 'Alex Smith',
  username: undefined,
  avatar: undefined,
  avatarType: undefined,
  bio: undefined,
  favoriteColor: undefined,
  role: 'parent',
  familyId: 'fam_002',
  level: 1,
  xp: 0,
  tickets: 0,
  preferences: {
    ...DEFAULT_USER_PREFERENCES,
    mode: 'play',
  },
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  profileCompletionPercentage: 25,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const MOCK_USER_CHILD: User = {
  id: 'user_003',
  email: 'emma.johnson@example.com',
  name: 'Emma Johnson',
  username: 'emmaj',
  avatar: '👧',
  avatarType: 'preset',
  bio: 'Love earning tickets and unlocking achievements! Top of the leaderboard 🏆',
  favoriteColor: '#FFD93D',
  role: 'child',
  familyId: 'fam_001',
  level: 6,
  xp: 1200,
  tickets: 320,
  preferences: {
    ...DEFAULT_USER_PREFERENCES,
    mode: 'play',
  },
  privacySettings: {
    ...DEFAULT_PRIVACY_SETTINGS,
    profileVisibility: 'private',
    allowDirectMessages: false,
  },
  profileCompletionPercentage: 90,
  createdAt: '2025-01-15T00:00:00Z',
  updatedAt: new Date().toISOString(),
};

export const MOCK_USER_PARENT_PRO: User = {
  id: 'user_002',
  email: 'michael.johnson@example.com',
  name: 'Michael Johnson',
  username: 'mikej',
  avatar: '👨',
  avatarType: 'preset',
  bio: 'Keeping the family organized and on track.',
  favoriteColor: '#4A90E2',
  role: 'parent',
  familyId: 'fam_001',
  level: 4,
  xp: 950,
  tickets: 180,
  preferences: {
    ...DEFAULT_USER_PREFERENCES,
    mode: 'pro',
    theme: 'dark',
  },
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  profileCompletionPercentage: 85,
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: new Date().toISOString(),
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getUnlockedAchievements(): MockAchievement[] {
  return MOCK_ACHIEVEMENTS.filter(a => a.isUnlocked);
}

export function getLockedAchievements(): MockAchievement[] {
  return MOCK_ACHIEVEMENTS.filter(a => !a.isUnlocked);
}

export function getAchievementsByCategory(category: MockAchievement['category']): MockAchievement[] {
  return MOCK_ACHIEVEMENTS.filter(a => a.category === category);
}

export function getAchievementsByRarity(rarity: MockAchievement['rarity']): MockAchievement[] {
  return MOCK_ACHIEVEMENTS.filter(a => a.rarity === rarity);
}

export function getTotalXPFromAchievements(): number {
  return getUnlockedAchievements().reduce((sum, a) => sum + a.xpReward, 0);
}

export function getTotalTicketsFromAchievements(): number {
  return getUnlockedAchievements().reduce((sum, a) => sum + a.ticketReward, 0);
}
