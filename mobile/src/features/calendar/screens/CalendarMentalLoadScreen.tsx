import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Icon,
  IconButton,
  Fab,
  useToast,
  Modal,
  Button,
  Divider,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '@/store';
import { useNavigation } from '@/utils/navigation';
import {
  selectEvents,
  selectSelectedDate,
  selectHeatMapView,
  selectDailyLoadMetrics,
  selectWeeklyLoadMetrics,
  selectFilteredEventsByLoad,
  setSelectedDate,
  toggleHeatMapView,
} from '../store/calendarSlice';
import { MentalLoadHeatMap } from '../components/MentalLoadHeatMap';
import { MentalLoadLegend } from '../components/MentalLoadLegend';
import { LoadDistributionAnalytics } from '../components/LoadDistributionAnalytics';
import { MentalLoadFilter } from '../components/MentalLoadFilter';
import { format, parseISO } from 'date-fns';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CalendarMentalLoadScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const selectedDate = useAppSelector(selectSelectedDate);
  const heatMapView = useAppSelector(selectHeatMapView);
  const events = useAppSelector(selectFilteredEventsByLoad);
  const dailyMetrics = useAppSelector(selectDailyLoadMetrics);
  const weeklyMetrics = useAppSelector(selectWeeklyLoadMetrics);

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  const currentDate = useMemo(() => parseISO(selectedDate), [selectedDate]);

  const handleDateSelect = useCallback((date: string) => {
    dispatch(setSelectedDate(date));

    // Show daily load details
    toast.show({
      description: t('calendar.mentalLoad.dateSelected', { date: format(parseISO(date), 'MMM d, yyyy') }),
      duration: 2000,
    });
  }, [dispatch, toast, t]);

  const handleToggleView = useCallback(() => {
    dispatch(toggleHeatMapView());
  }, [dispatch]);

  const handleOpenAnalytics = useCallback(() => {
    setShowAnalytics(true);
  }, []);

  const handleOpenLegend = useCallback(() => {
    setShowLegend(true);
  }, []);

  const renderHeader = () => {
    return (
      <HStack
        bg="white"
        px={4}
        py={3}
        justifyContent="space-between"
        alignItems="center"
        shadow={1}
      >
        <VStack>
          <Text style={styles.headerTitle}>{t('calendar.mentalLoad.title')}</Text>
          <Text style={styles.headerDate}>
            {format(currentDate, 'MMMM yyyy')}
          </Text>
        </VStack>

        <HStack space={2}>
          <IconButton
            icon={<Icon as={MaterialIcons} name="info-outline" />}
            onPress={handleOpenLegend}
            variant="ghost"
          />
          <IconButton
            icon={<Icon as={MaterialIcons} name="analytics" />}
            onPress={handleOpenAnalytics}
            variant="ghost"
          />
          <IconButton
            icon={<Icon as={MaterialIcons} name={heatMapView ? 'calendar-today' : 'dashboard'} />}
            onPress={handleToggleView}
            variant="ghost"
          />
        </HStack>
      </HStack>
    );
  };

  const renderCurrentLoadSummary = () => {
    return (
      <Box bg="white" mx={4} mt={3} p={4} borderRadius="md" shadow={1}>
        <HStack justifyContent="space-between" alignItems="center">
          <VStack flex={1}>
            <Text style={styles.summaryLabel}>
              {t('calendar.mentalLoad.currentLoad')}
            </Text>
            <HStack alignItems="baseline" space={1}>
              <Text style={styles.summaryValue}>{Math.round(dailyMetrics.totalScore)}</Text>
              <Text style={styles.summaryUnit}>/100</Text>
            </HStack>
            <Text style={[
              styles.summaryIntensity,
              { color: getIntensityColor(dailyMetrics.intensity) }
            ]}>
              {t(`calendar.mentalLoad.intensity.${dailyMetrics.intensity}`)}
            </Text>
          </VStack>

          <VStack flex={1} alignItems="flex-end">
            <Text style={styles.summaryLabel}>
              {t('calendar.events', { count: dailyMetrics.eventCount })}
            </Text>
            <Text style={styles.summaryValue}>{dailyMetrics.eventCount}</Text>
            <HStack space={1}>
              {dailyMetrics.peakHours.slice(0, 2).map(hour => (
                <Text key={hour} style={styles.peakHour}>
                  {formatHour(hour)}
                </Text>
              ))}
            </HStack>
          </VStack>
        </HStack>

        {dailyMetrics.intensity !== 'low' && (
          <>
            <Divider my={3} />
            <TouchableOpacity onPress={() => navigation.navigate('/delegate')}>
              <HStack space={2} alignItems="center">
                <Icon as={MaterialIcons} name="lightbulb" size="sm" color="warning.500" />
                <Text style={styles.suggestionText}>
                  {t('calendar.mentalLoad.suggestion.delegate')}
                </Text>
                <Icon as={MaterialIcons} name="chevron-right" size="sm" color="gray.400" ml="auto" />
              </HStack>
            </TouchableOpacity>
          </>
        )}
      </Box>
    );
  };

  const renderViewToggle = () => {
    return (
      <HStack mx={4} mt={3} space={2}>
        <Button
          flex={1}
          size="sm"
          variant={viewMode === 'month' ? 'solid' : 'outline'}
          onPress={() => setViewMode('month')}
        >
          {t('calendar.viewModes.month')}
        </Button>
        <Button
          flex={1}
          size="sm"
          variant={viewMode === 'week' ? 'solid' : 'outline'}
          onPress={() => setViewMode('week')}
        >
          {t('calendar.viewModes.week')}
        </Button>
      </HStack>
    );
  };

  const renderMainContent = () => {
    if (heatMapView) {
      return (
        <MentalLoadHeatMap
          viewMode={viewMode}
          startDate={currentDate}
          onDatePress={handleDateSelect}
          showLegend={false}
        />
      );
    }

    // Regular calendar view with load indicators
    return (
      <ScrollView style={styles.calendarContainer}>
        {/* Calendar implementation would go here */}
        <Text style={styles.placeholderText}>
          {t('calendar.regularView.placeholder')}
        </Text>
      </ScrollView>
    );
  };

  const getIntensityColor = (intensity: string): string => {
    const colors: Record<string, string> = {
      low: '#10B981',
      moderate: '#F59E0B',
      high: '#F97316',
      overwhelming: '#EF4444',
    };
    return colors[intensity] || '#6B7280';
  };

  const formatHour = (hour: number): string => {
    const period = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}${period}`;
  };

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderCurrentLoadSummary()}

        <MentalLoadFilter
          compact
          showAsActionSheet
          onApplyFilters={() => {
            toast.show({
              description: t('calendar.mentalLoad.filtersApplied'),
              duration: 2000,
            });
          }}
        />

        {renderViewToggle()}

        <Box mt={3} px={4}>
          {renderMainContent()}
        </Box>

        {heatMapView && (
          <Box px={4} pb={4}>
            <MentalLoadLegend
              currentScore={dailyMetrics.totalScore}
              currentIntensity={dailyMetrics.intensity}
              compact
              orientation="horizontal"
            />
          </Box>
        )}
      </ScrollView>

      {/* Analytics Modal */}
      <Modal isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} size="full">
        <Modal.Content maxHeight={SCREEN_HEIGHT * 0.9}>
          <Modal.CloseButton />
          <Modal.Header>{t('analytics.title')}</Modal.Header>
          <Modal.Body>
            <LoadDistributionAnalytics
              dateRange="week"
              showCharts
              showBreakdown
              showTrends
            />
          </Modal.Body>
        </Modal.Content>
      </Modal>

      {/* Legend Modal */}
      <Modal isOpen={showLegend} onClose={() => setShowLegend(false)} size="lg">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{t('calendar.mentalLoad.legend')}</Modal.Header>
          <Modal.Body>
            <MentalLoadLegend
              currentScore={dailyMetrics.totalScore}
              currentIntensity={dailyMetrics.intensity}
              showDetails
              orientation="vertical"
            />
          </Modal.Body>
        </Modal.Content>
      </Modal>

      {/* FAB for quick actions */}
      <Fab
        renderInPortal={false}
        shadow={2}
        size="sm"
        icon={<Icon as={MaterialIcons} name="add" size="sm" />}
        onPress={() => navigation.navigate('/calendar/create-event')}
        label={t('calendar.createEvent')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  headerDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryUnit: {
    fontSize: 14,
    color: '#999',
  },
  summaryIntensity: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  peakHour: {
    fontSize: 11,
    color: '#999',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  suggestionText: {
    fontSize: 13,
    color: '#F59E0B',
    flex: 1,
  },
  calendarContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    minHeight: 400,
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 50,
  },
});