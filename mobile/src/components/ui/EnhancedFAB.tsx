/**
 * Enhanced Floating Action Button with Progress Ring
 * Shows circular progress indicator around FAB
 */

import React, { useEffect } from 'react';
import { StyleSheet, Platform } from 'react-native';
import { Fab, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

interface EnhancedFABProps {
  /** Icon name from Ionicons */
  icon?: string;
  /** Progress value (0-100) */
  progress?: number;
  /** FAB label */
  label?: string;
  /** Press handler */
  onPress: () => void;
  /** Size of the FAB */
  size?: 'sm' | 'md' | 'lg';
  /** Color scheme */
  colorScheme?: string;
  /** Position */
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  /** Show progress ring */
  showProgress?: boolean;
  /** Progress ring color */
  progressColor?: string;
  /** Background color */
  backgroundColor?: string;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const EnhancedFAB: React.FC<EnhancedFABProps> = ({
  icon = 'add',
  progress = 0,
  label,
  onPress,
  size = 'lg',
  colorScheme = 'primary',
  position = 'bottom-right',
  showProgress = true,
  progressColor = '#3b82f6',
  backgroundColor = '#3b82f6',
}) => {
  const scale = useSharedValue(1);
  const progressValue = useSharedValue(0);

  // Size configurations
  const sizeConfig = {
    sm: { fabSize: 48, ringSize: 56, strokeWidth: 3, iconSize: 20 },
    md: { fabSize: 56, ringSize: 64, strokeWidth: 3, iconSize: 24 },
    lg: { fabSize: 64, ringSize: 72, strokeWidth: 4, iconSize: 28 },
  };

  const config = sizeConfig[size];
  const radius = (config.ringSize - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Update progress animation
  useEffect(() => {
    progressValue.value = withSpring(progress, {
      damping: 15,
      stiffness: 100,
    });
  }, [progress]);

  // Animated progress ring
  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = interpolate(
      progressValue.value,
      [0, 100],
      [circumference, 0]
    );

    return {
      strokeDashoffset,
    };
  });

  // Scale animation on press
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = () => {
    // Haptic feedback
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    // Scale animation
    scale.value = withSpring(0.9, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });

    onPress();
  };

  const positionStyles = {
    'bottom-right': styles.bottomRight,
    'bottom-left': styles.bottomLeft,
    'bottom-center': styles.bottomCenter,
  };

  return (
    <Animated.View style={[styles.container, positionStyles[position], animatedStyle]}>
      {showProgress && (
        <Svg
          width={config.ringSize}
          height={config.ringSize}
          style={styles.progressRing}
        >
          {/* Background circle */}
          <Circle
            cx={config.ringSize / 2}
            cy={config.ringSize / 2}
            r={radius}
            stroke="#e5e7eb"
            strokeWidth={config.strokeWidth}
            fill="none"
          />

          {/* Progress circle */}
          <AnimatedCircle
            cx={config.ringSize / 2}
            cy={config.ringSize / 2}
            r={radius}
            stroke={progressColor}
            strokeWidth={config.strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            strokeLinecap="round"
            rotation="-90"
            origin={`${config.ringSize / 2}, ${config.ringSize / 2}`}
            // @ts-ignore - Reanimated typing issue
            animatedProps={animatedProps}
          />
        </Svg>
      )}

      <Fab
        renderInPortal={false}
        shadow={4}
        size={size}
        icon={<Icon as={Ionicons} name={icon} size={config.iconSize} color="white" />}
        onPress={handlePress}
        label={label}
        bg={backgroundColor}
        _pressed={{
          bg: backgroundColor,
          opacity: 0.8,
        }}
        style={styles.fab}
      />

      {/* Progress percentage badge */}
      {showProgress && progress > 0 && progress < 100 && (
        <Animated.View
          style={[
            styles.progressBadge,
            {
              backgroundColor: progressColor,
            },
          ]}
        >
          <Animated.Text style={styles.progressText}>
            {Math.round(progress)}%
          </Animated.Text>
        </Animated.View>
      )}

      {/* Completion checkmark */}
      {showProgress && progress === 100 && (
        <Animated.View style={[styles.completionBadge]}>
          <Icon as={Ionicons} name="checkmark-circle" size="sm" color="green.500" />
        </Animated.View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRight: {
    bottom: 16,
    right: 16,
  },
  bottomLeft: {
    bottom: 16,
    left: 16,
  },
  bottomCenter: {
    bottom: 16,
    left: '50%',
    transform: [{ translateX: -32 }],
  },
  progressRing: {
    position: 'absolute',
  },
  fab: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  progressBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  progressText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  completionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 2,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
});

export default EnhancedFAB;
