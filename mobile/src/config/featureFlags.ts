/**
 * Feature Flags Configuration
 *
 * This module defines all feature flags used throughout the application.
 * Feature flags control the visibility and availability of features,
 * enabling gradual rollouts and A/B testing.
 *
 * Usage:
 * ```typescript
 * import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
 *
 * const MyComponent = () => {
 *   const isGamificationEnabled = useFeatureFlag('gamification');
 *   return isGamificationEnabled ? <GamificationUI /> : null;
 * };
 * ```
 */

/**
 * Available feature flags in the application
 */
export enum FeatureFlag {
  // Gamification features
  GAMIFICATION = 'gamification',
  ACHIEVEMENTS = 'achievements',
  STORE = 'store',
  ARCADE = 'arcade',
  LEADERBOARD = 'leaderboard',
  POINTS_XP = 'pointsXp',
  QUESTS = 'quests',

  // Mental load features
  MENTAL_LOAD_DASHBOARD = 'mentalLoadDashboard',
  DELEGATION_CENTER = 'delegationCenter',
  DAILY_BRIEFING = 'dailyBriefing',
  INVISIBLE_TASKS = 'invisibleTasks',

  // Automation features
  MEAL_AUTOPILOT = 'mealAutopilot',
  BILL_AUTOPILOT = 'billAutopilot',
  AUTOMATION_SUGGESTIONS = 'automationSuggestions',

  // Core features
  MEALS = 'meals',

  // Other features
  PARTNER_COLLABORATION = 'partnerCollaboration',
  SMART_NOTIFICATIONS = 'smartNotifications',
}

/**
 * Type-safe feature flag configuration
 */
export type FeatureFlagConfig = {
  [key in FeatureFlag]: boolean;
};

/**
 * Default feature flag values
 * Set to true to enable a feature by default, false to disable
 */
export const DEFAULT_FEATURE_FLAGS: FeatureFlagConfig = {
  // Gamification features - DISABLED by default for mental load pivot
  [FeatureFlag.GAMIFICATION]: false,
  [FeatureFlag.ACHIEVEMENTS]: false,
  [FeatureFlag.STORE]: false,
  [FeatureFlag.ARCADE]: false,
  [FeatureFlag.LEADERBOARD]: false,
  [FeatureFlag.POINTS_XP]: false,
  [FeatureFlag.QUESTS]: false,

  // Mental load features - ENABLED by default
  [FeatureFlag.MENTAL_LOAD_DASHBOARD]: true,
  [FeatureFlag.DELEGATION_CENTER]: true,
  [FeatureFlag.DAILY_BRIEFING]: true,
  [FeatureFlag.INVISIBLE_TASKS]: true,

  // Automation features - ENABLED by default
  [FeatureFlag.MEAL_AUTOPILOT]: true,
  [FeatureFlag.BILL_AUTOPILOT]: true,
  [FeatureFlag.AUTOMATION_SUGGESTIONS]: true,

  // Core features - ENABLED by default
  [FeatureFlag.MEALS]: true,

  // Other features - ENABLED by default
  [FeatureFlag.PARTNER_COLLABORATION]: true,
  [FeatureFlag.SMART_NOTIFICATIONS]: true,
};

/**
 * Feature flag metadata for display in development UI
 */
export interface FeatureFlagMetadata {
  name: string;
  description: string;
  category: 'gamification' | 'mentalLoad' | 'automation' | 'other';
}

/**
 * Metadata for each feature flag
 */
export const FEATURE_FLAG_METADATA: Record<FeatureFlag, FeatureFlagMetadata> = {
  [FeatureFlag.GAMIFICATION]: {
    name: 'Gamification',
    description: 'Master toggle for all gamification features',
    category: 'gamification',
  },
  [FeatureFlag.ACHIEVEMENTS]: {
    name: 'Achievements',
    description: 'Achievement badges and milestones',
    category: 'gamification',
  },
  [FeatureFlag.STORE]: {
    name: 'Store',
    description: 'Rewards store for spending points',
    category: 'gamification',
  },
  [FeatureFlag.ARCADE]: {
    name: 'Arcade Room',
    description: 'Family games and activities',
    category: 'gamification',
  },
  [FeatureFlag.LEADERBOARD]: {
    name: 'Leaderboard',
    description: 'Family member rankings',
    category: 'gamification',
  },
  [FeatureFlag.POINTS_XP]: {
    name: 'Points/XP Display',
    description: 'Points and experience displays throughout the app',
    category: 'gamification',
  },
  [FeatureFlag.QUESTS]: {
    name: 'Quests',
    description: 'Quest/mission system with gaming terminology',
    category: 'gamification',
  },
  [FeatureFlag.MENTAL_LOAD_DASHBOARD]: {
    name: 'Mental Load Dashboard',
    description: 'Visual mental load tracking and analytics',
    category: 'mentalLoad',
  },
  [FeatureFlag.DELEGATION_CENTER]: {
    name: 'Delegation Center',
    description: 'Task delegation and accountability tracking',
    category: 'mentalLoad',
  },
  [FeatureFlag.DAILY_BRIEFING]: {
    name: 'Daily Briefing',
    description: 'Morning/evening briefing notifications',
    category: 'mentalLoad',
  },
  [FeatureFlag.INVISIBLE_TASKS]: {
    name: 'Invisible Tasks',
    description: 'Track and visualize invisible labor',
    category: 'mentalLoad',
  },
  [FeatureFlag.MEAL_AUTOPILOT]: {
    name: 'Meal Autopilot',
    description: 'Automated meal planning with minimal input',
    category: 'automation',
  },
  [FeatureFlag.BILL_AUTOPILOT]: {
    name: 'Bill Autopilot',
    description: 'Automated bill detection and payment reminders',
    category: 'automation',
  },
  [FeatureFlag.AUTOMATION_SUGGESTIONS]: {
    name: 'Automation Suggestions',
    description: 'AI-powered automation recommendations',
    category: 'automation',
  },
  [FeatureFlag.MEALS]: {
    name: 'Meals',
    description: 'Meal planning, recipes, and grocery lists',
    category: 'other',
  },
  [FeatureFlag.PARTNER_COLLABORATION]: {
    name: 'Partner Collaboration',
    description: 'Partner onboarding and collaboration tools',
    category: 'other',
  },
  [FeatureFlag.SMART_NOTIFICATIONS]: {
    name: 'Smart Notifications',
    description: 'Intelligent notification timing and grouping',
    category: 'other',
  },
};

/**
 * Storage key for persisting feature flags
 */
export const FEATURE_FLAGS_STORAGE_KEY = '@nestquest:feature_flags';
