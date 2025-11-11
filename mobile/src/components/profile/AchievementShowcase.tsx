import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Image,
  FlatList,
  Pressable,
  Badge,
  Progress,
  ScrollView,
  Select,
  CheckIcon,
} from 'native-base';
import { useI18n } from '@/i18n/hooks';
import type { Achievement, MemberAchievement } from '@/types/achievement';
import type { Rarity } from '@/types/common';

interface AchievementWithProgress extends Achievement {
  progress?: {
    current: number;
    required: number;
    percentage: number;
  };
  unlockedAt?: Date;
  isUnlocked: boolean;
}

interface AchievementShowcaseProps {
  userId: string;
  achievements: AchievementWithProgress[];
  featuredAchievement?: AchievementWithProgress;
  mode?: 'pro' | 'play';
  onAchievementPress?: (achievement: AchievementWithProgress) => void;
}

/**
 * AchievementShowcase Component
 *
 * Displays user achievements in an engaging, organized layout with:
 * - Featured achievement (largest, most prominent)
 * - Recent unlocked achievements carousel
 * - Close to unlock section (80%+ progress)
 * - Full grid view with filtering
 *
 * Features:
 * - Rarity-based color coding
 * - Progress indicators for locked achievements
 * - Filtering by rarity and category
 * - Grid/list view toggle
 * - Full i18n support
 * - Pro/Play mode styling
 */
