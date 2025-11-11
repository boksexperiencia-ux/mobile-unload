/**
 * useAppGrid Hook
 * Provides access to app grid state and actions
 */

import { useEffect, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  setUserLevel,
  setPremiumStatus,
  setEditMode,
  moveApp,
  toggleAppVisibility,
  addToDock,
  removeFromDock,
  unlockApp,
  resetLayout,
  selectIsEditMode,
  selectIsAppLocked,
  selectAppBadge,
} from '../store/appGridSlice';
import {
  selectVisibleAppsWithConfig,
  selectDockAppsWithConfig,
  selectUserLevel,
  selectIsPremiumUser,
} from '../store/appGridSelectors';
import {
  selectUserStats,
  selectUserStreak,
  selectLevelUpQueue,
} from '@/features/gamification/store/gamificationSlice';
import { updateAllBadges, setupBadgeListeners } from '../services/badgeService';
import type { AppFeatureId, GridPosition } from '../types/appGrid';

/**
 * Hook return type
 */
export interface UseAppGridReturn {
  // State
  visibleApps: ReturnType<typeof selectVisibleAppsWithConfig>;
  dockApps: ReturnType<typeof selectDockAppsWithConfig>;
  isEditMode: boolean;
  userLevel: number;
  isPremiumUser: boolean;

  // Actions
  enterEditMode: () => void;
  exitEditMode: () => void;
  moveAppToPosition: (appId: AppFeatureId, to: GridPosition | 'dock') => void;
  toggleVisibility: (appId: AppFeatureId) => void;
  pinToDock: (appId: AppFeatureId) => void;
  unpinFromDock: (appId: AppFeatureId) => void;
  unlock: (appId: AppFeatureId) => void;
  reset: () => void;

  // Utilities
  isLocked: (appId: AppFeatureId) => boolean;
  getBadge: typeof selectAppBadge;
  refreshBadges: () => void;
}

/**
 * Hook options
 */
export interface UseAppGridOptions {
  /** User ID for level syncing */
  userId?: string;
  /** Auto-sync level from gamification */
  autoSyncLevel?: boolean;
  /** Auto-sync badges from feature modules */
  autoSyncBadges?: boolean;
}

/**
 * Main app grid hook
 */
export const useAppGrid = (options: UseAppGridOptions = {}): UseAppGridReturn => {
  const {
    userId,
    autoSyncLevel = true,
    autoSyncBadges = true,
  } = options;

  const dispatch = useAppDispatch();

  // Select state (using memoized selectors for better performance)
  const visibleApps = useAppSelector(selectVisibleAppsWithConfig);
  const dockApps = useAppSelector(selectDockAppsWithConfig);
  const isEditMode = useAppSelector(selectIsEditMode);
  const userLevel = useAppSelector(selectUserLevel);
  const isPremiumUser = useAppSelector(selectIsPremiumUser);

  // Gamification state
  const userStats = useAppSelector((state) =>
    userId ? selectUserStats(userId)(state) : null
  );
  const userStreak = useAppSelector((state) =>
    userId ? selectUserStreak(userId)(state) : null
  );
  const levelUpQueue = useAppSelector(selectLevelUpQueue);

  // Auto-sync level from gamification
  useEffect(() => {
    if (autoSyncLevel && userStats && userStats.level !== userLevel) {
      dispatch(setUserLevel(userStats.level));
    }
  }, [autoSyncLevel, userStats, userLevel, dispatch]);

  // Auto-sync badges
  useEffect(() => {
    if (autoSyncBadges) {
      const unsubscribe = setupBadgeListeners();
      return unsubscribe;
    }
  }, [autoSyncBadges]);

  // Refresh badges when significant state changes occur
  useEffect(() => {
    if (autoSyncBadges) {
      updateAllBadges();
    }
  }, [autoSyncBadges, userLevel, userStreak]);

  // Actions
  const enterEditMode = useCallback(() => {
    dispatch(setEditMode(true));
  }, [dispatch]);

  const exitEditMode = useCallback(() => {
    dispatch(setEditMode(false));
  }, [dispatch]);

  const moveAppToPosition = useCallback(
    (appId: AppFeatureId, to: GridPosition | 'dock') => {
      dispatch(moveApp({ appId, to }));
    },
    [dispatch]
  );

  const toggleVisibility = useCallback(
    (appId: AppFeatureId) => {
      dispatch(toggleAppVisibility(appId));
    },
    [dispatch]
  );

  const pinToDock = useCallback(
    (appId: AppFeatureId) => {
      dispatch(addToDock(appId));
    },
    [dispatch]
  );

  const unpinFromDock = useCallback(
    (appId: AppFeatureId) => {
      dispatch(removeFromDock(appId));
    },
    [dispatch]
  );

  const unlock = useCallback(
    (appId: AppFeatureId) => {
      dispatch(unlockApp(appId));
    },
    [dispatch]
  );

  const reset = useCallback(() => {
    dispatch(resetLayout());
  }, [dispatch]);

  // Utilities
  const isLocked = useCallback(
    (appId: AppFeatureId) => {
      // Check in visible apps first
      const visibleApp = visibleApps.find(a => a.appId === appId);
      if (visibleApp) {
        return visibleApp.isLocked;
      }

      // Check in dock apps
      const dockApp = dockApps.find(a => a.appId === appId);
      if (dockApp && dockApp.placement) {
        return dockApp.placement.isLocked;
      }

      return false;
    },
    [visibleApps, dockApps]
  );

  const getBadge = selectAppBadge;

  const refreshBadges = useCallback(() => {
    updateAllBadges();
  }, []);

  // Memoized return value
  return useMemo(
    () => ({
      // State
      visibleApps,
      dockApps,
      isEditMode,
      userLevel,
      isPremiumUser,

      // Actions
      enterEditMode,
      exitEditMode,
      moveAppToPosition,
      toggleVisibility,
      pinToDock,
      unpinFromDock,
      unlock,
      reset,

      // Utilities
      isLocked,
      getBadge,
      refreshBadges,
    }),
    [
      visibleApps,
      dockApps,
      isEditMode,
      userLevel,
      isPremiumUser,
      enterEditMode,
      exitEditMode,
      moveAppToPosition,
      toggleVisibility,
      pinToDock,
      unpinFromDock,
      unlock,
      reset,
      isLocked,
      getBadge,
      refreshBadges,
    ]
  );
};

/**
 * Hook for level syncing specifically
 */
export const useLevelSync = (userId: string) => {
  const dispatch = useAppDispatch();
  const userStats = useAppSelector((state) => selectUserStats(userId)(state));
  const currentGridLevel = useAppSelector(selectUserLevel);

  useEffect(() => {
    if (userStats && userStats.level !== currentGridLevel) {
      console.log(`[useLevelSync] Syncing level: ${currentGridLevel} → ${userStats.level}`);
      dispatch(setUserLevel(userStats.level));
    }
  }, [userStats, currentGridLevel, dispatch]);

  return {
    userLevel: userStats?.level || 1,
    gridLevel: currentGridLevel,
    isSynced: userStats?.level === currentGridLevel,
  };
};

/**
 * Hook for badge management
 */
export const useBadgeSync = () => {
  useEffect(() => {
    const unsubscribe = setupBadgeListeners();
    return unsubscribe;
  }, []);

  return {
    refresh: updateAllBadges,
  };
};

export default useAppGrid;
