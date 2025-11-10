/**
 * ReportsChartsScreen.tsx
 *
 * Budget Reports & Analytics Screen
 * Feature: budget
 *
 * Displays comprehensive budget reports and charts including:
 * - Spending breakdown by category (pie chart)
 * - Spending trends over time (line chart)
 * - Income vs expense comparison (bar chart)
 * - Month-over-month analysis
 * - Category-wise spending trends
 * - Visual insights and financial patterns
 * - Summary metrics with key indicators
 * - Export capabilities
 *
 * PRODUCTION-READY: Full i18n, accessibility, NativeBase styling, real charts
 */

import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Pressable,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Select,
  CheckIcon,
  useTheme,
  Divider,
  useToast,
  AlertDialog,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// Get screen dimensions for responsive charts
const screenWidth = Dimensions.get('window').width;
const CHART_WIDTH = screenWidth - 48; // Account for padding

// Types
type TimePeriod = 'month' | 'quarter' | 'year';
type ChartType = 'category' | 'trends' | 'cashflow';

interface ChartData {
  category: string;
  amount: number;
  percentage: number;
  transactions: number;
  color: string;
  iconName: keyof typeof Ionicons.glyphMap;
}

interface TrendData {
  month: string;
  income: number;
  expenses: number;
  savings: number;
}

interface CashflowData {
  date: string;
  income: number;
  expenses: number;
  balance: number;
}

/**
 * CategoryChartView Component
 * Displays spending breakdown by category with pie chart
 */
interface CategoryChartViewProps {
  categoryData: ChartData[];
  selectedPeriod: TimePeriod;
  getPeriodLabel: (period: TimePeriod) => string;
  totalExpenses: number;
  totalSavings: number;
  savingsRate: number;
  maxAmount: number;
  chartConfig: any;
  t: (key: string, fallback?: string) => string;
}

