import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { useI18n } from '@/i18n/hooks';

export function CalendarWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { events } = useAppSelector(state => state.calendar);
  
  // Get today's events and upcoming events
  const today = new Date();
  const todayStr = today.toDateString();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const todayEvents = events.filter((event: any) => 
    new Date(event.startDate).toDateString() === todayStr
  );
  
  const upcomingEvents = events.filter((event: any) => {
    const eventDate = new Date(event.startDate);
    return eventDate > today && eventDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  }).slice(0, 2);

  const handlePress = () => {
    navigation.navigate('Calendar' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {t('dashboard:calendar.title', 'Calendar')}
            </Text>
            <View style={[styles.badge, { backgroundColor: '#3B82F6' }]}>
              <Text style={styles.badgeText}>{todayEvents.length}</Text>
            </View>
          </View>
        </CardHeader>

        <CardContent>
          <View style={styles.todaySection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('dashboard:calendar.today', 'Today')}
            </Text>
            {todayEvents.length > 0 ? (
              <View style={styles.eventsList}>
                {todayEvents.slice(0, 2).map((event: any, index: number) => (
                  <View key={event.id} style={styles.eventItem}>
                    <View style={[styles.eventDot, { backgroundColor: '#3B82F6' }]} />
                    <Text style={[styles.eventText, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {event.title}
                    </Text>
                  </View>
                ))}
                {todayEvents.length > 2 && (
                  <Text style={[styles.moreText, { color: colors.mutedForeground }]}>
                    {t('dashboard:calendar.moreEvents', { count: todayEvents.length - 2, defaultValue: `+${todayEvents.length - 2} more` })}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={[styles.noEventsText, { color: colors.mutedForeground }]}>
                {t('dashboard:calendar.noEventsToday', 'No events today')}
              </Text>
            )}
          </View>

          {upcomingEvents.length > 0 && (
            <View style={styles.upcomingSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('dashboard:calendar.upcoming', 'Upcoming')}
              </Text>
              <View style={styles.eventsList}>
                {upcomingEvents.map((event: any) => (
                  <View key={event.id} style={styles.eventItem}>
                    <View style={[styles.eventDot, { backgroundColor: '#10B981' }]} />
                    <Text style={[styles.eventText, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {event.title}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  todaySection: {
    marginBottom: 12,
  },
  upcomingSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  eventsList: {
    gap: 6,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  eventText: {
    fontSize: 12,
    flex: 1,
  },
  noEventsText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  moreText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginLeft: 14,
  },
});
export default CalendarWidget;
