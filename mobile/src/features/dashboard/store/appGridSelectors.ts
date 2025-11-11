/**
 * App Grid Memoized Selectors
 * Uses Redux Toolkit's createSelector for optimal performance
 */

import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import type { AppFeatureId, AppPlacement, AppIcon } from '../types/appGrid';

/**
 * Base selectors (non-memoized)
 */
const selectAppGridState = (state: RootState) => state.appGrid;
const selectApps = (state: RootState) => state.appGrid.apps;
const selectPlacements = (state: RootState) => state.appGrid.placements;
const selectBadges = (state: RootState) => state.appGrid.badges;
const selectDock = (state: RootState) => state.appGrid.dock;
const selectEditModeState = (state: RootState) => state.appGrid.editMode;
const selectGridConfig = (state: RootState) => state.appGrid.grid;

// Export these as named exports for use in hooks
export const selectUserLevel = (state: RootState) => state.appGrid.userLevel;
export const selectIsPremiumUser = (state: RootState) => state.appGrid.isPremiumUser;

/**
 * Memoized selector: Get visible apps with their full config
 * Only recomputes when apps or placements change
 */
export const selectVisibleAppsWithConfig = createSelector(
  [selectApps, selectPlacements],
  (apps, placements) => {
    return placements
      .filter(p => p.isVisible && !p.isDocked)
      .map(placement => ({
        ...placement,
        config: apps[placement.appId],
      }))
      .sort((a, b) => {
        // Sort by grid position
        if (a.position.row !== b.position.row) {
          return a.position.row - b.position.row;
        }
        return a.position.column - b.position.column;
      });
  }
);

// Alias for backwards compatibility
export const selectVisibleApps = selectVisibleAppsWithConfig;

/**
 * Memoized selector: Get dock apps with their full config
 * Only recomputes when apps, dock, or placements change
 */
export const selectDockAppsWithConfig = createSelector(
  [selectApps, selectDock, selectPlacements],
  (apps, dock, placements) => {
    return dock.appIds
      .map(id => {
        const placement = placements.find(p => p.appId === id);
        return {
          appId: id,
          config: apps[id],
          placement,
        };
      })
      .filter(item => item.config && item.placement);
  }
);

// Alias for backwards compatibility
export const selectDockApps = selectDockAppsWithConfig;

/**
 * Memoized selector: Get locked apps count
 * Only recomputes when placements change
 */
export const selectLockedAppsCount = createSelector(
  [selectPlacements],
  (placements) => {
    return placements.filter(p => p.isLocked).length;
  }
);

/**
 * Memoized selector: Get unlocked apps count
 * Only recomputes when placements change
 */
export const selectUnlockedAppsCount = createSelector(
  [selectPlacements],
  (placements) => {
    return placements.filter(p => !p.isLocked).length;
  }
);

/**
 * Memoized selector: Get apps with badges
 * Only recomputes when apps or badges change
 */
export const selectAppsWithBadges = createSelector(
  [selectApps, selectBadges, selectPlacements],
  (apps, badges, placements) => {
    const appsWithBadges: Array<{
      appId: AppFeatureId;
      config: AppIcon;
      badge: typeof badges[AppFeatureId];
      placement: AppPlacement;
    }> = [];

    Object.keys(badges).forEach(appId => {
      const typedAppId = appId as AppFeatureId;
      const badge = badges[typedAppId];
      const config = apps[typedAppId];
      const placement = placements.find(p => p.appId === typedAppId);

      if (badge && config && placement) {
        appsWithBadges.push({
          appId: typedAppId,
          config,
          badge,
          placement,
        });
      }
    });

    return appsWithBadges;
  }
);

/**
 * Memoized selector: Get total badge count
 * Only recomputes when badges change
 */
export const selectTotalBadgeCount = createSelector(
  [selectBadges],
  (badges) => {
    return Object.values(badges).reduce((total, badge) => {
      if (badge.type === 'number' && badge.count) {
        return total + badge.count;
      }
      return total + 1; // Count non-number badges as 1
    }, 0);
  }
);

