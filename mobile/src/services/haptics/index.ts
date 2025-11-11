/**
 * Haptics Service
 * Provides haptic feedback across iOS and Android
 * Gracefully degrades if expo-haptics is not available
 */

import { Platform, Vibration } from 'react-native';

/**
 * Haptic feedback types
 */
export type HapticFeedbackType =
  | 'light'      // Light tap (e.g., button press, switch toggle)
  | 'medium'     // Medium impact (e.g., selection change, context menu)
  | 'heavy'      // Heavy impact (e.g., confirmation, significant action)
  | 'success'    // Success notification
  | 'warning'    // Warning notification
  | 'error'      // Error notification
  | 'selection'; // Selection change (picker, segmented control)

/**
 * Haptic engine interface
 */
interface HapticEngine {
  trigger: (type: HapticFeedbackType) => Promise<void>;
  selectionChanged: () => Promise<void>;
  notificationOccurred: (type: 'success' | 'warning' | 'error') => Promise<void>;
  impactOccurred: (style: 'light' | 'medium' | 'heavy') => Promise<void>;
}

/**
 * Expo Haptics implementation
 */
let expoHaptics: any = null;
try {
  expoHaptics = require('expo-haptics');
} catch (error) {
  console.log('expo-haptics not available, using fallback');
}

/**
 * Fallback vibration patterns for Android/devices without haptics
 */
const VIBRATION_PATTERNS = {
  light: [0, 10],
  medium: [0, 20],
  heavy: [0, 30],
  success: [0, 10, 50, 10],
  warning: [0, 15, 100, 15],
  error: [0, 20, 100, 20, 100, 20],
  selection: [0, 5],
};

/**
 * Haptic feedback implementation
 */
class HapticsService implements HapticEngine {
  private isEnabled = true;
  private useExpoHaptics = !!expoHaptics;

  /**
   * Enable or disable haptic feedback
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Check if haptics are enabled
   */
  getEnabled(): boolean {
    return this.isEnabled;
  }

  /**
   * Trigger haptic feedback
   */
  async trigger(type: HapticFeedbackType): Promise<void> {
    if (!this.isEnabled) return;

    try {
      if (this.useExpoHaptics && Platform.OS === 'ios') {
        // Use Expo Haptics on iOS
        await this.triggerExpoHaptics(type);
      } else {
        // Use vibration fallback on Android or if expo-haptics is not available
        this.triggerVibration(type);
      }
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }

  /**
   * Trigger selection change feedback
   */
  async selectionChanged(): Promise<void> {
    await this.trigger('selection');
  }

  /**
   * Trigger notification feedback
   */
  async notificationOccurred(type: 'success' | 'warning' | 'error'): Promise<void> {
    await this.trigger(type);
  }

  /**
   * Trigger impact feedback
   */
  async impactOccurred(style: 'light' | 'medium' | 'heavy'): Promise<void> {
    await this.trigger(style);
  }

  /**
   * Trigger haptics using Expo Haptics
   */
  private async triggerExpoHaptics(type: HapticFeedbackType): Promise<void> {
    if (!expoHaptics) return;

    const { ImpactFeedbackStyle, NotificationFeedbackType } = expoHaptics;

    switch (type) {
      case 'light':
        await expoHaptics.impactAsync(ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        await expoHaptics.impactAsync(ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        await expoHaptics.impactAsync(ImpactFeedbackStyle.Heavy);
        break;
      case 'success':
        await expoHaptics.notificationAsync(NotificationFeedbackType.Success);
        break;
      case 'warning':
        await expoHaptics.notificationAsync(NotificationFeedbackType.Warning);
        break;
      case 'error':
        await expoHaptics.notificationAsync(NotificationFeedbackType.Error);
        break;
      case 'selection':
        await expoHaptics.selectionAsync();
        break;
      default:
        await expoHaptics.impactAsync(ImpactFeedbackStyle.Light);
    }
  }

  /**
   * Trigger haptics using Vibration API (fallback)
   */
  private triggerVibration(type: HapticFeedbackType): void {
    const pattern = VIBRATION_PATTERNS[type] || VIBRATION_PATTERNS.light;

    try {
      Vibration.vibrate(pattern);
    } catch (error) {
      console.warn('Vibration failed:', error);
    }
  }

  /**
   * Cancel all running haptic feedback
   */
  cancel(): void {
    try {
      Vibration.cancel();
    } catch (error) {
      // Ignore cancel errors
    }
  }
}

/**
 * Singleton instance
 */
export const haptics = new HapticsService();

/**
 * Convenience functions for common haptic patterns
 */
export const HapticPatterns = {
  /**
   * Light tap (button press)
   */
  tap: () => haptics.trigger('light'),

  /**
   * App icon press
   */
  iconPress: () => haptics.trigger('medium'),

  /**
   * Long press detected
   */
  longPress: () => haptics.trigger('heavy'),

  /**
   * App launched
   */
  appLaunch: () => haptics.trigger('light'),

  /**
   * App unlocked
   */
  unlock: () => haptics.trigger('success'),

  /**
   * App locked (cannot open)
   */
  locked: () => haptics.trigger('warning'),

  /**
   * Edit mode entered
   */
  editMode: () => haptics.trigger('medium'),

  /**
   * Item moved/reordered
   */
  moved: () => haptics.trigger('selection'),

  /**
   * Item deleted
   */
  deleted: () => haptics.trigger('error'),

  /**
   * Achievement unlocked
   */
  achievement: async () => {
    await haptics.trigger('success');
    // Double tap for extra celebration
    setTimeout(() => haptics.trigger('light'), 100);
  },

  /**
   * Level up
   */
  levelUp: async () => {
    await haptics.trigger('heavy');
    setTimeout(() => haptics.trigger('success'), 150);
  },
};

export default haptics;
