/**
 * Animated Stat Card
 * Display statistics with smooth count-up animations and trends
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Box, VStack, HStack, Text, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface AnimatedStatCardProps {
  /** Card title */
  title: string;
  /** Current value to display */
  value: number;
  /** Previous value for trend calculation */
  previousValue?: number;
  /** Color scheme for the card */
  color?: 'blue' | 'green' | 'purple' | 'amber' | 'red';
  /** Icon name */
  icon?: string;
  /** Value suffix (e.g., "XP", "pts") */
  suffix?: string;
  /** Value prefix (e.g., "$") */
  prefix?: string;
  /** Show trend indicator */
  showTrend?: boolean;
  /** Card size */
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_SCHEMES: Record<string, { gradient: [string, string]; lightBg: string; textColor: string }> = {
  blue: {
    gradient: ['#3b82f6', '#2563eb'],
    lightBg: '#eff6ff',
    textColor: '#1e40af',
  },
  green: {
    gradient: ['#10b981', '#059669'],
    lightBg: '#f0fdf4',
    textColor: '#065f46',
  },
  purple: {
    gradient: ['#8b5cf6', '#7c3aed'],
    lightBg: '#faf5ff',
    textColor: '#6b21a8',
  },
  amber: {
    gradient: ['#f59e0b', '#d97706'],
    lightBg: '#fffbeb',
    textColor: '#92400e',
  },
  red: {
    gradient: ['#ef4444', '#dc2626'],
    lightBg: '#fef2f2',
    textColor: '#991b1b',
  },
};

export const AnimatedStatCard: React.FC<AnimatedStatCardProps> = ({
  title,
  value,
  previousValue,
  color = 'blue',
  icon = 'stats-chart',
  suffix = '',
  prefix = '',
  showTrend = true,
  size = 'md',
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const scale = useSharedValue(0);
  const colorScheme = COLOR_SCHEMES[color];

  // Size configurations
  const sizeConfig = {
    sm: { padding: 12, titleSize: 'sm', valueSize: 'xl', iconSize: 20 },
    md: { padding: 16, titleSize: 'md', valueSize: '2xl', iconSize: 24 },
    lg: { padding: 20, titleSize: 'lg', valueSize: '3xl', iconSize: 28 },
  };

  const config = sizeConfig[size];

  // Calculate trend
  const trend = previousValue !== undefined ? value - previousValue : 0;
  const trendPercent = previousValue ? ((trend / previousValue) * 100).toFixed(1) : 0;

  // Entrance animation
  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 100,
    });
  }, []);

  // Count-up animation
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const stepValue = (value - displayValue) / steps;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayValue(value);
        clearInterval(interval);
      } else {
        setDisplayValue((prev) => prev + stepValue);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [value]);

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  // Trend icon and color
  const getTrendIcon = () => {
    if (trend > 0) return 'trending-up';
    if (trend < 0) return 'trending-down';
    return 'remove';
  };

  const getTrendColor = () => {
    if (trend > 0) return '#10b981';
    if (trend < 0) return '#ef4444';
    return '#6b7280';
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Box
        bg="white"
        borderRadius="xl"
        shadow={3}
        overflow="hidden"
      >
        {/* Gradient header */}
        <LinearGradient
          colors={colorScheme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { padding: config.padding }]}
        >
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text
                color="white"
                fontSize={config.titleSize}
                opacity={0.9}
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text
                color="white"
                fontSize={config.valueSize}
                fontWeight="bold"
                numberOfLines={1}
              >
                {prefix}
                {Math.round(displayValue).toLocaleString()}
                {suffix}
              </Text>
            </VStack>

            {/* Icon */}
            <Box
              bg="white"
              opacity={0.2}
              borderRadius="full"
              p={3}
            >
              <Icon
                as={Ionicons}
                name={icon}
                size={config.iconSize}
                color="white"
              />
            </Box>
          </HStack>
        </LinearGradient>

        {/* Trend section */}
        {showTrend && previousValue !== undefined && (
          <Box
            bg={colorScheme.lightBg}
            px={config.padding}
            py={2}
          >
            <HStack alignItems="center" space={1}>
              <Icon
                as={Ionicons}
                name={getTrendIcon()}
                size="sm"
                color={getTrendColor()}
              />
              <Text
                fontSize="xs"
                fontWeight="medium"
                color={getTrendColor()}
              >
                {trend > 0 ? '+' : ''}
                {Math.abs(trend).toLocaleString()}
              </Text>
              <Text
                fontSize="xs"
                color="gray.600"
              >
                ({trendPercent}% from last period)
              </Text>
            </HStack>
          </Box>
        )}
      </Box>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  header: {
    minHeight: 80,
  },
});

export default AnimatedStatCard;
