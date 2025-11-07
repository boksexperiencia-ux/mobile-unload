/**
 * GranularNotificationSettings Component
 *
 * Detailed notification preferences with per-category controls and quiet hours.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface NotificationCategory {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
}

export interface QuietHours {
  enabled: boolean;
  start: string; // "22:00"
  end: string; // "07:00"
}

export interface NotificationPreferences {
  push: boolean;
  sound: boolean;
  vibration: boolean;
  categories: Record<string, boolean>;
  quietHours: QuietHours;
}

export interface GranularNotificationSettingsProps {
  preferences: NotificationPreferences;
  onPreferencesChange: (preferences: NotificationPreferences) => void;
}

export const GranularNotificationSettings: React.FC<GranularNotificationSettingsProps> = ({
  preferences,
  onPreferencesChange,
}) => {
  const { t } = useI18n();
  const { displayMode, displayTheme } = useTheme();

  const categories: NotificationCategory[] = [
    {
      id: 'tasks',
      name: t('profile:notifications.categories.tasks', 'Tasks & Missions'),
      description: t(
        'profile:notifications.categories.tasksDesc',
        'Reminders for assigned tasks and mission updates'
      ),
      enabled: preferences.categories.tasks ?? true,
      icon: '✓',
    },
    {
      id: 'calendar',
      name: t('profile:notifications.categories.calendar', 'Calendar'),
      description: t(
        'profile:notifications.categories.calendarDesc',
        'Event reminders and schedule changes'
      ),
      enabled: preferences.categories.calendar ?? true,
      icon: '📅',
    },
    {
      id: 'budget',
      name: t('profile:notifications.categories.budget', 'Budget'),
      description: t(
        'profile:notifications.categories.budgetDesc',
        'Spending alerts and budget updates'
      ),
      enabled: preferences.categories.budget ?? false,
      icon: '💰',
    },
    {
      id: 'health',
      name: t('profile:notifications.categories.health', 'Health'),
      description: t(
        'profile:notifications.categories.healthDesc',
        'Medication reminders and health tracking'
      ),
      enabled: preferences.categories.health ?? true,
      icon: '🏥',
    },
    {
      id: 'chat',
      name: t('profile:notifications.categories.chat', 'Chat Messages'),
      description: t(
        'profile:notifications.categories.chatDesc',
        'New messages from family members'
      ),
      enabled: preferences.categories.chat ?? true,
      icon: '💬',
    },
    {
      id: 'achievements',
      name: t('profile:notifications.categories.achievements', 'Achievements'),
      description: t(
        'profile:notifications.categories.achievementsDesc',
        'Badge unlocks and level-ups'
      ),
      enabled: preferences.categories.achievements ?? true,
      icon: '🏆',
    },
    {
      id: 'family',
      name: t('profile:notifications.categories.family', 'Family Updates'),
      description: t(
        'profile:notifications.categories.familyDesc',
        'Member activity and family announcements'
      ),
      enabled: preferences.categories.family ?? true,
      icon: '👨‍👩‍👧',
    },
  ];

  const handleMasterToggle = (enabled: boolean) => {
    onPreferencesChange({
      ...preferences,
      push: enabled,
    });
  };

  const handleSoundToggle = (enabled: boolean) => {
    onPreferencesChange({
      ...preferences,
      sound: enabled,
    });
  };

  const handleVibrationToggle = (enabled: boolean) => {
    onPreferencesChange({
      ...preferences,
      vibration: enabled,
    });
  };

  const handleCategoryToggle = (categoryId: string, enabled: boolean) => {
    onPreferencesChange({
      ...preferences,
      categories: {
        ...preferences.categories,
        [categoryId]: enabled,
      },
    });
  };

  const handleQuietHoursToggle = (enabled: boolean) => {
    onPreferencesChange({
      ...preferences,
      quietHours: {
        ...preferences.quietHours,
        enabled,
      },
    });
  };

  const handleQuietHoursTimeChange = (type: 'start' | 'end', value: string) => {
    onPreferencesChange({
      ...preferences,
      quietHours: {
        ...preferences.quietHours,
        [type]: value,
      },
    });
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Master Toggle */}
      <View
        style={[
          styles.section,
          {
            backgroundColor: displayTheme.colors.surface,
            padding: displayTheme.spacing.cardPadding,
            borderRadius: displayMode === 'play' ? 16 : 8,
          },
        ]}
      >
        <View style={styles.masterToggleRow}>
          <View style={styles.settingTextContainer}>
            <Text style={[styles.settingTitle, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:notifications.pushNotifications', 'Push Notifications')}
            </Text>
            <Text style={[styles.settingDescription, { color: displayTheme.colors.textSecondary }]}>
              {t(
                'profile:notifications.pushNotificationsDesc',
                'Enable or disable all push notifications'
              )}
            </Text>
          </View>
          <Switch
            value={preferences.push}
            onValueChange={handleMasterToggle}
            trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* General Settings */}
      {preferences.push && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: displayTheme.colors.surface,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
              marginTop: displayTheme.spacing.md,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:notifications.general', 'General')}
          </Text>

          <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
            <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:notifications.sound', 'Sound')}
            </Text>
            <Switch
              value={preferences.sound}
              onValueChange={handleSoundToggle}
              trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:notifications.vibration', 'Vibration')}
            </Text>
            <Switch
              value={preferences.vibration}
              onValueChange={handleVibrationToggle}
              trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      )}

      {/* Category Settings */}
      {preferences.push && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: displayTheme.colors.surface,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
              marginTop: displayTheme.spacing.md,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:notifications.byCategory', 'By Category')}
          </Text>

          {categories.map((category, index) => (
            <View
              key={category.id}
              style={[
                styles.categoryRow,
                index < categories.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: displayTheme.colors.border,
                },
              ]}
            >
              <View style={styles.categoryLeft}>
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: displayTheme.colors.background },
                  ]}
                >
                  <Text style={styles.categoryIconText}>{category.icon}</Text>
                </View>
                <View style={styles.categoryTextContainer}>
                  <Text style={[styles.categoryName, { color: displayTheme.colors.textPrimary }]}>
                    {category.name}
                  </Text>
                  <Text
                    style={[styles.categoryDescription, { color: displayTheme.colors.textSecondary }]}
                  >
                    {category.description}
                  </Text>
                </View>
              </View>
              <Switch
                value={category.enabled}
                onValueChange={(enabled) => handleCategoryToggle(category.id, enabled)}
                trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>
      )}

      {/* Quiet Hours */}
      {preferences.push && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: displayTheme.colors.surface,
              padding: displayTheme.spacing.cardPadding,
              borderRadius: displayMode === 'play' ? 16 : 8,
              marginTop: displayTheme.spacing.md,
              marginBottom: 20,
            },
          ]}
        >
          <View style={[styles.settingRow, { borderBottomColor: displayTheme.colors.border }]}>
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, { color: displayTheme.colors.textPrimary }]}>
                {t('profile:notifications.quietHours', 'Quiet Hours')}
              </Text>
              <Text style={[styles.settingDescription, { color: displayTheme.colors.textSecondary }]}>
                {t(
                  'profile:notifications.quietHoursDesc',
                  'Silence notifications during specific hours'
                )}
              </Text>
            </View>
            <Switch
              value={preferences.quietHours.enabled}
              onValueChange={handleQuietHoursToggle}
              trackColor={{ false: displayTheme.colors.border, true: displayTheme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {preferences.quietHours.enabled && (
            <View style={styles.quietHoursTime}>
              <View style={styles.timeRow}>
                <Text style={[styles.timeLabel, { color: displayTheme.colors.textSecondary }]}>
                  {t('profile:notifications.quietHoursStart', 'From')}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: displayTheme.colors.background,
                      borderColor: displayTheme.colors.border,
                    },
                  ]}
                  onPress={() => {
                    // TODO: Open time picker
                    console.log('Open time picker for start');
                  }}
                >
                  <Text style={[styles.timeButtonText, { color: displayTheme.colors.textPrimary }]}>
                    {preferences.quietHours.start}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.timeRow}>
                <Text style={[styles.timeLabel, { color: displayTheme.colors.textSecondary }]}>
                  {t('profile:notifications.quietHoursEnd', 'Until')}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: displayTheme.colors.background,
                      borderColor: displayTheme.colors.border,
                    },
                  ]}
                  onPress={() => {
                    // TODO: Open time picker
                    console.log('Open time picker for end');
                  }}
                >
                  <Text style={[styles.timeButtonText, { color: displayTheme.colors.textPrimary }]}>
                    {preferences.quietHours.end}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  masterToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryIconText: {
    fontSize: 20,
  },
  categoryTextContainer: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  categoryDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  quietHoursTime: {
    marginTop: 16,
    gap: 12,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 100,
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
