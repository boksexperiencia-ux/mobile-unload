/**
 * GoalsHistoryScreen.tsx
 *
 * Production-ready Goals History & Achievements screen
 * Displays completed goals timeline, achievements, and family stats
 *
 * Features:
 * - Timeline visualization of goal achievements
 * - Completed goals showcase with celebration elements
 * - Goal statistics and insights
 * - Achievement gallery with rarity system
 * - Category mastery tracking
 * - Family MVP recognition
 * - Search and filter capabilities
 * - Full i18n support (EN, ES, FR)
 * - Complete accessibility implementation
 */

import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import {
  Box,
  VStack,
  ScrollView,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  Badge,
  Avatar,
  Pressable,
  Modal,
  Select,
  CheckIcon,
  FlatList,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  initials: string;
  role: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earnedDate: string;
  earnedBy: FamilyMember[];
}

interface CompletedGoal {
  id: string;
  title: string;
  description: string;
  category: 'fitness' | 'education' | 'finance' | 'home' | 'travel' | 'creative';
  icon: string;
  completedDate: string;
  duration: number; // days
  totalTicketsEarned: number;
  rewardItems: string[];
  assignedMembers: FamilyMember[];
  completedBy: FamilyMember;
  photos: string[];
  finalProgress: number;
  totalMilestones: number;
  completedMilestones: number;
  teamEffort: 'solo' | 'collaboration' | 'team';
}

interface Stats {
  totalGoalsCompleted: number;
  totalTicketsEarned: number;
  totalDaysTracking: number;
  averageCompletionTime: number;
  streakDays: number;
  categoriesCompleted: string[];
  achievementsUnlocked: number;
  teamGoalsCompleted: number;
  mvpMember: FamilyMember;
}

type TabType = 'overview' | 'achievements' | 'completed';

// ============================================================================
// Mock Data
// ============================================================================

const familyMembers: FamilyMember[] = [
  { id: '1', name: 'Dad', avatar: '', initials: 'D', role: 'parent' },
  { id: '2', name: 'Mom', avatar: '', initials: 'M', role: 'parent' },
  { id: '3', name: 'Alex', avatar: '', initials: 'A', role: 'teen' },
  { id: '4', name: 'Emma', avatar: '', initials: 'E', role: 'child' },
  { id: '5', name: 'Sam', avatar: '', initials: 'S', role: 'child' },
];

const mockStats: Stats = {
  totalGoalsCompleted: 24,
  totalTicketsEarned: 5750,
  totalDaysTracking: 156,
  averageCompletionTime: 45,
  streakDays: 18,
  categoriesCompleted: ['fitness', 'education', 'finance', 'travel', 'creative'],
  achievementsUnlocked: 15,
  teamGoalsCompleted: 18,
  mvpMember: familyMembers[1],
};

const mockAchievements: Achievement[] = [
  {
    id: '1',
    title: 'Goal Crusher',
    description: 'Complete your first family goal',
    icon: '🏆',
    rarity: 'common',
    earnedDate: '2024-01-15',
    earnedBy: [familyMembers[0], familyMembers[1]],
  },
  {
    id: '2',
    title: 'Team Player',
    description: 'Complete 5 collaborative goals',
    icon: '🤝',
    rarity: 'rare',
    earnedDate: '2024-02-20',
    earnedBy: familyMembers,
  },
  {
    id: '3',
    title: 'Milestone Master',
    description: 'Complete 50 milestones',
    icon: '⚡',
    rarity: 'epic',
    earnedDate: '2024-03-10',
    earnedBy: [familyMembers[1], familyMembers[2]],
  },
  {
    id: '4',
    title: 'Family Legend',
    description: 'Complete 20 family goals',
    icon: '👑',
    rarity: 'legendary',
    earnedDate: '2024-03-25',
    earnedBy: [familyMembers[1]],
  },
  {
    id: '5',
    title: 'Savings Champion',
    description: 'Complete 3 finance goals',
    icon: '💰',
    rarity: 'rare',
    earnedDate: '2024-02-28',
    earnedBy: [familyMembers[0], familyMembers[1]],
  },
  {
    id: '6',
    title: 'Fitness Fanatic',
    description: 'Complete 5 fitness goals',
    icon: '💪',
    rarity: 'epic',
    earnedDate: '2024-03-15',
    earnedBy: [familyMembers[1], familyMembers[2]],
  },
];

