import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Badge,
  Pressable,
  Heading,
  Progress,
  Fab,
  useToast,
  Spinner,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import {
  getMissionsByFamily,
  completeMission,
  type Mission,
} from '../client/services/missionApiService';
import { useI18n } from '@/i18n/hooks';

interface TaskCategory {
  icon: string;
  color: string[];
  label: string;
  emoji: string;
}

const difficultyColors = {
  easy: '#10B981',
  medium: '#F59E0B',
  hard: '#F97316',
};

// Mock family and member IDs - in a real app, these would come from auth/context
const MOCK_FAMILY_ID = 'family_1';
const MOCK_MEMBER_ID = 'member_1';

export default function TasksScreen() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingMission, setCompletingMission] = useState<string | null>(
    null
  );
  const [filter, setFilter] = useState<'all' | string>('all');
  const navigation = useNavigation();
  const toast = useToast();
  const { t } = useI18n();

  const taskCategories: Record<string, TaskCategory> = {
    home: {
      icon: 'home',
      color: ['#3B82F6', '#10B981'],
      label: t('missions:tasks.categories.home', 'Home'),
      emoji: '🏠',
    },
    health: {
      icon: 'heart',
      color: ['#EC4899', '#8B5CF6'],
      label: t('missions:tasks.categories.health', 'Health'),
      emoji: '❤️',
    },
    learning: {
      icon: 'book',
      color: ['#8B5CF6', '#3B82F6'],
      label: t('missions:tasks.categories.learning', 'Learning'),
      emoji: '📚',
    },
    family: {
      icon: 'people',
      color: ['#F97316', '#F59E0B'],
      label: t('missions:tasks.categories.family', 'Family'),
      emoji: '👨‍👩‍👧‍👦',
    },
    household: {
      icon: 'home',
      color: ['#3B82F6', '#10B981'],
      label: t('missions:tasks.categories.household', 'Household'),
      emoji: '🏠',
    },
    personal: {
      icon: 'person',
      color: ['#8B5CF6', '#EC4899'],
      label: t('missions:tasks.categories.personal', 'Personal'),
      emoji: '👤',
    },
  };

  const loadMissions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getMissionsByFamily(MOCK_FAMILY_ID);
      if (response.success && response.data) {
        setMissions(response.data);
      }
    } catch (error) {
      console.error('Error loading missions:', error);
      toast.show({
        title: t('missions:tasks.toast.error', 'Error'),
        description: t('missions:tasks.toast.errorLoading', 'Failed to load missions. Please try again.'),
        bg: 'error.500',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Load missions on component mount
  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  const handleCompleteMission = async (missionId: string) => {
    try {
      setCompletingMission(missionId);

      const response = await completeMission(missionId, MOCK_MEMBER_ID);

      if (response.success && response.data) {
        // Update local state
        setMissions(prev =>
          prev.map(mission =>
            mission.id === missionId
              ? { ...mission, status: 'completed' as const }
              : mission
          )
        );

        // Show success toast with reward info
        const reward = response.data.reward;
        toast.show({
          title: t('missions:tasks.toast.missionCompleted', 'Mission Completed! 🎉'),
          description: t('missions:tasks.toast.earnedRewards', 'You earned {{xp}} XP and {{tickets}} tickets!', { xp: reward.xp, tickets: reward.tickets }),
          bg: 'success.500',
        });
      } else {
        throw new Error(response.error || 'Failed to complete mission');
      }
    } catch (error) {
      console.error('Error completing mission:', error);
      toast.show({
        title: t('missions:tasks.toast.error', 'Error'),
        description: t('missions:tasks.toast.errorCompleting', 'Failed to complete mission. Please try again.'),
        bg: 'error.500',
      });
    } finally {
      setCompletingMission(null);
    }
  };

  const filteredMissions =
    filter === 'all'
      ? missions
      : missions.filter(mission => getCategoryFromMission(mission) === filter);

  const completedMissions = missions.filter(
    mission => mission.status === 'completed'
  );
  const totalXP = completedMissions.reduce(
    (sum, mission) => sum + mission.reward.xp,
    0
  );
  const totalTickets = completedMissions.reduce(
    (sum, mission) => sum + mission.reward.tickets,
    0
  );

  // Helper function to map mission to category for filtering
  const getCategoryFromMission = (mission: Mission): string => {
    // This is a simple mapping - in a real app, missions might have explicit categories
    const title = mission.title.toLowerCase();
    if (title.includes('clean') || title.includes('organize')) return 'home';
    if (title.includes('exercise') || title.includes('health')) return 'health';
    if (
      title.includes('homework') ||
      title.includes('read') ||
      title.includes('study')
    )
      return 'learning';
    if (
      title.includes('family') ||
      title.includes('dinner') ||
      title.includes('help')
    )
      return 'family';
    return 'personal';
  };

  // Helper function to get emoji for mission
  const getEmojiForMission = (mission: Mission): string => {
    const category = getCategoryFromMission(mission);
    return taskCategories[category]?.emoji || '⭐';
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <Box flex={1} justifyContent="center" alignItems="center">
          <Spinner size="lg" color="magical.purple" />
          <Text mt={4} color="gray.600">
            {t('missions:tasks.loading.loadingMissions', 'Loading missions...')}
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Magical Header */}
      <LinearGradient
        colors={['#10B981', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 16, paddingVertical: 20 }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <VStack>
            <Heading size="xl" color="white">
              {t('missions:tasks.title', 'Quest Board')} ⚔️
            </Heading>
            <Text color="white" opacity={0.9} fontSize="sm">
              {t('missions:tasks.subtitle', 'Complete quests to earn XP and tickets!')}
            </Text>
          </VStack>

          <Pressable
            onPress={() => navigation.navigate('Notifications' as never)}
          >
            <Box position="relative">
              <Box
                w={12}
                h={12}
                borderRadius="full"
                bg="rgba(255, 255, 255, 0.2)"
                alignItems="center"
                justifyContent="center"
                borderWidth={2}
                borderColor="rgba(255, 255, 255, 0.3)"
              >
                <Ionicons name="notifications" size={24} color="white" />
              </Box>
              <Box
                position="absolute"
                top={-2}
                right={-2}
                w={4}
                h={4}
                bg="magical.pink"
                borderRadius="full"
                borderWidth={1}
                borderColor="white"
              />
            </Box>
          </Pressable>
        </HStack>
      </LinearGradient>

      <ScrollView flex={1} px={4} showsVerticalScrollIndicator={false}>
        <VStack space={6} py={6}>
          {/* Progress Overview */}
          <Box
            bg="white"
            borderRadius="3xl"
            shadow={8}
            p={6}
            borderWidth={1}
            borderColor="magical.green:alpha.10"
          >
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack>
                  <Heading size="lg" color="gray.800">
                    {t('missions:tasks.progress.dailyProgress', 'Daily Progress')} 🎯
                  </Heading>
                  <Text color="gray.600">{t('missions:tasks.progress.keepUpWork', 'Keep up the great work!')}</Text>
                </VStack>

                <HStack space={3}>
                  <VStack alignItems="center">
                    <Box
                      w={12}
                      h={12}
                      borderRadius="xl"
                      bg={{
                        linearGradient: {
                          colors: ['#F59E0B', '#F97316'],
                          start: [0, 0],
                          end: [1, 1],
                        },
                      }}
                      alignItems="center"
                      justifyContent="center"
                      shadow={4}
                    >
                      <Ionicons name="diamond" size={20} color="white" />
                    </Box>
                    <Text
                      fontWeight="bold"
                      color="magical.yellow"
                      fontSize="lg"
                    >
                      +{totalTickets}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Tickets
                    </Text>
                  </VStack>

                  <VStack alignItems="center">
                    <Box
                      w={12}
                      h={12}
                      borderRadius="xl"
                      bg={{
                        linearGradient: {
                          colors: ['#8B5CF6', '#EC4899'],
                          start: [0, 0],
                          end: [1, 1],
                        },
                      }}
                      alignItems="center"
                      justifyContent="center"
                      shadow={4}
                    >
                      <Ionicons name="flash" size={20} color="white" />
                    </Box>
                    <Text
                      fontWeight="bold"
                      color="magical.purple"
                      fontSize="lg"
                    >
                      +{totalXP}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      XP
                    </Text>
                  </VStack>
                </HStack>
              </HStack>

              <VStack space={2}>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" color="gray.600">
                    {t('missions:tasks.progress.questProgress', 'Quest Progress')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t('missions:tasks.progress.complete', '{{completed}}/{{total}} Complete', { completed: completedMissions.length, total: missions.length })}
                  </Text>
                </HStack>
                <Progress
                  value={
                    missions.length > 0
                      ? (completedMissions.length / missions.length) * 100
                      : 0
                  }
                  bg="gray.200"
                  _filledTrack={{
                    bg: {
                      linearGradient: {
                        colors: ['#10B981', '#3B82F6'],
                        start: [0, 0],
                        end: [1, 0],
                      },
                    },
                  }}
                  size="lg"
                  borderRadius="full"
                />
              </VStack>
            </VStack>
          </Box>

          {/* Category Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space={3} px={1}>
              <Button
                variant={filter === 'all' ? 'magical' : 'outline'}
                size="sm"
                borderRadius="2xl"
                onPress={() => setFilter('all')}
                leftIcon={<Text fontSize="md">🌟</Text>}
              >
                {t('missions:tasks.categories.allQuests', 'All Quests')}
              </Button>

              {Object.entries(taskCategories).map(([key, category]) => (
                <Button
                  key={key}
                  variant={filter === key ? 'magical' : 'outline'}
                  size="sm"
                  borderRadius="2xl"
                  onPress={() => setFilter(key as keyof typeof taskCategories)}
                  leftIcon={<Text fontSize="md">{category.emoji}</Text>}
                >
                  {category.label}
                </Button>
              ))}
            </HStack>
          </ScrollView>

          {/* Mission List */}
          <VStack space={4}>
            {filteredMissions.length === 0 ? (
              <Box
                bg="white"
                borderRadius="3xl"
                shadow={4}
                p={8}
                alignItems="center"
              >
                <Text fontSize="4xl" mb={4}>
                  🎯
                </Text>
                <Heading size="md" color="gray.600" textAlign="center" mb={2}>
                  {t('missions:tasks.empty.noMissions', 'No missions available')}
                </Heading>
                <Text color="gray.500" textAlign="center">
                  {t('missions:tasks.empty.checkBack', 'Check back later for new quests to complete!')}
                </Text>
              </Box>
            ) : (
              filteredMissions.map(mission => {
                const category =
                  taskCategories[getCategoryFromMission(mission)] ||
                  taskCategories.personal;
                const isCompleted = mission.status === 'completed';
                const isCompleting = completingMission === mission.id;

                return (
                  <Box
                    key={mission.id}
                    bg="white"
                    borderRadius="3xl"
                    shadow={8}
                    p={5}
                    opacity={isCompleted ? 0.8 : 1}
                    borderLeftWidth={isCompleted ? 6 : 0}
                    borderLeftColor="quest.success"
                    borderWidth={1}
                    borderColor={
                      isCompleted ? 'quest.success:alpha.20' : 'gray.100'
                    }
                  >
                    <HStack space={4} alignItems="flex-start">
                      {/* Mission Icon */}
                      <Box
                        w={16}
                        h={16}
                        borderRadius="2xl"
                        bg={{
                          linearGradient: {
                            colors: category.color,
                            start: [0, 0],
                            end: [1, 1],
                          },
                        }}
                        alignItems="center"
                        justifyContent="center"
                        shadow={6}
                      >
                        <Text fontSize="2xl">
                          {getEmojiForMission(mission)}
                        </Text>
                      </Box>

                      {/* Mission Content */}
                      <VStack flex={1} space={3}>
                        <HStack
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <VStack flex={1}>
                            <Text
                              fontWeight="bold"
                              fontSize="lg"
                              strikeThrough={isCompleted}
                              color={isCompleted ? 'gray.500' : 'gray.800'}
                            >
                              {mission.title}
                            </Text>
                            <Text
                              fontSize="sm"
                              color="gray.500"
                              numberOfLines={2}
                            >
                              {mission.description}
                            </Text>
                          </VStack>

                          <Badge
                            bg={difficultyColors[mission.difficulty]}
                            _text={{
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: 'xs',
                            }}
                            borderRadius="xl"
                            px={3}
                            py={1}
                          >
                            {t(`missions:tasks.difficulty.${mission.difficulty}`, mission.difficulty.toUpperCase())}
                          </Badge>
                        </HStack>

                        {/* Mission Status */}
                        <HStack alignItems="center" space={2}>
                          <Box
                            w={2}
                            h={2}
                            borderRadius="full"
                            bg={
                              mission.status === 'available' || mission.status === 'in_progress'
                                ? 'blue.500'
                                : 'green.500'
                            }
                          />
                          <Text
                            fontSize="xs"
                            color="gray.500"
                            fontWeight="medium"
                          >
                            {mission.status === 'available'
                              ? t('missions:tasks.status.available', 'Available')
                              : mission.status === 'in_progress'
                              ? t('missions:tasks.status.inProgress', 'In Progress')
                              : mission.status === 'completed'
                              ? t('missions:tasks.status.completed', 'Completed')
                              : t('missions:tasks.status.expired', 'Expired')}
                          </Text>
                        </HStack>

                        {/* Rewards & Action */}
                        <HStack
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <HStack space={4}>
                            <HStack
                              alignItems="center"
                              space={1}
                              bg="magical.purple:alpha.20"
                              px={3}
                              py={2}
                              borderRadius="xl"
                            >
                              <Ionicons
                                name="flash"
                                size={16}
                                color="#8B5CF6"
                              />
                              <Text
                                fontSize="sm"
                                fontWeight="bold"
                                color="magical.purple"
                              >
                                {mission.reward.xp}
                              </Text>
                            </HStack>
                            <HStack
                              alignItems="center"
                              space={1}
                              bg="magical.yellow:alpha.20"
                              px={3}
                              py={2}
                              borderRadius="xl"
                            >
                              <Ionicons
                                name="diamond"
                                size={16}
                                color="#F59E0B"
                              />
                              <Text
                                fontSize="sm"
                                fontWeight="bold"
                                color="magical.yellow"
                              >
                                {mission.reward.tickets}
                              </Text>
                            </HStack>
                          </HStack>

                          {!isCompleted ? (
                            <Button
                              variant="quest"
                              size="sm"
                              borderRadius="2xl"
                              onPress={() => handleCompleteMission(mission.id)}
                              leftIcon={
                                isCompleting ? (
                                  <Spinner size="sm" color="white" />
                                ) : (
                                  <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color="white"
                                  />
                                )
                              }
                              px={4}
                              py={2}
                              shadow={4}
                              isDisabled={isCompleting}
                            >
                              {isCompleting ? t('missions:tasks.actions.completing', 'Completing...') : t('missions:tasks.actions.complete', 'Complete')}
                            </Button>
                          ) : (
                            <HStack
                              alignItems="center"
                              space={2}
                              bg="quest.success:alpha.20"
                              px={3}
                              py={2}
                              borderRadius="xl"
                            >
                              <Ionicons
                                name="trophy"
                                size={18}
                                color="#10B981"
                              />
                              <Text
                                fontSize="sm"
                                fontWeight="bold"
                                color="quest.success"
                              >
                                {t('missions:tasks.actions.done', 'Done!')}
                              </Text>
                            </HStack>
                          )}
                        </HStack>
                      </VStack>
                    </HStack>
                  </Box>
                );
              })
            )}
          </VStack>

          {/* Bottom padding for tab bar */}
          <Box h={6} />
        </VStack>
      </ScrollView>

      {/* Floating Action Button */}
      <Fab
        renderInPortal={false}
        shadow={8}
        size="lg"
        bg="magical.purple"
        onPress={() => navigation.navigate('CreateQuest' as never)}
        icon={<Ionicons name="add" size={24} color="white" />}
        position="absolute"
        bottom={100}
        right={6}
      />
    </SafeAreaView>
  );
}
