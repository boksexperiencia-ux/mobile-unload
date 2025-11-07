/**
 * ProgressRing Component
 *
 * Circular progress indicator with animated fill
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  percentage: number; // 0-100
  size?: number; // Diameter of the ring
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  children?: React.ReactNode;
  mode?: 'pro' | 'play';
  style?: ViewStyle;
  duration?: number; // Animation duration in ms
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = '#8B5CF6',
  backgroundColor = '#E5E7EB',
  showPercentage = true,
  children,
  mode = 'play',
  style,
  duration = 1000,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    // Animate progress
    Animated.timing(animatedValue, {
      toValue: percentage,
      duration,
      useNativeDriver: true,
    }).start();
  }, [percentage, duration]);

  // Calculate stroke dash offset for progress
  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const isPro = mode === 'pro';

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* SVG Ring */}
      <Svg width={size} height={size} style={styles.svg}>
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progress circle */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>

      {/* Center content */}
      <View style={styles.centerContent}>
        {children ? (
          children
        ) : showPercentage ? (
          <>
            <Text style={[styles.percentage, isPro ? styles.percentagePro : styles.percentagePlay]}>
              {Math.round(percentage)}%
            </Text>
          </>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    fontWeight: '700',
    color: '#1F2937',
  },
  percentagePro: {
    fontSize: 24,
  },
  percentagePlay: {
    fontSize: 28,
  },
});
