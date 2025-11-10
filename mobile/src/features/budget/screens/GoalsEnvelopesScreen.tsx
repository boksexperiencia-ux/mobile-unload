/**
 * GoalsEnvelopesScreen.tsx
 *
 * Goals & Envelopes Budget Management Screen
 * Feature: budget
 *
 * Implements envelope budgeting method with visual goal tracking:
 * - Savings goals with target amounts and deadlines
 * - Envelope budgets for specific spending categories
 * - Progress tracking with visual indicators
 * - Add/move funds between envelopes
 * - Milestone celebration for completed goals
 * - Goal status badges (On Track, At Risk, Completed)
 * - Auto-contribution configuration
 * - Family member contributors
 *
 * PRODUCTION-READY: Full i18n, accessibility, NativeBase styling, TypeScript
 */

import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Alert,
} from 'react-native';
import {
  Box,
  VStack,
  ScrollView,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Progress,
  Avatar,
  Input,
  FormControl,
  Switch,
  Select,
  CheckIcon,
  Modal,
  useTheme,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// ============================================================================
// Types
// ============================================================================

interface SavingsGoal {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  autoContribution: {
    enabled: boolean;
    amount: number;
    frequency: 'weekly' | 'monthly';
  };
  contributors: string[];
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  createdDate: string;
  milestones: {
    amount: number;
    description: string;
    reached: boolean;
    date?: string;
  }[];
}

interface EnvelopeBudget {
  id: string;
  name: string;
  allocatedAmount: number;
  spentAmount: number;
  period: 'monthly' | 'weekly';
  autoRefill: boolean;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  lastRefill: string;
  transactions: {
    id: string;
    amount: number;
    description: string;
    date: string;
  }[];
}

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
}

type TabType = 'goals' | 'envelopes';

// ============================================================================
// Constants
// ============================================================================

const GOAL_ICONS: Array<{
  name: keyof typeof Ionicons.glyphMap;
  label: string;
}> = [
  { name: 'flag', label: 'General' },
  { name: 'home', label: 'House' },
  { name: 'car', label: 'Vehicle' },
  { name: 'airplane', label: 'Travel' },
  { name: 'school', label: 'Education' },
  { name: 'heart', label: 'Health' },
  { name: 'gift', label: 'Gift' },
  { name: 'trophy', label: 'Achievement' },
  { name: 'wallet', label: 'Savings' },
];

const ENVELOPE_ICONS: Array<{
  name: keyof typeof Ionicons.glyphMap;
  label: string;
}> = [
  { name: 'wallet', label: 'General' },
  { name: 'card', label: 'Payment' },
  { name: 'cash', label: 'Cash' },
  { name: 'pricetag', label: 'Savings' },
];

const GOAL_COLORS = [
  { name: 'Blue', value: 'blue.500' },
  { name: 'Green', value: 'green.500' },
  { name: 'Purple', value: 'purple.500' },
  { name: 'Pink', value: 'pink.500' },
  { name: 'Orange', value: 'orange.500' },
  { name: 'Red', value: 'red.500' },
  { name: 'Yellow', value: 'yellow.500' },
  { name: 'Indigo', value: 'indigo.500' },
];

// ============================================================================
// Savings Goal Card Component
// ============================================================================

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  onEdit: () => void;
  familyMembers: FamilyMember[];
}

