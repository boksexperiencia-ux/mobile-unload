import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, addDays, isToday, isTomorrow } from 'date-fns';

interface UpcomingCriticalProps {
  onNavigate?: (screen: string, params?: any) => void;
}

/**
 * UPCOMING CRITICAL ITEMS
 *
 * Design Philosophy:
 * - Only show items that need attention
 * - Clear time indicators
 * - Visual priority through color/position
 * - Progressive disclosure - expand for more
 */
export const UpcomingCritical: React.FC<UpcomingCriticalProps> = ({ onNavigate }) => {
  // Mock data - replace with Redux selectors
  const upcomingItems = [
    {
      id: '1',
      type: 'deadline',
      title: 'Field trip payment due',
      date: new Date(),
      child: 'Emma',
      amount: '$35',
      critical: true,
    },
    {
      id: '2',
      type: 'appointment',
      title: 'Parent-teacher conference',
      date: addDays(new Date(), 1),
      time: '3:30 PM',
      child: 'Jake',
    },
    {
      id: '3',
      type: 'supply',
      title: 'Science project materials',
      date: addDays(new Date(), 2),
      child: 'Emma',
      items: ['Poster board', 'Markers'],
    },
    {
      id: '4',
      type: 'renewal',
      title: 'Jake allergy meds running low',
      date: addDays(new Date(), 3),
      action: 'Refill prescription',
    },
  ];

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEEE'); // Day name for next week
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case 'deadline':
        return { icon: 'alert-circle', color: '#EF4444' };
      case 'appointment':
        return { icon: 'calendar', color: '#3B82F6' };
      case 'supply':
        return { icon: 'basket', color: '#F59E0B' };
      case 'renewal':
        return { icon: 'medical', color: '#10B981' };
      default:
        return { icon: 'information-circle', color: '#6B7280' };
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Next 7 Days</Text>
        <TouchableOpacity onPress={() => onNavigate?.('/calendar')}>
          <Text style={styles.viewAll}>View all</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.itemsScroll}
        contentContainerStyle={styles.itemsScrollContent}
      >
        {upcomingItems.map((item) => {
          const { icon, color } = getItemIcon(item.type);
          const dateLabel = getDateLabel(item.date);

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.itemCard,
                item.critical && styles.itemCardCritical,
              ]}
              onPress={() => onNavigate?.(`/${item.type}`, { itemId: item.id })}
              activeOpacity={0.9}
            >
              {item.critical && (
                <View style={styles.criticalBadge}>
                  <Text style={styles.criticalBadgeText}>ACTION NEEDED</Text>
                </View>
              )}

              <View style={styles.itemHeader}>
                <Ionicons name={icon as any} size={20} color={color} />
                <Text style={[styles.dateLabel, item.critical && styles.dateLabelCritical]}>
                  {dateLabel}
                </Text>
              </View>

              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.title}
              </Text>

              {item.child && (
                <View style={styles.childBadge}>
                  <Text style={styles.childBadgeText}>{item.child}</Text>
                </View>
              )}

              {item.time && (
                <Text style={styles.itemDetail}>
                  <Ionicons name="time-outline" size={12} color="#6B7280" /> {item.time}
                </Text>
              )}

              {item.amount && (
                <Text style={styles.itemDetail}>
                  <Ionicons name="cash-outline" size={12} color="#6B7280" /> {item.amount}
                </Text>
              )}

              {item.items && (
                <View style={styles.itemsList}>
                  {item.items.map((subItem, index) => (
                    <Text key={index} style={styles.itemsListItem}>
                      • {subItem}
                    </Text>
                  ))}
                </View>
              )}

              {item.action && (
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>{item.action}</Text>
                  <Ionicons name="arrow-forward" size={14} color="#7C3AED" />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Week at a Glance - Minimalist calendar dots */}
      <View style={styles.weekGlance}>
        <Text style={styles.weekGlanceTitle}>Week at a glance</Text>
        <View style={styles.weekDots}>
          {[0, 1, 2, 3, 4, 5, 6].map((dayOffset) => {
            const date = addDays(new Date(), dayOffset);
            const hasItems = dayOffset < 4; // Mock - replace with real data

            return (
              <TouchableOpacity
                key={dayOffset}
                style={styles.dayDot}
                onPress={() => onNavigate?.('/calendar', { date })}
              >
                <Text style={styles.dayDotLabel}>
                  {format(date, 'EEE')[0]}
                </Text>
                <View
                  style={[
                    styles.dayDotIndicator,
                    hasItems && styles.dayDotIndicatorActive,
                    dayOffset === 0 && styles.dayDotIndicatorToday,
                  ]}
                >
                  {hasItems && (
                    <Text style={styles.dayDotCount}>
                      {dayOffset === 0 ? '3' : dayOffset === 1 ? '2' : '1'}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  viewAll: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
  },
  itemsScroll: {
    marginBottom: 20,
  },
  itemsScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    width: 160,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  itemCardCritical: {
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  criticalBadge: {
    position: 'absolute',
    top: -8,
    right: 8,
    backgroundColor: '#DC2626',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  criticalBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  dateLabelCritical: {
    color: '#DC2626',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 18,
  },
  childBadge: {
    backgroundColor: '#EDE9FE',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  childBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7C3AED',
  },
  itemDetail: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  itemsList: {
    marginTop: 6,
  },
  itemsListItem: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 14,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginTop: 8,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#7C3AED',
  },
  weekGlance: {
    paddingHorizontal: 16,
  },
  weekGlanceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  weekDots: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  dayDot: {
    alignItems: 'center',
    flex: 1,
  },
  dayDotLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500',
  },
  dayDotIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayDotIndicatorActive: {
    backgroundColor: '#EDE9FE',
  },
  dayDotIndicatorToday: {
    borderWidth: 2,
    borderColor: '#7C3AED',
  },
  dayDotCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C3AED',
  },
});