/**
 * Migration v004: Gamification Enhancements
 *
 * Adds enhanced gamification features including streaks, levels, and achievements.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Migration } from './migrationManager';

const KEYS = {
  USER_GAMIFICATION: '@nestquest:user_gamification',
  FAMILY_LEADERBOARD: '@nestquest:family_leaderboard',
  ACHIEVEMENTS: '@nestquest:achievements',
  STREAKS: '@nestquest:streaks',
};

export const migration004: Migration = {
  version: 4,
  name: 'gamification_enhancements',
  description: 'Add enhanced gamification features including streaks, levels, and achievements',

  up: async () => {
    // Migrate existing gamification data to new structure
    const existingGamification = await AsyncStorage.getItem(KEYS.USER_GAMIFICATION);

    if (existingGamification) {
      const gamificationData = JSON.parse(existingGamification);

      // Add new fields to existing gamification data
      const updatedGamificationData = {
        ...gamificationData,
        level: gamificationData.level || 1,
        totalXP: gamificationData.totalXP || gamificationData.xp || 0,
        currentLevelXP: gamificationData.currentLevelXP || 0,
        xpToNextLevel: gamificationData.xpToNextLevel || 1000,
        multipliers: {
          streak: 1.0,
          weekday: 1.0,
          challenge: 1.0,
          ...gamificationData.multipliers,
        },
        stats: {
          tasksCompleted: 0,
          missionsCompleted: 0,
          goalsAchieved: 0,
          longestStreak: 0,
          totalDaysActive: 0,
          ...gamificationData.stats,
        },
        preferences: {
          showXPAnimations: true,
          showLevelUpCelebrations: true,
          enableStreakReminders: true,
          ...gamificationData.preferences,
        },
        version: 4,
      };

      await AsyncStorage.setItem(KEYS.USER_GAMIFICATION, JSON.stringify(updatedGamificationData));
    }

    // Initialize streaks storage
    const existingStreaks = await AsyncStorage.getItem(KEYS.STREAKS);
    if (!existingStreaks) {
      const defaultStreaksData = {
        streaks: {
          daily_login: {
            id: 'daily_login',
            name: 'Daily Login',
            currentCount: 0,
            longestCount: 0,
            lastUpdated: null,
            isActive: false,
          },
          task_completion: {
            id: 'task_completion',
            name: 'Task Completion',
            currentCount: 0,
            longestCount: 0,
            lastUpdated: null,
            isActive: false,
          },
          meal_planning: {
            id: 'meal_planning',
            name: 'Meal Planning',
            currentCount: 0,
            longestCount: 0,
            lastUpdated: null,
            isActive: false,
          },
          budget_tracking: {
            id: 'budget_tracking',
            name: 'Budget Tracking',
            currentCount: 0,
            longestCount: 0,
            lastUpdated: null,
            isActive: false,
          },
        },
        lastCheckIn: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 4,
      };
      await AsyncStorage.setItem(KEYS.STREAKS, JSON.stringify(defaultStreaksData));
    }

    // Initialize achievements storage with categories
    const existingAchievements = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
    if (!existingAchievements) {
      const defaultAchievementsData = {
        achievements: [],
        categories: {
          tasks: { unlocked: 0, total: 10 },
          missions: { unlocked: 0, total: 10 },
          budget: { unlocked: 0, total: 10 },
          meals: { unlocked: 0, total: 10 },
          family: { unlocked: 0, total: 10 },
          streaks: { unlocked: 0, total: 10 },
          social: { unlocked: 0, total: 10 },
          special: { unlocked: 0, total: 5 },
        },
        totalUnlocked: 0,
        totalAvailable: 75,
        showcaseAchievements: [],
        recentUnlocks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 4,
      };
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(defaultAchievementsData));
    }

    // Initialize family leaderboard
    const existingLeaderboard = await AsyncStorage.getItem(KEYS.FAMILY_LEADERBOARD);
    if (!existingLeaderboard) {
      const defaultLeaderboardData = {
        weekly: [],
        monthly: [],
        allTime: [],
        lastUpdated: new Date().toISOString(),
        currentWeekStart: getWeekStart(),
        currentMonthStart: getMonthStart(),
        settings: {
          isEnabled: true,
          showOnDashboard: true,
          resetDay: 0, // Sunday
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 4,
      };
      await AsyncStorage.setItem(KEYS.FAMILY_LEADERBOARD, JSON.stringify(defaultLeaderboardData));
    }

    console.log('Migration v004: Gamification enhancements added');
  },

  down: async () => {
    // Rollback: Remove new gamification data
    await AsyncStorage.multiRemove([
      KEYS.STREAKS,
      KEYS.FAMILY_LEADERBOARD,
    ]);

    // Revert gamification data to simpler structure
    const gamificationStr = await AsyncStorage.getItem(KEYS.USER_GAMIFICATION);
    if (gamificationStr) {
      const gamificationData = JSON.parse(gamificationStr);
      const { level, totalXP, currentLevelXP, xpToNextLevel, multipliers, stats, preferences, version, ...rest } = gamificationData;
      await AsyncStorage.setItem(KEYS.USER_GAMIFICATION, JSON.stringify({
        ...rest,
        xp: totalXP || 0,
        version: 3,
      }));
    }

    // Revert achievements to simpler structure
    const achievementsStr = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
    if (achievementsStr) {
      const achievementsData = JSON.parse(achievementsStr);
      const { categories, totalUnlocked, totalAvailable, showcaseAchievements, recentUnlocks, version, ...rest } = achievementsData;
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify({
        ...rest,
        version: 3,
      }));
    }

    console.log('Migration v004: Rolled back gamification enhancements');
  },
};

// Helper functions
function getWeekStart(): string {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = now.getDate() - dayOfWeek;
  const weekStart = new Date(now.setDate(diff));
  weekStart.setHours(0, 0, 0, 0);
  return weekStart.toISOString();
}

function getMonthStart(): string {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return monthStart.toISOString();
}

export default migration004;
