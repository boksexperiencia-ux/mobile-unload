/**
 * App Registry Configuration
 *
 * Defines all available apps in the NestQuest dashboard grid.
 * Each app represents a feature or screen accessible from the main dashboard.
 */

import type { ComponentProps } from 'react';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

/**
 * App category for grouping and organization
 */
export type AppCategory =
  | 'organization'    // Calendar, tasks, reminders
  | 'finance'         // Budget, transactions, allowance
  | 'family'          // Members, chat, pet care
  | 'health'          // Health records, medication
  | 'food'            // Meals, recipes, shopping
  | 'gamification'    // Achievements, store, arcade
  | 'utility'         // Settings, help, documents
  | 'communication';  // Chat, notifications

/**
 * Icon library type for type safety
 */
export type IconLibrary = 'Ionicons' | 'MaterialIcons';

/**
 * App configuration interface
 */
export interface AppConfig {
  id: string;
  name: string;              // i18n key (e.g., 'dashboard:apps.calendar')
  icon: string;              // Icon name
  iconLibrary: IconLibrary;  // Icon library to use
  color: string;             // Theme color (hex or theme token)
  route: string;             // Expo Router route
  category: AppCategory;     // Category for grouping
  unlockLevel: number;       // Minimum level to unlock (1 = always unlocked)
  badge?: number;            // Notification badge count (dynamic)
  isNew?: boolean;           // Highlight as new feature
  isPremium?: boolean;       // Requires premium subscription
  description?: string;      // i18n key for app description
}

/**
 * Complete app registry
 * All 26 apps available in NestQuest
 */
