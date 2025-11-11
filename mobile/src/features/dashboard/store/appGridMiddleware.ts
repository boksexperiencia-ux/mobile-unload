/**
 * App Grid Middleware
 * Handles cross-slice integration for the app grid, including:
 * - Syncing user level from gamification to app grid
 * - Triggering unlock animations
 * - Recording achievements for grid customization
 */

import { Middleware, AnyAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import { setUserLevel, unlockApp, moveApp } from './appGridSlice';
import { updateUserStats, unlockAchievement } from '@/features/gamification/store/gamificationSlice';

// Track if user has customized grid (for achievement)
let hasCustomizedGrid = false;

/**
 * Middleware to sync gamification level with app grid
 */
export const appGridMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
  const typedAction = action as AnyAction;
  const result = next(action);
  const state = store.getState();

  // Sync level from gamification to app grid
  if (typedAction.type === 'gamification/updateUserStats' || typedAction.type === 'gamification/addXP') {
    const currentUser = Object.keys(state.gamification.userStats)[0]; // Get first user for now

    if (currentUser) {
      const userStats = state.gamification.userStats[currentUser];
      const currentGridLevel = state.appGrid.userLevel;

      // Update app grid level if gamification level changed
      if (userStats && userStats.level !== currentGridLevel) {
        store.dispatch(setUserLevel(userStats.level));

        // Log level change
        console.log(`[AppGrid] User level synced: ${currentGridLevel} → ${userStats.level}`);
      }
    }
  }

  // Sync premium status (could be expanded later)
  if (typedAction.type === 'gamification/updateUserStats') {
    // Future: Sync premium status from subscription state
  }

  // Track grid customization for achievement
  if (
    typedAction.type === 'appGrid/moveApp' ||
    typedAction.type === 'appGrid/addToDock' ||
    typedAction.type === 'appGrid/removeFromDock' ||
    typedAction.type === 'appGrid/reorderDock'
  ) {
    if (!hasCustomizedGrid) {
      hasCustomizedGrid = true;

      // Award "Home Designer" achievement
      const currentUser = Object.keys(state.gamification.userStats)[0];
      if (currentUser) {
        store.dispatch(unlockAchievement({
          userId: currentUser,
          achievementId: 'home_designer',
        }));

        console.log('[AppGrid] 🏆 Home Designer achievement unlocked!');
      }
    }
  }

  return result;
};

export default appGridMiddleware;
