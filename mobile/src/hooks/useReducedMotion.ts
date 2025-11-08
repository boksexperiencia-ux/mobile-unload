import { useState, useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Hook to detect if the user has enabled "Reduce Motion" in system settings
 * 
 * iOS: Settings > Accessibility > Motion > Reduce Motion
 * Android: Settings > Accessibility > Remove animations
 * 
 * @returns boolean indicating if reduced motion is enabled
 */
export function useReducedMotion(): boolean {
  const [isReducedMotionEnabled, setIsReducedMotionEnabled] = useState(false);

  useEffect(() => {
    // Check initial state
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      setIsReducedMotionEnabled(enabled);
    });

    // Listen for changes
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        setIsReducedMotionEnabled(enabled);
      }
    );

    // Cleanup
    return () => {
      subscription.remove();
    };
  }, []);

  return isReducedMotionEnabled;
}

/**
 * Get animation duration based on reduce motion preference
 * 
 * @param normalDuration - Duration in ms when animations are enabled
 * @param reducedDuration - Duration in ms when reduce motion is enabled (default: 0)
 * @returns Appropriate duration based on user preference
 */
export function useAnimationDuration(
  normalDuration: number,
  reducedDuration: number = 0
): number {
  const isReducedMotion = useReducedMotion();
  return isReducedMotion ? reducedDuration : normalDuration;
}

/**
 * Check if animations should be enabled
 * 
 * @returns boolean indicating if animations should run
 */
export function useShouldAnimate(): boolean {
  const isReducedMotion = useReducedMotion();
  return !isReducedMotion;
}