/**
 * Memoized selector: Get hidden apps
 * Only recomputes when apps or placements change
 */
export const selectHiddenApps = createSelector(
  [selectApps, selectPlacements],
  (apps, placements) => {
    return placements
      .filter(p => !p.isVisible && !p.isDocked)
      .map(p => ({
        appId: p.appId,
        config: apps[p.appId],
      }));
  }
);

/**
 * Memoized selector: Get apps by category
 */
export const selectAppsByCategory = createSelector(
  [selectVisibleAppsWithConfig],
  (visibleApps) => {
    const byCategory: Record<string, typeof visibleApps> = {};

    visibleApps.forEach(app => {
      // We'd need category info from appRegistry
      // For now, return all apps
    });

    return byCategory;
  }
);

/**
 * Memoized selector: Check if grid is customized
 * Compares current layout with default
 */
export const selectIsGridCustomized = createSelector(
  [selectPlacements, selectDock],
  (placements, dock) => {
    // Check if any app has been moved from default position
    // This is a simplified check - you'd compare with DEFAULT_APP_ORDER
    const hasMovedApps = placements.some((p, index) => {
      const expectedRow = Math.floor(index / 4);
      const expectedColumn = index % 4;
      return p.position.row !== expectedRow || p.position.column !== expectedColumn;
    });

    // Check if dock has been customized
    const defaultDockApps = ['tasks', 'calendar', 'chat', 'family'];
    const isDockCustomized = JSON.stringify(dock.appIds) !== JSON.stringify(defaultDockApps);

    return hasMovedApps || isDockCustomized;
  }
);

/**
 * Memoized selector: Get apps available to unlock at next level
 * Only recomputes when user level or placements change
 */
export const selectAppsUnlockingAtNextLevel = createSelector(
  [selectApps, selectPlacements, selectUserLevel],
  (apps, placements, userLevel) => {
    const nextLevel = userLevel + 1;

    return placements
      .filter(p => {
        const app = apps[p.appId];
        return app.requiredLevel === nextLevel;
      })
      .map(p => ({
        appId: p.appId,
        config: apps[p.appId],
      }));
  }
);

/**
 * Factory selector: Create selector for specific app
 * Useful for component-level optimization
 */
export const makeSelectApp = (appId: AppFeatureId) =>
  createSelector(
    [selectApps, selectPlacements, selectBadges],
    (apps, placements, badges) => {
      const config = apps[appId];
      const placement = placements.find(p => p.appId === appId);
      const badge = badges[appId];

      return {
        config,
        placement,
        badge,
      };
    }
  );

/**
 * Factory selector: Create selector for app at specific position
 */
export const makeSelectAppAtPosition = (row: number, column: number) =>
  createSelector(
    [selectApps, selectPlacements],
    (apps, placements) => {
      const placement = placements.find(
        p => p.position.row === row && p.position.column === column && p.isVisible
      );

      if (!placement) return null;

      return {
        ...placement,
        config: apps[placement.appId],
      };
    }
  );

/**
 * Export all selectors
 */
export const appGridSelectors = {
  // Base
  selectAppGridState,
  selectApps,
  selectPlacements,
  selectBadges,
  selectDock,
  selectEditModeState,
  selectGridConfig,
  selectUserLevel,
  selectIsPremiumUser,

  // Memoized
  selectVisibleAppsWithConfig,
  selectDockAppsWithConfig,
  selectLockedAppsCount,
  selectUnlockedAppsCount,
  selectAppsWithBadges,
  selectTotalBadgeCount,
  selectHiddenApps,
  selectAppsByCategory,
  selectIsGridCustomized,
  selectAppsUnlockingAtNextLevel,

  // Factories
  makeSelectApp,
  makeSelectAppAtPosition,
};

export default appGridSelectors;
