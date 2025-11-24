/**
 * Haptic Feedback Utility for Meals Feature
 *
 * Provides consistent haptic feedback patterns across the meals feature
 * with support for accessibility preferences (reduced motion).
 */

import * as Haptics from 'expo-haptics';
import { Platform, AccessibilityInfo } from 'react-native';

let isReducedMotionEnabled = false;

// Initialize reduced motion detection
if (Platform.OS !== 'web') {
  AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
    isReducedMotionEnabled = enabled;
  });

  // Listen for changes
  AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
    isReducedMotionEnabled = enabled;
  });
}

/**
 * Trigger light haptic feedback
 * Use for: Toggle favorite, check item, minor interactions
 */
export const lightHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (error) {
    // Silently fail if haptics not available
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger medium haptic feedback
 * Use for: Add meal, complete action, drag start
 */
export const mediumHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger heavy haptic feedback
 * Use for: Delete, error, important actions
 */
export const heavyHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger success haptic pattern
 * Use for: Successful completion, achievement unlock
 */
export const successHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger warning haptic pattern
 * Use for: Warnings, alerts, destructive action confirmations
 */
export const warningHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger error haptic pattern
 * Use for: Errors, validation failures
 */
export const errorHaptic = async (): Promise<void> => {
  if (Platform.OS === 'web' || isReducedMotionEnabled) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Trigger selection haptic (iOS only)
 * Use for: Scrolling through options, picker selection
 */
export const selectionHaptic = async (): Promise<void> => {
  if (Platform.OS !== 'ios' || isReducedMotionEnabled) return;

  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

/**
 * Check if reduced motion is enabled
 */
export const isReducedMotion = (): boolean => {
  return isReducedMotionEnabled;
};

/**
 * Haptic feedback for swipe gestures
 */
export const swipeStartHaptic = mediumHaptic;
export const swipeEndHaptic = lightHaptic;

/**
 * Haptic feedback for drag gestures
 */
export const dragStartHaptic = mediumHaptic;
export const dragDropHaptic = successHaptic;

/**
 * Haptic feedback for long press
 */
export const longPressHaptic = mediumHaptic;

/**
 * Haptic feedback for pull to refresh
 */
export const pullToRefreshHaptic = mediumHaptic;