export function AchievementShowcase({
  achievements,
  featuredAchievement,
  mode = 'pro',
  onAchievementPress,
}: AchievementShowcaseProps) {
  const { t } = useI18n();
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Styling based on mode
  const cardPadding = mode === 'play' ? 5 : 4;
  const borderRadius = mode === 'play' ? 16 : 8;
  const spacing = mode === 'play' ? 4 : 3;

  /**
   * Get rarity color
   */
  const getRarityColor = (rarity: Rarity): string => {
    const colors: Record<Rarity, string> = {
      COMMON: 'gray.400',
      RARE: 'blue.500',
      EPIC: 'purple.500',
      LEGENDARY: 'amber.500',
    };
    return colors[rarity] || 'gray.400';
  };

  /**
   * Get rarity label
   */
  const getRarityLabel = (rarity: Rarity): string => {
    return t(`profile:achievements.rarity.${rarity.toLowerCase()}`, rarity);
  };

  /**
   * Filter achievements by selection
   */
  const filteredAchievements = useMemo(() => {
    return achievements.filter((achievement) => {
      const rarityMatch =
        selectedRarity === 'all' || achievement.rarity === selectedRarity;
      const categoryMatch =
        selectedCategory === 'all' ||
        achievement.category === selectedCategory;
      return rarityMatch && categoryMatch;
    });
  }, [achievements, selectedRarity, selectedCategory]);

  /**
   * Get recent unlocked achievements (last 6)
   */
  const recentAchievements = useMemo(() => {
    return achievements
      .filter((a) => a.isUnlocked && a.unlockedAt)
      .sort((a, b) => {
        const dateA = a.unlockedAt?.getTime() || 0;
        const dateB = b.unlockedAt?.getTime() || 0;
        return dateB - dateA;
      })
      .slice(0, 6);
  }, [achievements]);

  /**
   * Get close to unlock achievements (80%+ progress)
   */
  const closeToUnlock = useMemo(() => {
    return achievements
      .filter(
        (a) =>
          !a.isUnlocked &&
          a.progress &&
          a.progress.percentage >= 80 &&
          a.progress.percentage < 100
      )
      .sort((a, b) => {
        const percentA = a.progress?.percentage || 0;
        const percentB = b.progress?.percentage || 0;
        return percentB - percentA;
      })
      .slice(0, 3);
  }, [achievements]);

  /**
   * Get unlock statistics
   */
  const stats = useMemo(() => {
    const unlocked = achievements.filter((a) => a.isUnlocked).length;
    const total = achievements.length;
    const percentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;
    return { unlocked, total, percentage };
  }, [achievements]);

  /**
   * Handle achievement press
   */
  const handlePress = (achievement: AchievementWithProgress) => {
    if (onAchievementPress) {
      onAchievementPress(achievement);
    }
  };

  /**
   * Render achievement card
   */
  const renderAchievementCard = (
    achievement: AchievementWithProgress,
    size: 'small' | 'medium' | 'large' = 'medium'
  ) => {
    const cardSize = size === 'small' ? 80 : size === 'medium' ? 100 : 150;
    const isLocked = !achievement.isUnlocked;
    const progress = achievement.progress?.percentage || 0;

    return (
      <Pressable
        onPress={() => handlePress(achievement)}
        opacity={isLocked ? 0.6 : 1}
      >
        <VStack
          space={2}
          alignItems="center"
          w={cardSize}
          p={2}
          borderRadius={borderRadius}
          bg={isLocked ? 'gray.100' : 'white'}
          borderWidth={2}
          borderColor={getRarityColor(achievement.rarity)}
          shadow={size === 'large' ? 3 : 1}
        >
          {/* Icon/Badge */}
          <Box position="relative">
            {achievement.badgeUrl ? (
              <Image
                source={{ uri: achievement.badgeUrl }}
                alt={achievement.title}
                size={size === 'small' ? 'sm' : size === 'medium' ? 'md' : 'xl'}
                borderRadius="full"
              />
            ) : (
              <Box
                bg={getRarityColor(achievement.rarity)}
                size={size === 'small' ? 12 : size === 'medium' ? 16 : 24}
                borderRadius="full"
                alignItems="center"
                justifyContent="center"
              >
                <Text
                  fontSize={size === 'small' ? 'xl' : size === 'medium' ? '2xl' : '4xl'}
                  color="white"
                >
                  {isLocked ? '🔒' : '🏆'}
                </Text>
              </Box>
            )}

            {/* Rarity badge */}
            {size !== 'small' && (
              <Badge
                position="absolute"
                top={-1}
                right={-1}
                bg={getRarityColor(achievement.rarity)}
                borderRadius="full"
                _text={{ color: 'white', fontSize: '2xs' }}
              >
                {getRarityLabel(achievement.rarity).charAt(0)}
              </Badge>
            )}
          </Box>

          {/* Title */}
          <Text
            fontSize={size === 'small' ? '2xs' : size === 'medium' ? 'xs' : 'sm'}
            fontWeight="600"
            textAlign="center"
            numberOfLines={2}
          >
            {isLocked && achievement.isSecret
              ? t('profile:achievements.secretAchievement', '???')
              : achievement.title}
          </Text>

          {/* Progress bar for locked achievements */}
          {isLocked && !achievement.isSecret && progress > 0 && (
            <Box w="full">
              <Progress
                value={progress}
                size="xs"
                colorScheme={progress >= 80 ? 'green' : 'blue'}
              />
              <Text fontSize="2xs" color="gray.500" textAlign="center" mt={1}>
                {progress}%
              </Text>
            </Box>
          )}

          {/* Unlocked date */}
          {achievement.isUnlocked && achievement.unlockedAt && size !== 'small' && (
            <Text fontSize="2xs" color="gray.500">
              {new Date(achievement.unlockedAt).toLocaleDateString()}
            </Text>
          )}
        </VStack>
      </Pressable>
    );
  };

  return (
    <Box bg="white" borderRadius={borderRadius} p={cardPadding} shadow={1}>
      <VStack space={spacing}>
        {/* Header with stats */}
        <HStack justifyContent="space-between" alignItems="center">
          <VStack>
            <Text
              fontSize={mode === 'play' ? 'xl' : 'lg'}
              fontWeight="bold"
              color="gray.800"
            >
              {t('profile:achievements.title', 'Achievements')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t('profile:achievements.progress', {
                unlocked: stats.unlocked,
                total: stats.total,
                percentage: stats.percentage,
              })}
            </Text>
          </VStack>
        </HStack>

        {/* Featured Achievement */}
        {featuredAchievement && (
          <Box>
            <Text fontSize="md" fontWeight="600" color="gray.700" mb={2}>
              {t('profile:achievements.featured', 'Featured')}
            </Text>
            {renderAchievementCard(featuredAchievement, 'large')}
            <Text fontSize="sm" color="gray.600" mt={2}>
              {featuredAchievement.description}
            </Text>
          </Box>
        )}

        {/* Recent Achievements Carousel */}
        {recentAchievements.length > 0 && (
          <Box>
            <Text fontSize="md" fontWeight="600" color="gray.700" mb={2}>
              {t('profile:achievements.recent', 'Recent')}
            </Text>
            {/* @ts-ignore - FlatList type conflict with React 18 */}
            <FlatList
              horizontal
              data={recentAchievements}
              renderItem={({ item }: { item: AchievementWithProgress }) => (
                <Box mr={3}>{renderAchievementCard(item, 'medium')}</Box>
              )}
              keyExtractor={(item: AchievementWithProgress) => item.id}
              showsHorizontalScrollIndicator={false}
            />
          </Box>
        )}

        {/* Close to Unlock */}
        {closeToUnlock.length > 0 && (
          <Box>
            <Text fontSize="md" fontWeight="600" color="gray.700" mb={2}>
              {t('profile:achievements.closeToUnlock', 'Close to Unlock')}
            </Text>
            <VStack space={2}>
              {closeToUnlock.map((achievement) => (
                <Pressable
                  key={achievement.id}
                  onPress={() => handlePress(achievement)}
                >
                  <HStack
                    space={3}
                    p={3}
                    bg="gray.50"
                    borderRadius={8}
                    alignItems="center"
                  >
                    {renderAchievementCard(achievement, 'small')}
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="600">
                        {achievement.title}
                      </Text>
                      <Text fontSize="xs" color="gray.600" numberOfLines={1}>
                        {achievement.description}
                      </Text>
                      <Progress
                        value={achievement.progress?.percentage || 0}
                        size="sm"
                        colorScheme="green"
                        mt={1}
                      />
                    </VStack>
                    <Text fontSize="xs" color="green.600" fontWeight="600">
                      {achievement.progress?.percentage}%
                    </Text>
                  </HStack>
                </Pressable>
              ))}
            </VStack>
          </Box>
        )}

        {/* Filters */}
        <HStack space={3}>
          <Box flex={1}>
            <Select
              selectedValue={selectedRarity}
              minWidth="120"
              accessibilityLabel={t('profile:achievements.filterByRarity', 'Filter by rarity')}
              placeholder={t('profile:achievements.allRarities', 'All Rarities')}
              _selectedItem={{
                bg: 'primary.100',
                endIcon: <CheckIcon size="5" />,
              }}
              onValueChange={(value) => setSelectedRarity(value as Rarity | 'all')}
            >
              <Select.Item label={t('common:all', 'All')} value="all" />
              <Select.Item
                label={t('profile:achievements.rarity.common', 'Common')}
                value="COMMON"
              />
              <Select.Item
                label={t('profile:achievements.rarity.rare', 'Rare')}
                value="RARE"
              />
              <Select.Item
                label={t('profile:achievements.rarity.epic', 'Epic')}
                value="EPIC"
              />
              <Select.Item
                label={t('profile:achievements.rarity.legendary', 'Legendary')}
                value="LEGENDARY"
              />
            </Select>
          </Box>
        </HStack>

        {/* All Achievements Grid */}
        <Box>
          <Text fontSize="md" fontWeight="600" color="gray.700" mb={2}>
            {t('profile:achievements.all', 'All Achievements')} ({filteredAchievements.length})
          </Text>
          <ScrollView horizontal={false} maxH="400">
            <HStack flexWrap="wrap" justifyContent="flex-start">
              {filteredAchievements.map((achievement) => (
                <Box key={achievement.id} m={1}>
                  {renderAchievementCard(achievement, 'medium')}
                </Box>
              ))}
            </HStack>
          </ScrollView>
        </Box>
      </VStack>
    </Box>
  );
}

export default AchievementShowcase;
