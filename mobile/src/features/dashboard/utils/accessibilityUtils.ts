/**
 * Accessibility Utilities
 * Comprehensive accessibility helpers for the app grid
 */

import { AccessibilityInfo, findNodeHandle } from 'react-native';
import type { AppFeatureId } from '../types/appGrid';

/**
 * Accessibility roles for different UI elements
 */
export const AccessibilityRoles = {
  APP_ICON: 'button' as const,
  GRID: 'grid' as const,
  DOCK: 'toolbar' as const,
  EDIT_BUTTON: 'button' as const,
  SEARCH_BAR: 'search' as const,
  MODAL: 'alert' as const,
  SETTINGS: 'menu' as const,
} as const;

/**
 * Generate accessibility label for app icon
 */
export const getAppIconAccessibilityLabel = (
  appName: string,
  isLocked: boolean,
  requiredLevel?: number,
  badgeCount?: number
): string => {
  let label = appName;

  if (isLocked && requiredLevel) {
    label += `, locked, unlock at level ${requiredLevel}`;
  }

  if (badgeCount && badgeCount > 0) {
    label += `, ${badgeCount} notification${badgeCount > 1 ? 's' : ''}`;
  }

  return label;
};

/**
 * Generate accessibility hint for app icon
 */
export const getAppIconAccessibilityHint = (
  isLocked: boolean,
  isEditMode: boolean
): string => {
  if (isLocked) {
    return 'This app is locked. Level up to unlock it.';
  }

  if (isEditMode) {
    return 'Tap to select. Drag to rearrange. Double tap to open.';
  }

  return 'Double tap to open. Long press to enter edit mode.';
};

/**
 * Generate accessibility value for app icon
 */
export const getAppIconAccessibilityValue = (
  position: { row: number; column: number },
  totalApps: number
): string => {
  const index = position.row * 4 + position.column + 1;
  return `Position ${index} of ${totalApps}`;
};

/**
 * Generate accessibility label for badge
 */
export const getBadgeAccessibilityLabel = (
  type: 'number' | 'dot' | 'streak' | 'new',
  count?: number
): string => {
  switch (type) {
    case 'number':
      return `${count} notification${count !== 1 ? 's' : ''}`;
    case 'streak':
      return `${count} day streak`;
    case 'new':
      return 'New feature';
    case 'dot':
      return 'Unread notification';
    default:
      return 'Notification';
  }
};

/**
 * Announce message to screen reader
 */
export const announceForAccessibility = (message: string): void => {
  AccessibilityInfo.announceForAccessibility(message);
};

/**
 * Check if screen reader is enabled
 */
export const isScreenReaderEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isScreenReaderEnabled();
  } catch (error) {
    console.warn('Error checking screen reader status:', error);
    return false;
  }
};

/**
 * Set accessibility focus to a component
 */
export const setAccessibilityFocus = (ref: React.RefObject<any>): void => {
  const reactTag = findNodeHandle(ref.current);
  if (reactTag) {
    AccessibilityInfo.setAccessibilityFocus(reactTag);
  }
};

/**
 * Accessibility actions for app icons
 */
export const AppIconAccessibilityActions = [
  {
    name: 'open' as const,
    label: 'Open app',
  },
  {
    name: 'edit' as const,
    label: 'Enter edit mode',
  },
  {
    name: 'hide' as const,
    label: 'Hide from grid',
  },
  {
    name: 'move-to-dock' as const,
    label: 'Add to dock',
  },
  {
    name: 'remove-from-dock' as const,
    label: 'Remove from dock',
  },
] as const;

/**
 * Grid accessibility actions
 */
export const GridAccessibilityActions = [
  {
    name: 'search' as const,
    label: 'Search apps',
  },
  {
    name: 'edit-mode' as const,
    label: 'Enter edit mode',
  },
  {
    name: 'settings' as const,
    label: 'Grid settings',
  },
  {
    name: 'reset' as const,
    label: 'Reset layout',
  },
] as const;

/**
 * Edit mode accessibility announcements
 */
export const EditModeAnnouncements = {
  ENTERED: 'Edit mode enabled. You can now rearrange, hide, or dock apps.',
  EXITED: 'Edit mode disabled. Your changes have been saved.',
  APP_MOVED: (appName: string, newPosition: string) =>
    `${appName} moved to ${newPosition}`,
  APP_HIDDEN: (appName: string) => `${appName} hidden from grid`,
  APP_DOCKED: (appName: string) => `${appName} added to dock`,
  APP_UNDOCKED: (appName: string) => `${appName} removed from dock`,
  LAYOUT_RESET: 'Grid layout reset to default',
} as const;

/**
 * Unlock accessibility announcements
 */
export const UnlockAnnouncements = {
  APP_UNLOCKED: (appName: string) => `${appName} unlocked! Tap to open.`,
  LEVEL_UP: (level: number, appsUnlocked: number) =>
    `Level ${level} reached! ${appsUnlocked} new ${appsUnlocked === 1 ? 'app' : 'apps'} unlocked.`,
} as const;

