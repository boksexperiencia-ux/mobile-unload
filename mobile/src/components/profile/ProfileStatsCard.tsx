import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Pressable,
  ScrollView,
  Icon,
} from 'native-base';
import { Dimensions } from 'react-native';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

type TimeRange = 'week' | 'month' | 'year' | 'all';

interface XPDataPoint {
  date: Date;
  xp: number;
  label: string;
}

interface CategoryBreakdown {
  name: string;
  xp: number;
  percentage: number;
  color: string;
}

interface StreakData {
  current: number;
  longest: number;
  lastActivityDate: Date;
}

interface LeaderboardPosition {
  rank: number;
  totalMembers: number;
  change: number; // position change from last period
  xpDifference: number; // XP difference from next position
}

interface ProfileStatsCardProps {
  userId: string;
  xpHistory: XPDataPoint[];
  categoryBreakdown: CategoryBreakdown[];
  streak: StreakData;
  leaderboard?: LeaderboardPosition;
  timeRange?: TimeRange;
  onTimeRangeChange?: (range: TimeRange) => void;
  mode?: 'pro' | 'play';
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

/**
 * ProfileStatsCard Component
 *
 * Visual stats display with interactive charts showing user progress and engagement.
 *
 * Features:
 * - Time range selector (week/month/year/all)
 * - XP trend line chart
 * - Category breakdown pie chart
 * - Streak display with fire icon
 * - Family leaderboard position
 * - Collapsible/expandable
 * - Full i18n support
 * - Pro/Play mode styling
 */
export function ProfileStatsCard({
  xpHistory,
  categoryBreakdown,
  streak,
  leaderboard,
  timeRange = 'week',
  onTimeRangeChange,
  mode = 'pro',
  collapsed = false,
  onToggleCollapse,
}: ProfileStatsCardProps) {
  const { t } = useI18n();
  const [selectedRange, setSelectedRange] = useState<TimeRange>(timeRange);
  const screenWidth = Dimensions.get('window').width;

  // Chart dimensions
  const chartWidth = screenWidth - (mode === 'play' ? 80 : 64);

  /**
   * Handle time range change
   */
  const handleRangeChange = (range: TimeRange) => {
    setSelectedRange(range);
    if (onTimeRangeChange) {
      onTimeRangeChange(range);
    }
  };

  /**
   * Prepare line chart data
   */
  const lineChartData = useMemo(() => {
    const labels = xpHistory.map((point) => point.label);
    const data = xpHistory.map((point) => point.xp);

    return {
      labels,
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue
          strokeWidth: 2,
        },
      ],
    };
  }, [xpHistory]);

  /**
   * Prepare pie chart data
   */
  const pieChartData = useMemo(() => {
    return categoryBreakdown.map((category) => ({
      name: category.name,
      xp: category.xp,
      color: category.color,
      legendFontColor: '#6B7280',
      legendFontSize: 12,
    }));
  }, [categoryBreakdown]);

  /**
   * Calculate total XP for period
   */
  const totalXP = useMemo(() => {
    return xpHistory.reduce((sum, point) => sum + point.xp, 0);
  }, [xpHistory]);

  /**
   * Render time range selector
   */
  const renderTimeRangeSelector = () => (
    <HStack space={2} mb={4}>
      {(['week', 'month', 'year', 'all'] as TimeRange[]).map((range) => (
        <Pressable
          key={range}
          onPress={() => handleRangeChange(range)}
          flex={1}
        >
          <Box
            bg={selectedRange === range ? 'primary.500' : 'gray.100'}
            py={2}
            px={3}
            borderRadius={8}
            alignItems="center"
          >
            <Text
              color={selectedRange === range ? 'white' : 'gray.600'}
              fontWeight={selectedRange === range ? '600' : '400'}
              fontSize="sm"
            >
              {t(`profile:statsCard.${range}`, range)}
            </Text>
          </Box>
        </Pressable>
      ))}
    </HStack>
  );

  /**
   * Render streak display
   */
  const renderStreak = () => (
    <Box bg="orange.50" p={4} borderRadius={8} mb={4}>
      <HStack space={3} alignItems="center">
        <Icon as={MaterialIcons} name="local-fire-department" size="xl" color="orange.500" />
        <VStack flex={1}>
          <Text fontSize="lg" fontWeight="bold" color="orange.800">
            {t('profile:statsCard.streak', { count: streak.current })}
          </Text>
          <Text fontSize="sm" color="orange.600">
            {t('profile:statsCard.longestStreak', { count: streak.longest })}
          </Text>
        </VStack>
      </HStack>
    </Box>
  );

  /**
   * Render leaderboard position
   */
  const renderLeaderboard = () => {
    if (!leaderboard) return null;

    const changeIcon =
      leaderboard.change > 0
        ? 'arrow-upward'
        : leaderboard.change < 0
        ? 'arrow-downward'
        : 'remove';
    const changeColor =
      leaderboard.change > 0
        ? 'green.600'
        : leaderboard.change < 0
        ? 'red.600'
        : 'gray.500';

    return (
      <Box bg="purple.50" p={4} borderRadius={8} mb={4}>
        <HStack space={3} alignItems="center">
          <Icon as={MaterialIcons} name="emoji-events" size="xl" color="purple.500" />
          <VStack flex={1}>
            <HStack space={2} alignItems="center">
              <Text fontSize="lg" fontWeight="bold" color="purple.800">
                {t('profile:statsCard.rank', {
                  rank: leaderboard.rank,
                  total: leaderboard.totalMembers,
                })}
              </Text>
              {leaderboard.change !== 0 && (
                <HStack space={1} alignItems="center">
                  <Icon
                    as={MaterialIcons}
                    name={changeIcon}
                    size="sm"
                    color={changeColor}
                  />
                  <Text fontSize="sm" color={changeColor} fontWeight="600">
                    {Math.abs(leaderboard.change)}
                  </Text>
                </HStack>
              )}
            </HStack>
            {leaderboard.rank > 1 && (
              <Text fontSize="xs" color="purple.600">
                {t('profile:statsCard.xpBehind', {
                  xp: leaderboard.xpDifference,
                })}
              </Text>
            )}
          </VStack>
        </HStack>
      </Box>
    );
  };

  /**
   * Render category breakdown
   */
  const renderBreakdown = () => (
    <VStack space={2} mb={4}>
      <Text fontSize="md" fontWeight="600" color="gray.700">
        {t('profile:statsCard.breakdown', 'XP Breakdown')}
      </Text>
      {categoryBreakdown.map((category) => (
        <HStack key={category.name} space={3} alignItems="center">
          <Box w="16px" h="16px" bg={category.color} borderRadius={4} />
          <Text flex={1} fontSize="sm">
            {category.name}
          </Text>
          <Text fontSize="sm" fontWeight="600">
            {category.percentage}%
          </Text>
          <Text fontSize="sm" color="gray.600">
            ({category.xp} XP)
          </Text>
        </HStack>
      ))}
    </VStack>
  );

  // Collapsed view
  if (collapsed) {
    return (
      <Pressable onPress={onToggleCollapse}>
        <Box
          bg="white"
          borderRadius={mode === 'play' ? 16 : 8}
          p={mode === 'play' ? 5 : 4}
          shadow={1}
        >
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text
                fontSize={mode === 'play' ? 'xl' : 'lg'}
                fontWeight="bold"
                color="gray.800"
              >
                {t('profile:statsCard.title', 'Your Statistics')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('profile:statsCard.totalXP', { xp: totalXP })}
              </Text>
            </VStack>
            <Icon as={MaterialIcons} name="expand-more" size="lg" color="gray.400" />
          </HStack>
        </Box>
      </Pressable>
    );
  }

  // Expanded view
  return (
    <Box
      bg="white"
      borderRadius={mode === 'play' ? 16 : 8}
      p={mode === 'play' ? 5 : 4}
      shadow={1}
    >
      <VStack space={4}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <Text
            fontSize={mode === 'play' ? 'xl' : 'lg'}
            fontWeight="bold"
            color="gray.800"
          >
            {t('profile:statsCard.title', 'Your Statistics')}
          </Text>
          {onToggleCollapse && (
            <Pressable onPress={onToggleCollapse}>
              <Icon as={MaterialIcons} name="expand-less" size="lg" color="gray.400" />
            </Pressable>
          )}
        </HStack>

        {/* Time range selector */}
        {renderTimeRangeSelector()}

        {/* XP trend chart */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <VStack space={2}>
            <Text fontSize="md" fontWeight="600" color="gray.700">
              {t('profile:statsCard.xpThisRange', {
                range: t(`profile:statsCard.${selectedRange}`),
              })}
            </Text>
            {xpHistory.length > 0 ? (
              <LineChart
                data={lineChartData}
                width={chartWidth}
                height={200}
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#f9fafb',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                  style: {
                    borderRadius: 8,
                  },
                  propsForDots: {
                    r: '4',
                    strokeWidth: '2',
                    stroke: '#3B82F6',
                  },
                }}
                bezier
                style={{
                  marginVertical: 8,
                  borderRadius: 8,
                }}
              />
            ) : (
              <Box bg="gray.100" p={4} borderRadius={8} alignItems="center">
                <Text color="gray.600">
                  {t('profile:statsCard.noData', 'No data available')}
                </Text>
              </Box>
            )}
            <Text fontSize="sm" color="gray.600" textAlign="center">
              {t('profile:statsCard.totalXP', { xp: totalXP })}
            </Text>
          </VStack>
        </ScrollView>

        {/* Category breakdown */}
        {categoryBreakdown.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <VStack space={2}>
              <PieChart
                data={pieChartData}
                width={chartWidth}
                height={200}
                chartConfig={{
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="xp"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute={false}
              />
              {renderBreakdown()}
            </VStack>
          </ScrollView>
        )}

        {/* Streak */}
        {renderStreak()}

        {/* Leaderboard position */}
        {renderLeaderboard()}
      </VStack>
    </Box>
  );
}

export default ProfileStatsCard;
