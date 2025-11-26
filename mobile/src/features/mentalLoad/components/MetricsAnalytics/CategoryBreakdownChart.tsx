/**
 * Category Breakdown Chart Component
 *
 * Displays mental load distribution across different categories with pie/bar charts.
 */

import React, { useMemo, useState } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  Skeleton,
  Badge,
  Pressable,
  Progress,
  Icon,
  ScrollView,
} from 'native-base';
import { Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { MentalLoadCategory } from '../../types/mentalLoad';

interface CategoryData {
  category: MentalLoadCategory;
  load: number;
  percentage: number;
  taskCount: number;
}

interface CategoryBreakdownChartProps {
  data: Map<MentalLoadCategory, CategoryData>;
  isLoading?: boolean;
  viewMode?: 'pie' | 'bar';
  onCategoryPress?: (category: MentalLoadCategory) => void;
  showDetails?: boolean;
}

export const CategoryBreakdownChart: React.FC<CategoryBreakdownChartProps> = ({
  data,
  isLoading = false,
  viewMode: initialViewMode = 'pie',
  onCategoryPress,
  showDetails = true,
}) => {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = useState(initialViewMode);
  const [selectedCategory, setSelectedCategory] = useState<MentalLoadCategory | null>(null);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const progressBg = useColorModeValue('gray.200', 'gray.700');

  const screenWidth = Dimensions.get('window').width;

  // Category colors
  const categoryColors: Record<string, string> = {
    remembering: '#3182CE',
    deciding: '#9F7AEA',
    planning: '#48BB78',
    monitoring: '#ED8936',
    preventing: '#F56565',
    emotional: '#ED64A6',
    administrative: '#4299E1',
    maintenance: '#38B2AC',
  };

  // Process data for charts
  const chartData = useMemo(() => {
    const entries = Array.from(data.entries());

    if (entries.length === 0) {
      return {
        pieData: [],
        barData: [],
        total: 0,
      };
    }

    const total = entries.reduce((sum, [, info]) => sum + info.load, 0);

    const pieData = entries.map(([category, info]) => ({
      name: t(`mentalLoad.categories.${category}`),
      population: info.load,
      color: categoryColors[category] || '#718096',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
      percentage: info.percentage,
    }));

    const barData = entries
      .sort((a, b) => b[1].load - a[1].load)
      .map(([category, info]) => ({
        category,
        label: t(`mentalLoad.categories.${category}`),
        load: info.load,
        percentage: info.percentage,
        taskCount: info.taskCount,
        color: categoryColors[category] || '#718096',
      }));

    return { pieData, barData, total };
  }, [data, t]);

  const handleCategorySelect = (category: MentalLoadCategory) => {
    setSelectedCategory(category === selectedCategory ? null : category);
    onCategoryPress?.(category);
  };

  if (isLoading) {
    return (
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        <Skeleton h={200} rounded="md" />
        <VStack space={2} mt={4}>
          <Skeleton h={4} />
          <Skeleton h={4} w="75%" />
          <Skeleton h={4} w="50%" />
        </VStack>
      </Box>
    );
  }

  return (
    <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <Text fontSize="lg" fontWeight="bold" color={textColor}>
          {t('mentalLoad.metrics.categoryBreakdown.title')}
        </Text>

        <HStack space={2}>
          <Pressable
            p={2}
            rounded="md"
            bg={viewMode === 'pie' ? 'primary.100' : 'transparent'}
            onPress={() => setViewMode('pie')}
            accessibilityLabel={t('mentalLoad.metrics.categoryBreakdown.pieView')}
          >
            <Icon
              as={MaterialIcons}
              name="pie-chart"
              size="sm"
              color={viewMode === 'pie' ? 'primary.600' : 'gray.400'}
            />
          </Pressable>
          <Pressable
            p={2}
            rounded="md"
            bg={viewMode === 'bar' ? 'primary.100' : 'transparent'}
            onPress={() => setViewMode('bar')}
            accessibilityLabel={t('mentalLoad.metrics.categoryBreakdown.barView')}
          >
            <Icon
              as={MaterialIcons}
              name="bar-chart"
              size="sm"
              color={viewMode === 'bar' ? 'primary.600' : 'gray.400'}
            />
          </Pressable>
        </HStack>
      </HStack>

      {/* Chart */}
      {chartData.total > 0 ? (
        <>
          {viewMode === 'pie' ? (
            <Box alignItems="center">
              <PieChart
                data={chartData.pieData}
                width={screenWidth - 80}
                height={200}
                chartConfig={{
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </Box>
          ) : (
            <ScrollView maxH={300} showsVerticalScrollIndicator={false}>
              <VStack space={3}>
                {chartData.barData.map((item) => (
                  <Pressable
                    key={item.category}
                    onPress={() => handleCategorySelect(item.category)}
                  >
                    <VStack space={1}>
                      <HStack justifyContent="space-between" alignItems="center">
                        <HStack space={2} alignItems="center">
                          <Box w={3} h={3} bg={item.color} rounded="full" />
                          <Text fontSize="sm" fontWeight="medium" color={textColor}>
                            {item.label}
                          </Text>
                        </HStack>
                        <Badge variant="subtle" colorScheme="gray">
                          {Math.round(item.percentage)}%
                        </Badge>
                      </HStack>

                      <Progress
                        value={item.percentage}
                        bg={progressBg}
                        _filledTrack={{ bg: item.color }}
                        size="sm"
                      />

                      {selectedCategory === item.category && showDetails && (
                        <Box mt={2} p={2} bg="gray.50" _dark={{ bg: 'gray.900' }} rounded="md">
                          <HStack justifyContent="space-between">
                            <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                              {t('mentalLoad.metrics.categoryBreakdown.tasks')}: {item.taskCount}
                            </Text>
                            <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                              {t('mentalLoad.metrics.categoryBreakdown.loadPoints')}: {item.load}
                            </Text>
                          </HStack>
                        </Box>
                      )}
                    </VStack>
                  </Pressable>
                ))}
              </VStack>
            </ScrollView>
          )}
        </>
      ) : (
        <Box h={200} justifyContent="center" alignItems="center">
          <Icon as={MaterialIcons} name="donut-small" size="2xl" color="gray.400" />
          <Text color="gray.500" mt={2}>
            {t('mentalLoad.metrics.categoryBreakdown.noData')}
          </Text>
        </Box>
      )}

      {/* Insights */}
      {showDetails && chartData.barData.length > 0 && (
        <VStack space={2} mt={4} pt={4} borderTopWidth={1} borderTopColor={borderColor}>
          <Text fontSize="sm" fontWeight="bold" color={textColor}>
            {t('mentalLoad.metrics.categoryBreakdown.insights')}
          </Text>

          {/* Top category */}
          {chartData.barData[0] && chartData.barData[0].percentage > 30 && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="info" size="xs" color="info.500" />
              <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                {t('mentalLoad.metrics.categoryBreakdown.topCategory', {
                  category: chartData.barData[0].label,
                  percentage: Math.round(chartData.barData[0].percentage),
                })}
              </Text>
            </HStack>
          )}

          {/* Imbalance warning */}
          {chartData.barData[0] && chartData.barData[0].percentage > 50 && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="warning" size="xs" color="warning.500" />
              <Text fontSize="xs" color="warning.600" flex={1}>
                {t('mentalLoad.metrics.categoryBreakdown.imbalanceWarning')}
              </Text>
            </HStack>
          )}

          {/* Balance achievement */}
          {chartData.barData.every(item => item.percentage < 30) && (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="check-circle" size="xs" color="success.500" />
              <Text fontSize="xs" color="success.600" flex={1}>
                {t('mentalLoad.metrics.categoryBreakdown.wellBalanced')}
              </Text>
            </HStack>
          )}
        </VStack>
      )}
    </Box>
  );
};