/**
 * Search accessibility helpers
 */
export const SearchAccessibility = {
  PLACEHOLDER: 'Search for apps',
  HINT: 'Type to search apps by name',
  RESULTS: (count: number) =>
    `${count} ${count === 1 ? 'result' : 'results'} found`,
  NO_RESULTS: 'No apps found. Try a different search term.',
  CLEAR_BUTTON: 'Clear search',
} as const;

/**
 * Settings accessibility helpers
 */
export const SettingsAccessibility = {
  GRID_SIZE: 'Grid size. Adjusts the size of app icons.',
  SHOW_LABELS: 'Show app labels. Toggle to show or hide app names.',
  RESET_LAYOUT: 'Reset layout. Returns all apps to their default positions.',
  SHOW_HIDDEN: 'Show hidden apps. View and manage apps you\'ve hidden.',
  HAPTIC_FEEDBACK: 'Haptic feedback. Toggle vibration on interactions.',
} as const;

/**
 * Dock accessibility helpers
 */
export const DockAccessibility = {
  LABEL: 'App dock with quick access apps',
  HINT: 'Swipe right or left to navigate between docked apps',
  FULL: 'Dock is full. Remove an app to add a new one.',
  EMPTY: 'Dock is empty. Long press an app and drag it here to add it.',
  APP_AT_POSITION: (appName: string, position: number, total: number) =>
    `${appName}, position ${position} of ${total} in dock`,
} as const;

/**
 * Onboarding accessibility helpers
 */
export const OnboardingAccessibility = {
  WELCOME: 'Welcome to NestQuest. This tutorial will show you how to use the app grid.',
  TAP_TO_OPEN: 'Double tap any app to open it.',
  LONG_PRESS: 'Long press to enter edit mode and rearrange apps.',
  DRAG_TO_DOCK: 'Drag apps to the dock at the bottom for quick access.',
  HIDE_APPS: 'Tap the X button to hide apps you don\'t use.',
  LEVEL_UNLOCK: 'Some apps are locked. Level up by completing tasks to unlock them.',
  TUTORIAL_COMPLETE: 'Tutorial complete! You can now use the app grid.',
  SKIP: 'Skip tutorial',
  NEXT: 'Next tip',
  PREVIOUS: 'Previous tip',
  CLOSE: 'Close tutorial',
} as const;

/**
 * Error accessibility announcements
 */
export const ErrorAnnouncements = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  SAVE_FAILED: 'Failed to save changes. Please try again.',
  LOAD_FAILED: 'Failed to load apps. Please refresh.',
  PERMISSION_DENIED: 'Permission denied. Please grant access in settings.',
} as const;

/**
 * Success accessibility announcements
 */
export const SuccessAnnouncements = {
  CHANGES_SAVED: 'Changes saved successfully',
  LAYOUT_RESTORED: 'Layout restored from backup',
  BACKUP_CREATED: 'Backup created successfully',
  PREFERENCES_UPDATED: 'Preferences updated',
} as const;

/**
 * Create accessible component props
 */
export const createAccessibleProps = (
  label: string,
  hint?: string,
  role: keyof typeof AccessibilityRoles = 'APP_ICON',
  actions?: Array<{ name: string; label: string }>
) => ({
  accessible: true,
  accessibilityLabel: label,
  accessibilityHint: hint,
  accessibilityRole: AccessibilityRoles[role],
  accessibilityActions: actions,
});

/**
 * VoiceOver/TalkBack specific helpers
 */
export const ScreenReaderHelpers = {
  /**
   * Adjust label for better pronunciation
   */
  normalizeLabelForScreenReader: (label: string): string => {
    // Remove emojis
    return label.replace(/[\u{1F600}-\u{1F64F}]/gu, '');
  },

  /**
   * Create readable number announcement
   */
  formatNumberForAnnouncement: (num: number): string => {
    if (num > 99) return 'more than 99';
    return num.toString();
  },

  /**
   * Format time for announcement
   */
  formatTimeForAnnouncement: (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  },
};

export default {
  AccessibilityRoles,
  getAppIconAccessibilityLabel,
  getAppIconAccessibilityHint,
  getAppIconAccessibilityValue,
  getBadgeAccessibilityLabel,
  announceForAccessibility,
  isScreenReaderEnabled,
  setAccessibilityFocus,
  AppIconAccessibilityActions,
  GridAccessibilityActions,
  EditModeAnnouncements,
  UnlockAnnouncements,
  SearchAccessibility,
  SettingsAccessibility,
  DockAccessibility,
  OnboardingAccessibility,
  ErrorAnnouncements,
  SuccessAnnouncements,
  createAccessibleProps,
  ScreenReaderHelpers,
};
