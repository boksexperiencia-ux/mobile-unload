/**
 * Animation Utilities
 * Optimized animation helpers that run on the UI thread via worklets
 */

import {
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  Extrapolate,
  Easing,
} from 'react-native-reanimated';
import type { WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

/**
 * Predefined spring configurations for consistent animations
 */
export const SpringPresets = {
  /**
   * Gentle spring - smooth and fluid
   * Best for: page transitions, modal appearances
   */
  gentle: {
    damping: 20,
    stiffness: 90,
    mass: 0.8,
  } as WithSpringConfig,

  /**
   * Bouncy spring - playful and elastic
   * Best for: button presses, icon interactions
   */
  bouncy: {
    damping: 10,
    stiffness: 200,
    mass: 0.5,
  } as WithSpringConfig,

  /**
   * Snappy spring - quick and responsive
   * Best for: swipe gestures, drag-and-drop
   */
  snappy: {
    damping: 15,
    stiffness: 400,
    mass: 0.4,
  } as WithSpringConfig,

  /**
   * Smooth spring - minimal bounce
   * Best for: scroll-to-top, subtle movements
   */
  smooth: {
    damping: 25,
    stiffness: 150,
    mass: 1.0,
  } as WithSpringConfig,

  /**
   * Wobbly spring - emphasized bounce
   * Best for: unlock animations, achievements
   */
  wobbly: {
    damping: 8,
    stiffness: 180,
    mass: 0.6,
  } as WithSpringConfig,
};

/**
 * Predefined timing configurations
 */
export const TimingPresets = {
  /**
   * Fast timing - quick transition
   */
  fast: {
    duration: 200,
    easing: Easing.out(Easing.cubic),
  } as WithTimingConfig,

  /**
   * Normal timing - balanced
   */
  normal: {
    duration: 300,
    easing: Easing.out(Easing.ease),
  } as WithTimingConfig,

  /**
   * Slow timing - deliberate
   */
  slow: {
    duration: 500,
    easing: Easing.inOut(Easing.ease),
  } as WithTimingConfig,

  /**
   * Linear timing - constant speed
   */
  linear: {
    duration: 300,
    easing: Easing.linear,
  } as WithTimingConfig,
};

/**
 * Create a bounce animation sequence
 * Runs on UI thread via worklet
 */
export const createBounceAnimation = (
  toValue: number,
  config?: Partial<WithSpringConfig>
) => {
  'worklet';

  return withSequence(
    withSpring(toValue * 1.1, { ...SpringPresets.bouncy, ...config } as any),
    withSpring(toValue, { ...SpringPresets.smooth, ...config } as any)
  );
};

/**
 * Create a pulse animation sequence
 * Runs on UI thread via worklet
 */
export const createPulseAnimation = (
  fromValue: number,
  toValue: number,
  repeat: number = -1
) => {
  'worklet';

  return withSequence(
    withTiming(toValue, TimingPresets.normal),
    withTiming(fromValue, TimingPresets.normal)
  );
};

/**
 * Create a shake animation sequence
 * Runs on UI thread via worklet
 */
export const createShakeAnimation = (
  intensity: number = 10,
  duration: number = 400
) => {
  'worklet';

  const shakeDuration = duration / 8;

  return withSequence(
    withTiming(intensity, { duration: shakeDuration }),
    withTiming(-intensity, { duration: shakeDuration }),
    withTiming(intensity * 0.8, { duration: shakeDuration }),
    withTiming(-intensity * 0.8, { duration: shakeDuration }),
    withTiming(intensity * 0.5, { duration: shakeDuration }),
    withTiming(-intensity * 0.5, { duration: shakeDuration }),
    withTiming(intensity * 0.2, { duration: shakeDuration }),
    withTiming(0, { duration: shakeDuration })
  );
};

/**
 * Create a fade animation
 * Runs on UI thread via worklet
 */
export const createFadeAnimation = (
  toOpacity: number,
  config?: Partial<WithTimingConfig>
) => {
  'worklet';

  return withTiming(toOpacity, { ...TimingPresets.normal, ...config });
};

/**
 * Create a scale animation with spring
 * Runs on UI thread via worklet
 */
export const createScaleAnimation = (
  toScale: number,
  config?: Partial<WithSpringConfig>
) => {
  'worklet';

  return withSpring(toScale, { ...SpringPresets.bouncy, ...config } as any);
};

/**
 * Create a wiggle animation (for edit mode)
 * Runs on UI thread via worklet
 */
export const createWiggleAnimation = (
  angle: number = 2.5,
  speed: number = 120
) => {
  'worklet';

  return withSequence(
    withTiming(angle, { duration: speed }),
    withTiming(-angle, { duration: speed }),
    withTiming(angle * 0.8, { duration: speed * 0.8 }),
    withTiming(-angle * 0.8, { duration: speed * 0.8 }),
    withTiming(0, { duration: speed * 0.6 })
  );
};

/**
 * Interpolate value with clamping
 * Runs on UI thread via worklet
 */
export const interpolateValue = (
  value: number,
  inputRange: number[],
  outputRange: number[],
  extrapolate: typeof Extrapolate.CLAMP = Extrapolate.CLAMP
) => {
  'worklet';

  return interpolate(value, inputRange, outputRange, extrapolate);
};

/**
 * Create a staggered animation delay
 * Useful for animating lists of items
 */
export const createStaggerDelay = (index: number, baseDelay: number = 50) => {
  'worklet';

  return index * baseDelay;
};

/**
 * Animation duration constants
 */
export const AnimationDurations = {
  // Quick interactions
  TAP: 150,
  PRESS: 200,

  // UI transitions
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,

  // Special effects
  LAUNCH: 400,
  UNLOCK: 1200,
  CONFETTI: 1500,

  // Gestures
  DRAG_START: 100,
  DRAG_END: 250,
  SWIPE: 300,
};

/**
 * Animation easing constants
 */
export const AnimationEasing = {
  // Standard curves
  EASE_IN: Easing.in(Easing.ease),
  EASE_OUT: Easing.out(Easing.ease),
  EASE_IN_OUT: Easing.inOut(Easing.ease),

  // Cubic curves
  CUBIC_IN: Easing.in(Easing.cubic),
  CUBIC_OUT: Easing.out(Easing.cubic),
  CUBIC_IN_OUT: Easing.inOut(Easing.cubic),

  // Bezier curves (iOS-like)
  IOS_EASE: Easing.bezier(0.25, 0.1, 0.25, 1),
  IOS_SPRING: Easing.bezier(0.42, 0, 0.58, 1),

  // Special
  LINEAR: Easing.linear,
  BOUNCE: Easing.bounce,
  ELASTIC: Easing.elastic(1.5),
};

/**
 * Performance tips for animations:
 *
 * 1. Always use 'worklet' directive for animation functions
 * 2. Use useSharedValue instead of state for animated values
 * 3. Use useAnimatedStyle instead of inline styles
 * 4. Avoid JS calculations in animations - keep them on UI thread
 * 5. Use withSpring for interactive animations (feels natural)
 * 6. Use withTiming for predictable, timed animations
 * 7. Batch updates using withSequence when possible
 * 8. Avoid animating layout properties (width, height) - use scale instead
 * 9. Use transform properties (translateX, scale, rotate) for best performance
 * 10. Profile animations with React DevTools to identify bottlenecks
 */

export default {
  SpringPresets,
  TimingPresets,
  createBounceAnimation,
  createPulseAnimation,
  createShakeAnimation,
  createFadeAnimation,
  createScaleAnimation,
  createWiggleAnimation,
  interpolateValue,
  createStaggerDelay,
  AnimationDurations,
  AnimationEasing,
};
