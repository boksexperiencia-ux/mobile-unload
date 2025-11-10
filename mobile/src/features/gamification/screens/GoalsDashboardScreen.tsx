/**
 * GoalsDashboardScreen.tsx
 *
 * Migrated from: src/pages/GoalsDashboard.tsx
 * Feature: gamification
 *
 * A simplified React Native version of the goals dashboard.
 * Displays family goals and progress tracking.
 */

import React, { useState, useEffect } from 'react';
import { ScrollView, RefreshControl } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  Badge,
  Progress,
  Spinner,
  Center,
  Divider,
  Pressable,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Goal {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  category: string;
  dueDate?: string;
}

export default function GoalsDashboard() {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: '1',
      title: t('gamification:goals.sampleGoal1', 'Complete 100 Tasks'),
      description: t('gamification:goals.sampleDesc1', 'Finish tasks to earn points'),
      progress: 65,
      target: 100,
      category: 'tasks',
    },
    {
      id: '2',
      title: t('gamification:goals.sampleGoal2', 'Save $1000'),
      description: t('gamification:goals.sampleDesc2', 'Reach savings target'),
      progress: 750,
      target: 1000,
      category: 'budget',
    },
  ]);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch goals from API
    setTimeout(() => setRefreshing(false), 1000);
  };

  const filteredGoals = goals.filter((goal) =>
    goal.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <VStack space={4} p={4}>
        {/* Header */}
        <VStack space={2}>
          <Heading size="xl">{t('gamification:goals.title', 'Goals Dashboard')}</Heading>
          <Text color="gray.600">
            {t('gamification:goals.subtitle', 'Track your family goals and progress')}
          </Text>
        </VStack>

        {/* Search */}
        <Input
          placeholder={t('common:search', 'Search goals...')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          InputLeftElement={
            <Icon as={Ionicons} name="search" size="sm" ml={2} color="gray.400" />
          }
        />

        <Divider />

        {/* Stats Summary */}
        <HStack space={2} justifyContent="space-around">
          <Box flex={1} bg="primary.100" p={3} borderRadius="md">
            <VStack alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="primary.600">
                {goals.length}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('gamification:goals.total', 'Total Goals')}
              </Text>
            </VStack>
          </Box>
          <Box flex={1} bg="success.100" p={3} borderRadius="md">
            <VStack alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="success.600">
                {goals.filter((g) => (g.progress / g.target) * 100 === 100).length}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('gamification:goals.completed', 'Completed')}
              </Text>
            </VStack>
          </Box>
          <Box flex={1} bg="warning.100" p={3} borderRadius="md">
            <VStack alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="warning.600">
                {goals.filter((g) => (g.progress / g.target) * 100 < 100).length}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('gamification:goals.inProgress', 'In Progress')}
              </Text>
            </VStack>
          </Box>
        </HStack>

        <Divider />

        {/* Goals List */}
        <VStack space={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <Heading size="md">{t('gamification:goals.yourGoals', 'Your Goals')}</Heading>
            <Button
              size="sm"
              leftIcon={<Icon as={Ionicons} name="add" />}
              onPress={() => router.push('/goals/create')}
            >
              {t('common:buttons.add', 'Add')}
            </Button>
          </HStack>

          {isLoading ? (
            <Center py={8}>
              <Spinner size="lg" />
            </Center>
          ) : filteredGoals.length === 0 ? (
            <Center py={8}>
              <Icon as={Ionicons} name="trophy-outline" size="xl" color="gray.400" mb={2} />
              <Text color="gray.500">
                {searchQuery
                  ? t('gamification:goals.noResults', 'No goals found')
                  : t('gamification:goals.noGoals', 'No goals yet. Create your first goal!')}
              </Text>
            </Center>
          ) : (
            filteredGoals.map((goal) => {
              const progressPercent = (goal.progress / goal.target) * 100;
              return (
                <Pressable
                  key={goal.id}
                  _pressed={{ opacity: 0.8 }}
                >
                  <Box
                    bg="white"
                    p={4}
                    borderRadius="lg"
                    shadow={2}
                  >
                    <VStack space={2}>
                      <HStack justifyContent="space-between" alignItems="center">
                        <Heading size="sm" flex={1}>
                          {goal.title}
                        </Heading>
                        <Badge colorScheme={goal.category === 'tasks' ? 'blue' : 'green'}>
                          {goal.category}
                        </Badge>
                      </HStack>

                      <Text fontSize="sm" color="gray.600">
                        {goal.description}
                      </Text>

                      <VStack space={1}>
                        <HStack justifyContent="space-between">
                          <Text fontSize="xs" color="gray.500">
                            {t('gamification:goals.progress', 'Progress')}
                          </Text>
                          <Text fontSize="xs" fontWeight="bold">
                            {goal.progress} / {goal.target}
                          </Text>
                        </HStack>
                        <Progress
                          value={progressPercent}
                          colorScheme={progressPercent === 100 ? 'success' : 'primary'}
                        />
                      </VStack>

                      <Button
                        size="sm"
                        variant="outline"
                        onPress={() => router.push(`/goals/${goal.id}`)}
                      >
                        {t('common:buttons.viewDetails', 'View Details')}
                      </Button>
                    </VStack>
                  </Box>
                </Pressable>
              );
            })
          )}
        </VStack>
      </VStack>
    </ScrollView>
  );
}