export const APP_REGISTRY: AppConfig[] = [
  // ORGANIZATION APPS
  {
    id: 'calendar',
    name: 'dashboard:apps.calendar',
    icon: 'calendar',
    iconLibrary: 'Ionicons',
    color: '#FF6B6B',
    route: '/calendar',
    category: 'organization',
    unlockLevel: 1,
    description: 'dashboard:apps.calendarDescription',
  },
  {
    id: 'tasks',
    name: 'dashboard:apps.tasks',
    icon: 'checkmark-circle',
    iconLibrary: 'Ionicons',
    color: '#4ECDC4',
    route: '/missions',
    category: 'organization',
    unlockLevel: 1,
    description: 'dashboard:apps.tasksDescription',
  },
  {
    id: 'quests',
    name: 'dashboard:apps.quests',
    icon: 'trophy',
    iconLibrary: 'Ionicons',
    color: '#FFD93D',
    route: '/quests',
    category: 'organization',
    unlockLevel: 3,
    description: 'dashboard:apps.questsDescription',
  },
  {
    id: 'reminders',
    name: 'dashboard:apps.reminders',
    icon: 'notifications',
    iconLibrary: 'Ionicons',
    color: '#A8E6CF',
    route: '/calendar/reminders',
    category: 'organization',
    unlockLevel: 1,
    description: 'dashboard:apps.remindersDescription',
  },

  // FINANCE APPS
  {
    id: 'budget',
    name: 'dashboard:apps.budget',
    icon: 'wallet',
    iconLibrary: 'Ionicons',
    color: '#6BCF7F',
    route: '/budget',
    category: 'finance',
    unlockLevel: 1,
    description: 'dashboard:apps.budgetDescription',
  },
  {
    id: 'transactions',
    name: 'dashboard:apps.transactions',
    icon: 'receipt',
    iconLibrary: 'Ionicons',
    color: '#95E1D3',
    route: '/budget/transactions',
    category: 'finance',
    unlockLevel: 1,
    description: 'dashboard:apps.transactionsDescription',
  },
  {
    id: 'allowance',
    name: 'dashboard:apps.allowance',
    icon: 'cash',
    iconLibrary: 'Ionicons',
    color: '#F38181',
    route: '/budget/allowance',
    category: 'finance',
    unlockLevel: 2,
    description: 'dashboard:apps.allowanceDescription',
  },
  {
    id: 'goals',
    name: 'dashboard:apps.savingsGoals',
    icon: 'trending-up',
    iconLibrary: 'Ionicons',
    color: '#AA96DA',
    route: '/budget/goals',
    category: 'finance',
    unlockLevel: 2,
    description: 'dashboard:apps.savingsGoalsDescription',
  },

  // FAMILY APPS
  {
    id: 'family',
    name: 'dashboard:apps.family',
    icon: 'people',
    iconLibrary: 'Ionicons',
    color: '#FCBAD3',
    route: '/family',
    category: 'family',
    unlockLevel: 1,
    description: 'dashboard:apps.familyDescription',
  },
  {
    id: 'chat',
    name: 'dashboard:apps.chat',
    icon: 'chatbubbles',
    iconLibrary: 'Ionicons',
    color: '#A8D8EA',
    route: '/chat',
    category: 'family',
    unlockLevel: 1,
    description: 'dashboard:apps.chatDescription',
  },
  {
    id: 'petcare',
    name: 'dashboard:apps.petCare',
    icon: 'paw',
    iconLibrary: 'Ionicons',
    color: '#FFD6A5',
    route: '/family/pets',
    category: 'family',
    unlockLevel: 2,
    description: 'dashboard:apps.petCareDescription',
  },

  // HEALTH APPS
  {
    id: 'health',
    name: 'dashboard:apps.health',
    icon: 'fitness',
    iconLibrary: 'Ionicons',
    color: '#FF9AA2',
    route: '/health',
    category: 'health',
    unlockLevel: 1,
    description: 'dashboard:apps.healthDescription',
  },
  {
    id: 'medication',
    name: 'dashboard:apps.medication',
    icon: 'medkit',
    iconLibrary: 'Ionicons',
    color: '#C7CEEA',
    route: '/health/medication',
    category: 'health',
    unlockLevel: 2,
    description: 'dashboard:apps.medicationDescription',
  },
  {
    id: 'emergency',
    name: 'dashboard:apps.emergency',
    icon: 'alert-circle',
    iconLibrary: 'Ionicons',
    color: '#FF6B6B',
    route: '/health/emergency',
    category: 'health',
    unlockLevel: 1,
    description: 'dashboard:apps.emergencyDescription',
  },

  // FOOD APPS
  {
    id: 'meals',
    name: 'dashboard:apps.mealPlanner',
    icon: 'restaurant',
    iconLibrary: 'Ionicons',
    color: '#FFDAC1',
    route: '/meals',
    category: 'food',
    unlockLevel: 1,
    description: 'dashboard:apps.mealPlannerDescription',
  },
  {
    id: 'recipes',
    name: 'dashboard:apps.recipes',
    icon: 'book',
    iconLibrary: 'Ionicons',
    color: '#FFABAB',
    route: '/meals/recipes',
    category: 'food',
    unlockLevel: 1,
    description: 'dashboard:apps.recipesDescription',
  },
  {
    id: 'shopping',
    name: 'dashboard:apps.shoppingList',
    icon: 'cart',
    iconLibrary: 'Ionicons',
    color: '#B4F8C8',
    route: '/meals/shopping',
    category: 'food',
    unlockLevel: 1,
    description: 'dashboard:apps.shoppingListDescription',
  },
  {
    id: 'pantry',
    name: 'dashboard:apps.pantry',
    icon: 'archive',
    iconLibrary: 'Ionicons',
    color: '#FBE7C6',
    route: '/meals/pantry',
    category: 'food',
    unlockLevel: 3,
    isPremium: true,
    description: 'dashboard:apps.pantryDescription',
  },

  // GAMIFICATION APPS
  {
    id: 'achievements',
    name: 'dashboard:apps.achievements',
    icon: 'medal',
    iconLibrary: 'Ionicons',
    color: '#FFD700',
    route: '/achievements',
    category: 'gamification',
    unlockLevel: 1,
    description: 'dashboard:apps.achievementsDescription',
  },
  {
    id: 'store',
    name: 'dashboard:apps.rewardStore',
    icon: 'gift',
    iconLibrary: 'Ionicons',
    color: '#FF6B9D',
    route: '/store',
    category: 'gamification',
    unlockLevel: 2,
    description: 'dashboard:apps.rewardStoreDescription',
  },
  {
    id: 'avatar',
    name: 'dashboard:apps.avatar',
    icon: 'person-circle',
    iconLibrary: 'Ionicons',
    color: '#C7A0FF',
    route: '/avatar',
    category: 'gamification',
    unlockLevel: 2,
    description: 'dashboard:apps.avatarDescription',
  },
  {
    id: 'arcade',
    name: 'dashboard:apps.arcade',
    icon: 'game-controller',
    iconLibrary: 'Ionicons',
    color: '#F9A8D4',
    route: '/arcade',
    category: 'gamification',
    unlockLevel: 5,
    isNew: true,
    description: 'dashboard:apps.arcadeDescription',
  },

  // UTILITY APPS
  {
    id: 'analytics',
    name: 'dashboard:apps.analytics',
    icon: 'bar-chart',
    iconLibrary: 'Ionicons',
    color: '#8E9AAF',
    route: '/analytics',
    category: 'utility',
    unlockLevel: 3,
    description: 'dashboard:apps.analyticsDescription',
  },
  {
    id: 'documents',
    name: 'dashboard:apps.documents',
    icon: 'document-text',
    iconLibrary: 'Ionicons',
    color: '#B8B8D1',
    route: '/documents',
    category: 'utility',
    unlockLevel: 2,
    isPremium: true,
    description: 'dashboard:apps.documentsDescription',
  },
  {
    id: 'settings',
    name: 'dashboard:apps.settings',
    icon: 'settings',
    iconLibrary: 'Ionicons',
    color: '#A0A0A0',
    route: '/settings',
    category: 'utility',
    unlockLevel: 1,
    description: 'dashboard:apps.settingsDescription',
  },
  {
    id: 'help',
    name: 'dashboard:apps.help',
    icon: 'help-circle',
    iconLibrary: 'Ionicons',
    color: '#8DD3C7',
    route: '/help',
    category: 'utility',
    unlockLevel: 1,
    description: 'dashboard:apps.helpDescription',
  },
];

