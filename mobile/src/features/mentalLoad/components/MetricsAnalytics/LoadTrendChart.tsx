/**
 * Load Trend Chart Component
 *
 * Displays mental load trends over time with interactive line chart visualization.
 */

import React, { useMemo } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  Skeleton,
  Select,
  Icon,
  Badge,
  Pressable,
  Tooltip,
} from 'native-base';
import { Dimensions, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { MetricsSnapshot } from '../../services/metricsCollectionService';
import type { AggregationPeriod } from '../../services/metricsAggregationService';

interface LoadTrendChartProps {
  data: MetricsSnapshot[];
  period: AggregationPeriod;
  onPeriodChange?: (period: AggregationPeriod) => void;
  isLoading?: boolean;
  showComparison?: boolean;
  height?: number;
}

export const LoadTrendChart: React.FC<LoadTrendChartProps> = ({
  data,
  period,
  onPeriodChange,
  isLoading = false,
  showComparison = true,
  height = 220,
}) => {
  const { t } = useTranslation();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const chartBgColor = useColorModeValue('#ffffff', '#1a202c');
  const chartGridColor = useColorModeValue('#e0e0e0', '#4a5568');
  const primaryColor = useColorModeValue('#3182ce', '#63b3ed');
  const secondaryColor = useColorModeValue('#ed8936', '#fb923c');

  const screenWidth = Dimensions.get('window').width;

  // Process data for chart
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [{
          data: [0],
          color: () => primaryColor,
        }],
      };
    }

    // Sort data by timestamp
    const sortedData = [...data].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Format labels based on period
    const labels = sortedData.map(snapshot => {
      const date = new Date(snapshot.timestamp);
      switch (period) {
        case 'daily':
          return date.getHours().toString() + ':00';
        case 'weekly':
          return date.toLocaleDateString('en', { weekday: 'short' });
        case 'monthly':
          return date.getDate().toString();
        default:
          return date.toLocaleDateString();
      }
    });

    // Extract load values
    const loadValues = sortedData.map(s => s.metrics.totalLoad);

    // Calculate moving average for comparison
    const movingAverage = showComparison ? calculateMovingAverage(loadValues, 3) : [];

    const datasets = [
      {
        data: loadValues,
        color: (opacity = 1) => primaryColor,
        strokeWidth: 2,
      },
    ];

    if (showComparison && movingAverage.length > 0) {
      datasets.push({
        data: movingAverage,
        color: (opacity = 1) => secondaryColor,
        strokeWidth: 1,
      });
    }

    // Ensure we have at least 2 data points for the chart
    if (labels.length === 1) {
      labels.push('');
      datasets.forEach(dataset => {
        dataset.data.push(dataset.data[0]);
      });
    }

    return { labels, datasets };
  }, [data, period, primaryColor, secondaryColor, showComparison]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        average: 0,
        peak: 0,
        lowest: 0,
        trend: 'stable' as const,
      };
    }

    const loads = data.map(s => s.metrics.totalLoad);
    const average = loads.reduce((sum, val) => sum + val, 0) / loads.length;
    const peak = Math.max(...loads);
    const lowest = Math.min(...loads);

    // Calculate trend
    const firstHalf = loads.slice(0, Math.floor(loads.length / 2));
    const secondHalf = loads.slice(Math.floor(loads.length / 2));
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    let trend: 'increasing' | 'decreasing' | 'stable';
    if (secondAvg > firstAvg * 1.1) trend = 'increasing';
    else if (secondAvg < firstAvg * 0.9) trend = 'decreasing';
    else trend = 'stable';

    return { average, peak, lowest, trend };
  }, [data]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return 'trending-up';
      case 'decreasing':
        return 'trending-down';
      default:
        return 'trending-flat';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return 'warning.500';
      case 'decreasing':
        return 'success.500';
      default:
        return 'info.500';
    }
  };

  if (isLoading) {
    return (
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        <Skeleton h={height} rounded="md" />
        <VStack space={2} mt={4}>
          <Skeleton h={4} />
          <Skeleton h={4} w="75%" />
        </VStack>
      </Box>
    );
  }

  return (
    <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <VStack>
          <Text fontSize="lg" fontWeight="bold" color={textColor}>
            {t('mentalLoad.metrics.trendChart.title')}
          </Text>
          <HStack alignItems="center" space={2}>
            <Icon
              as={MaterialIcons}
              name={getTrendIcon(stats.trend)}
              size="sm"
              color={getTrendColor(stats.trend)}
            />
            <Text fontSize="sm" color="gray.500">
              {t(`mentalLoad.metrics.trendChart.trend.${stats.trend}`)}
            </Text>
          </HStack>
        </VStack>

        {onPeriodChange && (
          <Select
            selectedValue={period}
            minWidth="100"
            accessibilityLabel={t('mentalLoad.metrics.trendChart.selectPeriod')}
            onValueChange={(value) => onPeriodChange(value as AggregationPeriod)}
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <Icon as={MaterialIcons} name="check" size="sm" />,
            }}
          >
            <Select.Item label={t('mentalLoad.metrics.period.daily')} value="daily" />
            <Select.Item label={t('mentalLoad.metrics.period.weekly')} value="weekly" />
            <Select.Item label={t('mentalLoad.metrics.period.monthly')} value="monthly" />
          </Select>
        )}
      </HStack>

      {/* Chart */}
      {data.length > 0 ? (
        <Box>
          <LineChart
            data={chartData}
            width={screenWidth - 40}
            height={height}
            chartConfig={{
              backgroundColor: chartBgColor,
              backgroundGradientFrom: chartBgColor,
              backgroundGradientTo: chartBgColor,
              decimalPlaces: 0,
              color: (opacity = 1) => primaryColor,
              labelColor: (opacity = 1) => textColor,
              style: {
                borderRadius: 8,
              },
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: primaryColor,
              },
              propsForBackgroundLines: {
                strokeDasharray: '5 5',
                stroke: chartGridColor,
                strokeWidth: 1,
              },
            }}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 8,
            }}
            yAxisLabel=""
            yAxisSuffix=""
            fromZero
            segments={5}
            formatYLabel={(value) => Math.round(parseFloat(value)).toString()}
          />

          {showComparison && (
            <HStack space={4} mt={2} justifyContent="center">
              <HStack space={2} alignItems="center">
                <Box w={3} h={3} bg={primaryColor} rounded="full" />
                <Text fontSize="xs" color="gray.500">
                  {t('mentalLoad.metrics.trendChart.actualLoad')}
                </Text>
              </HStack>
              <HStack space={2} alignItems="center">
                <Box w={3} h={3} bg={secondaryColor} rounded="full" />
                <Text fontSize="xs" color="gray.500">
                  {t('mentalLoad.metrics.trendChart.movingAverage')}
                </Text>
              </HStack>
            </HStack>
          )}
        </Box>
      ) : (
        <Box h={height} justifyContent="center" alignItems="center">
          <Icon as={MaterialIcons} name="show-chart" size="2xl" color="gray.400" />
          <Text color="gray.500" mt={2}>
            {t('mentalLoad.metrics.trendChart.noData')}
          </Text>
        </Box>
      )}

      {/* Statistics */}
      <HStack justifyContent="space-around" mt={4} pt={4} borderTopWidth={1} borderTopColor={borderColor}>
        <VStack alignItems="center">
          <Text fontSize="xs" color="gray.500">
            {t('mentalLoad.metrics.trendChart.average')}
          </Text>
          <Text fontSize="lg" fontWeight="bold" color={textColor}>
            {Math.round(stats.average)}
          </Text>
        </VStack>
        <VStack alignItems="center">
          <Text fontSize="xs" color="gray.500">
            {t('mentalLoad.metrics.trendChart.peak')}
          </Text>
          <Text fontSize="lg" fontWeight="bold" color="warning.500">
            {Math.round(stats.peak)}
          </Text>
        </VStack>
        <VStack alignItems="center">
          <Text fontSize="xs" color="gray.500">
            {t('mentalLoad.metrics.trendChart.lowest')}
          </Text>
          <Text fontSize="lg" fontWeight="bold" color="success.500">
            {Math.round(stats.lowest)}
          </Text>
        </VStack>
      </HStack>

      {/* Insights */}
      {stats.trend === 'increasing' && stats.peak > 80 && (
        <Box mt={4} p={3} bg="warning.100" rounded="md">
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="warning" size="sm" color="warning.600" />
            <Text fontSize="sm" color="warning.600" flex={1}>
              {t('mentalLoad.metrics.trendChart.highLoadWarning')}
            </Text>
          </HStack>
        </Box>
      )}
    </Box>
  );
};

// Helper function to calculate moving average
function calculateMovingAverage(data: number[], window: number): number[] {
  if (data.length < window) return data;

  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - Math.floor(window / 2));
    const end = Math.min(data.length, i + Math.ceil(window / 2));
    const subset = data.slice(start, end);
    const avg = subset.reduce((sum, val) => sum + val, 0) / subset.length;
    result.push(avg);
  }

  return result;
}