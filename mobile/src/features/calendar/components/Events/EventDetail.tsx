import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../../../../store/hooks';
import { CalendarEvent } from '../../types/calendar';
import { removeEvent } from '../../store/calendarSlice';
import { EventSharingModal } from './EventSharingModal';
import { useI18n } from '@/i18n/hooks';

interface EventDetailProps {
  event: CalendarEvent;
  onEdit: () => void;
  onClose: () => void;
}

export const EventDetail: React.FC<EventDetailProps> = ({
  event,
  onEdit,
  onClose,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { members } = useAppSelector(state => state.family);
  const [showSharingModal, setShowSharingModal] = useState(false);

  const handleDelete = () => {
    Alert.alert(
      t('calendar:events.detail.deleteConfirm', 'Delete Event'),
      t('calendar:events.detail.deleteConfirmMessage', 'Are you sure you want to delete this event?'),
      [
        { text: t('calendar:actions.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:events.detail.delete', 'Delete'),
          style: 'destructive',
          onPress: () => {
            dispatch(removeEvent(event.id));
            onClose();
          },
        },
      ]
    );
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: event.isAllDay ? undefined : 'numeric',
      minute: event.isAllDay ? undefined : '2-digit',
      hour12: event.isAllDay ? undefined : true,
    });
  };

  const formatTimeRange = () => {
    if (event.isAllDay) {
      const startDate = new Date(event.startDate);
      const endDate = new Date(event.endDate);
      
      if (startDate.toDateString() === endDate.toDateString()) {
        return `All day on ${startDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}`;
      } else {
        return `All day from ${startDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })} to ${endDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}`;
      }
    }

    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    
    if (startDate.toDateString() === endDate.toDateString()) {
      return `${startDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })} from ${startDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })} to ${endDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })}`;
    } else {
      return `From ${formatDateTime(event.startDate)} to ${formatDateTime(event.endDate)}`;
    }
  };

  const getAttendeeNames = () => {
    return event.attendees
      .map(attendeeId => members.find(member => member.id === attendeeId)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const getCreatorName = () => {
    return members.find(member => member.id === event.createdBy)?.name || 'Unknown';
  };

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

  const formatRecurrence = () => {
    if (!event.isRecurring || !event.recurrenceRule) return null;
    
    const { frequency, interval } = event.recurrenceRule;
    const intervalText = interval === 1 ? '' : `${interval} `;
    const plural = interval > 1 ? 's' : '';
    
    switch (frequency) {
      case 'daily':
        return t('calendar:events.detail.repeatsDaily', {
          interval: intervalText,
          plural,
          defaultValue: `Repeats ${intervalText}day${plural}`
        });
      case 'weekly':
        return t('calendar:events.detail.repeatsWeekly', {
          interval: intervalText,
          plural,
          defaultValue: `Repeats ${intervalText}week${plural}`
        });
      case 'monthly':
        return t('calendar:events.detail.repeatsMonthly', {
          interval: intervalText,
          plural,
          defaultValue: `Repeats ${intervalText}month${plural}`
        });
      case 'yearly':
        return t('calendar:events.detail.repeatsYearly', {
          interval: intervalText,
          plural,
          defaultValue: `Repeats ${intervalText}year${plural}`
        });
      default:
        return t('calendar:events.detail.repeats', 'Repeats');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={[styles.closeButton, { color: colors.mutedForeground }]}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowSharingModal(true)} style={styles.actionButton}>
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>
              {t('calendar:events.detail.share', 'Share')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onEdit} style={styles.actionButton}>
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>
              {t('calendar:events.detail.edit', 'Edit')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Text style={[styles.actionButtonText, { color: colors.destructive }]}>
              {t('calendar:events.detail.delete', 'Delete')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Event Title */}
        <View style={styles.titleSection}>
          <View
            style={[
              styles.categoryIndicator,
              { backgroundColor: event.color || getCategoryColor(event.category) },
            ]}
          />
          <Text style={[styles.title, { color: colors.foreground }]}>{event.title}</Text>
        </View>

        {/* Date and Time */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📅</Text>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('calendar:events.detail.when', 'When')}
            </Text>
          </View>
          <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>
            {formatTimeRange()}
          </Text>
          {event.isRecurring && (
            <Text style={[styles.recurrenceText, { color: colors.mutedForeground }]}>
              {formatRecurrence()}
            </Text>
          )}
        </View>

        {/* Location */}
        {event.location && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📍</Text>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('calendar:event.location', 'Location')}
              </Text>
            </View>
            <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>
              {event.location}
            </Text>
          </View>
        )}

        {/* Description */}
        {event.description && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📝</Text>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('calendar:event.description', 'Description')}
              </Text>
            </View>
            <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>
              {event.description}
            </Text>
          </View>
        )}

        {/* Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🏷️</Text>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('calendar:events.detail.category', 'Category')}
            </Text>
          </View>
          <View style={styles.categoryContainer}>
            <View
              style={[
                styles.categoryChip,
                { backgroundColor: event.color || getCategoryColor(event.category) },
              ]}
            >
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </View>
        </View>

        {/* Attendees */}
        {event.attendees.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>👥</Text>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('calendar:events.detail.attendees', 'Attendees')}
              </Text>
            </View>
            <View style={styles.attendeesContainer}>
              {event.attendees.map(attendeeId => {
                const member = members.find(m => m.id === attendeeId);
                if (!member) return null;
                
                return (
                  <View key={attendeeId} style={styles.attendeeItem}>
                    <View style={styles.attendeeAvatar}>
                      <Text style={styles.attendeeInitial}>
                        {member.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.attendeeName, { color: colors.foreground }]}>
                      {member.name}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Reminders */}
        {event.reminders.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>🔔</Text>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('calendar:events.detail.reminders', 'Reminders')}
              </Text>
            </View>
            {event.reminders.map(reminder => (
              <View key={reminder.id} style={styles.reminderItem}>
                <Text style={[styles.reminderText, { color: colors.mutedForeground }]}>
                  {reminder.minutesBefore === 0
                    ? t('calendar:events.detail.atEventTime', 'At event time')
                    : reminder.minutesBefore < 60
                    ? t('calendar:events.detail.minutesBefore', {
                        count: reminder.minutesBefore,
                        defaultValue: `${reminder.minutesBefore} minutes before`
                      })
                    : reminder.minutesBefore < 1440
                    ? t('calendar:events.detail.hoursBefore', {
                        count: Math.floor(reminder.minutesBefore / 60),
                        defaultValue: `${Math.floor(reminder.minutesBefore / 60)} hours before`
                      })
                    : t('calendar:events.detail.daysBefore', {
                        count: Math.floor(reminder.minutesBefore / 1440),
                        defaultValue: `${Math.floor(reminder.minutesBefore / 1440)} days before`
                      })}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Created By */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>👤</Text>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('calendar:events.detail.createdBy', 'Created by')}
            </Text>
          </View>
          <Text style={[styles.sectionContent, { color: colors.mutedForeground }]}>
            {getCreatorName()}
          </Text>
        </View>
      </ScrollView>

      {/* Sharing Modal */}
      <EventSharingModal
        visible={showSharingModal}
        event={event}
        onClose={() => setShowSharingModal(false)}
      />
    </View>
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
  closeButton: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  section: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
    marginLeft: 24,
  },
  recurrenceText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginLeft: 24,
    marginTop: 4,
  },
  categoryContainer: {
    marginLeft: 24,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  attendeesContainer: {
    marginLeft: 24,
    gap: 8,
  },
  attendeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendeeAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  attendeeInitial: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  attendeeName: {
    fontSize: 16,
  },
  reminderItem: {
    marginLeft: 24,
    marginBottom: 4,
  },
  reminderText: {
    fontSize: 14,
  },
});