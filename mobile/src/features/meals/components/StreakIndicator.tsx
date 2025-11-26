import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { Box, HStack, VStack, Text, Icon, Pressable } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface StreakIndicatorProps {
  days: number;
  longest: number;
  isActive: boolean;
  freezesAvailable?: number;
  onPress?: () => void;
  compact?: boolean;
}

/**
 * Streak Indicator Component
 * Shows current streak with animated fire icon
 */
export const StreakIndicator: React.FC<StreakIndicatorProps> = ({
  days,
  longest,
  isActive,
  freezesAvailable = 0,
  onPress,
  compact = false,
}) => {
  const { t } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive && days > 0) {
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    }

    return () => {
      scaleAnim.stopAnimation();
      glowAnim.stopAnimation();
    };
  }, [isActive, days]);

  const getStreakColor = () => {
    if (!isActive || days === 0) return 'gray.400';
    if (days >= 100) return 'purple.500';
    if (days >= 30) return 'orange.500';
    if (days >= 7) return 'red.500';
    return 'yellow.500';
  };

  const streakColor = getStreakColor();

  if (compact) {
    return (
      <Pressable onPress={onPress}>
        <HStack space={2} alignItems="center" bg="white" borderRadius="full" px={3} py={2} shadow={2}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Icon
              as={MaterialCommunityIcons}
              name={isActive && days > 0 ? 'fire' : 'fire-off'}
              size="md"
              color={streakColor}
            />
          </Animated.View>
          <Text fontSize="md" fontWeight="bold" color="gray.800">
            {days}
          </Text>
          {freezesAvailable > 0 && (
            <Icon
              as={MaterialCommunityIcons}
              name="shield-check"
              size="xs"
              color="blue.500"
            />
          )}
        </HStack>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onPress}>
      {({ isPressed }) => (
        <Box
          bg="white"
          borderRadius="lg"
          p={4}
          shadow={3}
          borderWidth={2}
          borderColor={isActive && days > 0 ? `${streakColor}` : 'gray.200'}
          style={{ transform: [{ scale: isPressed ? 0.98 : 1 }] }}
        >
          <VStack space={3}>
            {/* Header */}
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={2} alignItems="center">
                <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name={isActive && days > 0 ? 'fire' : 'fire-off'}
                    size="2xl"
                    color={streakColor}
                  />
                </Animated.View>
                <VStack>
                  <Text fontSize="xs" color="gray.500" fontWeight="500">
                    {t('meals.streaks.currentStreak')}
                  </Text>
                  <HStack space={1} alignItems="baseline">
                    <Text fontSize="3xl" fontWeight="bold" color="gray.800">
                      {days}
                    </Text>
                    <Text fontSize="md" color="gray.600">
                      {t('meals.streaks.day', { count: days })}
                    </Text>
                  </HStack>
                </VStack>
              </HStack>

              {/* Longest Streak */}
              <VStack alignItems="flex-end">
                <Text fontSize="xs" color="gray.500">
                  {t('meals.streaks.longestStreak')}
                </Text>
                <HStack space={1} alignItems="baseline">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="trophy-variant"
                    size="xs"
                    color="yellow.600"
                  />
                  <Text fontSize="lg" fontWeight="bold" color="gray.700">
                    {longest}
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            {/* Status */}
            {isActive && days > 0 ? (
              <HStack space={2} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="check-circle"
                  size="sm"
                  color="green.500"
                />
                <Text fontSize="sm" color="green.600" fontWeight="500">
                  {t('meals.streaks.maintainStreak')}
                </Text>
              </HStack>
            ) : (
              <HStack space={2} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="alert-circle"
                  size="sm"
                  color="orange.500"
                />
                <Text fontSize="sm" color="orange.600" fontWeight="500">
                  Start a new streak today
                </Text>
              </HStack>
            )}

            {/* Streak Freeze */}
            {freezesAvailable > 0 && (
              <HStack
                bg="blue.50"
                borderRadius="md"
                px={3}
                py={2}
                space={2}
                alignItems="center"
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name="shield-check"
                  size="sm"
                  color="blue.500"
                />
                <Text fontSize="xs" color="blue.700" fontWeight="500">
                  {freezesAvailable} {t('meals.streaks.freezesAvailable')}
                </Text>
              </HStack>
            )}
          </VStack>
        </Box>
      )}
    </Pressable>
  );
};
