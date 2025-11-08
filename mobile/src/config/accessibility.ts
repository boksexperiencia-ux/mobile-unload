/**
 * Accessibility Constants
 * 
 * Defines minimum sizes and standards for accessible UI components
 * following WCAG 2.1 Level AAA and platform-specific guidelines
 */

/**
 * Minimum touch target size (WCAG 2.1 Level AAA)
 * Apple HIG: 44x44 points
 * Material Design: 48x48 dp (we use 44 as baseline)
 */
export const MINIMUM_TOUCH_TARGET = {
  width: 44,
  height: 44,
} as const;

/**
 * Minimum spacing between touch targets
 */
export const MINIMUM_TOUCH_SPACING = 8;

/**
 * Color contrast ratios (WCAG 2.1)
 */
export const CONTRAST_RATIOS = {
  AA_NORMAL_TEXT: 4.5,
  AA_LARGE_TEXT: 3.0,
  AAA_NORMAL_TEXT: 7.0,
  AAA_LARGE_TEXT: 4.5,
  UI_COMPONENTS: 3.0,
} as const;

/**
 * Large text threshold (18pt or 14pt bold)
 */
export const LARGE_TEXT_SIZE = {
  REGULAR: 18,
  BOLD: 14,
} as const;

/**
 * Reusable touch target styles
 */
export const touchTargetStyles = {
  minTouchTarget: {
    minWidth: MINIMUM_TOUCH_TARGET.width,
    minHeight: MINIMUM_TOUCH_TARGET.height,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  iconButton: {
    width: MINIMUM_TOUCH_TARGET.width,
    height: MINIMUM_TOUCH_TARGET.height,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  listItem: {
    minHeight: MINIMUM_TOUCH_TARGET.height,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
} as const;

/**
 * Animation duration preferences
 * Reduced for users with motion sensitivity
 */
export const ANIMATION_DURATION = {
  NORMAL: 300,
  REDUCED: 150,
  NONE: 0,
} as const;

/**
 * Focus indicator minimum width
 */
export const FOCUS_INDICATOR_WIDTH = 2;

/**
 * Accessibility labels for common actions
 */
export const COMMON_A11Y_LABELS = {
  CLOSE: 'Close',
  BACK: 'Back',
  SAVE: 'Save',
  CANCEL: 'Cancel',
  DELETE: 'Delete',
  EDIT: 'Edit',
  MORE: 'More options',
  MENU: 'Menu',
  SEARCH: 'Search',
  FILTER: 'Filter',
  SORT: 'Sort',
} as const;

/**
 * Accessibility hints for common actions
 */
export const COMMON_A11Y_HINTS = {
  DOUBLE_TAP: 'Double tap to activate',
  DOUBLE_TAP_EDIT: 'Double tap to edit',
  DOUBLE_TAP_DELETE: 'Double tap to delete',
  DOUBLE_TAP_OPEN: 'Double tap to open',
  DOUBLE_TAP_CLOSE: 'Double tap to close',
  SWIPE_DELETE: 'Swipe left to delete',
  SWIPE_ACTIONS: 'Swipe for more actions',
} as const;
