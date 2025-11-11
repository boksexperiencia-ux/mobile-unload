/**
 * AppBadge Component
 * Displays notification badges on app icons
 */

import React, { memo, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { AppBadge as AppBadgeType } from '../../types/appGrid';

interface AppBadgeProps {
  badge: AppBadgeType;
  size: number;
  testID?: string;
}

export const AppBadge: React.FC<AppBadgeProps> = memo(({
  badge,
  size,
  testID,
}) => {
  // Animation values
  const scale = useSharedValue(0);
  const pulse = useSharedValue(1);

  // Animate badge appearance
  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 10,
      stiffness: 300,
    });

    // Pulse animation for certain badge types
    if (badge.animated || badge.type === 'new') {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        true
      );
    }
  }, [badge.type, badge.animated]);

  // Update count with animation
  useEffect(() => {
    if (badge.type === 'number' && badge.count) {
      // Bounce animation when count changes
      scale.value = withSequence(
        withSpring(1.2, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 300 })
      );
    }
  }, [badge.count]);

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value * pulse.value },
      ],
    };
  });

  // Get badge color
  const getBadgeColor = () => {
    if (badge.color) return badge.color;

    switch (badge.type) {
      case 'streak':
        return '#FF9800';
      case 'new':
        return '#4CAF50';
      case 'dot':
        return '#F44336';
      case 'number':
      default:
        return '#F44336';
    }
  };

  // Render badge content
  const renderBadgeContent = () => {
    switch (badge.type) {
      case 'number':
        const displayCount = badge.count && badge.count > 99 ? '99+' : badge.count?.toString();
        return (
          <Text
            style={[
              styles.badgeText,
              {
                fontSize: size * 0.5,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {displayCount}
          </Text>
        );

      case 'dot':
        return null; // Just show the colored dot

      case 'streak':
        return (
          <View style={styles.streakContainer}>
            <MaterialCommunityIcons
              name="fire"
              size={size * 0.6}
              color="white"
            />
            {badge.count && (
              <Text style={[styles.streakText, { fontSize: size * 0.4 }]}>
                {badge.count}
              </Text>
            )}
          </View>
        );

      case 'new':
        return (
          <Text style={[styles.newText, { fontSize: size * 0.45 }]}>
            NEW
          </Text>
        );

      default:
        return null;
    }
  };

  // Calculate badge dimensions
  const getBadgeDimensions = () => {
    switch (badge.type) {
      case 'dot':
        return {
          width: size * 0.4,
          height: size * 0.4,
          borderRadius: size * 0.2,
        };
      case 'streak':
      case 'new':
        return {
          minWidth: size * 1.2,
          height: size,
          borderRadius: size * 0.5,
          paddingHorizontal: size * 0.2,
        };
      case 'number':
      default:
        const hasMultipleDigits = badge.count && badge.count > 9;
        return {
          minWidth: hasMultipleDigits ? size * 1.2 : size,
          height: size,
          borderRadius: size * 0.5,
          paddingHorizontal: hasMultipleDigits ? size * 0.15 : 0,
        };
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        getBadgeDimensions(),
        {
          backgroundColor: getBadgeColor(),
        },
        animatedStyle,
      ]}
      testID={testID}
      accessible={true}
      accessibilityLabel={
        badge.type === 'number'
          ? `${badge.count} notifications`
          : badge.type === 'streak'
          ? `${badge.count} day streak`
          : badge.type === 'new'
          ? 'New feature'
          : 'Notification'
      }
      accessibilityRole="text"
    >
      {renderBadgeContent()}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  badgeText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
      android: {
        fontFamily: 'Roboto',
      },
    }),
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 2,
  },
  newText: {
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

AppBadge.displayName = 'AppBadge';

export default AppBadge;