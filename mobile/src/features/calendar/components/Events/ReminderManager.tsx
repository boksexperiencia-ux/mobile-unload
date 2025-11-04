import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Reminder } from '../../types/calendar';

interface ReminderManagerProps {
  reminders: Reminder[];
  onRemindersChange: (reminders: Reminder[]) => void;
}

const PRESET_REMINDERS = [
  { label: 'At event time', minutes: 0 },
  { label: '5 minutes before', minutes: 5 },
  { label: '15 minutes before', minutes: 15 },
  { label: '30 minutes before', minutes: 30 },
  { label: '1 hour before', minutes: 60 },
  { label: '2 hours before', minutes: 120 },
  { label: '1 day before', minutes: 1440 },
  { label: '2 days before', minutes: 2880 },
  { label: '1 week before', minutes: 10080 },
];

export const ReminderManager: React.FC<ReminderManagerProps> = ({
  reminders,
  onRemindersChange,
}) => {
  const { colors } = useTheme();
  const [showCustomReminder, setShowCustomReminder] = useState(false);

  const addReminder = (minutesBefore: number) => {
    // Check if reminder already exists
    const existingReminder = reminders.find(r => r.minutesBefore === minutesBefore);
    if (existingReminder) {
      Alert.alert('Reminder exists', 'A reminder for this time already exists.');
      return;
    }

    const newReminder: Reminder = {
      id: `reminder_${Date.now()}`,
      eventId: '', // Will be set when event is saved
      type: 'notification',
      minutesBefore,
      isActive: true,
    };

    onRemindersChange([...reminders, newReminder]);
  };

  const removeReminder = (reminderId: string) => {
    onRemindersChange(reminders.filter(r => r.id !== reminderId));
  };

  const toggleReminder = (reminderId: string) => {
    onRemindersChange(
      reminders.map(r =>
        r.id === reminderId ? { ...r, isActive: !r.isActive } : r
      )
    );
  };

  const formatReminderTime = (minutes: number) => {
    if (minutes === 0) return 'At event time';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} before`;
    if (minutes < 1440) {
      const hours = Math.floor(minutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} before`;
    }
    const days = Math.floor(minutes / 1440);
    return `${days} day${days > 1 ? 's' : ''} before`;
  };

  const getReminderIcon = (type: Reminder['type']) => {
    switch (type) {
      case 'notification':
        return '🔔';
      case 'email':
        return '📧';
      case 'sms':
        return '📱';
      default:
        return '🔔';
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.foreground }]}>Reminders</Text>

      {/* Active Reminders */}
      {reminders.length > 0 && (
        <View style={styles.activeReminders}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Active Reminders</Text>
          {reminders.map(reminder => (
            <View key={reminder.id} style={[styles.reminderItem, { borderColor: colors.border }]}>
              <View style={styles.reminderInfo}>
                <Text style={styles.reminderIcon}>{getReminderIcon(reminder.type)}</Text>
                <Text style={[styles.reminderText, { color: colors.foreground }]}>
                  {formatReminderTime(reminder.minutesBefore)}
                </Text>
              </View>
              <View style={styles.reminderActions}>
                <Switch
                  value={reminder.isActive}
                  onValueChange={() => toggleReminder(reminder.id)}
                  trackColor={{ false: colors.muted, true: colors.primary }}
                  thumbColor={colors.background}
                />
                <TouchableOpacity
                  onPress={() => removeReminder(reminder.id)}
                  style={styles.removeButton}
                >
                  <Text style={[styles.removeButtonText, { color: colors.destructive }]}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Preset Reminders */}
      <View style={styles.presetReminders}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Add Reminder</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetScroll}>
          {PRESET_REMINDERS.map(preset => {
            const isActive = reminders.some(r => r.minutesBefore === preset.minutes);
            return (
              <TouchableOpacity
                key={preset.minutes}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: isActive ? colors.muted : colors.background,
                    borderColor: colors.border,
                    opacity: isActive ? 0.5 : 1,
                  },
                ]}
                onPress={() => addReminder(preset.minutes)}
                disabled={isActive}
              >
                <Text style={[styles.presetText, { color: colors.foreground }]}>
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Reminder Types */}
      <View style={styles.reminderTypes}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Notification Types</Text>
        <Text style={[styles.typeDescription, { color: colors.mutedForeground }]}>
          📱 Push notifications will be sent to your device
        </Text>
        <Text style={[styles.typeDescription, { color: colors.mutedForeground }]}>
          📧 Email reminders (coming soon)
        </Text>
        <Text style={[styles.typeDescription, { color: colors.mutedForeground }]}>
          📱 SMS reminders (coming soon)
        </Text>
      </View>

      {/* Tips */}
      <View style={styles.tips}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tips</Text>
        <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
          • Reminders will respect your device's notification settings
        </Text>
        <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
          • For recurring events, reminders will be set for each occurrence
        </Text>
        <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
          • You can snooze reminders for 5 minutes when they appear
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  activeReminders: {
    marginBottom: 24,
  },
  reminderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reminderIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  reminderText: {
    fontSize: 16,
    flex: 1,
  },
  reminderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  presetReminders: {
    marginBottom: 24,
  },
  presetScroll: {
    flexGrow: 0,
  },
  presetChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 20,
    marginRight: 8,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '500',
  },
  reminderTypes: {
    marginBottom: 24,
  },
  typeDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  tips: {
    marginBottom: 16,
  },
  tipText: {
    fontSize: 14,
    marginBottom: 4,
    lineHeight: 20,
  },
});