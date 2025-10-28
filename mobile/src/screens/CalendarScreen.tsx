import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { setViewMode, setSelectedDate } from '../features/calendar/store/calendarSlice';
import { MonthView, WeekView, DayView } from '../features/calendar/components/CalendarView';
import { EventFilters } from '../features/calendar/components/EventFilters';
import { CalendarViewMode, EventFilters as EventFiltersType, CalendarEvent } from '../features/calendar/types/calendar';
import { DrawerScreenProps } from '../navigation/types';
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
// import * as Haptics from 'expo-haptics';

type CalendarScreenProps = DrawerScreenProps<'Calendar'>;

const CalendarScreen: React.FC<CalendarScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { events, viewMode, selectedDate } = useAppSelector(state => state.calendar);
  
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<EventFiltersType>({
    categories: [],
    familyMembers: [],
  });

  const selectedDateObj = new Date(selectedDate);

  // Filter events based on current filters
  const filteredEvents = events.filter((event: CalendarEvent) => {
    if (filters.categories.length > 0 && !filters.categories.includes(event.category)) {
      return false;
    }
    if (filters.familyMembers.length > 0 && !filters.familyMembers.some(memberId => 
      event.attendees.includes(memberId) || event.createdBy === memberId
    )) {
      return false;
    }
    return true;
  });

  const handleDateSelect = (date: Date) => {
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(setSelectedDate(date.toISOString().split('T')[0]));
  };

  const handleEventPress = (event: CalendarEvent) => {
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Calendar', {
      screen: 'EventDetail',
      params: { eventId: event.id }
    });
  };

  const handleEventCreate = (_date: Date) => {
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Calendar', {
      screen: 'CreateEvent'
    });
  };

  const handleViewModeChange = (mode: CalendarViewMode) => {
    // Haptics.selectionAsync();
    dispatch(setViewMode(mode));
  };

  const handleFiltersChange = (newFilters: EventFiltersType) => {
    setFilters(newFilters);
  };

  const renderViewModeSelector = () => (
    <View style={styles.viewModeSelector}>
      {(['month', 'week', 'day'] as CalendarViewMode[]).map(mode => (
        <TouchableOpacity
          key={mode}
          style={[
            styles.viewModeButton,
            {
              backgroundColor: viewMode === mode ? colors.primary : colors.muted,
            },
          ]}
          onPress={() => handleViewModeChange(mode)}
        >
          <Text
            style={[
              styles.viewModeButtonText,
              {
                color: viewMode === mode ? colors.primaryForeground : colors.foreground,
              },
            ]}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCalendarView = () => {
    const viewProps = {
      events: filteredEvents,
      selectedDate: selectedDateObj,
      onDateSelect: handleDateSelect,
      onEventPress: handleEventPress,
      onEventCreate: handleEventCreate,
    };

    switch (viewMode) {
      case 'month':
        return (
          <Animated.View 
            key="month" 
            entering={SlideInRight.duration(300)} 
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <MonthView {...viewProps} />
          </Animated.View>
        );
      case 'week':
        return (
          <Animated.View 
            key="week" 
            entering={SlideInRight.duration(300)} 
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <WeekView {...viewProps} />
          </Animated.View>
        );
      case 'day':
        return (
          <Animated.View 
            key="day" 
            entering={SlideInRight.duration(300)} 
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <DayView {...viewProps} />
          </Animated.View>
        );
      default:
        return (
          <Animated.View 
            key="month" 
            entering={SlideInRight.duration(300)} 
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <MonthView {...viewProps} />
          </Animated.View>
        );
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Calendar</Text>
        <TouchableOpacity
          style={[styles.filterButton, { backgroundColor: colors.muted }]}
          onPress={() => setShowFilters(true)}
        >
          <Text style={[styles.filterButtonText, { color: colors.foreground }]}>
            Filter
          </Text>
          {(filters.categories.length > 0 || filters.familyMembers.length > 0) && (
            <View style={[styles.filterBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.filterBadgeText, { color: colors.primaryForeground }]}>
                {filters.categories.length + filters.familyMembers.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* View Mode Selector */}
      {renderViewModeSelector()}

      {/* Calendar View */}
      <View style={styles.calendarContainer}>
        {renderCalendarView()}
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => handleEventCreate(selectedDateObj)}
        activeOpacity={0.8}
      >
        <Text style={[styles.fabIcon, { color: colors.primaryForeground }]}>+</Text>
      </TouchableOpacity>

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <EventFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClose={() => setShowFilters(false)}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewModeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewModeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  calendarContainer: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

// Named export for backward compatibility
export { CalendarScreen };

// Default export for lazy loading
export default CalendarScreen;