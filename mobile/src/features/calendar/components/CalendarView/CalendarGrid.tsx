import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { CalendarEvent } from '../../types/calendar';

interface CalendarGridProps {
  currentDate: Date;
  events: CalendarEvent[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
}

const { width } = Dimensions.get('window');
const CELL_WIDTH = width / 7;

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  currentDate,
  events,
  selectedDate,
  onDateSelect,
  onEventPress,
}) => {
  const { colors } = useTheme();

  const getCategoryColor = (category: string) => {
    const colorMap: { [key: string]: string } = {
      'Work': '#3B82F6',
      'Personal': '#10B981',
      'Family': '#F59E0B',
      'Health': '#EF4444',
      'Education': '#8B5CF6',
      'Social': '#EC4899',
      'Travel': '#06B6D4',
      'Other': '#6B7280',
    };
    return colorMap[category] || colors.primary;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevDate = new Date(year, month, -startingDayOfWeek + i + 1);
      days.push({
        date: prevDate,
        isCurrentMonth: false,
        dayNumber: prevDate.getDate(),
      });
    }

    // Add days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
        dayNumber: day,
      });
    }

    // Add empty cells for days after the last day of the month
    const remainingCells = 42 - days.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingCells; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        date: nextDate,
        isCurrentMonth: false,
        dayNumber: nextDate.getDate(),
      });
    }

    return days;
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toDateString();
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === dateStr;
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const days = getDaysInMonth(currentDate);

  const renderDayHeader = () => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <View style={styles.dayHeaderRow}>
        {dayNames.map((day, index) => (
          <View key={index} style={[styles.dayHeaderCell, { width: CELL_WIDTH }]}>
            <Text style={[styles.dayHeaderText, { color: colors.mutedForeground }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderDay = (dayInfo: any, index: number) => {
    const { date, isCurrentMonth, dayNumber } = dayInfo;
    const dayEvents = getEventsForDate(date);
    const isSelectedDay = isSelected(date);
    const isTodayDay = isToday(date);

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.dayCell,
          { width: CELL_WIDTH },
          isSelectedDay && { backgroundColor: colors.primary },
          isTodayDay && !isSelectedDay && { backgroundColor: colors.accent },
        ]}
        onPress={() => onDateSelect(date)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.dayNumber,
            { color: isCurrentMonth ? colors.foreground : colors.mutedForeground },
            isSelectedDay && { color: colors.primaryForeground },
            isTodayDay && !isSelectedDay && { color: colors.accentForeground },
            !isCurrentMonth && { opacity: 0.5 },
          ]}
        >
          {dayNumber}
        </Text>
        
        {dayEvents.length > 0 && (
          <View style={styles.eventsContainer}>
            {dayEvents.slice(0, 2).map((event, eventIndex) => (
              <TouchableOpacity
                key={event.id}
                style={[
                  styles.eventDot,
                  { backgroundColor: event.color || getCategoryColor(event.category) },
                ]}
                onPress={() => onEventPress(event)}
                activeOpacity={0.7}
              />
            ))}
            {dayEvents.length > 2 && (
              <TouchableOpacity
                style={[styles.moreEventsDot, { backgroundColor: colors.mutedForeground }]}
                onPress={() => {
                  // Show all events for this day
                  dayEvents.forEach(event => onEventPress(event));
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.moreEventsText}>+{dayEvents.length - 2}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {renderDayHeader()}
      <View style={styles.calendarGrid}>
        {days.map((dayInfo, index) => renderDay(dayInfo, index))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dayHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 8,
  },
  dayHeaderCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayHeaderText: {
    fontSize: 12,
    fontWeight: '600',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    height: 60,
    borderWidth: 0.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  eventsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  moreEventsDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  moreEventsText: {
    fontSize: 9,
    color: 'white',
    fontWeight: 'bold',
  },
});