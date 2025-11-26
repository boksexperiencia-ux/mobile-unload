import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Select,
  Icon,
  Center,
  Spinner,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import { MEAL_ACHIEVEMENTS, type MealAchievementKey } from '../constants/gamification';
import { AchievementCard } from './AchievementCard';
import { AchievementUnlockModal } from './AchievementUnlockModal';

type FilterType = 'all' | 'locked' | 'unlocked';
type CategoryType = 'all' | 'cooking' | 'planning' | 'organization' | 'collecting' | 'quality' | 'variety' | 'health' | 'efficiency';

/**
 * Meal Achievements Screen
 * Displays all meal-related achievements with filtering
 */
export const MealAchievementsScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    getAchievementProgress,
    achievementModal,
    setAchievementModal,
    mealStats,
  } = useEnhancedMealGamification();

  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterCategory, setFilterCategory] = useState<CategoryType>('all');

  // Calculate achievement stats
  const achievementData = useMemo(() => {
    if (!mealStats) return [];

    return Object.entries(MEAL_ACHIEVEMENTS).map(([key, achievement]) => {
      const { progress, total, percentage, isUnlocked } = getAchievementProgress(
        key as MealAchievementKey
      );

      return {
        key,
        achievement,
        progress,
        total,
        percentage,
        isUnlocked,
      };
    });
  }, [mealStats, getAchievementProgress]);

  // Filter achievements
  const filteredAchievements = useMemo(() => {
    return achievementData.filter((item) => {
      // Filter by unlock status
      if (filterType === 'locked' && item.isUnlocked) return false;
      if (filterType === 'unlocked' && !item.isUnlocked) return false;

      // Filter by category
      if (filterCategory !== 'all' && item.achievement.category !== filterCategory) {
        return false;
      }

      return true;
    });
  }, [achievementData, filterType, filterCategory]);

  // Calculate stats
  const totalAchievements = achievementData.length;
  const unlockedCount = achievementData.filter((a) => a.isUnlocked).length;
  const totalXPFromAchievements = achievementData
    .filter((a) => a.isUnlocked)
    .reduce((sum, a) => sum + a.achievement.xpReward, 0);

  if (!mealStats) {
    return (
      <Center flex={1} bg="white">
        <Spinner size="lg" color="primary.500" />
        <Text mt={4} color="gray.500">
          {t('meals.progress.loadingAchievements')}
        </Text>
      </Center>
    );
  }

  return (
    <Box flex={1} bg="white">
      {/* Header Stats */}
      <Box bg="primary.500" px={4} pt={6} pb={4}>
        <VStack space={3}>
          <Text fontSize="2xl" fontWeight="bold" color="white">
            {t('meals.screens.mealAchievements')}
          </Text>
          <HStack space={4}>
            <VStack flex={1} bg="primary.600" borderRadius="lg" p={3}>
              <Text fontSize="xs" color="primary.100">
                {t('meals.achievements.unlocked')}
              </Text>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {unlockedCount}/{totalAchievements}
              </Text>
            </VStack>
            <VStack flex={1} bg="primary.600" borderRadius="lg" p={3}>
              <Text fontSize="xs" color="primary.100">
                {t('meals.achievements.totalXP')}
              </Text>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {totalXPFromAchievements}
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </Box>

      {/* Filters */}
      <Box px={4} py={3} bg="gray.50" borderBottomWidth={1} borderBottomColor="gray.200">
        <HStack space={3}>
          <Select
            flex={1}
            selectedValue={filterType}
            onValueChange={(value) => setFilterType(value as FilterType)}
            placeholder={t('meals.achievements.filterByStatus')}
            fontSize="sm"
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <Icon as={MaterialCommunityIcons} name="check" size="sm" />,
            }}
          >
            <Select.Item label={t('meals.all')} value="all" />
            <Select.Item label={t('meals.achievements.unlocked')} value="unlocked" />
            <Select.Item label={t('meals.achievements.locked')} value="locked" />
          </Select>

          <Select
            flex={1}
            selectedValue={filterCategory}
            onValueChange={(value) => setFilterCategory(value as CategoryType)}
            placeholder={t('meals.category')}
            fontSize="sm"
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <Icon as={MaterialCommunityIcons} name="check" size="sm" />,
            }}
          >
            <Select.Item label={t('meals.achievements.allCategories')} value="all" />
            <Select.Item label={t('meals.achievements.cooking')} value="cooking" />
            <Select.Item label={t('meals.achievements.planning')} value="planning" />
            <Select.Item label={t('meals.achievements.organization')} value="organization" />
            <Select.Item label={t('meals.achievements.collecting')} value="collecting" />
            <Select.Item label={t('meals.achievements.quality')} value="quality" />
            <Select.Item label={t('meals.achievements.variety')} value="variety" />
            <Select.Item label={t('meals.achievements.health')} value="health" />
            <Select.Item label={t('meals.achievements.efficiency')} value="efficiency" />
          </Select>
        </HStack>
      </Box>

      {/* Achievement List */}
      <ScrollView flex={1} px={4} py={4}>
        {filteredAchievements.length === 0 ? (
          <Center py={10}>
            <Icon
              as={MaterialCommunityIcons}
              name="trophy-outline"
              size="4xl"
              color="gray.300"
            />
            <Text mt={4} fontSize="md" color="gray.500" textAlign="center">
              {t('meals.achievements.noAchievementsFound')}
            </Text>
          </Center>
        ) : (
          <VStack space={0}>
            {filteredAchievements.map((item) => (
              <AchievementCard
                key={item.key}
                achievement={item.achievement}
                progress={item.progress}
                total={item.total}
                isUnlocked={item.isUnlocked ?? false}
              />
            ))}
          </VStack>
        )}
      </ScrollView>

      {/* Achievement Unlock Modal */}
      {achievementModal.achievement && (
        <AchievementUnlockModal
          isOpen={achievementModal.visible}
          onClose={() => setAchievementModal({ visible: false, achievement: null })}
          achievement={achievementModal.achievement}
        />
      )}
    </Box>
  );
};
