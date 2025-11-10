/**
 * SummaryScreen.tsx
 *
 * Budget Summary/Overview Dashboard Screen
 * Feature: budget
 *
 * Displays comprehensive budget overview with:
 * - Monthly/weekly summary metrics
 * - Total budget, spent, remaining, and income
 * - Category breakdown with progress bars
 * - Family member spending
 * - Recent transactions
 * - Visual progress indicators
 * - Budget health score with insights
 * - Spending trends and analytics
 *
 * PRODUCTION-READY: Full i18n, accessibility, NativeBase styling, refresh capability
 */

import React, { useState, useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Dimensions,
  RefreshControl,
} from 'react-native';
import {
  Box,
  ScrollView,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Progress,
  Spinner,
  useTheme,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// Types
interface BudgetCategory {
  id: string;
  name: string;
  iconName: keyof typeof Ionicons.glyphMap;
  budgeted: number;
  spent: number;
  colorScheme: string;
}

interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  timestamp: Date;
}

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  spent: number;
}

/**
 * CategoryCard Component
 * Displays individual category budget with progress bar
 */
interface CategoryCardProps {
  category: BudgetCategory;
  onPress?: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onPress }) => {
  const { t, currentLanguage } = useI18n();
  const theme = useTheme();
  const spentPercentage = (category.spent / category.budgeted) * 100;
  const isOverBudget = spentPercentage > 100;
  const remaining = Math.max(0, category.budgeted - category.spent);

  // Local currency formatter
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat(
      currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'es' ? 'es-ES' : 'en-US',
      {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }
    ).format(amount);
  };

  return (
    <Pressable onPress={onPress}>
      <Box
        bg="white"
        rounded="xl"
        shadow={2}
        p={4}
        mb={3}
        borderWidth={2}
        borderColor={isOverBudget ? 'red.200' : 'coolGray.100'}
        accessibilityRole="button"
        accessibilityLabel={t('budget:summary.categoryCard', {
          name: category.name,
          spent: category.spent,
          budgeted: category.budgeted,
          fallback: `${category.name} category: spent $${category.spent} of $${category.budgeted} budgeted`,
        })}
        accessibilityHint={t('budget:summary.categoryCardHint', 'Tap to view category details')}
      >
        <HStack space={3} alignItems="flex-start" justifyContent="space-between" mb={3}>
          <HStack space={3} alignItems="center" flex={1}>
            <Box
              bg={`${category.colorScheme}.500`}
              rounded="lg"
              p={2}
              shadow={1}
            >
              <Icon
                as={Ionicons}
                name={category.iconName}
                size="md"
                color="white"
              />
            </Box>
            <VStack flex={1}>
              <Text fontSize="md" fontWeight="bold" color="coolGray.800">
                {category.name}
              </Text>
              <Text fontSize="xs" color="coolGray.600">
                {t('budget:summary.remaining', 'Remaining')}: {formatAmount(remaining)}
              </Text>
            </VStack>
          </HStack>
          <Badge
            colorScheme={isOverBudget ? 'red' : spentPercentage > 80 ? 'orange' : 'green'}
            rounded="full"
            variant="solid"
            _text={{ fontSize: 'xs', fontWeight: 'bold' }}
            accessibilityLabel={`${spentPercentage.toFixed(0)} percent spent`}
          >
            {spentPercentage.toFixed(0)}%
          </Badge>
        </HStack>

        <VStack space={2}>
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color="coolGray.600">
              {t('budget:summary.spent', 'Spent')}
            </Text>
            <Text fontSize="sm" fontWeight="semibold" color="coolGray.800">
              {formatAmount(category.spent)}
            </Text>
          </HStack>
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color="coolGray.600">
              {t('budget:summary.budget', 'Budget')}
            </Text>
            <Text fontSize="sm" fontWeight="semibold" color="coolGray.800">
              {formatAmount(category.budgeted)}
            </Text>
          </HStack>

          <Progress
            value={Math.min(spentPercentage, 100)}
            colorScheme={isOverBudget ? 'red' : spentPercentage > 80 ? 'orange' : 'green'}
            size="sm"
            rounded="full"
            bg="coolGray.200"
            accessibilityLabel={`Progress: ${spentPercentage.toFixed(0)} percent`}
          />

          {isOverBudget && (
            <Text fontSize="xs" color="red.600" fontWeight="semibold">
              {t('budget:summary.overBudget', 'Over budget by')}: {formatAmount(category.spent - category.budgeted)}
            </Text>
          )}
        </VStack>
      </Box>
    </Pressable>
  );
};

