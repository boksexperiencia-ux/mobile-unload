import React, { useState } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Badge,
  Heading,
  Progress,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSelector } from '@/store/hooks';
import type { Achievement } from '@/features/missions/types';
import { useI18n } from '@/i18n/hooks';

const categoryColors: Record<string, string[]> = {
  missions: ['#8B5CF6', '#EC4899'],
  social: ['#3B82F6', '#06B6D4'],
  streak: ['#F59E0B', '#EF4444'],
  special: ['#10B981', '#3B82F6'],
  default: ['#6B7280', '#9CA3AF'],
};

const rarityColors: Record<string, string> = {
  common: '#10B981',
  rare: '#3B82F6',
  epic: '#8B5CF6',
  legendary: '#F59E0B',
};

const categoryEmojis: Record<string, string> = {
  missions: '⚔️',
  social: '👥',
  streak: '🔥',
  special: '⭐',
  learning: '📚',
  health: '❤️',
  family: '👨‍👩‍👧‍👦',
  creative: '🎨',
  default: '🏆',
};

export default function AchievementsScreen() {
  const missions = useAppSelector((state: any) => state.missions?.achievements || []);
  const currentUser = useAppSelector((state: any) => state.family?.members?.[0]);
  const { t } = useI18n();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Create mock achievements if none exist in Redux
  const achievements: Achievement[] = missions.length > 0 ? missions : [
    {
      id: 'ach1',
      title: 'First Steps',
      description: 'Complete your first mission',
      icon: '🎯',
      category: 'missions',
      requirements: [{ type: 'missions_completed', target: 1 }],
      reward: { xp: 50, tickets: 10 },
      progress: 1,
      maxProgress: 1,
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'ach2',
      title: 'Team Player',
      description: 'Complete 5 collaborative missions',
      icon: '👥',
      category: 'social',
      requirements: [{ type: 'missions_completed', target: 5 }],
      reward: { xp: 100, tickets: 25 },
      progress: 3,
      maxProgress: 5,
    },
    {
      id: 'ach3',
      title: 'Streak Master',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      category: 'streak',
      requirements: [{ type: 'streak_days', target: 7 }],
      reward: { xp: 150, tickets: 40, badge: 'Streak Master' },
      progress: currentUser?.stats?.streak_days || 0,
      maxProgress: 7,
    },
    {
      id: 'ach4',
      title: 'Knowledge Seeker',
      description: 'Complete 10 learning missions',
      icon: '📚',
      category: 'learning',
      requirements: [{ type: 'category_mastery', target: 10, category: 'learning' }],
      reward: { xp: 200, tickets: 50 },
      progress: 4,
      maxProgress: 10,
    },
    {
      id: 'ach5',
      title: 'Health Champion',
      description: 'Complete 15 health missions',
      icon: '💪',
      category: 'health',
      requirements: [{ type: 'category_mastery', target: 15, category: 'health' }],
      reward: { xp: 250, tickets: 60 },
      progress: 0,
      maxProgress: 15,
    },
    {
      id: 'ach6',
      title: 'Family Hero',
      description: 'Reach Level 10',
      icon: '👑',
      category: 'special',
      requirements: [{ type: 'xp_earned', target: 1000 }],
      reward: { xp: 500, tickets: 100, badge: 'Family Hero' },
      progress: currentUser?.stats?.xp || 0,
      maxProgress: 1000,
    },
  ];

  const categories = ['all', ...Array.from(new Set(achievements.map(a => a.category)))];

  const filteredAchievements = selectedCategory === 'all'
    ? achievements
    : achievements.filter(a => a.category === selectedCategory);

  const unlockedCount = achievements.filter(a => a.unlockedAt).length;
  const totalCount = achievements.length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
      <LinearGradient
        colors={['#8B5CF6', '#EC4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 16, paddingVertical: 20 }}
      >
        <VStack space={3}>
          <Heading size="xl" color="white">
            {t('achievements:achievementsScreen.title', 'Achievements 🏆')}
          </Heading>
          <Text color="white" opacity={0.9} fontSize="sm">
            {t('achievements:achievementsScreen.subtitle', 'Unlock badges and earn rewards!')}
          </Text>

          {/* Progress Stats */}
          <HStack
            space={4}
            bg="rgba(255, 255, 255, 0.2)"
            p={4}
            borderRadius="2xl"
            borderWidth={1}
            borderColor="rgba(255, 255, 255, 0.3)"
          >
            <VStack flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {unlockedCount}
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('achievements:achievementsScreen.unlocked', 'Unlocked')}
              </Text>
            </VStack>
            <VStack flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {totalCount}
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('achievements:achievementsScreen.total', 'Total')}
              </Text>
            </VStack>
            <VStack flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {Math.round((unlockedCount / totalCount) * 100)}%
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('achievements:achievementsScreen.complete', 'Complete')}
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </LinearGradient>

      <ScrollView flex={1} px={4} showsVerticalScrollIndicator={false}>
        <VStack space={6} py={6}>
          {/* Category Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space={3} px={1}>
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                const emoji = category === 'all' ? '🌟' : (categoryEmojis[category] || categoryEmojis.default);

                return (
                  <Box
                    key={category}
                    bg={isSelected ? 'magical.purple' : 'white'}
                    px={4}
                    py={2}
                    borderRadius="2xl"
                    borderWidth={1}
                    borderColor={isSelected ? 'magical.purple' : 'gray.200'}
                    onTouchEnd={() => setSelectedCategory(category)}
                  >
                    <HStack space={2} alignItems="center">
                      <Text fontSize="md">{emoji}</Text>
                      <Text
                        fontSize="sm"
                        fontWeight="medium"
                        color={isSelected ? 'white' : 'gray.700'}
                        textTransform="capitalize"
                      >
                        {category}
                      </Text>
                    </HStack>
                  </Box>
                );
              })}
            </HStack>
          </ScrollView>

          {/* Achievements Grid */}
          <VStack space={4}>
            {filteredAchievements.map((achievement) => {
              const isUnlocked = !!achievement.unlockedAt;
              const progressPercentage = (achievement.progress / achievement.maxProgress) * 100;
              const colors = categoryColors[achievement.category] || categoryColors.default;

              return (
                <Box
                  key={achievement.id}
                  bg="white"
                  borderRadius="3xl"
                  shadow={8}
                  overflow="hidden"
                  opacity={isUnlocked ? 1 : 0.8}
                  borderWidth={isUnlocked ? 2 : 1}
                  borderColor={isUnlocked ? colors[0] : 'gray.100'}
                >
                  {/* Category Gradient Background */}
                  {isUnlocked && (
                    <LinearGradient
                      colors={[colors[0], colors[1], 'transparent'] as any}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        opacity: 0.1,
                      }}
                    />
                  )}

                  <HStack p={5} space={4} alignItems="center">
                    {/* Icon */}
                    <Box
                      w={16}
                      h={16}
                      borderRadius="2xl"
                      bg={{
                        linearGradient: {
                          colors: isUnlocked ? colors : ['#9CA3AF', '#D1D5DB'],
                          start: [0, 0],
                          end: [1, 1],
                        },
                      }}
                      alignItems="center"
                      justifyContent="center"
                      shadow={6}
                    >
                      <Text fontSize="3xl">{isUnlocked ? achievement.icon : '🔒'}</Text>
                    </Box>

                    {/* Content */}
                    <VStack flex={1} space={2}>
                      <HStack justifyContent="space-between" alignItems="flex-start">
                        <VStack flex={1}>
                          <Text
                            fontWeight="bold"
                            fontSize="lg"
                            color={isUnlocked ? 'gray.800' : 'gray.500'}
                          >
                            {achievement.title}
                          </Text>
                          <Text
                            fontSize="sm"
                            color="gray.500"
                            numberOfLines={2}
                          >
                            {achievement.description}
                          </Text>
                        </VStack>

                        {isUnlocked && (
                          <Box
                            bg={colors[0]}
                            w={8}
                            h={8}
                            borderRadius="full"
                            alignItems="center"
                            justifyContent="center"
                          >
                            <Ionicons name="checkmark" size={20} color="white" />
                          </Box>
                        )}
                      </HStack>

                      {/* Progress */}
                      {!isUnlocked && (
                        <VStack space={1}>
                          <HStack justifyContent="space-between">
                            <Text fontSize="xs" color="gray.500">
                              {t('achievements:achievementsScreen.progress', 'Progress')}
                            </Text>
                            <Text fontSize="xs" color="gray.600" fontWeight="medium">
                              {achievement.progress} / {achievement.maxProgress}
                            </Text>
                          </HStack>
                          <Progress
                            value={progressPercentage}
                            bg="gray.200"
                            _filledTrack={{
                              bg: {
                                linearGradient: {
                                  colors: colors,
                                  start: [0, 0],
                                  end: [1, 0],
                                },
                              },
                            }}
                            size="sm"
                            borderRadius="full"
                          />
                        </VStack>
                      )}

                      {/* Rewards */}
                      <HStack space={2} flexWrap="wrap">
                        <Badge
                          variant="subtle"
                          colorScheme="purple"
                          borderRadius="xl"
                          _text={{ fontSize: 'xs', fontWeight: 'medium' }}
                        >
                          <HStack space={1} alignItems="center">
                            <Ionicons name="flash" size={12} color="#8B5CF6" />
                            <Text>{achievement.reward.xp} XP</Text>
                          </HStack>
                        </Badge>
                        <Badge
                          variant="subtle"
                          colorScheme="yellow"
                          borderRadius="xl"
                          _text={{ fontSize: 'xs', fontWeight: 'medium' }}
                        >
                          <HStack space={1} alignItems="center">
                            <Ionicons name="diamond" size={12} color="#F59E0B" />
                            <Text>{achievement.reward.tickets} Tickets</Text>
                          </HStack>
                        </Badge>
                        {achievement.reward.badge && (
                          <Badge
                            variant="subtle"
                            colorScheme="green"
                            borderRadius="xl"
                            _text={{ fontSize: 'xs', fontWeight: 'medium' }}
                          >
                            <HStack space={1} alignItems="center">
                              <Ionicons name="shield" size={12} color="#10B981" />
                              <Text>{achievement.reward.badge}</Text>
                            </HStack>
                          </Badge>
                        )}
                      </HStack>
                    </VStack>
                  </HStack>
                </Box>
              );
            })}
          </VStack>

          {/* Bottom padding */}
          <Box h={6} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
