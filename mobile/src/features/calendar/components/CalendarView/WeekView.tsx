import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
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

const { width } = Dimensions.get('window');
const DAY_WIDTH = width / 7;
const HOUR_HEIGHT = 60;

export const WeekView: React.FC<CalendarViewProps> = ({
  events,
  selectedDate,
  onDateSelect,
  onEventPress,
  onEventCreate,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const date = new Date(selectedDate);
    const day = date.getDay();
    const diff = date.getDate() - day;
    return new Date(date.setDate(diff));
  });
  
  const translateX = useSharedValue(0);

  const getWeekDays = (weekStart: Date) => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeekStart = new Date(currentWeekStart);
    if (direction === 'prev') {
      newWeekStart.setDate(newWeekStart.getDate() - 7);
    } else {
      newWeekStart.setDate(newWeekStart.getDate() + 7);
    }
    setCurrentWeekStart(newWeekStart);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX * 0.6; // Reduce sensitivity
    })
    .onEnd((event) => {
      const threshold = 60;
      const velocity = Math.abs(event.velocityX);
      
      if (event.translationX > threshold || (event.translationX > 25 && velocity > 400)) {
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateWeek)('prev');
      } else if (event.translationX < -threshold || (event.translationX < -25 && velocity > 400)) {
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateWeek)('next');
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const getEventsForDay = (date: Date) => {
    const dateStr = date.toDateString();
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === dateStr;
    });
  };

  const getEventPosition = (event: CalendarEvent) => {
    const startTime = new Date(event.startDate);
    const endTime = new Date(event.endDate);
    
    const startHour = startTime.getHours() + startTime.getMinutes() / 60;
    const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    
    return {
      top: startHour * HOUR_HEIGHT,
      height: Math.max(duration * HOUR_HEIGHT, 30),
    };
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const weekDays = getWeekDays(currentWeekStart);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const formatWeekRange = () => {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const startMonth = currentWeekStart.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
    
    if (startMonth === endMonth) {
      return `${startMonth} ${currentWeekStart.getDate()}-${weekEnd.getDate()}, ${currentWeekStart.getFullYear()}`;
    } else {
      return `${startMonth} ${currentWeekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}, ${currentWeekStart.getFullYear()}`;
    }
  };

  return (
    <View style={styles.container}>
      {/* Week Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateWeek('prev')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
        
        <Text style={[styles.weekTitle, { color: colors.foreground }]}>
          {formatWeekRange()}
        </Text>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateWeek('next')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Days Header */}
      <View style={styles.daysHeader}>
        {weekDays.map((day, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dayHeader,
              { width: DAY_WIDTH },
              isSelected(day) && { backgroundColor: colors.primary },
              isToday(day) && !isSelected(day) && { backgroundColor: colors.accent },
            ]}
            onPress={() => onDateSelect(day)}
          >
            <Text
              style={[
                styles.dayName,
                { color: colors.mutedForeground },
                isSelected(day) && { color: colors.primaryForeground },
                isToday(day) && !isSelected(day) && { color: colors.accentForeground },
              ]}
            >
              {day.toLocaleDateString('en-US', { weekday: 'short' })}
            </Text>
            <Text
              style={[
                styles.dayNumber,
                { color: colors.foreground },
                isSelected(day) && { color: colors.primaryForeground },
                isToday(day) && !isSelected(day) && { color: colors.accentForeground },
              ]}
            >
              {day.getDate()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Week Grid with Gesture */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.weekContainer, animatedStyle]}>
          <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.weekGrid}>
              {/* Time Labels */}
              <View style={styles.timeColumn}>
                {hours.map(hour => (
                  <View key={hour} style={[styles.timeSlot, { height: HOUR_HEIGHT }]}>
                    <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                      {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Days Columns */}
              {weekDays.map((day, dayIndex) => {
                const dayEvents = getEventsForDay(day);
                
                return (
                  <View key={dayIndex} style={[styles.dayColumn, { width: DAY_WIDTH - 1 }]}>
                    {/* Hour Grid Lines */}
                    {hours.map(hour => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.hourSlot,
                          { height: HOUR_HEIGHT, borderBottomColor: colors.border },
                        ]}
                        onPress={() => {
                          const eventDate = new Date(day);
                          eventDate.setHours(hour, 0, 0, 0);
                          onEventCreate(eventDate);
                        }}
                      />
                    ))}

                    {/* Events */}
                    {dayEvents.map((event, eventIndex) => {
                      const position = getEventPosition(event);
                      return (
                        <TouchableOpacity
                          key={event.id}
                          style={[
                            styles.eventBlock,
                            {
                              top: position.top,
                              height: position.height,
                              backgroundColor: event.color || colors.primary,
                              left: eventIndex * 2, // Offset overlapping events
                              right: eventIndex * 2,
                            },
                          ]}
                          onPress={() => onEventPress(event)}
                        >
                          <Text style={styles.eventTitle} numberOfLines={2}>
                            {event.title}
                          </Text>
                          {event.location && (
                            <Text style={styles.eventLocation} numberOfLines={1}>
                              {event.location}
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                );
              })}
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
  weekTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  daysHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dayHeader: {
    alignItems: 'center',
    paddingVertical: 8,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '500',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  weekContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  weekGrid: {
    flexDirection: 'row',
  },
  timeColumn: {
    width: 60,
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
    fontSize: 10,
    textAlign: 'center',
  },
  dayColumn: {
    position: 'relative',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  hourSlot: {
    borderBottomWidth: 1,
  },
  eventBlock: {
    position: 'absolute',
    borderRadius: 4,
    padding: 4,
    margin: 1,
    opacity: 0.9,
  },
  eventTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
  },
  eventLocation: {
    fontSize: 9,
    color: 'white',
    opacity: 0.8,
    marginTop: 1,
  },
});