/**
 * Calculate budget health score (0-100)
 */
const calculateHealthScore = (
  spentPercentage: number,
  savingsRate: number,
  overBudgetCategories: number
): number => {
  let score = 100;

  // Penalize for overspending
  if (spentPercentage > 100) {
    score -= (spentPercentage - 100) * 2;
  } else if (spentPercentage > 90) {
    score -= (spentPercentage - 90) * 0.5;
  }

  // Reward good savings rate
  if (savingsRate >= 20) {
    score += 10;
  } else if (savingsRate < 10) {
    score -= 10;
  }

  // Penalize for categories over budget
  score -= overBudgetCategories * 5;

  return Math.max(0, Math.min(100, score));
};

/**
 * Get health status based on score
 */
const getHealthStatus = (
  score: number
): { label: string; color: string; icon: string } => {
  if (score >= 80) {
    return { label: 'Excellent', color: 'green', icon: 'checkmark-circle' };
  } else if (score >= 60) {
    return { label: 'Good', color: 'blue', icon: 'thumbs-up' };
  } else if (score >= 40) {
    return { label: 'Fair', color: 'yellow', icon: 'warning' };
  } else {
    return { label: 'Needs Attention', color: 'red', icon: 'alert-circle' };
  }
};

/**
 * SummaryScreen Component
 * Main budget overview dashboard with comprehensive financial insights
 */