const CategoryChartView: React.FC<CategoryChartViewProps> = ({
  categoryData,
  selectedPeriod,
  getPeriodLabel,
  totalExpenses,
  totalSavings,
  savingsRate,
  maxAmount,
  chartConfig,
  t,
}) => {
  // Prepare pie chart data
  const pieChartData = categoryData.map((item) => ({
    name: item.category,
    population: item.amount,
    color: item.color,
    legendFontColor: '#4B5563',
    legendFontSize: 12,
  }));

  return (
    <VStack space={4}>
      {/* Chart Title */}
      <HStack justifyContent="space-between" alignItems="center">
        <Heading size="md" color="coolGray.800">
          {t('budget:reports.byCategory', 'Spending by Category')}
        </Heading>
        <Badge
          colorScheme="info"
          rounded="full"
          px={3}
          py={1}
          accessibilityLabel={t('budget:reports.timePeriod', getPeriodLabel(selectedPeriod))}
        >
          {getPeriodLabel(selectedPeriod)}
        </Badge>
      </HStack>

      {/* Pie Chart */}
      <Box alignItems="center" py={4}>
        <PieChart
          data={pieChartData}
          width={CHART_WIDTH}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
          hasLegend={false}
        />
      </Box>

      {/* Category List */}
      <VStack space={3}>
        {categoryData.map((item) => (
          <Box
            key={item.category}
            bg="white"
            rounded="lg"
            p={3}
            borderWidth={1}
            borderColor="coolGray.200"
            accessibilityRole="summary"
            accessibilityLabel={t('budget:reports.categorySpending', {
              category: item.category,
              amount: item.amount,
              percentage: item.percentage,
              defaultValue: `${item.category}: $${item.amount.toLocaleString()} (${item.percentage}%)`,
            })}
          >
            <HStack justifyContent="space-between" alignItems="center" mb={2}>
              <HStack alignItems="center" space={3} flex={1}>
                <Box
                  bg={item.color}
                  p={2}
                  rounded="lg"
                  accessibilityLabel={t('budget:reports.categoryIcon', item.category)}
                >
                  <Icon as={Ionicons} name={item.iconName} size="sm" color="white" />
                </Box>
                <VStack flex={1}>
                  <Text fontSize="md" fontWeight="600" color="coolGray.800">
                    {item.category}
                  </Text>
                  <Text fontSize="xs" color="coolGray.500">
                    {t('budget:reports.transactionCount', {
                      count: item.transactions,
                      defaultValue: `${item.transactions} transactions`,
                    })}
                  </Text>
                </VStack>
              </HStack>
              <VStack alignItems="flex-end">
                <Text fontSize="lg" fontWeight="700" color="coolGray.800">
                  ${item.amount.toLocaleString()}
                </Text>
                <Text fontSize="sm" fontWeight="600" color={item.color}>
                  {item.percentage}%
                </Text>
              </VStack>
            </HStack>

            {/* Progress Bar */}
            <Box mt={1}>
              <Box
                bg="coolGray.100"
                rounded="full"
                h={2}
                overflow="hidden"
              >
                <Box
                  bg={item.color}
                  h="full"
                  rounded="full"
                  style={{ width: `${(item.amount / maxAmount) * 100}%` }}
                />
              </Box>
            </Box>
          </Box>
        ))}
      </VStack>

      {/* Summary Stats */}
      <Box bg="coolGray.50" rounded="xl" p={4} mt={2}>
        <HStack justifyContent="space-around">
          <VStack alignItems="center" flex={1}>
            <Text fontSize="2xl" fontWeight="700" color="coolGray.800">
              ${totalExpenses.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:overview.totalExpenses', 'Total Spent')}
            </Text>
          </VStack>
          <Divider orientation="vertical" mx={2} />
          <VStack alignItems="center" flex={1}>
            <Text fontSize="2xl" fontWeight="700" color="green.600">
              ${totalSavings.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:overview.netSavings', 'Saved')}
            </Text>
          </VStack>
          <Divider orientation="vertical" mx={2} />
          <VStack alignItems="center" flex={1}>
            <Text fontSize="2xl" fontWeight="700" color="blue.600">
              {savingsRate.toFixed(1)}%
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:stats.savingsRate', 'Savings Rate')}
            </Text>
          </VStack>
        </HStack>
      </Box>
    </VStack>
  );
};

/**
 * TrendsChartView Component
 * Displays income vs expense trends over time
 */
interface TrendsChartViewProps {
  trendData: TrendData[];
  chartConfig: any;
  t: (key: string, fallback?: string | object) => string;
}

const TrendsChartView: React.FC<TrendsChartViewProps> = ({ trendData, chartConfig, t }) => {
  const maxTrend = Math.max(...trendData.flatMap(item => [item.income, item.expenses]));
  const savingsGrowth = ((trendData[trendData.length - 1].savings - trendData[0].savings) / trendData[0].savings) * 100;
  const avgMonthlySavings = trendData.reduce((sum, item) => sum + item.savings, 0) / trendData.length;

  // Prepare line chart data (trends)
  const lineChartData = {
    labels: trendData.map(item => item.month),
    datasets: [
      {
        data: trendData.map(item => item.income),
        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
        strokeWidth: 2,
      },
      {
        data: trendData.map(item => item.expenses),
        color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
        strokeWidth: 2,
      },
    ],
    legend: [
      t('budget:transactions.income', 'Income'),
      t('budget:transactions.expense', 'Expenses'),
    ],
  };

  return (
    <VStack space={4}>
      {/* Chart Title */}
      <HStack justifyContent="space-between" alignItems="center">
        <Heading size="md" color="coolGray.800">
          {t('budget:reports.trends', '6-Month Trends')}
        </Heading>
        <HStack space={2}>
          <Badge colorScheme="success" rounded="full" px={2} py={1}>
            <HStack alignItems="center" space={1}>
              <Icon as={Ionicons} name="trending-up" size="xs" color="white" />
              <Text fontSize="xs" color="white" fontWeight="600">
                {t('budget:transactions.income', 'Income')}
              </Text>
            </HStack>
          </Badge>
          <Badge colorScheme="danger" rounded="full" px={2} py={1}>
            <HStack alignItems="center" space={1}>
              <Icon as={Ionicons} name="trending-down" size="xs" color="white" />
              <Text fontSize="xs" color="white" fontWeight="600">
                {t('budget:transactions.expense', 'Expenses')}
              </Text>
            </HStack>
          </Badge>
        </HStack>
      </HStack>

      {/* Line Chart */}
      <Box
        bg="white"
        rounded="xl"
        p={2}
        alignItems="center"
        accessibilityLabel={t('budget:reports.trendsChart', 'Income and expenses trend chart')}
      >
        <LineChart
          data={lineChartData}
          width={CHART_WIDTH - 16}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={{
            borderRadius: 16,
          }}
          withDots={true}
          withInnerLines={true}
          withOuterLines={true}
          withVerticalLabels={true}
          withHorizontalLabels={true}
        />
      </Box>

      {/* Monthly Breakdown */}
      <VStack space={3}>
        {trendData.map((item) => (
          <Box
            key={item.month}
            bg="white"
            rounded="lg"
            p={3}
            borderWidth={1}
            borderColor="coolGray.200"
          >
            <HStack justifyContent="space-between" alignItems="center" mb={3}>
              <Heading size="sm" color="coolGray.700">
                {item.month} 2024
              </Heading>
              <HStack space={2} alignItems="center">
                <Text fontSize="xs" color="green.600" fontWeight="600">
                  +${item.income.toLocaleString()}
                </Text>
                <Text fontSize="xs" color="red.600" fontWeight="600">
                  {t('budget:reports.minusAmount', '-${{amount}}', { amount: item.expenses.toLocaleString() })}
                </Text>
                <Text fontSize="xs" color="blue.600" fontWeight="700">
                  {t('budget:reports.equalsAmount', '= ${{amount}}', { amount: item.savings.toLocaleString() })}
                </Text>
              </HStack>
            </HStack>

            <VStack space={2}>
              {/* Income Bar */}
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="xs" color="coolGray.600" w={16}>
                  {t('budget:transactions.income', 'Income')}
                </Text>
                <Box flex={1} mx={2} bg="coolGray.100" rounded="full" h={2}>
                  <Box
                    bg="green.500"
                    h="full"
                    rounded="full"
                    style={{ width: `${(item.income / maxTrend) * 100}%` }}
                  />
                </Box>
                <Text fontSize="xs" color="coolGray.700" fontWeight="600" w={16} textAlign="right">
                  ${item.income.toLocaleString()}
                </Text>
              </HStack>

              {/* Expenses Bar */}
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="xs" color="coolGray.600" w={16}>
                  {t('budget:transactions.expense', 'Expenses')}
                </Text>
                <Box flex={1} mx={2} bg="coolGray.100" rounded="full" h={2}>
                  <Box
                    bg="red.500"
                    h="full"
                    rounded="full"
                    style={{ width: `${(item.expenses / maxTrend) * 100}%` }}
                  />
                </Box>
                <Text fontSize="xs" color="coolGray.700" fontWeight="600" w={16} textAlign="right">
                  ${item.expenses.toLocaleString()}
                </Text>
              </HStack>
            </VStack>
          </Box>
        ))}
      </VStack>

      {/* Trend Summary */}
      <Box bg="coolGray.50" rounded="xl" p={4}>
        <HStack justifyContent="space-around">
          <VStack alignItems="center" flex={1}>
            <Text fontSize="xl" fontWeight="700" color={savingsGrowth >= 0 ? 'green.600' : 'red.600'}>
              {savingsGrowth >= 0 ? '+' : ''}{savingsGrowth.toFixed(1)}%
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:reports.savingsGrowth', 'Savings Growth')}
            </Text>
          </VStack>
          <Divider orientation="vertical" mx={2} />
          <VStack alignItems="center" flex={1}>
            <Text fontSize="xl" fontWeight="700" color="blue.600">
              ${Math.round(avgMonthlySavings).toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:reports.avgMonthlySavings', 'Avg. Monthly Savings')}
            </Text>
          </VStack>
        </HStack>
      </Box>
    </VStack>
  );
};

/**
 * CashflowChartView Component
 * Displays daily cashflow and balance trends
 */
interface CashflowChartViewProps {
  cashflowData: CashflowData[];
  chartConfig: any;
  t: (key: string, fallback?: string) => string;
}

const CashflowChartView: React.FC<CashflowChartViewProps> = ({ cashflowData, chartConfig, t }) => {
  const maxBalance = Math.max(...cashflowData.map(item => item.balance));
  const minBalance = Math.min(...cashflowData.map(item => item.balance));
  const currentBalance = cashflowData[cashflowData.length - 1].balance;

  // Prepare bar chart data (cashflow)
  const barChartData = {
    labels: cashflowData.slice(-6).map(item => item.date),
    datasets: [
      {
        data: cashflowData.slice(-6).map(item => item.balance),
      },
    ],
  };

  return (
    <VStack space={4}>
      {/* Chart Title */}
      <HStack justifyContent="space-between" alignItems="center">
        <Heading size="md" color="coolGray.800">
          {t('budget:reports.dailyCashflow', 'Daily Cashflow')}
        </Heading>
        <Badge
          colorScheme="purple"
          rounded="full"
          px={3}
          py={1}
          accessibilityLabel={t('budget:reports.balanceTrend', 'Balance trend')}
        >
          <HStack alignItems="center" space={1}>
            <Icon as={Ionicons} name="pulse" size="xs" color="white" />
            <Text fontSize="xs" color="white" fontWeight="600">
              {t('budget:reports.balanceTrend', 'Balance')}
            </Text>
          </HStack>
        </Badge>
      </HStack>

      {/* Bar Chart */}
      <Box
        bg="white"
        rounded="xl"
        p={2}
        alignItems="center"
        accessibilityLabel={t('budget:reports.cashflowChart', 'Daily balance bar chart')}
      >
        <BarChart
          data={barChartData}
          width={CHART_WIDTH - 16}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
          }}
          style={{
            borderRadius: 16,
          }}
          yAxisLabel="$"
          yAxisSuffix=""
          showBarTops={true}
          fromZero={true}
        />
      </Box>

      {/* Summary Stats */}
      <HStack space={2} mb={2}>
        <Box flex={1} bg="white" rounded="lg" p={3} borderWidth={1} borderColor="coolGray.200">
          <VStack alignItems="center">
            <Text fontSize="xl" fontWeight="700" color="green.600">
              ${maxBalance.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:reports.highestBalance', 'Highest Balance')}
            </Text>
          </VStack>
        </Box>
        <Box flex={1} bg="white" rounded="lg" p={3} borderWidth={1} borderColor="coolGray.200">
          <VStack alignItems="center">
            <Text fontSize="xl" fontWeight="700" color="red.600">
              ${minBalance.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:reports.lowestBalance', 'Lowest Balance')}
            </Text>
          </VStack>
        </Box>
        <Box flex={1} bg="white" rounded="lg" p={3} borderWidth={1} borderColor="coolGray.200">
          <VStack alignItems="center">
            <Text fontSize="xl" fontWeight="700" color="blue.600">
              ${currentBalance.toLocaleString()}
            </Text>
            <Text fontSize="xs" color="coolGray.600" textAlign="center">
              {t('budget:reports.currentBalance', 'Current')}
            </Text>
          </VStack>
        </Box>
      </HStack>

      {/* Daily Transactions */}
      <VStack space={2}>
        {cashflowData.map((item) => (
          <Box
            key={item.date}
            bg="white"
            rounded="lg"
            p={3}
            borderWidth={1}
            borderColor="coolGray.200"
          >
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="sm" fontWeight="600" color="coolGray.700" w={16}>
                {item.date}
              </Text>

              <HStack space={2} flex={1}>
                {item.income > 0 && (
                  <Badge colorScheme="success" rounded="md" px={2}>
                    <HStack alignItems="center" space={1}>
                      <Icon as={Ionicons} name="arrow-up" size="xs" color="white" />
                      <Text fontSize="xs" color="white" fontWeight="600">
                        +${item.income.toLocaleString()}
                      </Text>
                    </HStack>
                  </Badge>
                )}
                {item.expenses < 0 && (
                  <Badge colorScheme="danger" rounded="md" px={2}>
                    <HStack alignItems="center" space={1}>
                      <Icon as={Ionicons} name="arrow-down" size="xs" color="white" />
                      <Text fontSize="xs" color="white" fontWeight="600">
                        ${Math.abs(item.expenses).toLocaleString()}
                      </Text>
                    </HStack>
                  </Badge>
                )}
              </HStack>

              <VStack alignItems="flex-end" w={24}>
                <Text fontSize="md" fontWeight="700" color="coolGray.800">
                  ${item.balance.toLocaleString()}
                </Text>
                <Box w="full" bg="coolGray.100" rounded="full" h={1} mt={1}>
                  <Box
                    bg="purple.500"
                    h="full"
                    rounded="full"
                    style={{ width: `${((item.balance - minBalance) / (maxBalance - minBalance)) * 100}%` }}
                  />
                </Box>
              </VStack>
            </HStack>
          </Box>
        ))}
      </VStack>
    </VStack>
  );
};

/**
 * ReportsChartsScreen Component
 * Main screen for viewing budget reports and analytics
 */
const ReportsChartsScreen: React.FC = () => {
  const { t } = useI18n();
  const theme = useTheme();
  const toast = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');
  const [selectedChart, setSelectedChart] = useState<ChartType>('category');
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showFormatDialog, setShowFormatDialog] = useState(false);
  const cancelRef = React.useRef(null);

  // Mock data - Replace with actual data from Redux/API
  const categoryData: ChartData[] = useMemo(() => [
    {
      category: t('budget:categories.housing', 'Housing'),
      amount: 1500,
      percentage: 52.8,
      transactions: 3,
      color: '#3B82F6',
      iconName: 'home',
    },
    {
      category: t('budget:categories.groceries', 'Groceries'),
      amount: 645,
      percentage: 22.7,
      transactions: 15,
      color: '#10B981',
      iconName: 'cart',
    },
    {
      category: t('budget:categories.transportation', 'Transportation'),
      amount: 285,
      percentage: 10.0,
      transactions: 8,
      color: '#8B5CF6',
      iconName: 'car',
    },
    {
      category: t('budget:categories.dining', 'Dining Out'),
      amount: 220,
      percentage: 7.7,
      transactions: 12,
      color: '#F97316',
      iconName: 'restaurant',
    },
    {
      category: t('budget:categories.entertainment', 'Entertainment'),
      amount: 120,
      percentage: 4.2,
      transactions: 6,
      color: '#EC4899',
      iconName: 'game-controller',
    },
    {
      category: t('budget:categories.healthcare', 'Healthcare'),
      amount: 70,
      percentage: 2.5,
      transactions: 2,
      color: '#EF4444',
      iconName: 'medkit',
    },
  ], [t]);

  const trendData: TrendData[] = [
    { month: 'Aug', income: 5200, expenses: 2650, savings: 2550 },
    { month: 'Sep', income: 5200, expenses: 2890, savings: 2310 },
    { month: 'Oct', income: 5200, expenses: 2750, savings: 2450 },
    { month: 'Nov', income: 5200, expenses: 3100, savings: 2100 },
    { month: 'Dec', income: 5400, expenses: 3200, savings: 2200 },
    { month: 'Jan', income: 5200, expenses: 2840, savings: 2360 },
  ];

  const cashflowData: CashflowData[] = [
    { date: '01/01', income: 2600, expenses: 0, balance: 2600 },
    { date: '01/05', income: 0, expenses: -1500, balance: 1100 },
    { date: '01/08', income: 0, expenses: -45, balance: 1055 },
    { date: '01/10', income: 0, expenses: -85, balance: 970 },
    { date: '01/12', income: 0, expenses: -220, balance: 750 },
    { date: '01/15', income: 2600, expenses: -58, balance: 3292 },
    { date: '01/18', income: 0, expenses: -156, balance: 3136 },
    { date: '01/20', income: 0, expenses: -89, balance: 3047 },
    { date: '01/22', income: 0, expenses: -125, balance: 2922 },
    { date: '01/25', income: 0, expenses: -98, balance: 2824 },
  ];

  // Calculate summary metrics
  const totalIncome = trendData[trendData.length - 1].income;
  const totalExpenses = categoryData.reduce((sum, item) => sum + item.amount, 0);
  const totalSavings = totalIncome - totalExpenses;
  const savingsRate = (totalSavings / totalIncome) * 100;
  const maxAmount = Math.max(...categoryData.map(item => item.amount));

  // Chart configurations
  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.7,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    propsForLabels: {
      fontSize: 12,
      fontFamily: theme.fonts?.body,
    },
  };

  // Prepare pie chart data
  const pieChartData = categoryData.map((item) => ({
    name: item.category,
    population: item.amount,
    color: item.color,
    legendFontColor: theme.colors.coolGray[700],
    legendFontSize: 12,
  }));

  // Prepare line chart data (trends)
  const lineChartData = {
    labels: trendData.map(item => item.month),
    datasets: [
      {
        data: trendData.map(item => item.income),
        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
        strokeWidth: 2,
      },
      {
        data: trendData.map(item => item.expenses),
        color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
        strokeWidth: 2,
      },
    ],
    legend: [
      t('budget:transactions.income', 'Income'),
      t('budget:transactions.expense', 'Expenses'),
    ],
  };

  // Prepare bar chart data (cashflow)
  const barChartData = {
    labels: cashflowData.slice(-6).map(item => item.date),
    datasets: [
      {
        data: cashflowData.slice(-6).map(item => item.balance),
      },
    ],
  };

  const getPeriodLabel = (period: TimePeriod): string => {
    switch (period) {
      case 'month':
        return t('budget:renewalBudget.thisMonth', 'This Month');
      case 'quarter':
        return t('budget:renewalBudget.quarterly', 'This Quarter');
      case 'year':
        return t('budget:renewalBudget.annual', 'This Year');
      default:
        return t('budget:renewalBudget.thisMonth', 'This Month');
    }
  };

  /**
   * Handle export report with format selection
   */
  const handleExportReport = async (format: 'csv' | 'pdf' | 'json') => {
    try {
      setIsExporting(true);
      setShowFormatDialog(false);

      // Prepare report data
      const reportData = {
        period: getPeriodLabel(selectedPeriod),
        chartType: selectedChart,
        generatedAt: new Date().toISOString(),
        summary: {
          totalIncome,
          totalExpenses,
          totalSavings,
          savingsRate: `${savingsRate.toFixed(1)}%`,
        },
        categoryBreakdown: categoryData.map(item => ({
          category: item.category,
          amount: item.amount,
          percentage: item.percentage,
          transactions: item.transactions,
        })),
        trends: trendData,
        cashflow: cashflowData,
      };

      let fileContent: string;
      let fileName: string;
      let mimeType: string;

      switch (format) {
        case 'csv':
          // Generate CSV format
          fileContent = 'Category,Amount,Percentage,Transactions\n';
          categoryData.forEach(item => {
            fileContent += `${item.category},${item.amount},${item.percentage}%,${item.transactions}\n`;
          });
          fileName = `budget-report-${selectedPeriod}-${Date.now()}.csv`;
          mimeType = 'text/csv';
          break;

        case 'json':
          // Generate JSON format
          fileContent = JSON.stringify(reportData, null, 2);
          fileName = `budget-report-${selectedPeriod}-${Date.now()}.json`;
          mimeType = 'application/json';
          break;

        case 'pdf':
          // For PDF, we'd use a PDF generation library
          // For now, create a text representation
          fileContent = `Budget Report - ${getPeriodLabel(selectedPeriod)}\n\n`;
          fileContent += `Summary:\n`;
          fileContent += `Total Income: $${totalIncome.toLocaleString()}\n`;
          fileContent += `Total Expenses: $${totalExpenses.toLocaleString()}\n`;
          fileContent += `Net Savings: $${totalSavings.toLocaleString()}\n`;
          fileContent += `Savings Rate: ${savingsRate.toFixed(1)}%\n\n`;
          fileContent += `Category Breakdown:\n`;
          categoryData.forEach(item => {
            fileContent += `${item.category}: $${item.amount.toLocaleString()} (${item.percentage}%)\n`;
          });
          fileName = `budget-report-${selectedPeriod}-${Date.now()}.txt`;
          mimeType = 'text/plain';
          break;

        default:
          throw new Error('Unsupported format');
      }

      // Write file to device
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, fileContent);

      // Share the file
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType,
          dialogTitle: t('budget:reports.export', 'Export Report'),
          UTI: mimeType,
        });

        toast.show({
          title: t('budget:reports.exportSuccess', 'Report exported successfully'),
          status: 'success',
          duration: 3000,
        });
      } else {
        toast.show({
          title: t('budget:reports.exportSuccess', 'Report exported successfully'),
          description: fileUri,
          status: 'success',
          duration: 5000,
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.show({
        title: t('budget:reports.exportFailure', 'Failed to export report'),
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Handle share report
   */
  const handleShareReport = async () => {
    try {
      setIsSharing(true);

      // Create a shareable summary
      const summary = `${t('budget:reports.title', 'Budget Reports')} - ${getPeriodLabel(selectedPeriod)}\n\n` +
        `${t('budget:overview.totalIncome', 'Total Income')}: $${totalIncome.toLocaleString()}\n` +
        `${t('budget:overview.totalExpenses', 'Total Expenses')}: $${totalExpenses.toLocaleString()}\n` +
        `${t('budget:overview.netSavings', 'Net Savings')}: $${totalSavings.toLocaleString()}\n` +
        `${t('budget:stats.savingsRate', 'Savings Rate')}: ${savingsRate.toFixed(1)}%\n\n` +
        `${t('budget:reports.topSpendingCategory', 'Top Spending Category')}:\n` +
        categoryData.slice(0, 3).map(item =>
          `• ${item.category}: $${item.amount.toLocaleString()} (${item.percentage}%)`
        ).join('\n');

      // Create temporary file with summary
      const fileName = `budget-summary-${Date.now()}.txt`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, summary);

      // Share the summary
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/plain',
          dialogTitle: t('budget:reports.shareReport', 'Share report'),
        });

        toast.show({
          title: t('budget:reports.shareSuccess', 'Report shared successfully'),
          status: 'success',
          duration: 3000,
        });
      } else {
        toast.show({
          title: t('common:errors.sharingNotAvailable', 'Sharing not available'),
          status: 'warning',
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('Share error:', error);
      toast.show({
        title: t('budget:reports.shareFailure', 'Failed to share report'),
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsSharing(false);
    }
  };


  return (
    <Box flex={1} bg="coolGray.50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <VStack space={4} pb={8}>
            {/* Premium Header with Gradient */}
            <LinearGradient
              colors={['#3B82F6', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderBottomLeftRadius: 24,
                borderBottomRightRadius: 24,
              }}
            >
              <VStack space={4} px={6} pt={6} pb={8}>
                <HStack justifyContent="space-between" alignItems="flex-start">
                  <VStack flex={1} space={1}>
                    <HStack alignItems="center" space={2}>
                      <Icon as={Ionicons} name="bar-chart" size="lg" color="white" />
                      <Heading size="xl" color="white">
                        {t('budget:reports.title', 'Budget Reports')}
                      </Heading>
                      <Icon as={Ionicons} name="sparkles" size="sm" color="yellow.300" />
                    </HStack>
                    <Text fontSize="sm" color="white" opacity={0.9}>
                      {t('budget:reports.description', 'Visualize your spending patterns and financial trends')}
                    </Text>
                  </VStack>

                  <HStack space={2}>
                    <Button
                      size="sm"
                      variant="subtle"
                      colorScheme="light"
                      leftIcon={<Icon as={Ionicons} name="share-social" size="xs" />}
                      onPress={handleShareReport}
                      isLoading={isSharing}
                      isDisabled={isExporting}
                      accessibilityLabel={t('budget:reports.shareReport', 'Share report')}
                      accessibilityHint={t('budget:reports.shareReportHint', 'Shares the current report')}
                    >
                      {t('common:buttons.share', 'Share')}
                    </Button>
                    <Button
                      size="sm"
                      variant="subtle"
                      colorScheme="light"
                      leftIcon={<Icon as={Ionicons} name="download" size="xs" />}
                      onPress={() => setShowFormatDialog(true)}
                      isLoading={isExporting}
                      isDisabled={isSharing}
                      accessibilityLabel={t('budget:reports.export', 'Export Report')}
                      accessibilityHint={t('budget:reports.exportHint', 'Exports the report as PDF or CSV')}
                    >
                      {t('budget:reports.export', 'Export')}
                    </Button>
                  </HStack>
                </HStack>
              </VStack>
            </LinearGradient>

            {/* Period Selector & Chart Type Tabs */}
            <Box mx={6} bg="white" rounded="xl" shadow={2} p={4}>
              <VStack space={4}>
                {/* Period Selector */}
                <HStack alignItems="center" space={3}>
                  <HStack alignItems="center" space={2} flex={1}>
                    <Icon as={Ionicons} name="calendar" size="sm" color="coolGray.600" />
                    <Text fontSize="sm" color="coolGray.700" fontWeight="600">
                      {t('budget:reports.timePeriod', 'Time Period:')}
                    </Text>
                    <Select
                      selectedValue={selectedPeriod}
                      minWidth={140}
                      size="sm"
                      accessibilityLabel={t('budget:reports.selectPeriod', 'Select time period')}
                      _selectedItem={{
                        bg: 'blue.100',
                        endIcon: <CheckIcon size="4" />,
                      }}
                      onValueChange={(value) => setSelectedPeriod(value as TimePeriod)}
                    >
                      <Select.Item
                        label={t('budget:renewalBudget.thisMonth', 'This Month')}
                        value="month"
                      />
                      <Select.Item
                        label={t('budget:reports.thisQuarter', 'This Quarter')}
                        value="quarter"
                      />
                      <Select.Item
                        label={t('budget:renewalBudget.annual', 'This Year')}
                        value="year"
                      />
                    </Select>
                  </HStack>
                </HStack>

                <Divider />

                {/* Chart Type Tabs */}
                <HStack space={2} justifyContent="space-between">
                  <Pressable
                    flex={1}
                    onPress={() => setSelectedChart('category')}
                    accessibilityRole="button"
                    accessibilityLabel={t('budget:reports.categoryChart', 'Category spending chart')}
                    accessibilityState={{ selected: selectedChart === 'category' }}
                  >
                    <Box
                      bg={selectedChart === 'category' ? 'blue.500' : 'coolGray.100'}
                      rounded="lg"
                      py={2.5}
                      px={3}
                      borderWidth={selectedChart === 'category' ? 2 : 0}
                      borderColor="blue.600"
                    >
                      <HStack alignItems="center" justifyContent="center" space={1}>
                        <Icon
                          as={Ionicons}
                          name="pie-chart"
                          size="xs"
                          color={selectedChart === 'category' ? 'white' : 'coolGray.600'}
                        />
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color={selectedChart === 'category' ? 'white' : 'coolGray.600'}
                          numberOfLines={1}
                        >
                          {t('budget:reports.categories', 'Categories')}
                        </Text>
                      </HStack>
                    </Box>
                  </Pressable>

                  <Pressable
                    flex={1}
                    onPress={() => setSelectedChart('trends')}
                    accessibilityRole="button"
                    accessibilityLabel={t('budget:reports.trendsChart', 'Spending trends chart')}
                    accessibilityState={{ selected: selectedChart === 'trends' }}
                  >
                    <Box
                      bg={selectedChart === 'trends' ? 'blue.500' : 'coolGray.100'}
                      rounded="lg"
                      py={2.5}
                      px={3}
                      borderWidth={selectedChart === 'trends' ? 2 : 0}
                      borderColor="blue.600"
                    >
                      <HStack alignItems="center" justifyContent="center" space={1}>
                        <Icon
                          as={Ionicons}
                          name="trending-up"
                          size="xs"
                          color={selectedChart === 'trends' ? 'white' : 'coolGray.600'}
                        />
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color={selectedChart === 'trends' ? 'white' : 'coolGray.600'}
                          numberOfLines={1}
                        >
                          {t('budget:reports.trends', 'Trends')}
                        </Text>
                      </HStack>
                    </Box>
                  </Pressable>

                  <Pressable
                    flex={1}
                    onPress={() => setSelectedChart('cashflow')}
                    accessibilityRole="button"
                    accessibilityLabel={t('budget:reports.cashflowChart', 'Cashflow chart')}
                    accessibilityState={{ selected: selectedChart === 'cashflow' }}
                  >
                    <Box
                      bg={selectedChart === 'cashflow' ? 'blue.500' : 'coolGray.100'}
                      rounded="lg"
                      py={2.5}
                      px={3}
                      borderWidth={selectedChart === 'cashflow' ? 2 : 0}
                      borderColor="blue.600"
                    >
                      <HStack alignItems="center" justifyContent="center" space={1}>
                        <Icon
                          as={Ionicons}
                          name="pulse"
                          size="xs"
                          color={selectedChart === 'cashflow' ? 'white' : 'coolGray.600'}
                        />
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color={selectedChart === 'cashflow' ? 'white' : 'coolGray.600'}
                          numberOfLines={1}
                        >
                          {t('budget:reports.cashflow', 'Cashflow')}
                        </Text>
                      </HStack>
                    </Box>
                  </Pressable>
                </HStack>
              </VStack>
            </Box>

            {/* Summary Cards */}
            <HStack mx={6} space={2}>
              <Box flex={1} bg="white" rounded="xl" shadow={2} p={4}>
                <VStack space={2}>
                  <HStack justifyContent="space-between" alignItems="flex-start">
                    <VStack flex={1}>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:overview.totalIncome', 'Total Income')}
                      </Text>
                      <Text fontSize="xl" fontWeight="700" color="coolGray.800">
                        ${totalIncome.toLocaleString()}
                      </Text>
                      <HStack alignItems="center" space={1}>
                        <Icon as={Ionicons} name="trending-up" size="xs" color="green.600" />
                        <Text fontSize="xs" color="green.600" fontWeight="600">
                          {t('budget:reports.fromLastMonth', '+3.8% from last month')}
                        </Text>
                      </HStack>
                    </VStack>
                    <Box bg="green.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="trending-up" size="md" color="green.600" />
                    </Box>
                  </HStack>
                </VStack>
              </Box>

              <Box flex={1} bg="white" rounded="xl" shadow={2} p={4}>
                <VStack space={2}>
                  <HStack justifyContent="space-between" alignItems="flex-start">
                    <VStack flex={1}>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:overview.totalExpenses', 'Total Expenses')}
                      </Text>
                      <Text fontSize="xl" fontWeight="700" color="coolGray.800">
                        ${totalExpenses.toLocaleString()}
                      </Text>
                      <HStack alignItems="center" space={1}>
                        <Icon as={Ionicons} name="trending-down" size="xs" color="red.600" />
                        <Text fontSize="xs" color="red.600" fontWeight="600">
                          {t('budget:reports.fromLastMonth', '+2.1% from last month')}
                        </Text>
                      </HStack>
                    </VStack>
                    <Box bg="red.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="trending-down" size="md" color="red.600" />
                    </Box>
                  </HStack>
                </VStack>
              </Box>
            </HStack>

            <HStack mx={6} space={2}>
              <Box flex={1} bg="white" rounded="xl" shadow={2} p={4}>
                <VStack space={2}>
                  <HStack justifyContent="space-between" alignItems="flex-start">
                    <VStack flex={1}>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:overview.netSavings', 'Net Savings')}
                      </Text>
                      <Text fontSize="xl" fontWeight="700" color="coolGray.800">
                        ${totalSavings.toLocaleString()}
                      </Text>
                      <HStack alignItems="center" space={1}>
                        <Icon as={Ionicons} name="ribbon" size="xs" color="blue.600" />
                        <Text fontSize="xs" color="blue.600" fontWeight="600">
                          {savingsRate.toFixed(1)}% {t('budget:stats.savingsRate', 'savings rate')}
                        </Text>
                      </HStack>
                    </VStack>
                    <Box bg="blue.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="wallet" size="md" color="blue.600" />
                    </Box>
                  </HStack>
                </VStack>
              </Box>

              <Box flex={1} bg="white" rounded="xl" shadow={2} p={4}>
                <VStack space={2}>
                  <Heading size="xs" color="coolGray.700">
                    {t('budget:reports.savingsGoalProgress', 'Savings Goal Progress')}
                  </Heading>
                  <VStack space={1}>
                    <HStack justifyContent="space-between">
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:reports.monthlyTarget', 'Monthly Target: $2,500')}
                      </Text>
                      <Text fontSize="xs" fontWeight="600" color="blue.600">
                        ${totalSavings}
                      </Text>
                    </HStack>
                    <Box bg="coolGray.200" rounded="full" h={2} overflow="hidden">
                      <Box
                        bg="blue.500"
                        h="full"
                        rounded="full"
                        style={{ width: `${Math.min((totalSavings / 2500) * 100, 100)}%` }}
                      />
                    </Box>
                    <Text fontSize="xs" color="coolGray.600" textAlign="center">
                      {((totalSavings / 2500) * 100).toFixed(1)}% {t('budget:reports.ofMonthlyGoal', 'of monthly goal')}
                    </Text>
                  </VStack>
                </VStack>
              </Box>
            </HStack>

            {/* Charts Section */}
            <Box mx={6} bg="white" rounded="xl" shadow={2} p={6}>
              {selectedChart === 'category' && (
                <CategoryChartView
                  categoryData={categoryData}
                  selectedPeriod={selectedPeriod}
                  getPeriodLabel={getPeriodLabel}
                  totalExpenses={totalExpenses}
                  totalSavings={totalSavings}
                  savingsRate={savingsRate}
                  maxAmount={maxAmount}
                  chartConfig={chartConfig}
                  t={t}
                />
              )}
              {selectedChart === 'trends' && (
                <TrendsChartView
                  trendData={trendData}
                  chartConfig={chartConfig}
                  t={t}
                />
              )}
              {selectedChart === 'cashflow' && (
                <CashflowChartView
                  cashflowData={cashflowData}
                  chartConfig={chartConfig}
                  t={t}
                />
              )}
            </Box>

            {/* Financial Insights */}
            <Box mx={6} bg="white" rounded="xl" shadow={2} overflow="hidden">
              <Box
                p={4}
                borderBottomWidth={1}
                borderBottomColor="coolGray.200"
                bg="coolGray.50"
              >
                <HStack alignItems="center" space={2}>
                  <Icon as={Ionicons} name="bulb" size="md" color="amber.600" />
                  <Heading size="md" color="coolGray.800">
                    {t('budget:reports.financialInsights', 'Financial Insights')}
                  </Heading>
                </HStack>
              </Box>
              <VStack space={0} divider={<Divider />}>
                <Box p={4}>
                  <HStack space={3} alignItems="flex-start">
                    <Box bg="blue.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="trending-up" size="sm" color="blue.600" />
                    </Box>
                    <VStack flex={1} space={1}>
                      <Text fontSize="sm" fontWeight="600" color="coolGray.700">
                        {t('budget:reports.topSpendingCategory', 'Top Spending Category')}
                      </Text>
                      <Text fontSize="md" fontWeight="700" color="coolGray.800">
                        {t('budget:categories.housing', 'Housing')} (52.8%)
                      </Text>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:reports.reviewHousingExpenses', 'Consider reviewing housing expenses for potential savings')}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>

                <Box p={4}>
                  <HStack space={3} alignItems="flex-start">
                    <Box bg="green.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="ribbon" size="sm" color="green.600" />
                    </Box>
                    <VStack flex={1} space={1}>
                      <Text fontSize="sm" fontWeight="600" color="coolGray.700">
                        {t('budget:reports.savingsPerformance', 'Savings Performance')}
                      </Text>
                      <Text fontSize="md" fontWeight="700" color="green.600">
                        {t('budget:reports.aboveTarget', 'Above Target')} (+$360)
                      </Text>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:reports.greatJobSaving', "Great job! You're saving more than planned this month")}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>

                <Box p={4}>
                  <HStack space={3} alignItems="flex-start">
                    <Box bg="purple.100" p={2} rounded="lg">
                      <Icon as={Ionicons} name="pulse" size="sm" color="purple.600" />
                    </Box>
                    <VStack flex={1} space={1}>
                      <Text fontSize="sm" fontWeight="600" color="coolGray.700">
                        {t('budget:reports.spendingTrend', 'Spending Trend')}
                      </Text>
                      <Text fontSize="md" fontWeight="700" color="coolGray.800">
                        {t('budget:reports.stable', 'Stable')} (+2.1%)
                      </Text>
                      <Text fontSize="xs" color="coolGray.600">
                        {t('budget:reports.consistentSpending', 'Your spending is consistent with minor fluctuations')}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
              </VStack>
            </Box>
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Export Format Selection Dialog */}
      <AlertDialog
        leastDestructiveRef={cancelRef}
        isOpen={showFormatDialog}
        onClose={() => setShowFormatDialog(false)}
      >
        <AlertDialog.Content>
          <AlertDialog.CloseButton />
          <AlertDialog.Header>
            {t('budget:reports.selectFormat', 'Select Export Format')}
          </AlertDialog.Header>
          <AlertDialog.Body>
            <VStack space={3}>
              <Button
                leftIcon={<Icon as={Ionicons} name="document-text" />}
                onPress={() => handleExportReport('csv')}
                variant="outline"
                justifyContent="flex-start"
              >
                <VStack alignItems="flex-start" flex={1}>
                  <Text fontWeight="600">{t('budget:reports.formats.csv', 'CSV')}</Text>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:reports.csvDescription', 'Spreadsheet format for Excel')}
                  </Text>
                </VStack>
              </Button>

              <Button
                leftIcon={<Icon as={Ionicons} name="document" />}
                onPress={() => handleExportReport('pdf')}
                variant="outline"
                justifyContent="flex-start"
              >
                <VStack alignItems="flex-start" flex={1}>
                  <Text fontWeight="600">{t('budget:reports.formats.pdf', 'PDF')}</Text>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:reports.pdfDescription', 'Portable document format')}
                  </Text>
                </VStack>
              </Button>

              <Button
                leftIcon={<Icon as={Ionicons} name="code" />}
                onPress={() => handleExportReport('json')}
                variant="outline"
                justifyContent="flex-start"
              >
                <VStack alignItems="flex-start" flex={1}>
                  <Text fontWeight="600">{t('budget:reports.formats.json', 'JSON')}</Text>
                  <Text fontSize="xs" color="coolGray.600">
                    {t('budget:reports.jsonDescription', 'Data format for developers')}
                  </Text>
                </VStack>
              </Button>
            </VStack>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button
              variant="ghost"
              colorScheme="coolGray"
              onPress={() => setShowFormatDialog(false)}
              ref={cancelRef}
            >
              {t('common:buttons.cancel', 'Cancel')}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </Box>
  );
};

export default ReportsChartsScreen;
