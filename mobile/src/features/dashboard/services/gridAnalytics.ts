/**
 * Grid Analytics Service
 * Tracks user interactions and events for the app grid
 */

import analyticsService from '@/services/analyticsService';
import type { AppFeatureId, GridPosition } from '../types/appGrid';

// Helper to track custom events (not in AnalyticsEventType)
const trackCustomEvent = (eventName: string, properties?: Record<string, any>) => {
  // Cast to 'feature_used' as a generic event type for custom grid events
  return analyticsService.track('feature_used' as any, {
    event_name: eventName,
    ...properties,
  });
};

/**
 * Analytics event names
 */
export const GridAnalyticsEvents = {
  // Grid interactions
  APP_GRID_LAUNCHED: 'app_grid_launched',
  APP_LAUNCHED: 'app_launched',
  APP_LONG_PRESSED: 'app_long_pressed',

  // Edit mode
  EDIT_MODE_ENTERED: 'edit_mode_entered',
  EDIT_MODE_EXITED: 'edit_mode_exited',
  APP_MOVED: 'app_moved',
  APP_HIDDEN: 'app_hidden',
  APP_UNHIDDEN: 'app_unhidden',

  // Dock
  APP_DOCKED: 'app_docked',
  APP_UNDOCKED: 'app_undocked',
  DOCK_REORDERED: 'dock_reordered',

  // Unlock
  APP_UNLOCKED: 'app_unlocked',
  LEVEL_UP: 'level_up',

  // Customization
  GRID_CUSTOMIZED: 'grid_customized',
  LAYOUT_RESET: 'layout_reset',
  SETTINGS_CHANGED: 'grid_settings_changed',

  // Badges
  BADGE_TAPPED: 'badge_tapped',

  // Search
  SEARCH_OPENED: 'app_search_opened',
  SEARCH_PERFORMED: 'app_search_performed',
  SEARCH_RESULT_SELECTED: 'search_result_selected',

  // Settings
  SETTINGS_OPENED: 'grid_settings_opened',
  HIDDEN_APPS_VIEWED: 'hidden_apps_viewed',

  // Onboarding
  ONBOARDING_STARTED: 'grid_onboarding_started',
  ONBOARDING_COMPLETED: 'grid_onboarding_completed',
  ONBOARDING_SKIPPED: 'grid_onboarding_skipped',
  ONBOARDING_STEP_VIEWED: 'onboarding_step_viewed',

  // Backup/Restore
  BACKUP_CREATED: 'grid_backup_created',
  BACKUP_RESTORED: 'grid_backup_restored',

  // Performance
  GRID_RENDERED: 'grid_rendered',
  ANIMATION_COMPLETED: 'animation_completed',

  // Errors
  GRID_ERROR: 'grid_error',
} as const;

/**
 * Track app grid launch
 */
export const trackAppGridLaunched = (params: {
  totalApps: number;
  visibleApps: number;
  dockedApps: number;
  lockedApps: number;
  userLevel: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_GRID_LAUNCHED, params);
};

/**
 * Track app launch
 */
export const trackAppLaunched = (params: {
  appId: AppFeatureId;
  appName: string;
  source: 'grid' | 'dock' | 'search';
  position?: GridPosition;
  hasBadge?: boolean;
  badgeCount?: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_LAUNCHED, params);
};

/**
 * Track app long press
 */
export const trackAppLongPressed = (params: {
  appId: AppFeatureId;
  appName: string;
  isLocked: boolean;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_LONG_PRESSED, params);
};

/**
 * Track edit mode entered
 */
export const trackEditModeEntered = (params: {
  trigger: 'long_press' | 'button' | 'gesture';
  totalApps: number;
  customizedApps: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.EDIT_MODE_ENTERED, params);
};

/**
 * Track edit mode exited
 */
export const trackEditModeExited = (params: {
  duration: number; // milliseconds
  changesMade: boolean;
  appsRearranged?: number;
  appsHidden?: number;
  appsDocked?: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.EDIT_MODE_EXITED, params);
};

