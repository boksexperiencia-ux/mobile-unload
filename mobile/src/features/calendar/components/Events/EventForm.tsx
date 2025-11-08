import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Switch, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useAppSelector, useAppDispatch } from '../../../../store/hooks';
import { CalendarEvent, RecurrenceRule, Reminder } from '../../types/calendar';
import { addEvent, updateEvent } from '../../store/calendarSlice';
import { ReminderManager } from './ReminderManager';
import { useI18n } from '@/i18n/hooks';

interface EventFormProps {
  event?: CalendarEvent;
  initialDate?: Date;
  onSave: (event: CalendarEvent) => void;
  onCancel: () => void;
}

export const EventForm: React.FC<EventFormProps> = ({
  event,
  initialDate,
  onSave,
  onCancel,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { categories } = useAppSelector(state => state.calendar);
  const { members, currentFamily } = useAppSelector(state => state.family);
  const { user } = useAppSelector(state => state.auth);

  const [formData, setFormData] = useState({
    title: event?.title || '',
    description: event?.description || '',
    location: event?.location || '',
    category: event?.category || categories[0] || 'Personal',
    isAllDay: event?.isAllDay || false,
    startDate: event ? new Date(event.startDate) : initialDate || new Date(),
    endDate: event ? new Date(event.endDate) : new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    attendees: event?.attendees || [],
    reminders: event?.reminders || [],
    isRecurring: event?.isRecurring || false,
    recurrenceRule: event?.recurrenceRule || {
      frequency: 'weekly',
      interval: 1,
    } as RecurrenceRule,
  });

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  useEffect(() => {
    // Ensure end date is after start date
    if (formData.endDate <= formData.startDate) {
      const newEndDate = new Date(formData.startDate);
      newEndDate.setHours(newEndDate.getHours() + 1);
      setFormData(prev => ({ ...prev, endDate: newEndDate }));
    }
  }, [formData.startDate]);

  const handleSave = () => {
    if (!formData.title.trim()) {
      Alert.alert(
        t('calendar:events.form.errorTitle', 'Error'),
        t('calendar:events.form.errorEnterTitle', 'Please enter an event title')
      );
      return;
    }

    if (formData.endDate <= formData.startDate) {
      Alert.alert(
        t('calendar:events.form.errorTitle', 'Error'),
        t('calendar:events.form.errorEndTime', 'End time must be after start time')
      );
      return;
    }

    const eventData: CalendarEvent = {
      id: event?.id || `event_${Date.now()}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      category: formData.category,
      color: getCategoryColor(formData.category),
      startDate: formData.startDate.toISOString(),
      endDate: formData.endDate.toISOString(),
      isAllDay: formData.isAllDay,
      familyId: currentFamily?.id || '',
      createdBy: user?.id || '',
      attendees: formData.attendees,
      reminders: formData.reminders.map(reminder => ({ ...reminder, eventId: eventData.id })),
      isRecurring: formData.isRecurring,
      recurrenceRule: formData.isRecurring ? formData.recurrenceRule : undefined,
    };

    if (event) {
      dispatch(updateEvent({
        familyId: currentFamily?.id || '',
        eventId: event.id,
        updates: eventData,
      }));
    } else {
      dispatch(addEvent(eventData));
    }

    onSave(eventData);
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

  const toggleAttendee = (memberId: string) => {
    setFormData(prev => ({
      ...prev,
      attendees: prev.attendees.includes(memberId)
        ? prev.attendees.filter(id => id !== memberId)
        : [...prev.attendees, memberId],
    }));
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={[styles.cancelButton, { color: colors.mutedForeground }]}>
            {t('calendar:events.form.cancel', 'Cancel')}
          </Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {event 
            ? t('calendar:events.form.editEvent', 'Edit Event')
            : t('calendar:events.form.newEvent', 'New Event')
          }
        </Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.primary }]}>
            {t('calendar:events.form.save', 'Save')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.titleLabel', 'Title *')}
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border }]}
            value={formData.title}
            onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
            placeholder={t('calendar:events.form.titlePlaceholder', 'Event title')}
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.descriptionLabel', 'Description')}
          </Text>
          <TextInput
            style={[styles.textArea, { color: colors.foreground, borderColor: colors.border }]}
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            placeholder={t('calendar:events.form.descriptionPlaceholder', 'Event description')}
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Location */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.locationLabel', 'Location')}
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border }]}
            value={formData.location}
            onChangeText={(text) => setFormData(prev => ({ ...prev, location: text }))}
            placeholder={t('calendar:events.form.locationPlaceholder', 'Event location')}
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.categoryLabel', 'Category')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: formData.category === category
                      ? getCategoryColor(category)
                      : colors.muted,
                  },
                ]}
                onPress={() => setFormData(prev => ({ ...prev, category }))}
              >
                <View
                  style={[styles.categoryDot, { backgroundColor: getCategoryColor(category) }]}
                />
                <Text
                  style={[
                    styles.categoryText,
                    {
                      color: formData.category === category ? 'white' : colors.foreground,
                    },
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* All Day Toggle */}
        <View style={styles.field}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              {t('calendar:events.form.allDay', 'All Day')}
            </Text>
            <Switch
              value={formData.isAllDay}
              onValueChange={(value) => setFormData(prev => ({ ...prev, isAllDay: value }))}
              trackColor={{ false: colors.muted, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* Start Date/Time */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.starts', 'Starts')}
          </Text>
          <TouchableOpacity
            style={[styles.dateTimeButton, { borderColor: colors.border }]}
            onPress={() => setShowStartDatePicker(true)}
          >
            <Text style={[styles.dateTimeText, { color: colors.foreground }]}>
              {formatDateTime(formData.startDate)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* End Date/Time */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.ends', 'Ends')}
          </Text>
          <TouchableOpacity
            style={[styles.dateTimeButton, { borderColor: colors.border }]}
            onPress={() => setShowEndDatePicker(true)}
          >
            <Text style={[styles.dateTimeText, { color: colors.foreground }]}>
              {formatDateTime(formData.endDate)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Attendees */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('calendar:events.form.attendeesLabel', 'Attendees')}
          </Text>
          <View style={styles.attendeesGrid}>
            {members.map(member => (
              <TouchableOpacity
                key={member.id}
                style={[
                  styles.attendeeChip,
                  {
                    backgroundColor: formData.attendees.includes(member.id)
                      ? colors.primary
                      : colors.muted,
                  },
                ]}
                onPress={() => toggleAttendee(member.id)}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberInitial}>
                    {member.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.attendeeText,
                    {
                      color: formData.attendees.includes(member.id)
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {member.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recurring Toggle */}
        <View style={styles.field}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              {t('calendar:events.form.recurringEvent', 'Recurring Event')}
            </Text>
            <Switch
              value={formData.isRecurring}
              onValueChange={(value) => setFormData(prev => ({ ...prev, isRecurring: value }))}
              trackColor={{ false: colors.muted, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* Recurrence Options */}
        {formData.isRecurring && (
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              {t('calendar:events.form.repeat', 'Repeat')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {['daily', 'weekly', 'monthly', 'yearly'].map(frequency => (
                <TouchableOpacity
                  key={frequency}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: formData.recurrenceRule.frequency === frequency
                        ? colors.primary
                        : colors.muted,
                    },
                  ]}
                  onPress={() => setFormData(prev => ({
                    ...prev,
                    recurrenceRule: { ...prev.recurrenceRule, frequency: frequency as any },
                  }))}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      {
                        color: formData.recurrenceRule.frequency === frequency
                          ? colors.primaryForeground
                          : colors.foreground,
                      },
                    ]}
                  >
                    {t(`calendar:events.form.${frequency}`, frequency.charAt(0).toUpperCase() + frequency.slice(1))}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Reminders */}
        <View style={styles.field}>
          <ReminderManager
            reminders={formData.reminders || []}
            onRemindersChange={(reminders) => setFormData(prev => ({ ...prev, reminders }))}
          />
        </View>
      </ScrollView>

      {/* Date/Time Pickers */}
      {showStartDatePicker && (
        <DateTimePicker
          value={formData.startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowStartDatePicker(false);
            if (selectedDate) {
              setFormData(prev => ({ ...prev, startDate: selectedDate }));
              if (!formData.isAllDay) {
                setShowStartTimePicker(true);
              }
            }
          }}
        />
      )}

      {showStartTimePicker && (
        <DateTimePicker
          value={formData.startDate}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowStartTimePicker(false);
            if (selectedTime) {
              setFormData(prev => ({ ...prev, startDate: selectedTime }));
            }
          }}
        />
      )}

      {showEndDatePicker && (
        <DateTimePicker
          value={formData.endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowEndDatePicker(false);
            if (selectedDate) {
              setFormData(prev => ({ ...prev, endDate: selectedDate }));
              if (!formData.isAllDay) {
                setShowEndTimePicker(true);
              }
            }
          }}
        />
      )}

      {showEndTimePicker && (
        <DateTimePicker
          value={formData.endDate}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowEndTimePicker(false);
            if (selectedTime) {
              setFormData(prev => ({ ...prev, endDate: selectedTime }));
            }
          }}
        />
      )}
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
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    fontSize: 16,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    flex: 1,
    paddingHorizontal: 16,
  },
  field: {
    marginVertical: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateTimeButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateTimeText: {
    fontSize: 16,
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  attendeesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  attendeeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  memberAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  memberInitial: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  attendeeText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
export default EventForm;