const mockCompletedGoals: CompletedGoal[] = [
  {
    id: '1',
    title: 'Family Vacation Fund',
    description: 'Save $5,000 for our dream family vacation to Disney World',
    category: 'finance',
    icon: '✈️',
    completedDate: '2024-03-20',
    duration: 79,
    totalTicketsEarned: 500,
    rewardItems: ['Family Movie Night', 'Special Dinner Out'],
    assignedMembers: [familyMembers[0], familyMembers[1]],
    completedBy: familyMembers[1],
    photos: [],
    finalProgress: 100,
    totalMilestones: 5,
    completedMilestones: 5,
    teamEffort: 'collaboration',
  },
  {
    id: '2',
    title: 'Read 100 Books Together',
    description: 'Family reading challenge - each member reads 20 books this year',
    category: 'education',
    icon: '📚',
    completedDate: '2024-03-15',
    duration: 74,
    totalTicketsEarned: 300,
    rewardItems: ['New Bookshelf', 'Library Trip'],
    assignedMembers: familyMembers,
    completedBy: familyMembers[3],
    photos: [],
    finalProgress: 100,
    totalMilestones: 10,
    completedMilestones: 10,
    teamEffort: 'team',
  },
  {
    id: '3',
    title: 'Get Fit Together',
    description: 'Family fitness challenge - exercise 4 times per week',
    category: 'fitness',
    icon: '💪',
    completedDate: '2024-03-01',
    duration: 60,
    totalTicketsEarned: 400,
    rewardItems: ['New Workout Gear', 'Fitness Tracker'],
    assignedMembers: [familyMembers[1], familyMembers[2]],
    completedBy: familyMembers[1],
    photos: [],
    finalProgress: 100,
    totalMilestones: 12,
    completedMilestones: 12,
    teamEffort: 'collaboration',
  },
  {
    id: '4',
    title: 'Art Gallery Adventure',
    description: 'Visit 10 different art galleries and museums this year',
    category: 'creative',
    icon: '🎨',
    completedDate: '2024-02-25',
    duration: 55,
    totalTicketsEarned: 250,
    rewardItems: ['Art Supplies', 'Museum Memberships'],
    assignedMembers: [familyMembers[1], familyMembers[4]],
    completedBy: familyMembers[4],
    photos: [],
    finalProgress: 100,
    totalMilestones: 10,
    completedMilestones: 10,
    teamEffort: 'collaboration',
  },
];

// ============================================================================
// Main Component
// ============================================================================

