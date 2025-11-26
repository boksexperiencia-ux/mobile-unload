import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Box, VStack, HStack, Progress, Icon, Divider, Badge } from 'native-base';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useAppSelector } from '@/store';
import {
  selectEvents,
  selectWeeklyLoadMetrics,
  selectDailyLoadMetrics,
} from '../store/calendarSlice';
import { selectCategories, selectLoadDistribution } from '@/features/mentalLoad/store/mentalLoadSlice';
import {
  LOAD_INTENSITY_COLORS,
  LoadIntensity,
  WeeklyLoadMetrics,
  DailyLoadMetrics,
} from '../types/calendar';
import { format, parseISO } from 'date-fns';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 40;

interface LoadDistributionAnalyticsProps {
  dateRange?: 'day' | 'week' | 'month';
  showCharts?: boolean;
  showBreakdown?: boolean;
  showTrends?: boolean;
}

export const LoadDistributionAnalytics: React.FC<LoadDistributionAnalyticsProps> = ({
  dateRange = 'week',
  showCharts = true,
  showBreakdown = true,
  showTrends = true,
}) => {
  const { t } = useTranslation();
  const weeklyMetrics = useAppSelector(selectWeeklyLoadMetrics);
  const dailyMetrics = useAppSelector(selectDailyLoadMetrics);
  const categories = useAppSelector(selectCategories);
  const loadDistribution = useAppSelector(selectLoadDistribution);

  // Calculate category breakdown
  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, { count: number; load: number; percentage: number }> = {};
    const totalLoad = categories.reduce((sum, cat) => sum + cat.currentLoad, 0);

    categories.forEach(category => {
      breakdown[category.name] = {
        count: category.tasks.length,
        load: category.currentLoad,
        percentage: totalLoad > 0 ? (category.currentLoad / totalLoad) * 100 : 0,
      };
    });

    return breakdown;
  }, [categories]);

  // Prepare data for weekly trend chart
  const weeklyTrendData = useMemo(() => {
    if (!weeklyMetrics) return null;

    return {
      labels: weeklyMetrics.dailyMetrics.map(d => format(parseISO(d.date), 'EEE')),
      datasets: [{
        data: weeklyMetrics.dailyMetrics.map(d => d.totalScore),
      }],
    };
  }, [weeklyMetrics]);

  // Prepare data for category pie chart
  const categoryPieData = useMemo(() => {
    return Object.entries(categoryBreakdown)
      .filter(([_, data]) => data.load > 0)
      .map(([name, data]) => ({
        name: name.substring(0, 10),
        population: data.load,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        legendFontColor: '#7F7F7F',
        legendFontSize: 12,
      }));
  }, [categoryBreakdown]);

  // Calculate peak times
  const peakTimes = useMemo(() => {
    if (!dailyMetrics) return [];
    return dailyMetrics.peakHours.map(hour => {
      const period = hour < 12 ? 'AM' : 'PM';
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      return `${displayHour}:00 ${period}`;
    });
  }, [dailyMetrics]);

  const renderSummaryCards = () => {
    const avgScore = weeklyMetrics?.averageScore || 0;
    const totalEvents = weeklyMetrics?.dailyMetrics.reduce((sum, d) => sum + d.eventCount, 0) || 0;
    const highLoadDays = weeklyMetrics?.dailyMetrics.filter(
      d => d.intensity === 'high' || d.intensity === 'overwhelming'
    ).length || 0;

    return (
      <HStack space={2} mb={4}>
        <Box flex={1} p={3} bg="white" borderRadius="md" shadow={1}>
          <VStack alignItems="center">
            <Icon as={MaterialIcons} name="assessment" size="sm" color="primary.500" mb={1} />
            <Text style={styles.cardValue}>{Math.round(avgScore)}</Text>
            <Text style={styles.cardLabel}>{t('analytics.avgLoad')}</Text>
          </VStack>
        </Box>
        <Box flex={1} p={3} bg="white" borderRadius="md" shadow={1}>
          <VStack alignItems="center">
            <Icon as={MaterialIcons} name="event" size="sm" color="success.500" mb={1} />
            <Text style={styles.cardValue}>{totalEvents}</Text>
            <Text style={styles.cardLabel}>{t('analytics.totalEvents')}</Text>
          </VStack>
        </Box>
        <Box flex={1} p={3} bg="white" borderRadius="md" shadow={1}>
          <VStack alignItems="center">
            <Icon as={MaterialIcons} name="warning" size="sm" color="warning.500" mb={1} />
            <Text style={styles.cardValue}>{highLoadDays}</Text>
            <Text style={styles.cardLabel}>{t('analytics.highDays')}</Text>
          </VStack>
        </Box>
      </HStack>
    );
  };

  const renderWeeklyTrendChart = () => {
    if (!showCharts || !weeklyTrendData) return null;

    return (
      <Box mb={4} p={3} bg="white" borderRadius="md" shadow={1}>
        <Text style={styles.sectionTitle}>{t('analytics.weeklyTrend')}</Text>
        <LineChart
          data={weeklyTrendData}
          width={CHART_WIDTH - 20}
          height={200}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: '#3b82f6',
            },
          }}
          bezier
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
        />
        {weeklyMetrics?.trends && (
          <HStack alignItems="center" space={2} mt={2}>
            <Icon
              as={MaterialIcons}
              name={
                weeklyMetrics.trends.direction === 'increasing' ? 'trending-up' :
                weeklyMetrics.trends.direction === 'decreasing' ? 'trending-down' :
                'trending-flat'
              }
              size="sm"
              color={
                weeklyMetrics.trends.direction === 'increasing' ? 'warning.500' :
                weeklyMetrics.trends.direction === 'decreasing' ? 'success.500' :
                'info.500'
              }
            />
            <Text style={styles.trendText}>
              {t(`analytics.trend.${weeklyMetrics.trends.direction}`, {
                percent: Math.round(weeklyMetrics.trends.changePercent)
              })}
            </Text>
          </HStack>
        )}
      </Box>
    );
  };

  const renderCategoryBreakdown = () => {
    if (!showBreakdown) return null;

    const sortedCategories = Object.entries(categoryBreakdown)
      .sort((a, b) => b[1].load - a[1].load)
      .slice(0, 5);

    return (
      <Box mb={4} p={3} bg="white" borderRadius="md" shadow={1}>
        <Text style={styles.sectionTitle}>{t('analytics.categoryBreakdown')}</Text>
        <VStack space={3} mt={3}>
          {sortedCategories.map(([name, data]) => (
            <VStack key={name} space={1}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text style={styles.categoryName}>{name}</Text>
                <HStack space={2} alignItems="center">
                  <Badge colorScheme="info" variant="subtle">
                    {data.count} {t('analytics.tasks')}
                  </Badge>
                  <Text style={styles.categoryLoad}>{Math.round(data.load)}</Text>
                </HStack>
              </HStack>
              <Progress
                value={data.percentage}
                max={100}
                size="sm"
                colorScheme={
                  data.load < 30 ? 'success' :
                  data.load < 60 ? 'warning' :
                  'danger'
                }
              />
            </VStack>
          ))}
        </VStack>

        {showCharts && categoryPieData.length > 0 && (
          <>
            <Divider my={3} />
            <PieChart
              data={categoryPieData}
              width={CHART_WIDTH - 20}
              height={180}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </>
        )}
      </Box>
    );
  };

  const renderPeakTimes = () => {
    if (peakTimes.length === 0) return null;

    return (
      <Box mb={4} p={3} bg="white" borderRadius="md" shadow={1}>
        <HStack justifyContent="space-between" alignItems="center" mb={2}>
          <Text style={styles.sectionTitle}>{t('analytics.peakTimes')}</Text>
          <Icon as={MaterialCommunityIcons} name="clock-alert" size="sm" color="warning.500" />
        </HStack>
        <HStack space={2} flexWrap="wrap">
          {peakTimes.map((time, index) => (
            <Badge key={index} colorScheme="warning" variant="solid" mb={1}>
              {time}
            </Badge>
          ))}
        </HStack>
        <Text style={styles.peakTimesHint}>
          {t('analytics.peakTimesHint')}
        </Text>
      </Box>
    );
  };

  const renderFamilyDistribution = () => {
    if (loadDistribution.length === 0) return null;

    return (
      <Box mb={4} p={3} bg="white" borderRadius="md" shadow={1}>
        <Text style={styles.sectionTitle}>{t('analytics.familyDistribution')}</Text>
        <VStack space={3} mt={3}>
          {loadDistribution.map(member => (
            <HStack key={member.userId} justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text style={styles.memberName}>{member.userName}</Text>
                <Text style={styles.taskCount}>
                  {member.taskCount} {t('analytics.tasks')}
                </Text>
              </VStack>
              <VStack alignItems="flex-end">
                <Text style={styles.memberLoad}>{Math.round(member.currentLoad)}</Text>
                <Badge
                  colorScheme={
                    member.currentLoad < 30 ? 'success' :
                    member.currentLoad < 60 ? 'warning' :
                    'danger'
                  }
                  variant="subtle"
                >
                  {member.currentLoad < 30 ? t('analytics.balanced') :
                   member.currentLoad < 60 ? t('analytics.moderate') :
                   t('analytics.overloaded')}
                </Badge>
              </VStack>
            </HStack>
          ))}
        </VStack>
      </Box>
    );
  };

  const renderRecommendations = () => {
    const recommendations = [];

    if (weeklyMetrics?.averageScore && weeklyMetrics.averageScore > 70) {
      recommendations.push({
        icon: 'lightbulb',
        text: t('analytics.recommendations.highLoad'),
        color: 'warning.500',
      });
    }

    const highLoadCategories = Object.entries(categoryBreakdown)
      .filter(([_, data]) => data.load > 70)
      .map(([name]) => name);

    if (highLoadCategories.length > 0) {
      recommendations.push({
        icon: 'category',
        text: t('analytics.recommendations.categories', {
          categories: highLoadCategories.join(', ')
        }),
        color: 'info.500',
      });
    }

    if (peakTimes.length > 2) {
      recommendations.push({
        icon: 'schedule',
        text: t('analytics.recommendations.peakTimes'),
        color: 'primary.500',
      });
    }

    if (recommendations.length === 0) return null;

    return (
      <Box mb={4} p={3} bg="info.50" borderRadius="md">
        <HStack space={2} alignItems="center" mb={2}>
          <Icon as={MaterialIcons} name="tips-and-updates" size="sm" color="info.600" />
          <Text style={styles.recommendationsTitle}>
            {t('analytics.recommendations.title')}
          </Text>
        </HStack>
        <VStack space={2}>
          {recommendations.map((rec, index) => (
            <HStack key={index} space={2} alignItems="flex-start">
              <Icon as={MaterialIcons} name={rec.icon} size="xs" color={rec.color} mt={0.5} />
              <Text style={styles.recommendationText}>{rec.text}</Text>
            </HStack>
          ))}
        </VStack>
      </Box>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderSummaryCards()}
      {showTrends && renderWeeklyTrendChart()}
      {renderCategoryBreakdown()}
      {renderPeakTimes()}
      {renderFamilyDistribution()}
      {renderRecommendations()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  cardLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  trendText: {
    fontSize: 12,
    color: '#666',
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  categoryLoad: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  peakTimesHint: {
    fontSize: 11,
    color: '#888',
    marginTop: 8,
    fontStyle: 'italic',
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  taskCount: {
    fontSize: 11,
    color: '#666',
  },
  memberLoad: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369a1',
  },
  recommendationText: {
    fontSize: 12,
    color: '#0369a1',
    flex: 1,
    lineHeight: 18,
  },
});