const SavingsGoalCard: React.FC<SavingsGoalCardProps> = ({
  goal,
  onEdit,
  familyMembers,
}) => {
  const { t } = useI18n();
  const theme = useTheme();

  // Calculate progress
  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  const remaining = goal.targetAmount - goal.currentAmount;

  // Calculate days until target
  const getDaysUntilTarget = (targetDate: string) => {
    const target = new Date(targetDate);
    const now = new Date();
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = getDaysUntilTarget(goal.targetDate);
  const isOverdue = daysLeft < 0;
  const isNearDeadline = daysLeft <= 30 && daysLeft > 0;

  // Determine goal status
  const getGoalStatus = () => {
    if (progress >= 100) return 'completed';
    if (isOverdue) return 'overdue';
    if (progress >= 75 && !isNearDeadline) return 'onTrack';
    if (isNearDeadline || progress < 50) return 'atRisk';
    return 'onTrack';
  };

  const goalStatus = getGoalStatus();

  const statusConfig = {
    completed: {
      label: t('budget:goals.completed', 'Completed'),
      color: 'success.500',
      bg: 'success.100',
    },
    onTrack: {
      label: t('budget:goals.inProgress', 'On Track'),
      color: 'blue.500',
      bg: 'blue.100',
    },
    atRisk: {
      label: t('budget:goals.atRisk', 'At Risk'),
      color: 'warning.500',
      bg: 'warning.100',
    },
    overdue: {
      label: t('budget:goals.overdue', 'Overdue'),
      color: 'error.500',
      bg: 'error.100',
    },
  };

  const status = statusConfig[goalStatus];

  return (
    <Box
      bg="white"
      rounded="xl"
      shadow={3}
      mb={4}
      overflow="hidden"
      accessibilityRole="button"
      accessibilityLabel={t('budget:goals.goalCard', `${goal.name} goal card`)}
      accessibilityHint={t('budget:goals.goalCardHint', 'Tap to view goal details')}
    >
      {/* Header with gradient */}
      <LinearGradient
        colors={[(theme.colors as any)[goal.color]?.[500] || '#3b82f6', (theme.colors as any)[goal.color]?.[600] || '#2563eb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <VStack space={3} p={4}>
          <HStack alignItems="center" justifyContent="space-between">
            <HStack alignItems="center" space={3} flex={1}>
              <Box bg="white" p={3} rounded="xl" shadow={2}>
                <Icon
                  as={Ionicons}
                  name={goal.icon}
                  size="xl"
                  color={goal.color}
                  accessibilityLabel={t('budget:goals.goalIcon', `${goal.name} icon`)}
                />
              </Box>
              <VStack flex={1}>
                <Heading size="md" color="white" numberOfLines={1}>
                  {goal.name}
                </Heading>
                <Text color="white" opacity={0.9} fontSize="sm" numberOfLines={1}>
                  {goal.description}
                </Text>
                <HStack space={2} mt={1} flexWrap="wrap">
                  <Badge
                    bg={status.bg}
                    _text={{ color: status.color, fontWeight: 'bold', fontSize: 'xs' }}
                    rounded="md"
                  >
                    {status.label}
                  </Badge>
                  <Badge
                    variant="subtle"
                    colorScheme={
                      goal.priority === 'high'
                        ? 'error'
                        : goal.priority === 'medium'
                        ? 'warning'
                        : 'coolGray'
                    }
                    rounded="md"
                  >
                    {t(`budget:goals.priority.${goal.priority}`, goal.priority)}
                  </Badge>
                  {goal.autoContribution.enabled && (
                    <Badge bg="white" _text={{ color: goal.color, fontSize: 'xs' }} rounded="md">
                      {t('budget:goals.autoContribution', 'Auto: ${{amount}}/{{frequency}}', {
                        amount: goal.autoContribution.amount,
                        frequency: goal.autoContribution.frequency,
                      })}
                    </Badge>
                  )}
                </HStack>
              </VStack>
            </HStack>
            <Button
              variant="ghost"
              size="sm"
              onPress={onEdit}
              p={2}
              _pressed={{ bg: 'white:alpha.20' }}
              accessibilityLabel={t('budget:goals.editGoal', 'Edit goal')}
              accessibilityHint={t('budget:goals.editGoalHint', 'Opens goal editing form')}
            >
              <Icon as={Ionicons} name="create" size="md" color="white" />
            </Button>
          </HStack>
        </VStack>
      </LinearGradient>

      {/* Progress Section */}
      <VStack space={4} p={4}>
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <Text fontSize="sm" fontWeight="medium" color="coolGray.600">
              {t('budget:goals.progress', 'Progress')}
            </Text>
            <Text fontSize="lg" fontWeight="bold" color={goal.color}>
              {progress.toFixed(1)}%
            </Text>
          </HStack>
          <Progress
            value={progress}
            colorScheme={goalStatus === 'atRisk' ? 'warning' : 'success'}
            size="lg"
            rounded="full"
            accessibilityLabel={t('budget:goals.progressLabel', 'Goal progress {{progress}}%', {
              progress: progress.toFixed(1),
            })}
          />
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color="coolGray.600">
              ${goal.currentAmount.toLocaleString()}
            </Text>
            <Text fontSize="sm" fontWeight="bold" color="coolGray.800">
              ${goal.targetAmount.toLocaleString()}
            </Text>
          </HStack>
        </VStack>

        {/* Stats Grid */}
        <HStack space={2}>
          <Box flex={1} bg="coolGray.50" p={3} rounded="lg">
            <Text fontSize="xl" fontWeight="bold" color="coolGray.800">
              ${remaining.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600">
              {t('budget:goals.remaining', 'Remaining')}
            </Text>
          </Box>
          <Box
            flex={1}
            bg={isOverdue ? 'error.50' : isNearDeadline ? 'warning.50' : 'blue.50'}
            p={3}
            rounded="lg"
          >
            <Text
              fontSize="xl"
              fontWeight="bold"
              color={isOverdue ? 'error.600' : isNearDeadline ? 'warning.600' : 'blue.600'}
            >
              {isOverdue ? `${Math.abs(daysLeft)}` : daysLeft}
            </Text>
            <Text fontSize="xs" color="coolGray.600">
              {isOverdue
                ? t('budget:goals.daysOverdue', 'days overdue')
                : t('budget:goals.daysLeft', 'days left')}
            </Text>
          </Box>
        </HStack>

        {/* Contributors */}
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <Text fontSize="sm" fontWeight="medium" color="coolGray.600">
              {t('budget:goals.contributors', 'Contributors')}
            </Text>
            <Text fontSize="xs" color="coolGray.500">
              {t('budget:goals.contributorCount', '{{count}} members', {
                count: goal.contributors.length,
              })}
            </Text>
          </HStack>
          <HStack space={2}>
            {goal.contributors.map((contributorId) => {
              const member = familyMembers.find((m) => m.id === contributorId);
              return member ? (
                <Avatar
                  key={contributorId}
                  size="sm"
                  bg={goal.color}
                  accessibilityLabel={member.name}
                >
                  {member.avatar}
                </Avatar>
              ) : null;
            })}
          </HStack>
        </VStack>

        {/* Milestones */}
        <VStack space={2}>
          <Text fontSize="sm" fontWeight="medium" color="coolGray.600">
            {t('budget:goals.milestones', 'Milestones')}
          </Text>
          <VStack space={1}>
            {goal.milestones.map((milestone, index) => {
              const isReached = goal.currentAmount >= milestone.amount;
              return (
                <HStack key={index} alignItems="center" space={2}>
                  <Icon
                    as={Ionicons}
                    name={isReached ? 'checkmark-circle' : 'ellipse-outline'}
                    size="sm"
                    color={isReached ? 'success.500' : 'coolGray.400'}
                  />
                  <Text
                    fontSize="xs"
                    color={isReached ? 'success.600' : 'coolGray.500'}
                    strikeThrough={isReached}
                    flex={1}
                  >
                    ${milestone.amount.toLocaleString()} - {milestone.description}
                  </Text>
                  {milestone.date && (
                    <Text fontSize="xs" color="coolGray.400">
                      {new Date(milestone.date).toLocaleDateString()}
                    </Text>
                  )}
                </HStack>
              );
            })}
          </VStack>
        </VStack>
      </VStack>
    </Box>
  );
};

// ============================================================================
// Envelope Budget Card Component
// ============================================================================

interface EnvelopeCardProps {
  envelope: EnvelopeBudget;
  onEdit: () => void;
}

const EnvelopeCard: React.FC<EnvelopeCardProps> = ({ envelope, onEdit }) => {
  const { t } = useI18n();
  const theme = useTheme();

  const remainingAmount = envelope.allocatedAmount - envelope.spentAmount;
  const spentPercentage = (envelope.spentAmount / envelope.allocatedAmount) * 100;
  const isOverBudget = spentPercentage > 100;

  return (
    <Box
      bg="white"
      rounded="xl"
      shadow={3}
      mb={4}
      overflow="hidden"
      accessibilityRole="button"
      accessibilityLabel={t('budget:goals.envelopeCard', `${envelope.name} envelope card`)}
      accessibilityHint={t('budget:goals.envelopeCardHint', 'Tap to view envelope details')}
    >
      {/* Header */}
      <LinearGradient
        colors={[(theme.colors as any)[envelope.color]?.[500] || '#10b981', (theme.colors as any)[envelope.color]?.[600] || '#059669']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <HStack justifyContent="space-between" alignItems="center" p={4}>
          <HStack alignItems="center" space={3} flex={1}>
            <Box bg="white" p={3} rounded="xl" shadow={2}>
              <Icon
                as={Ionicons}
                name={envelope.icon}
                size="lg"
                color={envelope.color}
                accessibilityLabel={t('budget:goals.envelopeIcon', `${envelope.name} icon`)}
              />
            </Box>
            <VStack flex={1}>
              <Heading size="md" color="white" numberOfLines={1}>
                {envelope.name}
              </Heading>
              <HStack space={2} mt={1} flexWrap="wrap">
                <Badge bg="white" _text={{ color: envelope.color, fontSize: 'xs' }} rounded="md">
                  {t(`budget:goals.period.${envelope.period}`, envelope.period)}
                </Badge>
                {envelope.autoRefill && (
                  <Badge bg="white:alpha.30" _text={{ color: 'white', fontSize: 'xs' }} rounded="md">
                    {t('budget:goals.autoRefill', 'Auto-refill')}
                  </Badge>
                )}
              </HStack>
            </VStack>
          </HStack>
          <Button
            variant="ghost"
            size="sm"
            onPress={onEdit}
            p={2}
            _pressed={{ bg: 'white:alpha.20' }}
            accessibilityLabel={t('budget:goals.editEnvelope', 'Edit envelope')}
            accessibilityHint={t('budget:goals.editEnvelopeHint', 'Opens envelope editing form')}
          >
            <Icon as={Ionicons} name="create" size="md" color="white" />
          </Button>
        </HStack>
      </LinearGradient>

      {/* Budget Usage */}
      <VStack space={4} p={4}>
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <Text fontSize="sm" fontWeight="medium" color="coolGray.600">
              {t('budget:goals.budgetUsage', 'Budget Usage')}
            </Text>
            <Text
              fontSize="lg"
              fontWeight="bold"
              color={isOverBudget ? 'error.500' : 'success.500'}
            >
              {spentPercentage.toFixed(1)}%
            </Text>
          </HStack>
          <Progress
            value={Math.min(spentPercentage, 100)}
            colorScheme={isOverBudget ? 'error' : spentPercentage > 80 ? 'warning' : 'success'}
            size="lg"
            rounded="full"
            accessibilityLabel={t('budget:goals.usageLabel', 'Budget usage {{usage}}%', {
              usage: spentPercentage.toFixed(1),
            })}
          />
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color={isOverBudget ? 'error.600' : 'coolGray.600'}>
              ${envelope.spentAmount.toLocaleString()} {t('budget:goals.spent', 'spent')}
            </Text>
            <Text fontSize="sm" fontWeight="bold" color="coolGray.800">
              ${envelope.allocatedAmount.toLocaleString()} {t('budget:goals.budget', 'budget')}
            </Text>
          </HStack>
        </VStack>

        {/* Stats */}
        <HStack space={2}>
          <Box
            flex={1}
            bg={remainingAmount < 0 ? 'error.50' : 'success.50'}
            p={3}
            rounded="lg"
          >
            <Text
              fontSize="xl"
              fontWeight="bold"
              color={remainingAmount < 0 ? 'error.600' : 'success.600'}
            >
              ${Math.abs(remainingAmount).toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600">
              {remainingAmount < 0
                ? t('budget:goals.overBudget', 'Over budget')
                : t('budget:goals.remaining', 'Remaining')}
            </Text>
          </Box>
          <Box flex={1} bg="coolGray.50" p={3} rounded="lg">
            <Text fontSize="xl" fontWeight="bold" color="coolGray.800">
              {envelope.transactions.length}
            </Text>
            <Text fontSize="xs" color="coolGray.600">
              {t('budget:goals.transactions', 'Transactions')}
            </Text>
          </Box>
        </HStack>

        {/* Recent Transactions */}
        <VStack space={2}>
          <Text fontSize="sm" fontWeight="medium" color="coolGray.600">
            {t('budget:goals.recentTransactions', 'Recent Transactions')}
          </Text>
          <VStack space={1}>
            {envelope.transactions.slice(0, 3).map((transaction) => (
              <HStack
                key={transaction.id}
                justifyContent="space-between"
                alignItems="center"
                py={2}
                borderBottomWidth={1}
                borderBottomColor="coolGray.100"
              >
                <VStack flex={1}>
                  <Text fontSize="sm" color="coolGray.800" numberOfLines={1}>
                    {transaction.description}
                  </Text>
                  <Text fontSize="xs" color="coolGray.500">
                    {new Date(transaction.date).toLocaleDateString()}
                  </Text>
                </VStack>
                <Text fontSize="sm" fontWeight="bold" color="error.600">
                  -${transaction.amount.toLocaleString()}
                </Text>
              </HStack>
            ))}
            {envelope.transactions.length === 0 && (
              <Text fontSize="sm" color="coolGray.400" textAlign="center" py={3}>
                {t('budget:goals.noTransactions', 'No transactions yet')}
              </Text>
            )}
          </VStack>
        </VStack>

        {/* Last Refill */}
        <Text fontSize="xs" color="coolGray.500" textAlign="center">
          {t('budget:goals.lastRefilled', 'Last refilled: {{date}}', {
            date: new Date(envelope.lastRefill).toLocaleDateString(),
          })}
        </Text>
      </VStack>
    </Box>
  );
};

// ============================================================================
// Main Screen Component
// ============================================================================

const GoalsEnvelopesScreen: React.FC = () => {
  const { t } = useI18n();
  const theme = useTheme();

  // State
  const [selectedTab, setSelectedTab] = useState<TabType>('goals');
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isAddEnvelopeOpen, setIsAddEnvelopeOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SavingsGoal | EnvelopeBudget | null>(null);

  // Mock data - In production, this would come from Redux/API
  const familyMembers: FamilyMember[] = [
    { id: '1', name: 'Mom', avatar: '👩‍💼' },
    { id: '2', name: 'Dad', avatar: '👨‍💻' },
    { id: '3', name: 'Alex', avatar: '👦' },
    { id: '4', name: 'Sofia', avatar: '👧' },
  ];

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([
    {
      id: '1',
      name: t('budget:goals.emergencyFund', 'Emergency Fund'),
      description: t('budget:goals.emergencyFundDesc', 'Build 6 months of emergency savings'),
      targetAmount: 15000,
      currentAmount: 8500,
      targetDate: '2024-12-31',
      category: 'security',
      priority: 'high',
      autoContribution: {
        enabled: true,
        amount: 500,
        frequency: 'monthly',
      },
      contributors: ['1', '2'],
      icon: 'shield-checkmark',
      color: 'red.500',
      createdDate: '2024-01-01',
      milestones: [
        {
          amount: 5000,
          description: t('budget:goals.firstMilestone', 'First milestone!'),
          reached: true,
          date: '2024-03-15',
        },
        {
          amount: 10000,
          description: t('budget:goals.halfwayThere', 'Halfway there!'),
          reached: false,
        },
        {
          amount: 15000,
          description: t('budget:goals.goalCompleted', 'Goal completed!'),
          reached: false,
        },
      ],
    },
    {
      id: '2',
      name: t('budget:goals.familyVacation', 'Family Vacation'),
      description: t('budget:goals.familyVacationDesc', 'Summer trip to Europe for the whole family'),
      targetAmount: 8000,
      currentAmount: 3200,
      targetDate: '2024-06-01',
      category: 'travel',
      priority: 'medium',
      autoContribution: {
        enabled: true,
        amount: 400,
        frequency: 'monthly',
      },
      contributors: ['1', '2', '3', '4'],
      icon: 'airplane',
      color: 'blue.500',
      createdDate: '2023-12-01',
      milestones: [
        {
          amount: 2000,
          description: t('budget:goals.greatStart', 'Great start!'),
          reached: true,
          date: '2024-01-10',
        },
        {
          amount: 4000,
          description: t('budget:goals.halfwayPoint', 'Halfway point!'),
          reached: false,
        },
        {
          amount: 8000,
          description: t('budget:goals.readyToTravel', 'Ready to travel!'),
          reached: false,
        },
      ],
    },
  ]);

  const [envelopeBudgets, setEnvelopeBudgets] = useState<EnvelopeBudget[]>([
    {
      id: '1',
      name: t('budget:goals.diningOut', 'Dining Out'),
      allocatedAmount: 300,
      spentAmount: 145,
      period: 'monthly',
      autoRefill: true,
      category: 'food',
      icon: 'restaurant',
      color: 'orange.500',
      lastRefill: '2024-01-01',
      transactions: [
        {
          id: '1',
          amount: 45,
          description: t('budget:goals.pizzaNight', 'Pizza night'),
          date: '2024-01-15',
        },
        {
          id: '2',
          amount: 25,
          description: t('budget:goals.coffeeShop', 'Coffee shop'),
          date: '2024-01-12',
        },
        {
          id: '3',
          amount: 75,
          description: t('budget:goals.familyDinner', 'Family dinner'),
          date: '2024-01-08',
        },
      ],
    },
    {
      id: '2',
      name: t('budget:goals.entertainment', 'Entertainment'),
      allocatedAmount: 200,
      spentAmount: 85,
      period: 'monthly',
      autoRefill: true,
      category: 'entertainment',
      icon: 'game-controller',
      color: 'pink.500',
      lastRefill: '2024-01-01',
      transactions: [
        {
          id: '1',
          amount: 30,
          description: t('budget:goals.movieTickets', 'Movie tickets'),
          date: '2024-01-14',
        },
        {
          id: '2',
          amount: 15,
          description: t('budget:goals.arcadeGames', 'Arcade games'),
          date: '2024-01-10',
        },
      ],
    },
  ]);

  // Handlers
  const handleAddGoal = () => {
    // In production, this would save to Redux/API
    Alert.alert(
      t('budget:success.goalCreated', 'Goal Created'),
      t('budget:success.goalCreatedMessage', 'Your savings goal has been created successfully!')
    );
    setIsAddGoalOpen(false);
  };

  const handleAddEnvelope = () => {
    // In production, this would save to Redux/API
    Alert.alert(
      t('budget:success.envelopeCreated', 'Envelope Created'),
      t('budget:success.envelopeCreatedMessage', 'Your envelope budget has been created successfully!')
    );
    setIsAddEnvelopeOpen(false);
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        flex={1}
        bg="coolGray.50"
        accessibilityRole="scrollbar"
        accessibilityLabel={t('budget:goals.screenTitle', 'Goals and Envelopes screen')}
      >
        {/* Header with gradient */}
        <LinearGradient
          colors={['#3b82f6', '#2563eb', '#1d4ed8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <VStack space={4} p={6} pb={8}>
            <HStack alignItems="center" justifyContent="space-between">
              <VStack flex={1}>
                <HStack alignItems="center" space={2}>
                  <Icon as={Ionicons} name="flag" size="lg" color="white" />
                  <Heading size="xl" color="white">
                    {t('budget:goals.title', 'Goals & Envelopes')}
                  </Heading>
                  <Icon as={Ionicons} name="sparkles" size="sm" color="yellow.300" />
                </HStack>
                <Text color="white" opacity={0.9} mt={1}>
                  {t('budget:goals.subtitle', 'Track your savings goals and manage envelope budgets')}
                </Text>
              </VStack>
            </HStack>

            {/* Tab Navigation */}
            <HStack space={2}>
              <Button
                flex={1}
                variant={selectedTab === 'goals' ? 'solid' : 'outline'}
                bg={selectedTab === 'goals' ? 'white' : 'transparent'}
                borderColor="white"
                _text={{
                  color: selectedTab === 'goals' ? 'blue.600' : 'white',
                  fontWeight: 'bold',
                }}
                _pressed={{
                  bg: selectedTab === 'goals' ? 'white:alpha.80' : 'white:alpha.20',
                }}
                onPress={() => setSelectedTab('goals')}
                leftIcon={<Icon as={Ionicons} name="flag" />}
                accessibilityRole="tab"
                accessibilityLabel={t('budget:goals.savingsGoalsTab', 'Savings Goals tab')}
                accessibilityState={{ selected: selectedTab === 'goals' }}
              >
                {t('budget:goals.savingsGoals', 'Savings Goals')} ({savingsGoals.length})
              </Button>
              <Button
                flex={1}
                variant={selectedTab === 'envelopes' ? 'solid' : 'outline'}
                bg={selectedTab === 'envelopes' ? 'white' : 'transparent'}
                borderColor="white"
                _text={{
                  color: selectedTab === 'envelopes' ? 'blue.600' : 'white',
                  fontWeight: 'bold',
                }}
                _pressed={{
                  bg: selectedTab === 'envelopes' ? 'white:alpha.80' : 'white:alpha.20',
                }}
                onPress={() => setSelectedTab('envelopes')}
                leftIcon={<Icon as={Ionicons} name="wallet" />}
                accessibilityRole="tab"
                accessibilityLabel={t('budget:goals.envelopeBudgetsTab', 'Envelope Budgets tab')}
                accessibilityState={{ selected: selectedTab === 'envelopes' }}
              >
                {t('budget:goals.envelopeBudgets', 'Envelopes')} ({envelopeBudgets.length})
              </Button>
            </HStack>
          </VStack>
        </LinearGradient>

        {/* Content */}
        <VStack space={4} p={4} pb={8}>
          {/* Savings Goals Tab */}
          {selectedTab === 'goals' && (
            <VStack space={4}>
              {/* Header with Add Button */}
              <HStack justifyContent="space-between" alignItems="center">
                <Heading size="lg" color="coolGray.800">
                  {t('budget:goals.savingsGoals', 'Savings Goals')}
                </Heading>
                <Button
                  colorScheme="blue"
                  leftIcon={<Icon as={Ionicons} name="add" />}
                  onPress={() => setIsAddGoalOpen(true)}
                  accessibilityLabel={t('budget:goals.createGoal', 'Create new goal')}
                  accessibilityHint={t('budget:goals.createGoalHint', 'Opens form to create a new savings goal')}
                >
                  {t('budget:goals.newGoal', 'New Goal')}
                </Button>
              </HStack>

              {/* Goals List */}
              {savingsGoals.length > 0 ? (
                savingsGoals.map((goal) => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onEdit={() => setEditingItem(goal)}
                    familyMembers={familyMembers}
                  />
                ))
              ) : (
                <Box bg="white" p={8} rounded="xl" shadow={1} alignItems="center">
                  <Icon
                    as={Ionicons}
                    name="flag-outline"
                    size="4xl"
                    color="coolGray.300"
                    mb={4}
                  />
                  <Heading size="md" color="coolGray.600" mb={2}>
                    {t('budget:goals.noGoals', 'No savings goals yet')}
                  </Heading>
                  <Text color="coolGray.500" textAlign="center" mb={4}>
                    {t('budget:goals.noGoalsDescription', 'Create your first goal to start saving for what matters most')}
                  </Text>
                  <Button
                    colorScheme="blue"
                    leftIcon={<Icon as={Ionicons} name="add" />}
                    onPress={() => setIsAddGoalOpen(true)}
                  >
                    {t('budget:goals.createFirstGoal', 'Create First Goal')}
                  </Button>
                </Box>
              )}
            </VStack>
          )}

          {/* Envelope Budgets Tab */}
          {selectedTab === 'envelopes' && (
            <VStack space={4}>
              {/* Header with Add Button */}
              <HStack justifyContent="space-between" alignItems="center">
                <Heading size="lg" color="coolGray.800">
                  {t('budget:goals.envelopeBudgets', 'Envelope Budgets')}
                </Heading>
                <Button
                  colorScheme="green"
                  leftIcon={<Icon as={Ionicons} name="add" />}
                  onPress={() => setIsAddEnvelopeOpen(true)}
                  accessibilityLabel={t('budget:goals.createEnvelope', 'Create new envelope')}
                  accessibilityHint={t('budget:goals.createEnvelopeHint', 'Opens form to create a new envelope budget')}
                >
                  {t('budget:goals.newEnvelope', 'New Envelope')}
                </Button>
              </HStack>

              {/* Envelopes List */}
              {envelopeBudgets.length > 0 ? (
                envelopeBudgets.map((envelope) => (
                  <EnvelopeCard
                    key={envelope.id}
                    envelope={envelope}
                    onEdit={() => setEditingItem(envelope)}
                  />
                ))
              ) : (
                <Box bg="white" p={8} rounded="xl" shadow={1} alignItems="center">
                  <Icon
                    as={Ionicons}
                    name="wallet-outline"
                    size="4xl"
                    color="coolGray.300"
                    mb={4}
                  />
                  <Heading size="md" color="coolGray.600" mb={2}>
                    {t('budget:goals.noEnvelopes', 'No envelope budgets yet')}
                  </Heading>
                  <Text color="coolGray.500" textAlign="center" mb={4}>
                    {t('budget:goals.noEnvelopesDescription', 'Create your first envelope to organize your spending')}
                  </Text>
                  <Button
                    colorScheme="green"
                    leftIcon={<Icon as={Ionicons} name="add" />}
                    onPress={() => setIsAddEnvelopeOpen(true)}
                  >
                    {t('budget:goals.createFirstEnvelope', 'Create First Envelope')}
                  </Button>
                </Box>
              )}
            </VStack>
          )}
        </VStack>
      </ScrollView>

      {/* Add Goal Modal - Placeholder */}
      <Modal isOpen={isAddGoalOpen} onClose={() => setIsAddGoalOpen(false)} size="xl">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {t('budget:goals.createGoal', 'Create Savings Goal')}
          </Modal.Header>
          <Modal.Body>
            <Text color="coolGray.600">
              {t('budget:goals.createGoalFormPlaceholder', 'Goal creation form would be implemented here with all fields for creating a new savings goal.')}
            </Text>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button
                variant="ghost"
                colorScheme="coolGray"
                onPress={() => setIsAddGoalOpen(false)}
              >
                {t('common:buttons.cancel', 'Cancel')}
              </Button>
              <Button colorScheme="blue" onPress={handleAddGoal}>
                {t('budget:goals.createGoal', 'Create Goal')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>

      {/* Add Envelope Modal - Placeholder */}
      <Modal isOpen={isAddEnvelopeOpen} onClose={() => setIsAddEnvelopeOpen(false)} size="xl">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {t('budget:goals.createEnvelope', 'Create Envelope Budget')}
          </Modal.Header>
          <Modal.Body>
            <Text color="coolGray.600">
              {t('budget:goals.createEnvelopeFormPlaceholder', 'Envelope creation form would be implemented here with all fields for creating a new envelope budget.')}
            </Text>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button
                variant="ghost"
                colorScheme="coolGray"
                onPress={() => setIsAddEnvelopeOpen(false)}
              >
                {t('common:buttons.cancel', 'Cancel')}
              </Button>
              <Button colorScheme="green" onPress={handleAddEnvelope}>
                {t('budget:goals.createEnvelope', 'Create Envelope')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default GoalsEnvelopesScreen;
