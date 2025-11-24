/**
 * Swipe to Complete Gesture
 * Provides intuitive swipe-right-to-complete interaction
 */

import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import { Box, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  interpolateColor,
  Extrapolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.5; // 50% of screen width

interface SwipeToCompleteProps {
  /** Content to display */
  children: React.ReactNode;
  /** Callback when item is marked complete */
  onComplete: () => void;
  /** Is item already completed */
  isCompleted?: boolean;
  /** Completion threshold (0-1) */
  threshold?: number;
  /** Complete background color */
  completeColor?: string;
  /** Enable haptic feedback */
  enableHaptics?: boolean;
}

const AnimatedBox = Animated.createAnimatedComponent(Box);

export const SwipeToComplete: React.FC<SwipeToCompleteProps> = ({
  children,
  onComplete,
  isCompleted = false,
  threshold = 0.5,
  completeColor = '#10b981',
  enableHaptics = true,
}) => {
  const translateX = useSharedValue(0);
  const hasTriggeredHaptic = useSharedValue(false);

  const gesture = Gesture.Pan()
    .activeOffsetX(10) // Require 10px horizontal movement to start
    .onUpdate((event) => {
      if (isCompleted) return;

      // Only allow right swipe
      translateX.value = Math.max(0, Math.min(event.translationX, SCREEN_WIDTH));

      // Haptic feedback at threshold
      if (enableHaptics && translateX.value > SWIPE_THRESHOLD && !hasTriggeredHaptic.value) {
        hasTriggeredHaptic.value = true;
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      } else if (translateX.value < SWIPE_THRESHOLD) {
        hasTriggeredHaptic.value = false;
      }
    })
    .onEnd(() => {
      if (isCompleted) return;

      // Check if threshold reached
      if (translateX.value > SWIPE_THRESHOLD) {
        // Complete the swipe
        translateX.value = withTiming(SCREEN_WIDTH, { duration: 300 }, () => {
          // Trigger completion callback
          runOnJS(onComplete)();

          // Success haptic
          if (enableHaptics) {
            runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
          }
        });
      } else {
        // Snap back
        translateX.value = withSpring(0, {
          damping: 15,
          stiffness: 150,
        });
        hasTriggeredHaptic.value = false;
      }
    });

  // Animated styles for the card
  const cardAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
      opacity: interpolate(
        translateX.value,
        [0, SCREEN_WIDTH],
        [1, 0],
        Extrapolate.CLAMP
      ),
    };
  });

  // Animated styles for the background
  const backgroundAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      translateX.value,
      [0, SWIPE_THRESHOLD, SCREEN_WIDTH],
      ['#e5e7eb', completeColor, completeColor]
    );

    const scale = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD, SCREEN_WIDTH],
      [0.8, 1, 1.2],
      Extrapolate.CLAMP
    );

    return {
      backgroundColor,
      opacity: interpolate(
        translateX.value,
        [0, 50, SWIPE_THRESHOLD],
        [0, 0.5, 1],
        Extrapolate.CLAMP
      ),
      transform: [{ scale }],
    };
  });

  // Animated styles for the checkmark icon
  const iconAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD * 0.5, SWIPE_THRESHOLD],
      [0, 0.5, 1],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity: interpolate(
        translateX.value,
        [0, SWIPE_THRESHOLD * 0.5],
        [0, 1],
        Extrapolate.CLAMP
      ),
    };
  });

  return (
    <Box style={styles.container}>
      {/* Background with checkmark */}
      <AnimatedBox
        style={[styles.background, backgroundAnimatedStyle]}
      >
        <Animated.View style={[styles.iconContainer, iconAnimatedStyle]}>
          <Icon
            as={Ionicons}
            name="checkmark-circle"
            size={48}
            color="white"
          />
        </Animated.View>
      </AnimatedBox>

      {/* Swipeable content */}
      <GestureDetector gesture={gesture}>
        <AnimatedBox
          style={[styles.card, cardAnimatedStyle]}
        >
          {children}
        </AnimatedBox>
      </GestureDetector>

      {/* Swipe hint on first interaction */}
      {!isCompleted && translateX.value === 0 && (
        <Box style={styles.hintContainer}>
          <Icon
            as={Ionicons}
            name="chevron-forward"
            size="sm"
            color="gray.400"
          />
          <Icon
            as={Ionicons}
            name="chevron-forward"
            size="sm"
            color="gray.300"
            ml={-2}
          />
        </Box>
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
  },
  hintContainer: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -12,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default SwipeToComplete;
