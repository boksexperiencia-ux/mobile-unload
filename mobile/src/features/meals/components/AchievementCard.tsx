import React from 'react';
import { Box, HStack, VStack, Text, Icon, Progress, Badge, Pressable } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { AchievementRarity } from '../constants/gamification';

interface AchievementCardProps {
  achievement: {
    id: string;
    name: string;
    description: string;
    icon: string;
    xpReward: number;
    rarity: AchievementRarity;
    category: string;
  };
  progress: number;
  total: number;
  isUnlocked: boolean;
  onPress?: () => void;
}

const RARITY_COLORS: Record<AchievementRarity, { bg: string; border: string; badge: string }> = {
  common: {
    bg: 'gray.100',
    border: 'gray.400',
    badge: 'gray.500',
  },
  rare: {
    bg: 'blue.50',
    border: 'blue.500',
    badge: 'blue.600',
  },
  epic: {
    bg: 'purple.50',
    border: 'purple.500',
    badge: 'purple.600',
  },
  legendary: {
    bg: 'orange.50',
    border: 'orange.500',
    badge: 'orange.600',
  },
};

/**
 * Achievement Card Component
 * Displays a single achievement with progress and unlock state
 */
export const AchievementCard: React.FC<AchievementCardProps> = ({
  achievement,
  progress,
  total,
  isUnlocked,
  onPress,
}) => {
  const { t } = useTranslation();
  const rarityColors = RARITY_COLORS[achievement.rarity];
  const percentage = Math.min((progress / total) * 100, 100);

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      {({ isPressed }) => (
        <Box
          bg={isUnlocked ? rarityColors.bg : 'gray.50'}
          borderWidth={2}
          borderColor={isUnlocked ? rarityColors.border : 'gray.300'}
          borderRadius="lg"
          p={4}
          mb={3}
          opacity={isUnlocked ? 1 : 0.6}
          shadow={isUnlocked ? 3 : 1}
          style={{ transform: [{ scale: isPressed ? 0.98 : 1 }] }}
        >
          <HStack space={4} alignItems="center">
            {/* Icon */}
            <Box
              bg={isUnlocked ? 'white' : 'gray.200'}
              borderRadius="full"
              p={3}
              borderWidth={2}
              borderColor={isUnlocked ? rarityColors.border : 'gray.300'}
            >
              <Icon
                as={MaterialCommunityIcons}
                name={isUnlocked ? (achievement.icon as any) : 'lock'}
                size="xl"
                color={isUnlocked ? rarityColors.badge : 'gray.500'}
              />
            </Box>

            {/* Content */}
            <VStack flex={1} space={2}>
              {/* Title and Rarity */}
              <HStack justifyContent="space-between" alignItems="center">
                <Text
                  fontSize="md"
                  fontWeight="bold"
                  color={isUnlocked ? 'gray.800' : 'gray.500'}
                  flex={1}
                >
                  {achievement.name}
                </Text>
                <Badge
                  bg={rarityColors.badge}
                  _text={{
                    color: 'white',
                    fontSize: 'xs',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                  }}
                  borderRadius="md"
                >
                  {achievement.rarity}
                </Badge>
              </HStack>

              {/* Description */}
              <Text
                fontSize="sm"
                color={isUnlocked ? 'gray.600' : 'gray.400'}
                numberOfLines={2}
              >
                {achievement.description}
              </Text>

              {/* Progress or XP */}
              {isUnlocked ? (
                <HStack space={2} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="check-circle"
                    size="sm"
                    color="green.500"
                  />
                  <Text fontSize="sm" color="green.600" fontWeight="600">
                    {t('meals.achievements.unlocked')} • +{achievement.xpReward} XP
                  </Text>
                </HStack>
              ) : (
                <VStack space={1}>
                  <HStack justifyContent="space-between" alignItems="center">
                    <Text fontSize="xs" color="gray.500">
                      {t('meals.achievements.progress')}
                    </Text>
                    <Text fontSize="xs" color="gray.600" fontWeight="600">
                      {progress}/{total}
                    </Text>
                  </HStack>
                  <Progress
                    value={percentage}
                    bg="gray.200"
                    _filledTrack={{
                      bg: rarityColors.border,
                    }}
                    size="sm"
                  />
                </VStack>
              )}
            </VStack>
          </HStack>
        </Box>
      )}
    </Pressable>
  );
};