/**
 * Get app by ID
 */
export const getAppById = (id: string): AppConfig | undefined => {
  return APP_REGISTRY.find(app => app.id === id);
};

/**
 * Get apps by category
 */
export const getAppsByCategory = (category: AppCategory): AppConfig[] => {
  return APP_REGISTRY.filter(app => app.category === category);
};

/**
 * Get unlocked apps based on user level
 */
export const getUnlockedApps = (userLevel: number): AppConfig[] => {
  return APP_REGISTRY.filter(app => app.unlockLevel <= userLevel);
};

/**
 * Get locked apps based on user level
 */
export const getLockedApps = (userLevel: number): AppConfig[] => {
  return APP_REGISTRY.filter(app => app.unlockLevel > userLevel);
};

/**
 * Check if app is unlocked for user
 */
export const isAppUnlocked = (appId: string, userLevel: number): boolean => {
  const app = getAppById(appId);
  return app ? app.unlockLevel <= userLevel : false;
};

/**
 * Get apps that require premium subscription
 */
export const getPremiumApps = (): AppConfig[] => {
  return APP_REGISTRY.filter(app => app.isPremium);
};

/**
 * Get new apps (highlighted as new features)
 */
export const getNewApps = (): AppConfig[] => {
  return APP_REGISTRY.filter(app => app.isNew);
};

/**
 * Get all unique categories
 */
export const getAllCategories = (): AppCategory[] => {
  return Array.from(new Set(APP_REGISTRY.map(app => app.category)));
};

/**
 * Default app order (matches registry order)
 */
export const DEFAULT_APP_ORDER = APP_REGISTRY.map(app => app.id);