/**
 * Track app moved
 */
export const trackAppMoved = (params: {
  appId: AppFeatureId;
  appName: string;
  fromPosition: GridPosition;
  toPosition: GridPosition | 'dock';
  distance: number; // number of positions moved
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_MOVED, params);
};

/**
 * Track app hidden
 */
export const trackAppHidden = (params: {
  appId: AppFeatureId;
  appName: string;
  position: GridPosition;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_HIDDEN, params);
};

/**
 * Track app unhidden
 */
export const trackAppUnhidden = (params: {
  appId: AppFeatureId;
  appName: string;
  restoredToPosition: GridPosition;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_UNHIDDEN, params);
};

/**
 * Track app docked
 */
export const trackAppDocked = (params: {
  appId: AppFeatureId;
  appName: string;
  dockPosition: number;
  totalDockedApps: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_DOCKED, params);
};

/**
 * Track app undocked
 */
export const trackAppUndocked = (params: {
  appId: AppFeatureId;
  appName: string;
  dockPosition: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_UNDOCKED, params);
};

/**
 * Track dock reordered
 */
export const trackDockReordered = (params: {
  newOrder: AppFeatureId[];
  reorderCount: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.DOCK_REORDERED, params);
};

/**
 * Track app unlocked
 */
export const trackAppUnlocked = (params: {
  appId: AppFeatureId;
  appName: string;
  requiredLevel: number;
  userLevel: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.APP_UNLOCKED, params);
};

/**
 * Track level up
 */
export const trackLevelUp = (params: {
  fromLevel: number;
  toLevel: number;
  appsUnlocked: number;
  totalXP: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.LEVEL_UP, params);
};

/**
 * Track grid customized
 */
export const trackGridCustomized = (params: {
  customizationType: 'move' | 'hide' | 'dock' | 'settings';
  isFirstCustomization: boolean;
}) => {
  trackCustomEvent(GridAnalyticsEvents.GRID_CUSTOMIZED, params);
};

/**
 * Track layout reset
 */
export const trackLayoutReset = (params: {
  totalAppsReset: number;
  hadCustomizations: boolean;
}) => {
  trackCustomEvent(GridAnalyticsEvents.LAYOUT_RESET, params);
};

/**
 * Track settings changed
 */
export const trackSettingsChanged = (params: {
  setting: 'iconSize' | 'showLabels' | 'cornerRadius' | 'spacing';
  oldValue: any;
  newValue: any;
}) => {
  trackCustomEvent(GridAnalyticsEvents.SETTINGS_CHANGED, params);
};

/**
 * Track badge tapped
 */
export const trackBadgeTapped = (params: {
  appId: AppFeatureId;
  badgeType: 'number' | 'dot' | 'streak' | 'new';
  badgeCount?: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.BADGE_TAPPED, params);
};

/**
 * Track search opened
 */
export const trackSearchOpened = (params: {
  trigger: 'swipe' | 'button' | 'gesture';
}) => {
  trackCustomEvent(GridAnalyticsEvents.SEARCH_OPENED, params);
};

/**
 * Track search performed
 */
export const trackSearchPerformed = (params: {
  query: string;
  resultsCount: number;
  searchDuration: number; // milliseconds
}) => {
  trackCustomEvent(GridAnalyticsEvents.SEARCH_PERFORMED, params);
};

/**
 * Track search result selected
 */
export const trackSearchResultSelected = (params: {
  appId: AppFeatureId;
  appName: string;
  resultPosition: number;
  query: string;
}) => {
  trackCustomEvent(GridAnalyticsEvents.SEARCH_RESULT_SELECTED, params);
};

/**
 * Track settings opened
 */
export const trackSettingsOpened = () => {
  trackCustomEvent(GridAnalyticsEvents.SETTINGS_OPENED);
};

/**
 * Track hidden apps viewed
 */
