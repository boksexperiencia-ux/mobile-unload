import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { CalendarViewProps, CalendarEvent } from '../../types/calendar';
import { useI18n } from '@/i18n/hooks';

const HOUR_HEIGHT = 80;

export const DayView: React.FC<CalendarViewProps> = ({
  events,
  selectedDate,
  onDateSelect,
  onEventPress,
  onEventCreate,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const translateX = useSharedValue(0);

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
    onDateSelect(newDate);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX * 0.7; // Reduce sensitivity
    })
    .onEnd((event) => {
      const threshold = 50;
      const velocity = Math.abs(event.velocityX);
      
      if (event.translationX > threshold || (event.translationX > 20 && velocity > 300)) {
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateDay)('prev');
      } else if (event.translationX < -threshold || (event.translationX < -20 && velocity > 300)) {
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateDay)('next');
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const getEventsForDay = () => {
    const dateStr = currentDate.toDateString();
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === dateStr;
    }).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  };

  const getEventPosition = (event: CalendarEvent) => {
    const startTime = new Date(event.startDate);
    const endTime = new Date(event.endDate);
    
    const startHour = startTime.getHours() + startTime.getMinutes() / 60;
    const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    
    return {
      top: startHour * HOUR_HEIGHT,
      height: Math.max(duration * HOUR_HEIGHT, 40),
    };
  };

  const isToday = () => {
    const today = new Date();
    return currentDate.toDateString() === today.toDateString();
  };

  const formatDate = () => {
    return currentDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  const dayEvents = getEventsForDay();
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <View style={styles.container}>
      {/* Day Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateDay('prev')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
        
        <View style={styles.dateContainer}>
          <Text style={[styles.dateTitle, { color: colors.foreground }]}>
            {formatDate()}
          </Text>
          {isToday() && (
            <View style={[styles.todayIndicator, { backgroundColor: colors.primary }]}>
              <Text style={[styles.todayText, { color: colors.primaryForeground }]}>
                {t('calendar:views.today', 'Today')}
              </Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateDay('next')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* All Day Events */}
      {dayEvents.filter(event => event.isAllDay).length > 0 && (
        <View style={[styles.allDaySection, { borderBottomColor: colors.border }]}>
          <Text style={[styles.allDayTitle, { color: colors.mutedForeground }]}>
            {t('calendar:views.allDay', 'All Day')}
          </Text>
          {dayEvents.filter(event => event.isAllDay).map(event => (
            <TouchableOpacity
              key={event.id}
              style={[
                styles.allDayEvent,
                { backgroundColor: event.color || colors.primary },
              ]}
              onPress={() => onEventPress(event)}
            >
              <Text style={styles.allDayEventText}>{event.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Day Schedule with Gesture */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.dayContainer, animatedStyle]}>
          <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.dayGrid}>
              {/* Time Column */}
              <View style={styles.timeColumn}>
                {hours.map(hour => (
                  <View key={hour} style={[styles.timeSlot, { height: HOUR_HEIGHT }]}>
                    <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                      {formatTime(hour)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Events Column */}
              <View style={styles.eventsColumn}>
                {/* Hour Grid Lines */}
                {hours.map(hour => (
                  <TouchableOpacity
                    key={hour}
                    style={[
                      styles.hourSlot,
                      { height: HOUR_HEIGHT, borderBottomColor: colors.border },
                    ]}
                    onPress={() => {
                      const eventDate = new Date(currentDate);
                      eventDate.setHours(hour, 0, 0, 0);
                      onEventCreate(eventDate);
                    }}
                  />
                ))}

                {/* Timed Events */}
                {dayEvents
                  .filter(event => !event.isAllDay)
                  .map((event, index) => {
                    const position = getEventPosition(event);
                    const startTime = new Date(event.startDate);
                    const endTime = new Date(event.endDate);
                    
                    return (
                      <TouchableOpacity
                        key={event.id}
                        style={[
                          styles.eventBlock,
                          {
                            top: position.top,
                            height: position.height,
                            backgroundColor: event.color || colors.primary,
                          },
                        ]}
                        onPress={() => onEventPress(event)}
                      >
                        <View style={styles.eventContent}>
                          <Text style={styles.eventTitle} numberOfLines={2}>
                            {event.title}
                          </Text>
                          <Text style={styles.eventTime}>
                            {startTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true,
                            })} - {endTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true,
                            })}
                          </Text>
                          {event.location && (
                            <Text style={styles.eventLocation} numberOfLines={1}>
                              📍 {event.location}
                            </Text>
                          )}
                          {event.description && (
                            <Text style={styles.eventDescription} numberOfLines={3}>
                              {event.description}
                            </Text>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}

                {/* Current Time Indicator */}
                {isToday() && (
                  <View
                    style={[
                      styles.currentTimeIndicator,
                      {
                        top: (new Date().getHours() + new Date().getMinutes() / 60) * HOUR_HEIGHT,
                        backgroundColor: colors.destructive,
                      },
                    ]}
                  >
                    <View style={[styles.currentTimeDot, { backgroundColor: colors.destructive }]} />
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dateContainer: {
    alignItems: 'center',
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  todayIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginTop: 4,
  },
  todayText: {
    fontSize: 12,
    fontWeight: '600',
  },
  allDaySection: {
    padding: 16,
    borderBottomWidth: 1,
  },
  allDayTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  allDayEvent: {
    padding: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  allDayEventText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  dayContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  dayGrid: {
    flexDirection: 'row',
  },
  timeColumn: {
    width: 70,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  timeSlot: {
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  timeText: {
    fontSize: 12,
    textAlign: 'center',
  },
  eventsColumn: {
    flex: 1,
    position: 'relative',
  },
  hourSlot: {
    borderBottomWidth: 1,
  },
  eventBlock: {
    position: 'absolute',
    left: 8,
    right: 8,
    borderRadius: 6,
    padding: 8,
    opacity: 0.95,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 12,
    color: 'white',
    opacity: 0.9,
    marginBottom: 2,
  },
  eventLocation: {
    fontSize: 11,
    color: 'white',
    opacity: 0.8,
    marginBottom: 2,
  },
  eventDescription: {
    fontSize: 11,
    color: 'white',
    opacity: 0.8,
    lineHeight: 14,
  },
  currentTimeIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  currentTimeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: -4,
  },
});