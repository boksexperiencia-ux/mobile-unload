import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Icon,
  Select,
  Divider,
  Badge,
  Pressable,
  Center,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/store';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { SimpleBarChart } from './SimpleBarChart';
import { SimplePieChart } from './SimplePieChart';
import { StreakIndicator } from './StreakIndicator';

type PeriodType = 'week' | 'month' | 'year';

/**
 * Meal Progress Dashboard
 * Comprehensive statistics and visualizations for meal planning progress
 */
export const MealProgressDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<PeriodType>('month');
  const { mealStats, getStreakInfo, streaks } = useEnhancedMealGamification();
  const currentUserId = useAppSelector((state) => state.auth?.user?.id);

  // Mock data for charts (in production, this would come from API/stats calculation)
  const mealsByDayOfWeek = useMemo(() => {
    return [
      { label: 'Mon', value: 12, color: 'primary.500' },
      { label: 'Tue', value: 15, color: 'primary.500' },
      { label: 'Wed', value: 10, color: 'primary.500' },
      { label: 'Thu', value: 18, color: 'primary.500' },
      { label: 'Fri', value: 14, color: 'primary.500' },
      { label: 'Sat', value: 8, color: 'primary.500' },
      { label: 'Sun', value: 6, color: 'primary.500' },
    ];
  }, [period]);

  const cuisineDistribution = useMemo(() => {
    return [
      { label: 'Italian', value: 25, color: 'red.500' },
      { label: 'Mexican', value: 20, color: 'green.500' },
      { label: 'Asian', value: 18, color: 'orange.500' },
      { label: 'American', value: 15, color: 'blue.500' },
      { label: 'Other', value: 22, color: 'purple.500' },
    ];
  }, [period]);

  const mealTypeDistribution = useMemo(() => {
    return [
      { label: 'Breakfast', value: 28, color: 'yellow.500' },
      { label: 'Lunch', value: 35, color: 'green.500' },
      { label: 'Dinner', value: 30, color: 'purple.500' },
      { label: 'Snacks', value: 7, color: 'orange.500' },
    ];
  }, [period]);

  const dailyStreakInfo = getStreakInfo('DAILY_PREP');

  // Calculate key metrics
  const mealsPlanned = mealStats?.mealPlansCreated || 0;
  const mealsCooked = mealStats?.mealsCooked || 0;
  const completionRate = mealsPlanned > 0 ? Math.round((mealsCooked / mealsPlanned) * 100) : 0;
  const totalXP = mealStats?.totalXPFromMeals || 0;
  const achievementsUnlocked = mealStats?.mealAchievementsUnlocked || 0;

  // Comparison with previous period (mock data)
  const comparisonData = {
    mealsPlanned: 15,
    mealsCooked: 20,
    completionRate: 5,
    xpEarned: 25,
  };

  return (
    <Box flex={1} bg="white">
      {/* Header */}
      <Box bg="primary.500" px={4} pt={6} pb={4}>
        <VStack space={3}>
          <Text fontSize="2xl" fontWeight="bold" color="white">
            {t('meals.progress.title')}
          </Text>
          <HStack space={3} alignItems="center">
            <Text fontSize="sm" color="primary.100">
              {t('meals.progress.period')}:
            </Text>
            <Select
              flex={1}
              selectedValue={period}
              onValueChange={(value) => setPeriod(value as PeriodType)}
              bg="primary.600"
              color="white"
              borderWidth={0}
              fontSize="sm"
              _selectedItem={{
                bg: 'primary.700',
              }}
            >
              <Select.Item label={t('meals.progress.thisWeek')} value="week" />
              <Select.Item label={t('meals.progress.thisMonth')} value="month" />
              <Select.Item label={t('meals.progress.thisYear')} value="year" />
            </Select>
          </HStack>
        </VStack>
      </Box>

      <ScrollView flex={1}>
        {/* Key Metrics */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.keyMetrics')}
          </Text>

          <HStack space={3}>
            <Box flex={1} bg="blue.50" borderRadius="lg" p={4}>
              <Icon
                as={MaterialCommunityIcons}
                name="calendar-check"
                size="md"
                color="blue.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="blue.800">
                {mealsPlanned}
              </Text>
              <Text fontSize="xs" color="blue.600">
                {t('meals.progress.mealsPlanned')}
              </Text>
              {comparisonData.mealsPlanned > 0 && (
                <HStack space={1} mt={1} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="trending-up"
                    size="xs"
                    color="green.600"
                  />
                  <Text fontSize="xs" color="green.600" fontWeight="600">
                    +{comparisonData.mealsPlanned}%
                  </Text>
                </HStack>
              )}
            </Box>

            <Box flex={1} bg="green.50" borderRadius="lg" p={4}>
              <Icon
                as={MaterialCommunityIcons}
                name="chef-hat"
                size="md"
                color="green.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="green.800">
                {mealsCooked}
              </Text>
              <Text fontSize="xs" color="green.600">
                {t('meals.progress.mealsCooked')}
              </Text>
              {comparisonData.mealsCooked > 0 && (
                <HStack space={1} mt={1} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="trending-up"
                    size="xs"
                    color="green.600"
                  />
                  <Text fontSize="xs" color="green.600" fontWeight="600">
                    +{comparisonData.mealsCooked}%
                  </Text>
                </HStack>
              )}
            </Box>
          </HStack>

          <HStack space={3}>
            <Box flex={1} bg="purple.50" borderRadius="lg" p={4}>
              <Icon
                as={MaterialCommunityIcons}
                name="check-circle"
                size="md"
                color="purple.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="purple.800">
                {completionRate}%
              </Text>
              <Text fontSize="xs" color="purple.600">
                {t('meals.progress.completionRate')}
              </Text>
            </Box>

            <Box flex={1} bg="orange.50" borderRadius="lg" p={4}>
              <Icon
                as={MaterialCommunityIcons}
                name="star"
                size="md"
                color="orange.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="orange.800">
                {totalXP}
              </Text>
              <Text fontSize="xs" color="orange.600">
                {t('meals.progress.xpEarned')}
              </Text>
              {comparisonData.xpEarned > 0 && (
                <HStack space={1} mt={1} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="trending-up"
                    size="xs"
                    color="green.600"
                  />
                  <Text fontSize="xs" color="green.600" fontWeight="600">
                    +{comparisonData.xpEarned}%
                  </Text>
                </HStack>
              )}
            </Box>
          </HStack>
        </VStack>

        <Divider />

        {/* Current Streak */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.currentStreak')}
          </Text>
          <StreakIndicator
            days={dailyStreakInfo.current}
            longest={dailyStreakInfo.longest}
            isActive={dailyStreakInfo.isActive}
            freezesAvailable={dailyStreakInfo.freezesAvailable}
            compact={false}
          />
        </VStack>

        <Divider />

        {/* Meals by Day of Week */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.mealsByDayOfWeek')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('meals.progress.cookingActivity')}
          </Text>
          <SimpleBarChart data={mealsByDayOfWeek} height={180} />
        </VStack>

        <Divider />

        {/* Cuisine Distribution */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.favoriteCuisines')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('meals.progress.whatYouveBeenCooking')}
          </Text>
          <SimplePieChart data={cuisineDistribution} />
        </VStack>

        <Divider />

        {/* Meal Type Distribution */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.mealTypes')}
          </Text>
          <SimplePieChart data={mealTypeDistribution} />
        </VStack>

        <Divider />

        {/* Achievements Summary */}
        <VStack space={3} px={4} py={4}>
          <Text fontSize="lg" fontWeight="bold" color="gray.800">
            {t('meals.progress.achievementsSummary')}
          </Text>
          <HStack space={3}>
            <Box flex={1} bg="yellow.50" borderRadius="lg" p={4} alignItems="center">
              <Icon
                as={MaterialCommunityIcons}
                name="trophy"
                size="lg"
                color="yellow.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="yellow.800">
                {achievementsUnlocked}
              </Text>
              <Text fontSize="xs" color="yellow.600" textAlign="center">
                {t('meals.achievements.unlocked')}
              </Text>
            </Box>

            <Box flex={1} bg="gray.50" borderRadius="lg" p={4} alignItems="center">
              <Icon
                as={MaterialCommunityIcons}
                name="lock-open"
                size="lg"
                color="gray.600"
                mb={2}
              />
              <Text fontSize="2xl" fontWeight="bold" color="gray.800">
                {12 - achievementsUnlocked}
              </Text>
              <Text fontSize="xs" color="gray.600" textAlign="center">
                {t('meals.progress.toUnlock')}
              </Text>
            </Box>
          </HStack>
        </VStack>

        {/* Insights */}
        <Box bg="blue.50" mx={4} mb={4} p={4} borderRadius="lg">
          <HStack space={2} alignItems="flex-start">
            <Icon
              as={MaterialCommunityIcons}
              name="lightbulb"
              size="md"
              color="blue.600"
            />
            <VStack flex={1} space={2}>
              <Text fontSize="sm" fontWeight="bold" color="blue.900">
                {t('meals.progress.insights')}
              </Text>
              <Text fontSize="xs" color="blue.700">
                • You cook most on Thursdays - keep it up!
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Your completion rate is {completionRate >= 75 ? t('meals.progress.excellent') : 'good'}!
              </Text>
              <Text fontSize="xs" color="blue.700">
                • Try new cuisines to unlock more achievements
              </Text>
            </VStack>
          </HStack>
        </Box>
      </ScrollView>
    </Box>
  );
};
