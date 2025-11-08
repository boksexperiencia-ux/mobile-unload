import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { CalendarGrid } from './CalendarGrid';
import { CalendarViewProps } from '../../types/calendar';
import { useI18n } from '@/i18n/hooks';
// import * as Haptics from 'expo-haptics';

export const MonthView: React.FC<CalendarViewProps> = ({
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

  const navigateMonth = (direction: 'prev' | 'next') => {
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX * 0.5; // Reduce sensitivity
    })
    .onEnd((event) => {
      const threshold = 80;
      const velocity = Math.abs(event.velocityX);
      
      if (event.translationX > threshold || (event.translationX > 30 && velocity > 500)) {
        // Swipe right - previous month
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateMonth)('prev');
      } else if (event.translationX < -threshold || (event.translationX < -30 && velocity > 500)) {
        // Swipe left - next month
        translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
        runOnJS(navigateMonth)('next');
      } else {
        // Snap back with smooth animation
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  return (
    <View style={styles.container}>
      {/* Month Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateMonth('prev')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
        
        <Text style={[styles.monthTitle, { color: colors.foreground }]}>
          {formatMonthYear(currentDate)}
        </Text>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateMonth('next')}
        >
          <Text style={[styles.navButtonText, { color: colors.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Calendar Grid with Gesture */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.calendarContainer, animatedStyle]}>
          <CalendarGrid
            currentDate={currentDate}
            events={events}
            selectedDate={selectedDate}
            onDateSelect={onDateSelect}
            onEventPress={onEventPress}
          />
        </Animated.View>
      </GestureDetector>

      {/* Today Button */}
      <TouchableOpacity
        style={[styles.todayButton, { backgroundColor: colors.primary }]}
        onPress={() => {
          const today = new Date();
          setCurrentDate(today);
          onDateSelect(today);
        }}
      >
        <Text style={[styles.todayButtonText, { color: colors.primaryForeground }]}>
          {t('calendar:views.today', 'Today')}
        </Text>
      </TouchableOpacity>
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
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  calendarContainer: {
    flex: 1,
  },
  todayButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});