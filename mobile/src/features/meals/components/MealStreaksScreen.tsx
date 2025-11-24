import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Icon,
  Progress,
  Badge,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { STREAK_TYPES, MEAL_STREAK_MILESTONES, type StreakTypeKey } from '../constants/gamification';
import { StreakIndicator } from './StreakIndicator';

/**
 * Meal Streaks Screen
 * Displays all streak types and milestones
 */
export const MealStreaksScreen: React.FC = () => {
  const { t } = useTranslation();
  const { getStreakInfo, streaks } = useEnhancedMealGamification();

  // Get all streaks
  const allStreaks = Object.entries(STREAK_TYPES).map(([key, streakType]) => {
    const info = getStreakInfo(key as StreakTypeKey);
    return {
      key,
      ...streakType,
      ...info,
    };
  });

  // Find highest streak
  const highestStreak = allStreaks.reduce(
    (max, streak) => (streak.current > max ? streak.current : max),
    0
  );

  return (
    <Box flex={1} bg="white">
      {/* Header */}
      <Box bg="primary.500" px={4} pt={6} pb={4}>
        <VStack space={2}>
          <Text fontSize="2xl" fontWeight="bold" color="white">
            {t('meals.streaks.title')}
          </Text>
          <Text fontSize="sm" color="primary.100">
            {t('meals.streaks.maintainStreak')}
          </Text>
        </VStack>
      </Box>

      <ScrollView flex={1}>
        {/* Active Streaks */}
        <VStack space={4} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.competitions.active')} {t('meals.streaks.title')}
          </Text>

          {allStreaks.map((streak) => (
            <Box key={streak.key}>
              <StreakIndicator
                days={streak.current}
                longest={streak.longest}
                isActive={streak.isActive}
                freezesAvailable={streak.freezesAvailable}
              />
              <Box bg="gray.50" borderRadius="md" p={3} mt={2}>
                <HStack space={2} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name={streak.icon as any}
                    size="sm"
                    color="gray.600"
                  />
                  <VStack flex={1}>
                    <Text fontSize="sm" fontWeight="600" color="gray.700">
                      {streak.name}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      {streak.description}
                    </Text>
                  </VStack>
                  {streak.multiplier > 1 && (
                    <Badge
                      bg="yellow.500"
                      _text={{
                        color: 'white',
                        fontSize: 'xs',
                        fontWeight: 'bold',
                      }}
                      borderRadius="md"
                    >
                      {streak.multiplier}x XP
                    </Badge>
                  )}
                </HStack>
              </Box>
            </Box>
          ))}
        </VStack>

        <Divider my={2} />

        {/* Streak Milestones */}
        <VStack space={4} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.streaks.title')} {t('meals.achievements.progress')}
          </Text>

          <Text fontSize="sm" color="gray.600">
            Reach these milestones to unlock bonus XP and multipliers
          </Text>

          <VStack space={3}>
            {MEAL_STREAK_MILESTONES.map((milestone, index) => {
              const isAchieved = highestStreak >= milestone.days;

              return (
                <Box
                  key={index}
                  bg={isAchieved ? 'green.50' : 'gray.50'}
                  borderRadius="lg"
                  p={4}
                  borderWidth={2}
                  borderColor={isAchieved ? 'green.500' : 'gray.200'}
                >
                  <HStack justifyContent="space-between" alignItems="center" mb={2}>
                    <HStack space={2} alignItems="center" flex={1}>
                      <Icon
                        as={MaterialCommunityIcons}
                        name={isAchieved ? 'check-circle' : 'circle-outline'}
                        size="md"
                        color={isAchieved ? 'green.500' : 'gray.400'}
                      />
                      <VStack flex={1}>
                        <Text
                          fontSize="md"
                          fontWeight="bold"
                          color={isAchieved ? 'green.700' : 'gray.700'}
                        >
                          {milestone.name}
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          {milestone.days} consecutive {t('meals.streaks.day', { count: milestone.days })}
                        </Text>
                      </VStack>
                    </HStack>

                    <VStack alignItems="flex-end">
                      <HStack space={1} alignItems="center">
                        <Icon
                          as={MaterialCommunityIcons}
                          name="star"
                          size="xs"
                          color="yellow.500"
                        />
                        <Text fontSize="sm" fontWeight="bold" color="gray.700">
                          {t('meals.streaks.bonusXP')}: +{milestone.xpBonus}
                        </Text>
                      </HStack>
                      <Badge
                        bg="yellow.500"
                        _text={{
                          color: 'white',
                          fontSize: '2xs',
                          fontWeight: 'bold',
                        }}
                        borderRadius="sm"
                      >
                        {milestone.xpMultiplier}x Multiplier
                      </Badge>
                    </VStack>
                  </HStack>

                  {!isAchieved && highestStreak > 0 && (
                    <VStack space={1} mt={2}>
                      <HStack justifyContent="space-between">
                        <Text fontSize="xs" color="gray.500">
                          {t('meals.achievements.progress')}
                        </Text>
                        <Text fontSize="xs" color="gray.600" fontWeight="600">
                          {highestStreak}/{milestone.days}
                        </Text>
                      </HStack>
                      <Progress
                        value={(highestStreak / milestone.days) * 100}
                        bg="gray.200"
                        _filledTrack={{ bg: 'primary.500' }}
                        size="sm"
                      />
                    </VStack>
                  )}
                </Box>
              );
            })}
          </VStack>
        </VStack>

        {/* Tips */}
        <Box bg="blue.50" mx={4} mb={4} p={4} borderRadius="lg">
          <HStack space={2} alignItems="flex-start">
            <Icon
              as={MaterialCommunityIcons}
              name="information"
              size="md"
              color="blue.500"
            />
            <VStack flex={1} space={2}>
              <Text fontSize="sm" fontWeight="bold" color="blue.900">
                {t('meals.streaks.title')} Tips
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Plan at least one meal daily to maintain your streak
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Use streak freezes to protect your progress
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Higher streaks unlock XP multipliers
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Check in daily to keep your momentum going
              </Text>
            </VStack>
          </HStack>
        </Box>
      </ScrollView>
    </Box>
  );
};