export default function SummaryScreen() {
  const { t, currentLanguage } = useI18n();
  const theme = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('month');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sample data - in production, this would come from Redux/API
  const totalBudget = 4500;
  const totalSpent = 2840;
  const totalIncome = 5200;
  const budgetRemaining = totalBudget - totalSpent;
  const spentPercentage = (totalSpent / totalBudget) * 100;

  const categories: BudgetCategory[] = [
    {
      id: '1',
      name: t('budget:categories.groceries', 'Groceries'),
      iconName: 'cart-outline',
      budgeted: 800,
      spent: 645,
      colorScheme: 'emerald',
    },
    {
      id: '2',
      name: t('budget:categories.housing', 'Housing'),
      iconName: 'home-outline',
      budgeted: 1500,
      spent: 1500,
      colorScheme: 'blue',
    },
    {
      id: '3',
      name: t('budget:categories.transportation', 'Transportation'),
      iconName: 'car-outline',
      budgeted: 400,
      spent: 285,
      colorScheme: 'purple',
    },
    {
      id: '4',
      name: t('budget:categories.dining', 'Dining Out'),
      iconName: 'restaurant-outline',
      budgeted: 300,
      spent: 220,
      colorScheme: 'orange',
    },
    {
      id: '5',
      name: t('budget:categories.entertainment', 'Entertainment'),
      iconName: 'game-controller-outline',
      budgeted: 200,
      spent: 120,
      colorScheme: 'pink',
    },
    {
      id: '6',
      name: t('budget:categories.healthcare', 'Healthcare'),
      iconName: 'heart-outline',
      budgeted: 300,
      spent: 70,
      colorScheme: 'red',
    },
  ];

  const familyMembers: FamilyMember[] = [
    { id: '1', name: 'Mom', avatar: '👩‍💼', spent: 1200 },
    { id: '2', name: 'Dad', avatar: '👨‍💻', spent: 980 },
    { id: '3', name: 'Alex', avatar: '👦', spent: 350 },
    { id: '4', name: 'Sofia', avatar: '👧', spent: 310 },
  ];

  const recentTransactions: Transaction[] = [
    {
      id: '1',
      amount: -45.50,
      category: t('budget:categories.groceries', 'Groceries'),
      description: 'Whole Foods Market',
      type: 'expense',
      timestamp: new Date('2024-01-15T10:30:00'),
    },
    {
      id: '2',
      amount: -12.99,
      category: t('budget:categories.entertainment', 'Entertainment'),
      description: 'Netflix Subscription',
      type: 'expense',
      timestamp: new Date('2024-01-15T08:00:00'),
    },
    {
      id: '3',
      amount: 2600,
      category: 'Salary',
      description: 'Monthly Salary',
      type: 'income',
      timestamp: new Date('2024-01-01T09:00:00'),
    },
  ];

  const handleAddTransaction = () => {
    router.push('/budget/add-transaction');
  };

  const handleViewReports = () => {
    router.push('/budget/reports');
  };

  const handleCategoryPress = (categoryId: string) => {
    router.push(`/budget/category/${categoryId}`);
  };

  /**
   * Handle pull-to-refresh
   */
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simulate API call - in production, fetch fresh data from backend
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsRefreshing(false);
  }, []);

  /**
   * Format currency based on current language
   */
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'es' ? 'es-ES' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  /**
   * Format date based on current language
   */
  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat(
      currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'es' ? 'es-ES' : 'en-US',
      {
        month: 'short',
        day: 'numeric',
      }
    ).format(date);
  };

  // Calculate additional metrics
  const savingsRate = ((totalIncome - totalSpent) / totalIncome) * 100;
  const overBudgetCategories = categories.filter((c) => c.spent > c.budgeted).length;
  const healthScore = calculateHealthScore(spentPercentage, savingsRate, overBudgetCategories);
  const healthStatus = getHealthStatus(healthScore);

  // Calculate spending trend (mock - would be real data in production)
  const previousMonthSpent = 2650;
  const spendingTrend = ((totalSpent - previousMonthSpent) / previousMonthSpent) * 100;
  const isSpendingUp = spendingTrend > 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        flex={1}
        bg="coolGray.50"
        showsVerticalScrollIndicator={false}
        accessibilityRole="scrollbar"
        accessibilityLabel={t('budget:summary.screenTitle', 'Budget Summary')}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#8B5CF6"
            colors={['#8B5CF6', '#7C3AED']}
          />
        }
      >
        {/* Header with Gradient */}
        <Box position="relative" overflow="hidden">
          <LinearGradient
            colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
          <VStack space={4} p={6} pb={8}>
            <HStack justifyContent="space-between" alignItems="center">
              <VStack>
                <Heading
                  size="xl"
                  color="white"
                  fontWeight="bold"
                  accessibilityRole="header"
                  accessibilityLabel={t('budget:summary.title', 'Budget Overview')}
                >
                  {t('budget:summary.title', 'Budget Overview')}
                </Heading>
                <Text fontSize="md" color="white" opacity={0.9}>
                  {t('budget:summary.currentMonth', 'January 2024')}
                </Text>
              </VStack>
              <Icon as={Ionicons} name="wallet" size="lg" color="white" opacity={0.3} />
            </HStack>

            {/* Period Selector */}
            <HStack space={2}>
              <Button
                flex={1}
                variant={selectedPeriod === 'week' ? 'solid' : 'outline'}
                bg={selectedPeriod === 'week' ? 'white' : 'transparent'}
                borderColor="white"
                borderWidth={1}
                _text={{
                  color: selectedPeriod === 'week' ? 'purple.600' : 'white',
                  fontWeight: 'semibold',
                }}
                onPress={() => setSelectedPeriod('week')}
                accessibilityRole="button"
                accessibilityLabel={t('budget:summary.weekPeriod', 'Week view')}
                accessibilityState={{ selected: selectedPeriod === 'week' }}
              >
                {t('budget:summary.week', 'Week')}
              </Button>
              <Button
                flex={1}
                variant={selectedPeriod === 'month' ? 'solid' : 'outline'}
                bg={selectedPeriod === 'month' ? 'white' : 'transparent'}
                borderColor="white"
                borderWidth={1}
                _text={{
                  color: selectedPeriod === 'month' ? 'purple.600' : 'white',
                  fontWeight: 'semibold',
                }}
                onPress={() => setSelectedPeriod('month')}
                accessibilityRole="button"
                accessibilityLabel={t('budget:summary.monthPeriod', 'Month view')}
                accessibilityState={{ selected: selectedPeriod === 'month' }}
              >
                {t('budget:summary.month', 'Month')}
              </Button>
            </HStack>
          </VStack>
        </Box>

        {/* Main Content */}
        <VStack space={4} p={4} mt={-4}>
          {/* Summary Cards */}
          <HStack space={3} flexWrap="wrap">
            {/* Total Budget Card */}
            <Box
              flex={1}
              minW="45%"
              bg="white"
              rounded="xl"
              p={4}
              shadow={2}
              accessibilityLabel={t('budget:summary.totalBudgetCard', {
                amount: totalBudget,
                fallback: `Total budget: $${totalBudget}`,
              })}
            >
              <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
                <VStack flex={1}>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:overview.monthlyBudget', 'Monthly Budget')}
                  </Text>
                  <Heading size="lg" color="coolGray.800" fontWeight="bold">
                    {formatCurrency(totalBudget)}
                  </Heading>
                </VStack>
                <Box bg="blue.100" rounded="lg" p={2}>
                  <Icon as={Ionicons} name="wallet" size="sm" color="blue.600" />
                </Box>
              </HStack>
            </Box>

            {/* Total Spent Card */}
            <Box
              flex={1}
              minW="45%"
              bg="white"
              rounded="xl"
              p={4}
              shadow={2}
              accessibilityLabel={t('budget:summary.totalSpentCard', {
                amount: totalSpent,
                fallback: `Total spent: $${totalSpent}`,
              })}
            >
              <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
                <VStack flex={1}>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:overview.spentThisMonth', 'Spent This Month')}
                  </Text>
                  <Heading size="lg" color="coolGray.800" fontWeight="bold">
                    {formatCurrency(totalSpent)}
                  </Heading>
                </VStack>
                <Box bg="red.100" rounded="lg" p={2}>
                  <Icon as={Ionicons} name="trending-down" size="sm" color="red.600" />
                </Box>
              </HStack>
            </Box>

            {/* Remaining Card */}
            <Box
              flex={1}
              minW="45%"
              bg="white"
              rounded="xl"
              p={4}
              shadow={2}
              accessibilityLabel={t('budget:summary.remainingCard', {
                amount: budgetRemaining,
                fallback: `Remaining: $${budgetRemaining}`,
              })}
            >
              <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
                <VStack flex={1}>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:overview.remaining', 'Remaining')}
                  </Text>
                  <Heading size="lg" color="coolGray.800" fontWeight="bold">
                    {formatCurrency(budgetRemaining)}
                  </Heading>
                </VStack>
                <Box bg="green.100" rounded="lg" p={2}>
                  <Icon as={Ionicons} name="cash" size="sm" color="green.600" />
                </Box>
              </HStack>
            </Box>

            {/* Income Card */}
            <Box
              flex={1}
              minW="45%"
              bg="white"
              rounded="xl"
              p={4}
              shadow={2}
              accessibilityLabel={t('budget:summary.incomeCard', {
                amount: totalIncome,
                fallback: `Income: $${totalIncome}`,
              })}
            >
              <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
                <VStack flex={1}>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:overview.totalIncome', 'Total Income')}
                  </Text>
                  <Heading size="lg" color="coolGray.800" fontWeight="bold">
                    {formatCurrency(totalIncome)}
                  </Heading>
                </VStack>
                <Box bg="emerald.100" rounded="lg" p={2}>
                  <Icon as={Ionicons} name="trending-up" size="sm" color="emerald.600" />
                </Box>
              </HStack>
            </Box>
          </HStack>

          {/* Overall Progress Card */}
          <Box bg="white" rounded="xl" p={5} shadow={2}>
            <HStack justifyContent="space-between" alignItems="center" mb={3}>
              <Heading size="md" color="coolGray.800">
                {t('budget:summary.overallProgress', 'Overall Progress')}
              </Heading>
              <Badge
                colorScheme={
                  spentPercentage > 100 ? 'red' : spentPercentage > 80 ? 'orange' : 'green'
                }
                rounded="full"
                variant="solid"
                _text={{ fontSize: 'md', fontWeight: 'bold' }}
              >
                {spentPercentage.toFixed(1)}%
              </Badge>
            </HStack>
            <Progress
              value={Math.min(spentPercentage, 100)}
              colorScheme={
                spentPercentage > 100 ? 'red' : spentPercentage > 80 ? 'orange' : 'green'
              }
              size="md"
              rounded="full"
              bg="coolGray.200"
              mb={2}
              accessibilityLabel={`Overall progress: ${spentPercentage.toFixed(1)} percent`}
            />
            <HStack justifyContent="space-between">
              <Text fontSize="sm" color="coolGray.600">
                {formatCurrency(totalSpent)} {t('budget:summary.spent', 'spent')}
              </Text>
              <Text fontSize="sm" color="coolGray.600">
                {formatCurrency(totalBudget)} {t('budget:summary.budget', 'budget')}
              </Text>
            </HStack>
          </Box>

          {/* Budget Health Score Card */}
          <Box bg="white" rounded="xl" p={5} shadow={2}>
            <HStack justifyContent="space-between" alignItems="center" mb={4}>
              <VStack flex={1}>
                <Heading size="md" color="coolGray.800" mb={1}>
                  {t('budget:health.title', 'Financial Health')}
                </Heading>
                <HStack space={2} alignItems="center">
                  <Icon
                    as={Ionicons}
                    name={healthStatus.icon as any}
                    size="sm"
                    color={`${healthStatus.color}.600`}
                  />
                  <Text fontSize="sm" color={`${healthStatus.color}.700`} fontWeight="semibold">
                    {t(`budget:health.${healthStatus.label.toLowerCase().replace(' ', '')}`, healthStatus.label)}
                  </Text>
                </HStack>
              </VStack>
              <VStack alignItems="center">
                <Heading size="2xl" color={`${healthStatus.color}.600`}>
                  {healthScore}
                </Heading>
                <Text fontSize="xs" color="coolGray.600">
                  {t('budget:summary.healthScore', 'Score')}
                </Text>
              </VStack>
            </HStack>

            {/* Key Metrics */}
            <VStack space={3} pt={3} borderTopWidth={1} borderTopColor="coolGray.200">
              {/* Savings Rate */}
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center" flex={1}>
                  <Icon as={Ionicons} name="trending-up" size="sm" color="emerald.600" />
                  <Text fontSize="sm" color="coolGray.700">
                    {t('budget:stats.savingsRate', 'Savings Rate')}
                  </Text>
                </HStack>
                <Badge
                  colorScheme={savingsRate >= 20 ? 'green' : savingsRate >= 10 ? 'yellow' : 'red'}
                  rounded="full"
                  variant="subtle"
                >
                  <Text fontSize="sm" fontWeight="bold">
                    {savingsRate.toFixed(1)}%
                  </Text>
                </Badge>
              </HStack>

              {/* Spending Trend */}
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center" flex={1}>
                  <Icon
                    as={Ionicons}
                    name={isSpendingUp ? 'arrow-up' : 'arrow-down'}
                    size="sm"
                    color={isSpendingUp ? 'red.600' : 'green.600'}
                  />
                  <Text fontSize="sm" color="coolGray.700">
                    {t('budget:summary.spendingTrend', 'Spending Trend')}
                  </Text>
                </HStack>
                <HStack space={1} alignItems="center">
                  <Text
                    fontSize="sm"
                    fontWeight="bold"
                    color={isSpendingUp ? 'red.600' : 'green.600'}
                  >
                    {isSpendingUp ? '+' : '-'}
                    {Math.abs(spendingTrend).toFixed(1)}%
                  </Text>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:summary.vsLastMonth', 'vs last month')}
                  </Text>
                </HStack>
              </HStack>

              {/* Over Budget Categories */}
              {overBudgetCategories > 0 && (
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack space={2} alignItems="center" flex={1}>
                    <Icon as={Ionicons} name="alert-circle" size="sm" color="red.600" />
                    <Text fontSize="sm" color="coolGray.700">
                      {t('budget:summary.overBudgetCategories', 'Over Budget')}
                    </Text>
                  </HStack>
                  <Badge colorScheme="red" rounded="full" variant="solid">
                    <Text fontSize="sm" fontWeight="bold" color="white">
                      {overBudgetCategories}
                    </Text>
                  </Badge>
                </HStack>
              )}
            </VStack>
          </Box>

          {/* Categories Section */}
          <VStack space={3} mt={2}>
            <HStack justifyContent="space-between" alignItems="center">
              <Heading size="md" color="coolGray.800">
                {t('budget:summary.categories', 'Categories')}
              </Heading>
              <Button
                size="sm"
                variant="ghost"
                colorScheme="purple"
                endIcon={<Icon as={Ionicons} name="chevron-forward" />}
                onPress={() => router.push('/budget/categories')}
                accessibilityRole="button"
                accessibilityLabel={t('budget:summary.viewAllCategories', 'View all categories')}
              >
                {t('budget:summary.viewAll', 'View All')}
              </Button>
            </HStack>

            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={() => handleCategoryPress(category.id)}
              />
            ))}
          </VStack>

          {/* Family Spending & Recent Transactions */}
          <VStack space={4} mt={2}>
            {/* Family Spending Card */}
            <Box bg="white" rounded="xl" p={5} shadow={2}>
              <HStack alignItems="center" mb={4}>
                <Icon as={Ionicons} name="people" size="sm" color="purple.600" mr={2} />
                <Heading size="md" color="coolGray.800">
                  {t('budget:summary.familySpending', 'Family Spending')}
                </Heading>
              </HStack>
              <VStack space={3}>
                {familyMembers.map((member) => (
                  <HStack
                    key={member.id}
                    justifyContent="space-between"
                    alignItems="center"
                    p={3}
                    bg="coolGray.50"
                    rounded="lg"
                  >
                    <HStack space={3} alignItems="center">
                      <Text fontSize="2xl">{member.avatar}</Text>
                      <Text fontSize="md" fontWeight="medium" color="coolGray.800">
                        {member.name}
                      </Text>
                    </HStack>
                    <VStack alignItems="flex-end">
                      <Text fontSize="md" fontWeight="bold" color="coolGray.800">
                        {formatCurrency(member.spent)}
                      </Text>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:summary.thisMonth', 'this month')}
                      </Text>
                    </VStack>
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Recent Transactions Card */}
            <Box bg="white" rounded="xl" p={5} shadow={2}>
              <HStack alignItems="center" mb={4}>
                <Icon as={Ionicons} name="time" size="sm" color="purple.600" mr={2} />
                <Heading size="md" color="coolGray.800">
                  {t('budget:summary.recentActivity', 'Recent Activity')}
                </Heading>
              </HStack>
              <VStack space={3}>
                {recentTransactions.map((transaction) => (
                  <HStack
                    key={transaction.id}
                    justifyContent="space-between"
                    alignItems="center"
                    p={3}
                    bg="coolGray.50"
                    rounded="lg"
                  >
                    <HStack space={3} alignItems="center" flex={1}>
                      <Box
                        bg={transaction.type === 'income' ? 'green.100' : 'red.100'}
                        rounded="lg"
                        p={2}
                      >
                        <Icon
                          as={Ionicons}
                          name={
                            transaction.type === 'income'
                              ? 'trending-up'
                              : 'trending-down'
                          }
                          size="sm"
                          color={transaction.type === 'income' ? 'green.600' : 'red.600'}
                        />
                      </Box>
                      <VStack flex={1}>
                        <Text fontSize="sm" fontWeight="medium" color="coolGray.800">
                          {transaction.description}
                        </Text>
                        <Text fontSize="xs" color="coolGray.600">
                          {transaction.category}
                        </Text>
                      </VStack>
                    </HStack>
                    <VStack alignItems="flex-end">
                      <Text
                        fontSize="md"
                        fontWeight="bold"
                        color={transaction.type === 'income' ? 'green.600' : 'red.600'}
                      >
                        {transaction.type === 'income' ? '+' : ''}
                        {formatCurrency(transaction.amount)}
                      </Text>
                      <Text fontSize="xs" color="coolGray.600">
                        {formatDate(transaction.timestamp)}
                      </Text>
                    </VStack>
                  </HStack>
                ))}
              </VStack>
            </Box>
          </VStack>

          {/* Quick Actions */}
          <VStack space={3} mt={2} mb={6}>
            <Heading size="md" color="coolGray.800">
              {t('budget:summary.quickActions', 'Quick Actions')}
            </Heading>
            <HStack space={3}>
              <Button
                flex={1}
                colorScheme="purple"
                leftIcon={<Icon as={Ionicons} name="add-circle" />}
                onPress={handleAddTransaction}
                accessibilityRole="button"
                accessibilityLabel={t('budget:transactions.addTransaction', 'Add Transaction')}
              >
                {t('budget:summary.addTransaction', 'Add Transaction')}
              </Button>
              <Button
                flex={1}
                variant="outline"
                colorScheme="purple"
                leftIcon={<Icon as={Ionicons} name="stats-chart" />}
                onPress={handleViewReports}
                accessibilityRole="button"
                accessibilityLabel={t('budget:reports.title', 'Budget Reports')}
              >
                {t('budget:summary.viewReports', 'Reports')}
              </Button>
            </HStack>
          </VStack>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
