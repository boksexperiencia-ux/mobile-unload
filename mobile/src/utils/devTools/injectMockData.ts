/**
 * Mock Data Injector for Development & Testing
 *
 * This utility injects mock profile data into Redux for testing the Profile feature.
 * Use this in development to populate the app with realistic test data.
 */

import type { AppDispatch } from '@/store';
import { setCredentials } from '@/features/auth/store/authSlice';
import {
  setUserStats,
  setLeaderboard,
  setRewards,
  setStreaks,
  setAvatarEvolution,
} from '@/features/gamification/store/gamificationSlice';
import { setFamily, setMembers } from '@/features/family/store/familySlice';
import {
  MOCK_USER_COMPLETE,
  MOCK_USER_NEW,
  MOCK_USER_CHILD,
  MOCK_USER_PARENT_PRO,
  MOCK_USER_STATS,
  MOCK_AVATAR_EVOLUTION,
  MOCK_STREAK,
  MOCK_LEADERBOARD,
  MOCK_REWARDS,
  MOCK_FAMILY,
  MOCK_FAMILY_MEMBERS,
  MOCK_XP_HISTORY,
} from '@/data/mockProfileData';

export type TestScenario = 'complete' | 'new' | 'child' | 'parent-pro';

export interface ScenarioConfig {
  name: string;
  description: string;
  user: typeof MOCK_USER_COMPLETE;
}

export const TEST_SCENARIOS: Record<TestScenario, ScenarioConfig> = {
  complete: {
    name: 'Complete Profile (Parent)',
    description: '100% complete profile with all achievements, level 5 parent user',
    user: MOCK_USER_COMPLETE,
  },
  new: {
    name: 'New User',
    description: '25% complete profile, level 1 new user with minimal data',
    user: MOCK_USER_NEW,
  },
  child: {
    name: 'Child User',
    description: '90% complete profile, level 6 high-achieving child user',
    user: MOCK_USER_CHILD,
  },
  'parent-pro': {
    name: 'Parent (Pro Mode)',
    description: '85% complete profile, level 4 parent using Pro mode',
    user: MOCK_USER_PARENT_PRO,
  },
};

/**
 * Injects mock data into Redux store based on selected scenario
 */
export function injectMockData(dispatch: AppDispatch, scenario: TestScenario = 'complete'): void {
  console.log(`[DevTools] Injecting mock data for scenario: ${scenario}`);

  const config = TEST_SCENARIOS[scenario];
  const user = config.user;

  try {
    // 1. Set authenticated user
    dispatch(
      setCredentials({
        user,
        token: 'mock_jwt_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
      })
    );
    console.log('[DevTools] ✓ Auth credentials set');

    // 2. Set gamification data (only for non-new users)
    if (scenario !== 'new') {
      const userStats = {
        ...MOCK_USER_STATS,
        userId: user.id,
        level: user.level,
        xp: user.xp,
        totalXP: calculateTotalXP(user.level, user.xp),
        tickets: user.tickets,
      };

      dispatch(
        setUserStats({
          [user.id]: userStats,
        })
      );
      console.log('[DevTools] ✓ User stats set');

      // Set avatar evolution
      dispatch(
        setAvatarEvolution({
          ...MOCK_AVATAR_EVOLUTION,
          userId: user.id,
        })
      );
      console.log('[DevTools] ✓ Avatar evolution set');

      // Set streak
      dispatch(
        setStreaks({
          [user.id]: {
            ...MOCK_STREAK,
            userId: user.id,
          },
        })
      );
      console.log('[DevTools] ✓ Streak data set');

      // Set leaderboard
      dispatch(setLeaderboard(MOCK_LEADERBOARD));
      console.log('[DevTools] ✓ Leaderboard set');

      // Set rewards
      dispatch(setRewards(MOCK_REWARDS));
      console.log('[DevTools] ✓ Rewards set');
    } else {
      // Minimal data for new users
      const newUserStats = {
        userId: user.id,
        level: 1,
        xp: 0,
        totalXP: 0,
        tickets: 0,
        streak: 0,
        longestStreak: 0,
        lastActivityDate: new Date().toISOString(),
        achievements: [],
        badges: [],
      };

      dispatch(setUserStats({ [user.id]: newUserStats }));
      dispatch(setAvatarEvolution({
        userId: user.id,
        currentStage: 1,
        unlockedAccessories: [],
        equippedAccessories: {},
        evolutionHistory: [],
      }));
      dispatch(setStreaks({
        [user.id]: {
          userId: user.id,
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: new Date().toISOString(),
          streakType: 'daily',
          bonusMultiplier: 1.0,
        },
      }));
      console.log('[DevTools] ✓ New user minimal data set');
    }

    // 3. Set family data (only for complete/child/parent-pro scenarios)
    if (scenario !== 'new') {
      dispatch(setFamily(MOCK_FAMILY));
      dispatch(setMembers(MOCK_FAMILY_MEMBERS));
      console.log('[DevTools] ✓ Family data set');
    }

    console.log(`[DevTools] ✅ Successfully injected mock data for "${config.name}"`);
    console.log(`[DevTools] User: ${user.name} (Level ${user.level}, ${user.profileCompletionPercentage}% complete)`);
  } catch (error) {
    console.error('[DevTools] ❌ Failed to inject mock data:', error);
  }
}

/**
 * Calculates total XP from level and current XP
 * Formula: 100 XP per level (cumulative)
 */
function calculateTotalXP(level: number, currentXP: number): number {
  const previousLevelsXP = (level - 1) * 100;
  return previousLevelsXP + currentXP;
}

/**
 * Clears all mock data from Redux store
 */
export function clearMockData(dispatch: AppDispatch): void {
  console.log('[DevTools] Clearing all mock data...');

  try {
    // This will trigger logout and clear all state due to Redux Persist
    const { logout } = require('@/features/auth/store/authSlice');
    dispatch(logout());

    console.log('[DevTools] ✅ Mock data cleared');
  } catch (error) {
    console.error('[DevTools] ❌ Failed to clear mock data:', error);
  }
}

/**
 * Gets current scenario based on user data
 */
export function getCurrentScenario(userId?: string): TestScenario | null {
  if (!userId) return null;

  if (userId === MOCK_USER_COMPLETE.id) return 'complete';
  if (userId === MOCK_USER_NEW.id) return 'new';
  if (userId === MOCK_USER_CHILD.id) return 'child';
  if (userId === MOCK_USER_PARENT_PRO.id) return 'parent-pro';

  return null;
}

/**
 * Switches to a different test scenario
 */
export function switchScenario(dispatch: AppDispatch, scenario: TestScenario): void {
  console.log(`[DevTools] Switching to scenario: ${scenario}`);
  clearMockData(dispatch);

  // Small delay to ensure state is cleared before injecting new data
  setTimeout(() => {
    injectMockData(dispatch, scenario);
  }, 100);
}

// Development-only logging
if (__DEV__) {
  console.log('[DevTools] Mock data injector loaded');
  console.log('[DevTools] Available scenarios:', Object.keys(TEST_SCENARIOS));
}