export const trackHiddenAppsViewed = (params: {
  hiddenAppsCount: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.HIDDEN_APPS_VIEWED, params);
};

/**
 * Track onboarding started
 */
export const trackOnboardingStarted = () => {
  trackCustomEvent(GridAnalyticsEvents.ONBOARDING_STARTED);
};

/**
 * Track onboarding completed
 */
export const trackOnboardingCompleted = (params: {
  duration: number; // milliseconds
  stepsCompleted: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.ONBOARDING_COMPLETED, params);
};

/**
 * Track onboarding skipped
 */
export const trackOnboardingSkipped = (params: {
  atStep: number;
  totalSteps: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.ONBOARDING_SKIPPED, params);
};

/**
 * Track onboarding step viewed
 */
export const trackOnboardingStepViewed = (params: {
  stepNumber: number;
  stepName: string;
}) => {
  trackCustomEvent(GridAnalyticsEvents.ONBOARDING_STEP_VIEWED, params);
};

/**
 * Track backup created
 */
export const trackBackupCreated = (params: {
  appsCount: number;
  customizationsCount: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.BACKUP_CREATED, params);
};

/**
 * Track backup restored
 */
export const trackBackupRestored = (params: {
  appsCount: number;
  customizationsCount: number;
  backupAge: number; // milliseconds
}) => {
  trackCustomEvent(GridAnalyticsEvents.BACKUP_RESTORED, params);
};

/**
 * Track grid rendered
 */
export const trackGridRendered = (params: {
  renderTime: number; // milliseconds
  appsCount: number;
  hadCachedData: boolean;
}) => {
  trackCustomEvent(GridAnalyticsEvents.GRID_RENDERED, params);
};

/**
 * Track animation completed
 */
export const trackAnimationCompleted = (params: {
  animationType: 'unlock' | 'wiggle' | 'drag' | 'launch';
  duration: number; // milliseconds
  fps?: number;
}) => {
  trackCustomEvent(GridAnalyticsEvents.ANIMATION_COMPLETED, params);
};

/**
 * Track grid error
 */
export const trackGridError = (params: {
  errorType: string;
  errorMessage: string;
  context?: string;
}) => {
  trackCustomEvent(GridAnalyticsEvents.GRID_ERROR, params);
};

/**
 * Track user properties for segmentation
 */
export const setUserProperties = (params: {
  totalAppsCustomized: number;
  favoriteApps: AppFeatureId[];
  averageSessionDuration: number;
  totalAppLaunches: number;
  userLevel: number;
  isPremium: boolean;
}) => {
  // Use type assertion to allow custom analytics properties
  analyticsService.updateUserProperties({
    grid_apps_customized: params.totalAppsCustomized,
    grid_favorite_apps: params.favoriteApps.join(','),
    grid_avg_session: params.averageSessionDuration,
    grid_total_launches: params.totalAppLaunches,
    user_level: params.userLevel,
    is_premium: params.isPremium,
  } as any);
};

/**
 * Export all analytics functions
 */
export default {
  trackAppGridLaunched,
  trackAppLaunched,
  trackAppLongPressed,
  trackEditModeEntered,
  trackEditModeExited,
  trackAppMoved,
  trackAppHidden,
  trackAppUnhidden,
  trackAppDocked,
  trackAppUndocked,
  trackDockReordered,
  trackAppUnlocked,
  trackLevelUp,
  trackGridCustomized,
  trackLayoutReset,
  trackSettingsChanged,
  trackBadgeTapped,
  trackSearchOpened,
  trackSearchPerformed,
  trackSearchResultSelected,
  trackSettingsOpened,
  trackHiddenAppsViewed,
  trackOnboardingStarted,
  trackOnboardingCompleted,
  trackOnboardingSkipped,
  trackOnboardingStepViewed,
  trackBackupCreated,
  trackBackupRestored,
  trackGridRendered,
  trackAnimationCompleted,
  trackGridError,
  setUserProperties,
};