export default function GoalsHistoryScreen() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<CompletedGoal | null>(null);

  // ============================================================================
  // Helper Functions
  // ============================================================================

  const getRarityColors = (
    rarity: Achievement['rarity']
  ): { start: string; end: string } => {
    const colorMap = {
      common: { start: '#9CA3AF', end: '#4B5563' },
      rare: { start: '#3B82F6', end: '#1E40AF' },
      epic: { start: '#A855F7', end: '#7C3AED' },
      legendary: { start: '#F59E0B', end: '#DC2626' },
    };
    return colorMap[rarity];
  };

  const getCategoryColor = (category: CompletedGoal['category']): string => {
    const colorMap = {
      fitness: 'red.500',
      education: 'blue.500',
      finance: 'green.500',
      home: 'orange.500',
      travel: 'purple.500',
      creative: 'pink.500',
    };
    return colorMap[category];
  };

  const filteredGoals = mockCompletedGoals.filter((goal) => {
    const matchesSearch = goal.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || goal.category === filter;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  };

  // ============================================================================
  // Render Functions - Stats Cards
  // ============================================================================

  const renderStatCard = (
    icon: string,
    value: string | number,
    label: string,
    iconName: keyof typeof Ionicons.glyphMap
  ) => (
    <Box
      bg="white"
      rounded="xl"
      p={4}
      shadow={2}
      flex={1}
      minW="48%"
      accessibilityRole="text"
      accessibilityLabel={t('budget:goalsHistory.accessibility.statCard', {
        label,
        value,
      })}
    >
      <VStack space={2} alignItems="center">
        <Icon as={Ionicons} name={iconName} size="lg" color="primary.500" />
        <Heading size="lg" color="primary.700">
          {value}
        </Heading>
        <Text fontSize="sm" color="gray.600" textAlign="center">
          {label}
        </Text>
      </VStack>
    </Box>
  );

  // ============================================================================
  // Render Functions - Overview Tab
  // ============================================================================

  const renderOverviewTab = () => (
    <VStack space={4}>
      {/* Stats Grid */}
      <HStack space={3} flexWrap="wrap">
        {renderStatCard(
          '🏆',
          mockStats.totalGoalsCompleted,
          t('budget:goalsHistory.stats.goalsCompleted', 'Goals Completed'),
          'trophy'
        )}
        {renderStatCard(
          '🎟️',
          mockStats.totalTicketsEarned.toLocaleString(),
          t('budget:goalsHistory.stats.ticketsEarned', 'Tickets Earned'),
          'ticket'
        )}
        {renderStatCard(
          '📅',
          mockStats.totalDaysTracking,
          t('budget:goalsHistory.stats.daysTracking', 'Days Tracking'),
          'calendar'
        )}
        {renderStatCard(
          '🔥',
          mockStats.streakDays,
          t('budget:goalsHistory.stats.dayStreak', 'Day Streak'),
          'flame'
        )}
      </HStack>

      {/* Family MVP */}
      <Box bg="white" rounded="xl" shadow={2} overflow="hidden">
        <LinearGradient
          colors={['#F59E0B', '#DC2626']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 16 }}
        >
          <VStack space={3}>
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="crown" size="md" color="white" />
              <Heading size="md" color="white">
                {t('budget:goalsHistory.mvp.title', 'Family MVP of the Month')}
              </Heading>
            </HStack>
            <HStack space={4} alignItems="center">
              <Avatar bg="white" size="lg">
                <Text fontSize="2xl" fontWeight="bold" color="primary.700">
                  {mockStats.mvpMember.initials}
                </Text>
              </Avatar>
              <VStack flex={1} space={1}>
                <Heading size="md" color="white">
                  {mockStats.mvpMember.name}
                </Heading>
                <Text fontSize="sm" color="white" opacity={0.9}>
                  {t(
                    'budget:goalsHistory.mvp.description',
                    'Leading the family with outstanding goal completion and team collaboration!'
                  )}
                </Text>
                <HStack space={4} mt={2}>
                  <HStack space={1} alignItems="center">
                    <Icon as={Ionicons} name="trophy" size="sm" color="white" />
                    <Text fontSize="xs" color="white">
                      {t('budget:goalsHistory.mvp.goalsCompleted', {
                        count: 12,
                        defaultValue: '12 goals completed',
                      })}
                    </Text>
                  </HStack>
                  <HStack space={1} alignItems="center">
                    <Icon as={Ionicons} name="people" size="sm" color="white" />
                    <Text fontSize="xs" color="white">
                      {t('budget:goalsHistory.mvp.teamPlayer', 'Team player')}
                    </Text>
                  </HStack>
                </HStack>
              </VStack>
              <Badge
                bg="white"
                _text={{ color: 'primary.700', fontWeight: 'bold' }}
                rounded="full"
                px={3}
                py={1}
              >
                {t('budget:goalsHistory.mvp.badge', 'MVP')}
              </Badge>
            </HStack>
          </VStack>
        </LinearGradient>
      </Box>

      {/* Recent Achievements */}
      <Box bg="white" rounded="xl" shadow={2} overflow="hidden">
        <HStack
          p={4}
          borderBottomWidth={1}
          borderBottomColor="gray.200"
          justifyContent="space-between"
          alignItems="center"
        >
          <HStack space={2} alignItems="center">
            <Icon as={Ionicons} name="medal" size="md" color="primary.500" />
            <Heading size="sm">
              {t('budget:goalsHistory.recentAchievements.title', 'Recent Achievements')}
            </Heading>
          </HStack>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => setActiveTab('achievements')}
            accessibilityLabel={t(
              'budget:goalsHistory.recentAchievements.viewAll',
              'View All'
            )}
          >
            {t('budget:goalsHistory.recentAchievements.viewAll', 'View All')}
          </Button>
        </HStack>
        <VStack space={3} p={4}>
          {mockAchievements.slice(0, 3).map((achievement) => (
            <Box
              key={achievement.id}
              overflow="hidden"
              rounded="lg"
              borderWidth={1}
              borderColor="gray.200"
            >
              <LinearGradient
                colors={[
                  getRarityColors(achievement.rarity).start,
                  getRarityColors(achievement.rarity).end,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 12, opacity: 0.9 }}
              >
                <HStack space={3} alignItems="center">
                  <Text fontSize="3xl">{achievement.icon}</Text>
                  <VStack flex={1} space={1}>
                    <Heading size="sm" color="white">
                      {achievement.title}
                    </Heading>
                    <Text fontSize="xs" color="white" opacity={0.9}>
                      {achievement.description}
                    </Text>
                  </VStack>
                  <Badge
                    bg="white"
                    _text={{
                      color: getRarityColors(achievement.rarity).end,
                      fontSize: 'xs',
                      fontWeight: 'bold',
                    }}
                    rounded="md"
                  >
                    {t(
                      `budget:goalsHistory.achievementGallery.rarity.${achievement.rarity}`,
                      achievement.rarity
                    )}
                  </Badge>
                </HStack>
              </LinearGradient>
            </Box>
          ))}
        </VStack>
      </Box>

      {/* Category Mastery */}
      <Box bg="white" rounded="xl" shadow={2} overflow="hidden">
        <HStack p={4} borderBottomWidth={1} borderBottomColor="gray.200">
          <Icon as={Ionicons} name="pie-chart" size="md" color="primary.500" />
          <Heading size="sm" ml={2}>
            {t('budget:goalsHistory.categoryMastery.title', 'Category Mastery')}
          </Heading>
        </HStack>
        <VStack space={3} p={4}>
          {[
            {
              name: t('budget:goalsHistory.categoryMastery.fitness', 'Fitness'),
              icon: '💪',
              completed: 4,
              total: 6,
              color: ['#EF4444', '#EC4899'],
            },
            {
              name: t('budget:goalsHistory.categoryMastery.education', 'Education'),
              icon: '📚',
              completed: 6,
              total: 8,
              color: ['#3B82F6', '#6366F1'],
            },
            {
              name: t('budget:goalsHistory.categoryMastery.finance', 'Finance'),
              icon: '💰',
              completed: 3,
              total: 4,
              color: ['#10B981', '#059669'],
            },
            {
              name: t('budget:goalsHistory.categoryMastery.travel', 'Travel'),
              icon: '✈️',
              completed: 2,
              total: 3,
              color: ['#A855F7', '#EC4899'],
            },
            {
              name: t('budget:goalsHistory.categoryMastery.creative', 'Creative'),
              icon: '🎨',
              completed: 5,
              total: 7,
              color: ['#EC4899', '#F43F5E'],
            },
            {
              name: t('budget:goalsHistory.categoryMastery.home', 'Home'),
              icon: '🏠',
              completed: 4,
              total: 5,
              color: ['#F97316', '#EF4444'],
            },
          ].map((category) => (
            <Box
              key={category.name}
              bg="gray.50"
              rounded="lg"
              p={3}
              borderWidth={1}
              borderColor="gray.200"
            >
              <HStack space={3} alignItems="center" mb={2}>
                <Text fontSize="2xl">{category.icon}</Text>
                <VStack flex={1}>
                  <Heading size="xs">{category.name}</Heading>
                  <Text fontSize="xs" color="gray.600">
                    {t('budget:goalsHistory.categoryMastery.completed', {
                      completed: category.completed,
                      total: category.total,
                      defaultValue: `${category.completed}/${category.total} completed`,
                    })}
                  </Text>
                </VStack>
              </HStack>
              <Box bg="gray.200" h={2} rounded="full" overflow="hidden">
                <LinearGradient
                  colors={category.color as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    height: 8,
                    width: `${(category.completed / category.total) * 100}%`,
                  }}
                />
              </Box>
            </Box>
          ))}
        </VStack>
      </Box>
    </VStack>
  );

  // ============================================================================
  // Render Functions - Achievements Tab
  // ============================================================================

  const renderAchievementsTab = () => (
    <VStack space={4}>
      <Box bg="white" rounded="xl" p={4} shadow={2}>
        <VStack space={2} alignItems="center">
          <Heading size="lg" textAlign="center">
            {t(
              'budget:goalsHistory.achievementGallery.title',
              'Achievement Gallery'
            )}{' '}
            🏆
          </Heading>
          <Text fontSize="sm" color="gray.600" textAlign="center">
            {t(
              'budget:goalsHistory.achievementGallery.subtitle',
              "Celebrate your family's incredible accomplishments!"
            )}
          </Text>
        </VStack>
      </Box>

      <VStack space={3}>
        {mockAchievements.map((achievement) => (
          <Box
            key={achievement.id}
            bg="white"
            rounded="xl"
            shadow={2}
            overflow="hidden"
            accessibilityRole="button"
            accessibilityLabel={t(
              'budget:goalsHistory.accessibility.achievementCard',
              {
                title: achievement.title,
                rarity: achievement.rarity,
              }
            )}
          >
            <LinearGradient
              colors={[
                getRarityColors(achievement.rarity).start,
                getRarityColors(achievement.rarity).end,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 16 }}
            >
              <VStack space={3}>
                <HStack space={3} alignItems="flex-start">
                  <Text fontSize="4xl">{achievement.icon}</Text>
                  <VStack flex={1} space={1}>
                    <Heading size="md" color="white">
                      {achievement.title}
                    </Heading>
                    <Text fontSize="sm" color="white" opacity={0.9}>
                      {achievement.description}
                    </Text>
                    <Badge
                      bg="white"
                      _text={{
                        color: getRarityColors(achievement.rarity).end,
                        fontSize: 'xs',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                      }}
                      rounded="md"
                      alignSelf="flex-start"
                      mt={1}
                    >
                      {t(
                        `budget:goalsHistory.achievementGallery.rarity.${achievement.rarity}`,
                        achievement.rarity
                      )}
                    </Badge>
                  </VStack>
                </HStack>
                <Text fontSize="xs" color="white" opacity={0.8}>
                  {t('budget:goalsHistory.recentAchievements.earnedDate', {
                    date: formatDate(achievement.earnedDate),
                  })}
                </Text>
                <HStack space={-2}>
                  {achievement.earnedBy.slice(0, 3).map((member) => (
                    <Avatar
                      key={member.id}
                      bg="white"
                      size="sm"
                      borderWidth={2}
                      borderColor="white"
                    >
                      <Text fontSize="xs" fontWeight="bold" color="primary.700">
                        {member.initials}
                      </Text>
                    </Avatar>
                  ))}
                  {achievement.earnedBy.length > 3 && (
                    <Avatar bg="white" size="sm" borderWidth={2} borderColor="white">
                      <Text fontSize="xs" fontWeight="bold" color="primary.700">
                        +{achievement.earnedBy.length - 3}
                      </Text>
                    </Avatar>
                  )}
                </HStack>
              </VStack>
            </LinearGradient>
          </Box>
        ))}
      </VStack>
    </VStack>
  );

  // ============================================================================
  // Render Functions - Completed Goals Tab
  // ============================================================================

  const renderCompletedTab = () => (
    <VStack space={4}>
      {/* Search and Filter */}
      <Box bg="white" rounded="xl" shadow={2} p={4}>
        <VStack space={3}>
          <HStack space={2} alignItems="center">
            <Icon as={Ionicons} name="search" size="sm" color="gray.400" />
            <Input
              flex={1}
              placeholder={t(
                'budget:goalsHistory.completedGoals.searchPlaceholder',
                'Search completed goals...'
              )}
              value={search}
              onChangeText={setSearch}
              variant="unstyled"
              accessibilityLabel={t(
                'budget:goalsHistory.accessibility.searchInput',
                'Search completed goals'
              )}
            />
          </HStack>
          <Select
            selectedValue={filter}
            onValueChange={setFilter}
            placeholder={t(
              'budget:goalsHistory.completedGoals.filterByCategory',
              'Filter by category...'
            )}
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size={4} />,
            }}
            accessibilityLabel={t(
              'budget:goalsHistory.accessibility.filterButton',
              'Filter goals'
            )}
          >
            <Select.Item
              label={t(
                'budget:goalsHistory.completedGoals.allCategories',
                'All Categories'
              )}
              value="all"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.fitness', 'Fitness')}
              value="fitness"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.education', 'Education')}
              value="education"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.finance', 'Finance')}
              value="finance"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.home', 'Home')}
              value="home"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.travel', 'Travel')}
              value="travel"
            />
            <Select.Item
              label={t('budget:goalsHistory.categories.creative', 'Creative')}
              value="creative"
            />
          </Select>
        </VStack>
      </Box>

      {/* Completed Goals List */}
      {filteredGoals.length === 0 ? (
        <Box bg="white" rounded="xl" shadow={2} p={8}>
          <VStack space={3} alignItems="center">
            <Icon as={Ionicons} name="trophy-outline" size="3xl" color="gray.300" />
            <Heading size="md" color="gray.600" textAlign="center">
              {t(
                'budget:goalsHistory.completedGoals.noGoals',
                'No completed goals yet'
              )}
            </Heading>
            <Text fontSize="sm" color="gray.500" textAlign="center">
              {t(
                'budget:goalsHistory.completedGoals.noGoalsDescription',
                'Complete your first goal to see it here!'
              )}
            </Text>
          </VStack>
        </Box>
      ) : (
        <VStack space={3}>
          {filteredGoals.map((goal) => (
            <Pressable
              key={goal.id}
              onPress={() => setSelectedGoal(goal)}
              accessibilityRole="button"
              accessibilityLabel={t('budget:goalsHistory.accessibility.goalCard', {
                title: goal.title,
              })}
            >
              <Box bg="white" rounded="xl" shadow={2} overflow="hidden">
                <VStack space={3} p={4}>
                  <HStack space={3} alignItems="flex-start">
                    <Text fontSize="3xl">{goal.icon}</Text>
                    <VStack flex={1} space={1}>
                      <Heading size="sm">{goal.title}</Heading>
                      <HStack space={2} alignItems="center" flexWrap="wrap">
                        <Badge bg={`${getCategoryColor(goal.category)}`} rounded="md">
                          <Text fontSize="xs" color="white" fontWeight="bold">
                            {t(
                              `budget:goalsHistory.categories.${goal.category}`,
                              goal.category
                            )}
                          </Text>
                        </Badge>
                        <HStack space={1} alignItems="center">
                          <Icon
                            as={Ionicons}
                            name="checkmark-circle"
                            size="xs"
                            color="green.500"
                          />
                          <Text fontSize="xs" color="green.600" fontWeight="medium">
                            {t(
                              'budget:goalsHistory.completedGoals.completed',
                              'Completed'
                            )}
                          </Text>
                        </HStack>
                      </HStack>
                    </VStack>
                  </HStack>

                  <Text fontSize="sm" color="gray.600" numberOfLines={2}>
                    {goal.description}
                  </Text>

                  {/* Goal Stats */}
                  <HStack space={4} flexWrap="wrap">
                    <VStack space={0}>
                      <HStack space={1} alignItems="center">
                        <Icon
                          as={Ionicons}
                          name="calendar"
                          size="xs"
                          color="gray.500"
                        />
                        <Text fontSize="xs" color="gray.500" fontWeight="medium">
                          {t(
                            'budget:goalsHistory.completedGoals.completedDate',
                            'Completed'
                          )}
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.700">
                        {formatDate(goal.completedDate)}
                      </Text>
                    </VStack>
                    <VStack space={0}>
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="time" size="xs" color="gray.500" />
                        <Text fontSize="xs" color="gray.500" fontWeight="medium">
                          {t('budget:goalsHistory.completedGoals.duration', 'Duration')}
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.700">
                        {t('budget:goalsHistory.stats.days', {
                          count: goal.duration,
                        })}
                      </Text>
                    </VStack>
                    <VStack space={0}>
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="ticket" size="xs" color="gray.500" />
                        <Text fontSize="xs" color="gray.500" fontWeight="medium">
                          {t('budget:goalsHistory.completedGoals.tickets', 'Tickets')}
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.700">
                        {goal.totalTicketsEarned}
                      </Text>
                    </VStack>
                    <VStack space={0}>
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="flag" size="xs" color="gray.500" />
                        <Text fontSize="xs" color="gray.500" fontWeight="medium">
                          {t(
                            'budget:goalsHistory.completedGoals.milestones',
                            'Milestones'
                          )}
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.700">
                        {goal.completedMilestones}/{goal.totalMilestones}
                      </Text>
                    </VStack>
                  </HStack>

                  {/* Team Members */}
                  <HStack space={2} alignItems="center" justifyContent="space-between">
                    <HStack space={-2}>
                      {goal.assignedMembers.slice(0, 4).map((member) => (
                        <Avatar
                          key={member.id}
                          bg="primary.500"
                          size="sm"
                          borderWidth={2}
                          borderColor="white"
                        >
                          <Text fontSize="xs" color="white" fontWeight="bold">
                            {member.initials}
                          </Text>
                        </Avatar>
                      ))}
                      {goal.assignedMembers.length > 4 && (
                        <Avatar
                          bg="gray.300"
                          size="sm"
                          borderWidth={2}
                          borderColor="white"
                        >
                          <Text fontSize="xs" color="gray.700" fontWeight="bold">
                            +{goal.assignedMembers.length - 4}
                          </Text>
                        </Avatar>
                      )}
                    </HStack>

                    <Button
                      size="sm"
                      variant="outline"
                      colorScheme="primary"
                      onPress={() => setSelectedGoal(goal)}
                      accessibilityLabel={t(
                        'budget:goalsHistory.accessibility.viewDetailsButton',
                        { title: goal.title }
                      )}
                    >
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="eye" size="xs" />
                        <Text fontSize="xs">
                          {t(
                            'budget:goalsHistory.completedGoals.viewDetails',
                            'View Details'
                          )}
                        </Text>
                      </HStack>
                    </Button>
                  </HStack>

                  {/* Rewards */}
                  {goal.rewardItems.length > 0 && (
                    <VStack space={1}>
                      <Text fontSize="xs" color="gray.500" fontWeight="medium">
                        {t(
                          'budget:goalsHistory.completedGoals.rewardsEarned',
                          'Rewards Earned:'
                        )}
                      </Text>
                      <HStack space={2} flexWrap="wrap">
                        {goal.rewardItems.map((item, index) => (
                          <Badge
                            key={index}
                            bg="green.100"
                            _text={{ color: 'green.700', fontSize: 'xs' }}
                            rounded="md"
                          >
                            {item}
                          </Badge>
                        ))}
                      </HStack>
                    </VStack>
                  )}
                </VStack>
              </Box>
            </Pressable>
          ))}
        </VStack>
      )}
    </VStack>
  );

  // ============================================================================
  // Render Functions - Goal Detail Modal
  // ============================================================================

  const renderGoalDetailModal = () => (
    <Modal
      isOpen={!!selectedGoal}
      onClose={() => setSelectedGoal(null)}
      size="full"
      accessibilityLabel={t('budget:goalsHistory.goalDetail.title', 'Goal Details')}
    >
      <Modal.Content maxWidth="500px" maxHeight="80%">
        <Modal.CloseButton
          accessibilityLabel={t(
            'budget:goalsHistory.accessibility.closeDialog',
            'Close goal details'
          )}
        />
        <Modal.Header>
          <HStack space={2} alignItems="center">
            <Text fontSize="2xl">{selectedGoal?.icon}</Text>
            <Heading size="md">{selectedGoal?.title}</Heading>
          </HStack>
        </Modal.Header>
        <Modal.Body>
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space={4}>
              <VStack space={2}>
                <Text fontSize="sm" color="gray.500" fontWeight="medium">
                  {t('budget:goalsHistory.goalDetail.description', 'Description')}
                </Text>
                <Text fontSize="sm" color="gray.700">
                  {selectedGoal?.description}
                </Text>
              </VStack>

              <HStack space={4}>
                <VStack flex={1} space={1}>
                  <Text fontSize="sm" color="gray.500" fontWeight="medium">
                    {t(
                      'budget:goalsHistory.goalDetail.completedDate',
                      'Completed Date'
                    )}
                  </Text>
                  <Text fontSize="sm" color="gray.700">
                    {selectedGoal && formatDate(selectedGoal.completedDate)}
                  </Text>
                </VStack>
                <VStack flex={1} space={1}>
                  <Text fontSize="sm" color="gray.500" fontWeight="medium">
                    {t('budget:goalsHistory.goalDetail.completedBy', 'Completed By')}
                  </Text>
                  <Text fontSize="sm" color="gray.700">
                    {selectedGoal?.completedBy.name}
                  </Text>
                </VStack>
              </HStack>

              {selectedGoal?.photos && selectedGoal.photos.length > 0 && (
                <VStack space={2}>
                  <Text fontSize="sm" color="gray.500" fontWeight="medium">
                    {t(
                      'budget:goalsHistory.goalDetail.celebrationPhotos',
                      'Celebration Photos'
                    )}
                  </Text>
                  <HStack space={2}>
                    {selectedGoal.photos.map((photo, index) => (
                      <Box
                        key={index}
                        w={20}
                        h={20}
                        bg="gray.200"
                        rounded="lg"
                        justifyContent="center"
                        alignItems="center"
                      >
                        <Icon as={Ionicons} name="camera" size="lg" color="gray.400" />
                      </Box>
                    ))}
                  </HStack>
                </VStack>
              )}
            </VStack>
          </ScrollView>
        </Modal.Body>
        <Modal.Footer>
          <HStack space={2} justifyContent="flex-end">
            <Button
              variant="ghost"
              onPress={() => setSelectedGoal(null)}
              accessibilityLabel={t('budget:goalsHistory.goalDetail.close', 'Close')}
            >
              {t('budget:goalsHistory.goalDetail.close', 'Close')}
            </Button>
            <Button
              leftIcon={<Icon as={Ionicons} name="share-social" />}
              accessibilityLabel={t('budget:goalsHistory.goalDetail.share', 'Share')}
            >
              {t('budget:goalsHistory.goalDetail.share', 'Share')}
            </Button>
            <Button
              variant="outline"
              leftIcon={<Icon as={Ionicons} name="download" />}
              accessibilityLabel={t('budget:goalsHistory.goalDetail.export', 'Export')}
            >
              {t('budget:goalsHistory.goalDetail.export', 'Export')}
            </Button>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );

  // ============================================================================
  // Main Render
  // ============================================================================

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Box flex={1} bg="gray.50" safeArea>
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space={4} p={4}>
            {/* Header with Back Button */}
            <HStack alignItems="center" mb={2}>
              <Button
                variant="ghost"
                leftIcon={<Icon as={Ionicons} name="arrow-back" />}
                onPress={() => router.back()}
                accessibilityLabel={t(
                  'budget:goalsHistory.accessibility.backButton',
                  'Go back to goals screen'
                )}
              >
                {t('budget:goalsHistory.backToGoals', 'Back to Goals')}
              </Button>
            </HStack>

            {/* Page Header */}
            <Box bg="white" rounded="xl" shadow={2} overflow="hidden">
              <LinearGradient
                colors={['#3B82F6', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 20 }}
              >
                <VStack space={2} alignItems="center">
                  <HStack space={2} alignItems="center">
                    <Icon as={Ionicons} name="trophy" size="lg" color="white" />
                    <Heading size="lg" color="white" textAlign="center">
                      {t('budget:goalsHistory.title', 'Goals History & Achievements')}
                    </Heading>
                    <Icon as={Ionicons} name="sparkles" size="lg" color="white" />
                  </HStack>
                  <Text fontSize="sm" color="white" textAlign="center" opacity={0.9}>
                    {t(
                      'budget:goalsHistory.subtitle',
                      "Celebrate your family's incredible journey and amazing accomplishments!"
                    )}
                  </Text>
                </VStack>
              </LinearGradient>
            </Box>

            {/* Navigation Tabs */}
            <Box bg="white" rounded="xl" shadow={2} p={2}>
              <HStack space={2}>
                <Button
                  flex={1}
                  variant={activeTab === 'overview' ? 'solid' : 'ghost'}
                  onPress={() => setActiveTab('overview')}
                  size="sm"
                  accessibilityLabel={t(
                    'budget:goalsHistory.accessibility.tabButton',
                    { tab: t('budget:goalsHistory.tabs.overview', 'Overview') }
                  )}
                >
                  <VStack space={0} alignItems="center">
                    <Icon as={Ionicons} name="bar-chart" size="sm" />
                    <Text fontSize="xs">
                      {t('budget:goalsHistory.tabs.overview', 'Overview')}
                    </Text>
                  </VStack>
                </Button>
                <Button
                  flex={1}
                  variant={activeTab === 'achievements' ? 'solid' : 'ghost'}
                  onPress={() => setActiveTab('achievements')}
                  size="sm"
                  accessibilityLabel={t(
                    'budget:goalsHistory.accessibility.tabButton',
                    { tab: t('budget:goalsHistory.tabs.achievements', 'Achievements') }
                  )}
                >
                  <VStack space={0} alignItems="center">
                    <Icon as={Ionicons} name="medal" size="sm" />
                    <Text fontSize="xs">
                      {t('budget:goalsHistory.tabs.achievements', 'Achievements')} (
                      {mockAchievements.length})
                    </Text>
                  </VStack>
                </Button>
                <Button
                  flex={1}
                  variant={activeTab === 'completed' ? 'solid' : 'ghost'}
                  onPress={() => setActiveTab('completed')}
                  size="sm"
                  accessibilityLabel={t(
                    'budget:goalsHistory.accessibility.tabButton',
                    { tab: t('budget:goalsHistory.tabs.completed', 'Completed Goals') }
                  )}
                >
                  <VStack space={0} alignItems="center">
                    <Icon as={Ionicons} name="checkmark-circle" size="sm" />
                    <Text fontSize="xs">
                      {t('budget:goalsHistory.tabs.completed', 'Completed')} (
                      {mockCompletedGoals.length})
                    </Text>
                  </VStack>
                </Button>
              </HStack>
            </Box>

            {/* Tab Content */}
            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'achievements' && renderAchievementsTab()}
            {activeTab === 'completed' && renderCompletedTab()}
          </VStack>
        </ScrollView>

        {/* Goal Detail Modal */}
        {renderGoalDetailModal()}
      </Box>
    </KeyboardAvoidingView>
  );
}
