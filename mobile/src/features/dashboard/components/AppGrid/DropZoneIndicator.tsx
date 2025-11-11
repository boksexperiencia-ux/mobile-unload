/**
 * DropZoneIndicator Component
 * Visual indicator shown when dragging an app over a valid drop position
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface DropZoneIndicatorProps {
  isActive: boolean;
  cellSize: number;
  position: { row: number; column: number };
  testID?: string;
}

export const DropZoneIndicator: React.FC<DropZoneIndicatorProps> = memo(({
  isActive,
  cellSize,
  position,
  testID,
}) => {
  // Animation values
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const borderWidth = useSharedValue(0);
  const backgroundColor = useSharedValue(0);

  // Animate in/out based on isActive
  useEffect(() => {
    if (isActive) {
      // Animate in
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 200,
      });

      opacity.value = withTiming(1, { duration: 150 });

      borderWidth.value = withSequence(
        withTiming(4, { duration: 100 }),
        withSpring(2, {
          damping: 10,
          stiffness: 150,
        })
      );

      backgroundColor.value = withTiming(1, { duration: 200 });
    } else {
      // Animate out
      scale.value = withSpring(0.8, {
        damping: 20,
        stiffness: 300,
      });

      opacity.value = withTiming(0, { duration: 150 });

      borderWidth.value = withTiming(0, { duration: 150 });

      backgroundColor.value = withTiming(0, { duration: 150 });
    }
  }, [isActive, scale, opacity, borderWidth, backgroundColor]);

  // Animated container style
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
      borderWidth: borderWidth.value,
    };
  });

  // Animated background style
  const animatedBackgroundStyle = useAnimatedStyle(() => {
    const bgOpacity = backgroundColor.value * 0.1;
    return {
      backgroundColor: `rgba(0, 122, 255, ${bgOpacity})`,
    };
  });

  if (!isActive) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: cellSize,
          height: cellSize,
        },
        animatedContainerStyle,
      ]}
      testID={testID}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.background,
          animatedBackgroundStyle,
        ]}
      />
      <View style={styles.pulse} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    borderRadius: 16,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
  },
  pulse: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
});

DropZoneIndicator.displayName = 'DropZoneIndicator';

export default DropZoneIndicator;
