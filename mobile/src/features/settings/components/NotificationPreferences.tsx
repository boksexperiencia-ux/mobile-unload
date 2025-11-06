import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface NotificationPreferencesProps {
  onPreferencesChange?: (preferences: any) => void;
}

export const NotificationPreferences: React.FC<NotificationPreferencesProps> = ({
  onPreferencesChange
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  const [preferences, setPreferences] = useState({
    pushNotifications: true,
    emailNotifications: false,
    smsNotifications: false,
    taskReminders: true,
    eventReminders: true,
    budgetAlerts: true,
    familyUpdates: true,
    gameNotifications: false,
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '07:00'
    },
    categories: {
      urgent: true,
      family: true,
      tasks: true,
      events: true,
      budget: false,
      games: false,
      social: false,
      marketing: false
    }
  });

  const updatePreference = (key: string, value: any) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    onPreferencesChange?.(newPreferences);
  };

  const updateCategoryPreference = (category: string, value: boolean) => {
    const newCategories = { ...preferences.categories, [category]: value };
    const newPreferences = { ...preferences, categories: newCategories };
    setPreferences(newPreferences);
    onPreferencesChange?.(newPreferences);
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      urgent: '🚨',
      family: '👨‍👩‍👧‍👦',
      tasks: '✅',
      events: '📅',
      budget: '💰',
      games: '🎮',
      social: '👥',
      marketing: '📢'
    };
    return icons[category] || '📱';
  };

  const getCategoryDescription = (category: string) => {
    const descriptionKey = `settings:notificationPreferences.categories.${category}`;
    return t(descriptionKey, 'General notifications');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('settings:notificationPreferences.title', 'Notification Preferences')}</Text>

      {/* Delivery Methods */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:notificationPreferences.deliveryMethods.title', 'Delivery Methods')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>📱 {t('settings:notificationPreferences.deliveryMethods.pushNotifications', 'Push Notifications')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:notificationPreferences.deliveryMethods.pushDescription', 'Receive notifications on your device')}
            </Text>
          </View>
          <Switch
            value={preferences.pushNotifications}
            onValueChange={(value) => updatePreference('pushNotifications', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.pushNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>📧 {t('settings:notificationPreferences.deliveryMethods.emailNotifications', 'Email Notifications')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:notificationPreferences.deliveryMethods.emailDescription', 'Receive notifications via email')}
            </Text>
          </View>
          <Switch
            value={preferences.emailNotifications}
            onValueChange={(value) => updatePreference('emailNotifications', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.emailNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>💬 {t('settings:notificationPreferences.deliveryMethods.smsNotifications', 'SMS Notifications')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:notificationPreferences.deliveryMethods.smsDescription', 'Receive important alerts via text message')}
            </Text>
          </View>
          <Switch
            value={preferences.smsNotifications}
            onValueChange={(value) => updatePreference('smsNotifications', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.smsNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Quick Settings */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:notificationPreferences.quickSettings.title', 'Quick Settings')}</Text>
        
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:notificationPreferences.quickSettings.taskReminders', 'Task Reminders')}</Text>
          <Switch
            value={preferences.taskReminders}
            onValueChange={(value) => updatePreference('taskReminders', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.taskReminders ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:notificationPreferences.quickSettings.eventReminders', 'Event Reminders')}</Text>
          <Switch
            value={preferences.eventReminders}
            onValueChange={(value) => updatePreference('eventReminders', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.eventReminders ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:notificationPreferences.quickSettings.budgetAlerts', 'Budget Alerts')}</Text>
          <Switch
            value={preferences.budgetAlerts}
            onValueChange={(value) => updatePreference('budgetAlerts', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.budgetAlerts ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:notificationPreferences.quickSettings.familyUpdates', 'Family Updates')}</Text>
          <Switch
            value={preferences.familyUpdates}
            onValueChange={(value) => updatePreference('familyUpdates', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.familyUpdates ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Quiet Hours */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:notificationPreferences.quietHours.title', 'Quiet Hours')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>🌙 {t('settings:notificationPreferences.quietHours.enable', 'Enable Quiet Hours')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:notificationPreferences.quietHours.description', 'Silence non-urgent notifications during specified hours')}
            </Text>
          </View>
          <Switch
            value={preferences.quietHours.enabled}
            onValueChange={(value) => updatePreference('quietHours', { ...preferences.quietHours, enabled: value })}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={preferences.quietHours.enabled ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        {preferences.quietHours.enabled && (
          <View style={styles.timeContainer}>
            <Text style={[styles.timeLabel, { color: colors.text }]}>
              {t('settings:notificationPreferences.quietHours.timeRange', 'Quiet from {{start}} to {{end}}', {
                start: preferences.quietHours.start,
                end: preferences.quietHours.end
              })}
            </Text>
            <TouchableOpacity
              style={[styles.timeButton, { borderColor: colors.border }]}
              onPress={() => {
                // In a real app, this would open a time picker
                console.log('Open time picker');
              }}
            >
              <Text style={[styles.timeButtonText, { color: colors.text }]}>
                {t('settings:notificationPreferences.quietHours.changeTimes', 'Change Times')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:notificationPreferences.categories.title', 'Notification Categories')}</Text>
        <Text style={[styles.sectionDescription, { color: colors.text }]}>
          {t('settings:notificationPreferences.categories.description', 'Choose which types of notifications you want to receive')}
        </Text>
        
        {Object.entries(preferences.categories).map(([category, enabled]) => (
          <View key={category} style={styles.categoryItem}>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryIcon}>
                {getCategoryIcon(category)}
              </Text>
              <View style={styles.categoryText}>
                <Text style={[styles.categoryName, { color: colors.text }]}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
                <Text style={[styles.categoryDescription, { color: colors.text }]}>
                  {getCategoryDescription(category)}
                </Text>
              </View>
            </View>
            <Switch
              value={enabled}
              onValueChange={(value) => updateCategoryPreference(category, value)}
              trackColor={{ false: '#767577', true: '#8B5CF6' }}
              thumbColor={enabled ? '#f4f3f4' : '#f4f3f4'}
            />
          </View>
        ))}
      </View>

      {/* Summary */}
      <View style={styles.section}>
        <View style={[styles.summaryContainer, { backgroundColor: colors.background }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>{t('settings:notificationPreferences.summary.title', 'Summary')}</Text>
          <Text style={[styles.summaryText, { color: colors.text }]}>
            {t('settings:notificationPreferences.summary.deliveryMethods', "You'll receive notifications via {{methods}}.", {
              methods: [
                preferences.pushNotifications && t('settings:notificationPreferences.summary.push', 'push'),
                preferences.emailNotifications && t('settings:notificationPreferences.summary.email', 'email'),
                preferences.smsNotifications && t('settings:notificationPreferences.summary.sms', 'SMS')
              ].filter(Boolean).join(', ') || t('settings:notificationPreferences.summary.noMethods', 'none')
            })}
          </Text>
          <Text style={[styles.summaryText, { color: colors.text }]}>
            {t('settings:notificationPreferences.summary.categoriesEnabled', '{{count}} of {{total}} categories enabled.', {
              count: Object.values(preferences.categories).filter(Boolean).length,
              total: Object.keys(preferences.categories).length
            })}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxHeight: 600,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 12,
    lineHeight: 18,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 16,
  },
  timeContainer: {
    paddingTop: 12,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  timeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  categoryText: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  categoryDescription: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 16,
  },
  summaryContainer: {
    padding: 16,
    borderRadius: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    marginBottom: 4,
    lineHeight: 18,
  },
});

export default NotificationPreferences;