import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Box, VStack, HStack, Pressable } from 'native-base';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, startOfWeek } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '@/store';
import {
  selectEvents,
  selectSelectedDate,
  setSelectedDate,
  cacheDailyLoad,
} from '../store/calendarSlice';
import { selectInvisibleTasks, selectCategories } from '@/features/mentalLoad/store/mentalLoadSlice';
import { MentalLoadCalculationService } from '../services/mentalLoadCalculationService';
import {
  LOAD_INTENSITY_COLORS,
  LoadIntensity,
  DailyLoadMetrics,
} from '../types/calendar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CELL_SIZE = Math.floor((SCREEN_WIDTH - 80) / 7); // 7 days, with padding

interface MentalLoadHeatMapProps {
  onDatePress?: (date: string) => void;
  showLegend?: boolean;
  viewMode?: 'month' | 'week';
  startDate?: Date;
}

export const MentalLoadHeatMap: React.FC<MentalLoadHeatMapProps> = ({
  onDatePress,
  showLegend = true,
  viewMode = 'month',
  startDate = new Date(),
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const events = useAppSelector(selectEvents);
  const selectedDate = useAppSelector(selectSelectedDate);
  const invisibleTasks = useAppSelector(selectInvisibleTasks);
  const categories = useAppSelector(selectCategories);

  // Calculate date range based on view mode
  const dateRange = useMemo(() => {
    if (viewMode === 'week') {
      const weekStart = startOfWeek(startDate);
      return eachDayOfInterval({
        start: weekStart,
        end: new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000),
      });
    } else {
      return eachDayOfInterval({
        start: startOfMonth(startDate),
        end: endOfMonth(startDate),
      });
    }
  }, [viewMode, startDate]);

  // Calculate load metrics for each day
  const dailyMetrics = useMemo(() => {
    const metrics: Record<string, DailyLoadMetrics> = {};

    dateRange.forEach(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayMetrics = MentalLoadCalculationService.calculateDailyLoad(
        date,
        events,
        invisibleTasks,
        categories
      );

      metrics[dateStr] = dayMetrics;

      // Cache the metrics
      dispatch(cacheDailyLoad({ date: dateStr, metrics: dayMetrics }));
    });

    return metrics;
  }, [dateRange, events, invisibleTasks, categories, dispatch]);

  // Get color for load intensity
  const getLoadColor = (intensity: LoadIntensity): string => {
    return LOAD_INTENSITY_COLORS[intensity];
  };

  // Get opacity based on score
  const getLoadOpacity = (score: number): number => {
    return Math.min(1, 0.3 + (score / 100) * 0.7);
  };

  const handleDatePress = (dateStr: string) => {
    dispatch(setSelectedDate(dateStr));
    onDatePress?.(dateStr);
  };

  const renderWeekDayHeaders = () => {
    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return (
      <HStack justifyContent="space-between" mb={2} px={2}>
        {weekDays.map((day, index) => (
          <Box
            key={index}
            width={`${CELL_SIZE}px`}
            alignItems="center"
          >
            <Text style={styles.weekDayHeader}>{day}</Text>
          </Box>
        ))}
      </HStack>
    );
  };

  const renderMonthGrid = () => {
    const firstDayOfMonth = dateRange[0];
    const startPadding = getDay(firstDayOfMonth);
    const weeks: (Date | null)[][] = [];
    let currentWeek: (Date | null)[] = new Array(startPadding).fill(null);

    dateRange.forEach(date => {
      currentWeek.push(date);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return (
      <VStack space={1}>
        {renderWeekDayHeaders()}
        {weeks.map((week, weekIndex) => (
          <HStack key={weekIndex} justifyContent="space-between" px={2}>
            {week.map((date, dayIndex) => {
              if (!date) {
                return (
                  <Box
                    key={dayIndex}
                    width={`${CELL_SIZE}px`}
                    height={`${CELL_SIZE}px`}
                  />
                );
              }

              const dateStr = format(date, 'yyyy-MM-dd');
              const metrics = dailyMetrics[dateStr];
              const isSelected = dateStr === selectedDate;
              const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');

              return (
                <Pressable
                  key={dayIndex}
                  onPress={() => handleDatePress(dateStr)}
                >
                  <Box
                    width={`${CELL_SIZE}px`}
                    height={`${CELL_SIZE}px`}
                    borderRadius="md"
                    borderWidth={isSelected ? 2 : isToday ? 1 : 0}
                    borderColor={isSelected ? 'primary.500' : isToday ? 'gray.400' : 'transparent'}
                    backgroundColor={getLoadColor(metrics.intensity)}
                    opacity={getLoadOpacity(metrics.totalScore)}
                    alignItems="center"
                    justifyContent="center"
                    m={0.5}
                  >
                    <VStack alignItems="center" space={0}>
                      <Text
                        style={[
                          styles.dayNumber,
                          { color: metrics.intensity === 'overwhelming' ? '#FFF' : '#000' }
                        ]}
                      >
                        {format(date, 'd')}
                      </Text>
                      <Text
                        style={[
                          styles.eventCount,
                          { color: metrics.intensity === 'overwhelming' ? '#FFF' : '#666' }
                        ]}
                      >
                        {metrics.eventCount > 0 ? `${metrics.eventCount}` : ''}
                      </Text>
                    </VStack>
                  </Box>
                </Pressable>
              );
            })}
          </HStack>
        ))}
      </VStack>
    );
  };

  const renderWeekView = () => {
    return (
      <VStack space={2}>
        <HStack justifyContent="space-between" px={2}>
          {dateRange.map((date, index) => {
            const dateStr = format(date, 'yyyy-MM-dd');
            const metrics = dailyMetrics[dateStr];
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');

            return (
              <Pressable
                key={index}
                onPress={() => handleDatePress(dateStr)}
                flex={1}
              >
                <VStack alignItems="center" space={1}>
                  <Text style={styles.weekDayLabel}>
                    {format(date, 'EEE')}
                  </Text>
                  <Box
                    width={`${CELL_SIZE}px`}
                    height={`${CELL_SIZE}px`}
                    borderRadius="md"
                    borderWidth={isSelected ? 2 : isToday ? 1 : 0}
                    borderColor={isSelected ? 'primary.500' : isToday ? 'gray.400' : 'transparent'}
                    backgroundColor={getLoadColor(metrics.intensity)}
                    opacity={getLoadOpacity(metrics.totalScore)}
                    alignItems="center"
                    justifyContent="center"
                  >
                    <VStack alignItems="center" space={0}>
                      <Text
                        style={[
                          styles.dayNumber,
                          { color: metrics.intensity === 'overwhelming' ? '#FFF' : '#000' }
                        ]}
                      >
                        {format(date, 'd')}
                      </Text>
                      <Text
                        style={[
                          styles.loadScore,
                          { color: metrics.intensity === 'overwhelming' ? '#FFF' : '#666' }
                        ]}
                      >
                        {Math.round(metrics.totalScore)}
                      </Text>
                    </VStack>
                  </Box>
                  <Text style={styles.eventCount}>
                    {metrics.eventCount} {t('calendar.events', { count: metrics.eventCount })}
                  </Text>
                </VStack>
              </Pressable>
            );
          })}
        </HStack>
      </VStack>
    );
  };

  const renderLegend = () => {
    if (!showLegend) return null;

    return (
      <Box mt={4} p={3} bg="gray.50" borderRadius="md">
        <Text style={styles.legendTitle}>{t('calendar.mentalLoad.legend')}</Text>
        <HStack justifyContent="space-between" mt={2}>
          {Object.entries(LOAD_INTENSITY_COLORS).map(([intensity, color]) => (
            <VStack key={intensity} alignItems="center" flex={1}>
              <Box
                width={30}
                height={30}
                backgroundColor={color}
                borderRadius="sm"
                opacity={intensity === 'low' ? 0.5 : intensity === 'moderate' ? 0.7 : intensity === 'high' ? 0.85 : 1}
              />
              <Text style={styles.legendLabel}>
                {t(`calendar.mentalLoad.intensity.${intensity}`)}
              </Text>
            </VStack>
          ))}
        </HStack>
      </Box>
    );
  };

  const renderStatsSummary = () => {
    const allMetrics = Object.values(dailyMetrics);
    const avgScore = allMetrics.reduce((sum, m) => sum + m.totalScore, 0) / allMetrics.length;
    const highLoadDays = allMetrics.filter(m => m.intensity === 'high' || m.intensity === 'overwhelming').length;
    const totalEvents = allMetrics.reduce((sum, m) => sum + m.eventCount, 0);

    return (
      <Box mt={3} p={3} bg="white" borderRadius="md" shadow={1}>
        <HStack justifyContent="space-between">
          <VStack alignItems="center" flex={1}>
            <Text style={styles.statsValue}>{Math.round(avgScore)}</Text>
            <Text style={styles.statsLabel}>{t('calendar.mentalLoad.avgScore')}</Text>
          </VStack>
          <VStack alignItems="center" flex={1}>
            <Text style={styles.statsValue}>{highLoadDays}</Text>
            <Text style={styles.statsLabel}>{t('calendar.mentalLoad.highDays')}</Text>
          </VStack>
          <VStack alignItems="center" flex={1}>
            <Text style={styles.statsValue}>{totalEvents}</Text>
            <Text style={styles.statsLabel}>{t('calendar.mentalLoad.totalEvents')}</Text>
          </VStack>
        </HStack>
      </Box>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VStack space={3}>
        {viewMode === 'month' ? renderMonthGrid() : renderWeekView()}
        {renderStatsSummary()}
        {renderLegend()}
      </VStack>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  weekDayHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  weekDayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  eventCount: {
    fontSize: 10,
    marginTop: 2,
  },
  loadScore: {
    fontSize: 10,
    fontWeight: '600',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  legendLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statsLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
});