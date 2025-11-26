/**
 * Weekly Comparison Card Component
 *
 * Shows week-over-week mental load comparison with insights.
 */

import React from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  Icon,
  Badge,
  Pressable,
  Progress,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { ComparisonData } from '../../types/mentalLoad';

interface WeekDay {
  day: string;
  currentWeek: number;
  previousWeek: number;
  change: number;
}

interface WeeklyComparisonCardProps {
  comparison: ComparisonData;
  dailyData: WeekDay[];
  insights: string[];
  isLoading?: boolean;
  onPress?: () => void;
}

export const WeeklyComparisonCard: React.FC<WeeklyComparisonCardProps> = ({
  comparison,
  dailyData,
  insights,
  isLoading = false,
  onPress,
}) => {
  const { t } = useTranslation();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const improvementBg = useColorModeValue('success.50', 'success.900');
  const worseBg = useColorModeValue('error.50', 'error.900');

  const getChangeColor = (change: number) => {
    if (change < -10) return 'success.500';
    if (change > 10) return 'error.500';
    return 'gray.500';
  };

  const getChangeIcon = (change: number) => {
    if (change < 0) return 'arrow-downward';
    if (change > 0) return 'arrow-upward';
    return 'remove';
  };

  const dayAbbreviations = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <Box bg={bgColor} p={4} rounded="lg" borderWidth={1} borderColor={borderColor}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center" mb={4}>
          <VStack>
            <Text fontSize="md" fontWeight="bold" color={textColor}>
              {t('mentalLoad.metrics.weeklyComparison.title')}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.weeklyComparison.subtitle')}
            </Text>
          </VStack>
          <Badge
            colorScheme={comparison.trend === 'improving' ? 'success' : comparison.trend === 'worsening' ? 'error' : 'gray'}
            variant="subtle"
          >
            {t(`mentalLoad.metrics.weeklyComparison.${comparison.trend}`)}
          </Badge>
        </HStack>

        {/* Main comparison metrics */}
        <HStack justifyContent="space-around" mb={4}>
          <VStack alignItems="center">
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.weeklyComparison.thisWeek')}
            </Text>
            <Text fontSize="2xl" fontWeight="bold" color={textColor}>
              {Math.round(comparison.current)}
            </Text>
          </VStack>

          <VStack alignItems="center" justifyContent="center">
            <Icon
              as={MaterialIcons}
              name={getChangeIcon(comparison.change)}
              size="lg"
              color={getChangeColor(comparison.change)}
            />
            <Text fontSize="sm" fontWeight="bold" color={getChangeColor(comparison.change)}>
              {Math.abs(Math.round(comparison.changePercent))}%
            </Text>
          </VStack>

          <VStack alignItems="center">
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.metrics.weeklyComparison.lastWeek')}
            </Text>
            <Text fontSize="2xl" fontWeight="bold" color="gray.400">
              {Math.round(comparison.previous)}
            </Text>
          </VStack>
        </HStack>

        {/* Change interpretation */}
        <Box
          p={3}
          bg={comparison.trend === 'improving' ? improvementBg : comparison.trend === 'worsening' ? worseBg : 'gray.50'}
          _dark={{
            bg: comparison.trend === 'improving' ? 'success.900' : comparison.trend === 'worsening' ? 'error.900' : 'gray.900'
          }}
          rounded="md"
          mb={4}
        >
          <Text
            fontSize="sm"
            color={comparison.trend === 'improving' ? 'success.600' : comparison.trend === 'worsening' ? 'error.600' : 'gray.600'}
            textAlign="center"
          >
            {comparison.interpretation}
          </Text>
        </Box>

        {/* Daily breakdown */}
        <VStack space={2} mb={4}>
          <Text fontSize="xs" fontWeight="bold" color={textColor}>
            {t('mentalLoad.metrics.weeklyComparison.dailyBreakdown')}:
          </Text>

          <HStack justifyContent="space-between">
            {dailyData.map((day, index) => (
              <VStack key={index} alignItems="center" flex={1}>
                <Text fontSize="xs" color="gray.500">
                  {dayAbbreviations[index]}
                </Text>
                <Box
                  h={Math.max(day.currentWeek / 2, 10)}
                  w="80%"
                  bg={day.currentWeek > day.previousWeek ? 'warning.400' : 'success.400'}
                  rounded="sm"
                  mt={1}
                />
                <Text fontSize="xs" fontWeight="bold" color={textColor} mt={1}>
                  {Math.round(day.currentWeek)}
                </Text>
                <Icon
                  as={MaterialIcons}
                  name={getChangeIcon(day.change)}
                  size="xs"
                  color={getChangeColor(day.change)}
                />
              </VStack>
            ))}
          </HStack>
        </VStack>

        {/* Insights */}
        {insights.length > 0 && (
          <VStack space={2} pt={3} borderTopWidth={1} borderTopColor={borderColor}>
            <Text fontSize="xs" fontWeight="bold" color={textColor}>
              {t('mentalLoad.metrics.weeklyComparison.insights')}:
            </Text>
            {insights.map((insight, index) => (
              <HStack key={index} space={2} alignItems="flex-start">
                <Icon as={MaterialIcons} name="lightbulb-outline" size="xs" color="gray.400" mt={0.5} />
                <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                  {insight}
                </Text>
              </HStack>
            ))}
          </VStack>
        )}

        {/* Recommendations based on trend */}
        {comparison.trend === 'worsening' && (
          <Box mt={3} p={3} bg="warning.50" _dark={{ bg: 'warning.900' }} rounded="md">
            <HStack space={2} alignItems="flex-start">
              <Icon as={MaterialIcons} name="tips-and-updates" size="sm" color="warning.600" mt={0.5} />
              <VStack flex={1}>
                <Text fontSize="xs" fontWeight="bold" color="warning.600">
                  {t('mentalLoad.metrics.weeklyComparison.recommendation')}
                </Text>
                <Text fontSize="xs" color="warning.600">
                  {t('mentalLoad.metrics.weeklyComparison.considerDelegating')}
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}

        {comparison.trend === 'improving' && comparison.changePercent < -20 && (
          <Box mt={3} p={3} bg="success.50" _dark={{ bg: 'success.900' }} rounded="md">
            <HStack space={2} alignItems="center">
              <Icon as={MaterialIcons} name="celebration" size="sm" color="success.600" />
              <Text fontSize="xs" color="success.600" flex={1}>
                {t('mentalLoad.metrics.weeklyComparison.greatProgress')}
              </Text>
            </HStack>
          </Box>
        )}

        {/* Call to action */}
        {onPress && (
          <HStack justifyContent="center" mt={3}>
            <Text fontSize="xs" color="primary.500" fontWeight="medium">
              {t('mentalLoad.metrics.weeklyComparison.viewDetails')} →
            </Text>
          </HStack>
        )}
      </Box>
    </Pressable>
  );
};