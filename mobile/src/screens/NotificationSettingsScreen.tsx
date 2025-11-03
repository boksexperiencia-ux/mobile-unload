import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { pushNotificationService, NotificationPreferencesExtended } from '../services/notifications/pushNotificationService';
import { NotificationCategories } from '../services/notifications/notificationService';

interface CategorySettingsProps {
  title: string;
  category: keyof NotificationPreferencesExtended['categories'];
  preferences: NotificationPreferencesExtended;
  onUpdate: (category: keyof NotificationPreferencesExtended['categories'], updates: any) => void;
}

const CategorySettings: React.FC<CategorySettingsProps> = ({
  title,
  category,
  preferences,
  onUpdate,
}) => {
  const categoryPrefs = preferences.categories[category];

  return (
    <View style={styles.categoryContainer}>
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryTitle}>{title}</Text>
        <Switch
          value={categoryPrefs.enabled}
          onValueChange={(value) => onUpdate(category, { enabled: value })}
          trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
          thumbColor={categoryPrefs.enabled ? '#FFFFFF' : '#9CA3AF'}
        />
      </View>

      {categoryPrefs.enabled && (
        <View style={styles.categoryOptions}>
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Sound</Text>
            <Switch
              value={categoryPrefs.sound}
              onValueChange={(value) => onUpdate(category, { sound: value })}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={categoryPrefs.sound ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Vibration</Text>
            <Switch
              value={categoryPrefs.vibration}
              onValueChange={(value) => onUpdate(category, { vibration: value })}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={categoryPrefs.vibration ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Show Preview</Text>
            <Switch
              value={categoryPrefs.showPreview}
              onValueChange={(value) => onUpdate(category, { showPreview: value })}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={categoryPrefs.showPreview ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Respect Quiet Hours</Text>
            <Switch
              value={categoryPrefs.quietHours}
              onValueChange={(value) => onUpdate(category, { quietHours: value })}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={categoryPrefs.quietHours ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>

          <View style={styles.priorityContainer}>
            <Text style={styles.optionLabel}>Priority</Text>
            <View style={styles.priorityButtons}>
              {(['low', 'normal', 'high', 'max'] as const).map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityButton,
                    categoryPrefs.priority === priority && styles.priorityButtonActive,
                  ]}
                  onPress={() => onUpdate(category, { priority })}
                >
                  <Text
                    style={[
                      styles.priorityButtonText,
                      categoryPrefs.priority === priority && styles.priorityButtonTextActive,
                    ]}
                  >
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const NotificationSettingsScreen: React.FC = () => {
  const [preferences, setPreferences] = useState<NotificationPreferencesExtended | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = pushNotificationService.getPreferences();
      setPreferences(prefs);
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
      Alert.alert('Error', 'Failed to load notification settings');
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (updates: Partial<NotificationPreferencesExtended>) => {
    if (!preferences) return;

    try {
      const newPreferences = { ...preferences, ...updates };
      setPreferences(newPreferences);
      await pushNotificationService.updatePreferences(updates);
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
      Alert.alert('Error', 'Failed to update notification settings');
      // Revert changes
      setPreferences(preferences);
    }
  };

  const updateCategoryPreferences = (
    category: keyof NotificationPreferencesExtended['categories'],
    updates: any
  ) => {
    if (!preferences) return;

    const newCategories = {
      ...preferences.categories,
      [category]: { ...preferences.categories[category], ...updates },
    };

    updatePreferences({ categories: newCategories });
  };

  const updateQuietHours = (field: keyof NotificationPreferencesExtended['quietHours'], value: any) => {
    if (!preferences) return;

    const newQuietHours = { ...preferences.quietHours, [field]: value };
    updatePreferences({ quietHours: newQuietHours });
  };

  const updateDeliverySettings = (field: keyof NotificationPreferencesExtended['delivery'], value: any) => {
    if (!preferences) return;

    const newDelivery = { ...preferences.delivery, [field]: value };
    updatePreferences({ delivery: newDelivery });
  };

  const updatePrivacySettings = (field: keyof NotificationPreferencesExtended['privacy'], value: any) => {
    if (!preferences) return;

    const newPrivacy = { ...preferences.privacy, [field]: value };
    updatePreferences({ privacy: newPrivacy });
  };

  const showTimePickerAlert = (
    title: string,
    currentTime: string,
    onTimeSelected: (time: string) => void
  ) => {
    Alert.prompt(
      title,
      'Enter time in HH:MM format (24-hour)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Set',
          onPress: (time?: string) => {
            if (time && /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              onTimeSelected(time);
            } else {
              Alert.alert('Invalid Time', 'Please enter time in HH:MM format');
            }
          },
        },
      ],
      'plain-text',
      currentTime
    );
  };

  if (loading || !preferences) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading notification settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Master Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications" size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>Notifications</Text>
          </View>
          <View style={styles.masterToggle}>
            <Text style={styles.masterToggleText}>Enable All Notifications</Text>
            <Switch
              value={preferences.enabled}
              onValueChange={(value) => updatePreferences({ enabled: value })}
              trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
              thumbColor={preferences.enabled ? '#FFFFFF' : '#9CA3AF'}
            />
          </View>
        </View>

        {preferences.enabled && (
          <>
            {/* Category Settings */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="apps" size={24} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Categories</Text>
              </View>

              <CategorySettings
                title="Missions & Tasks"
                category="MISSION"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="Budget & Finance"
                category="BUDGET"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="Calendar & Events"
                category="CALENDAR"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="Chat & Messages"
                category="CHAT"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="Health & Wellness"
                category="HEALTH"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="Family Updates"
                category="FAMILY"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />

              <CategorySettings
                title="System Notifications"
                category="SYSTEM"
                preferences={preferences}
                onUpdate={updateCategoryPreferences}
              />
            </View>

            {/* Quiet Hours */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="moon" size={24} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Quiet Hours</Text>
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Enable Quiet Hours</Text>
                <Switch
                  value={preferences.quietHours.enabled}
                  onValueChange={(value) => updateQuietHours('enabled', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.quietHours.enabled ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>

              {preferences.quietHours.enabled && (
                <>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() =>
                      showTimePickerAlert(
                        'Set Start Time',
                        preferences.quietHours.start,
                        (time) => updateQuietHours('start', time)
                      )
                    }
                  >
                    <Text style={styles.timeButtonLabel}>Start Time</Text>
                    <Text style={styles.timeButtonValue}>{preferences.quietHours.start}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() =>
                      showTimePickerAlert(
                        'Set End Time',
                        preferences.quietHours.end,
                        (time) => updateQuietHours('end', time)
                      )
                    }
                  >
                    <Text style={styles.timeButtonLabel}>End Time</Text>
                    <Text style={styles.timeButtonValue}>{preferences.quietHours.end}</Text>
                  </TouchableOpacity>

                  <View style={styles.optionRow}>
                    <Text style={styles.optionLabel}>Allow Urgent Notifications</Text>
                    <Switch
                      value={preferences.quietHours.allowUrgent}
                      onValueChange={(value) => updateQuietHours('allowUrgent', value)}
                      trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                      thumbColor={preferences.quietHours.allowUrgent ? '#FFFFFF' : '#9CA3AF'}
                    />
                  </View>
                </>
              )}
            </View>

            {/* Delivery Settings */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="send" size={24} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Delivery</Text>
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Batch Similar Notifications</Text>
                <Switch
                  value={preferences.delivery.batchNotifications}
                  onValueChange={(value) => updateDeliverySettings('batchNotifications', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.delivery.batchNotifications ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Respect Do Not Disturb</Text>
                <Switch
                  value={preferences.delivery.respectDoNotDisturb}
                  onValueChange={(value) => updateDeliverySettings('respectDoNotDisturb', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.delivery.respectDoNotDisturb ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>

              <View style={styles.sliderContainer}>
                <Text style={styles.optionLabel}>Max Notifications per Hour</Text>
                <Text style={styles.sliderValue}>{preferences.delivery.maxPerHour}</Text>
              </View>
            </View>

            {/* Privacy Settings */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="shield-checkmark" size={24} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Privacy</Text>
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Show Sender Name</Text>
                <Switch
                  value={preferences.privacy.showSenderName}
                  onValueChange={(value) => updatePrivacySettings('showSenderName', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.privacy.showSenderName ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Show Message Preview</Text>
                <Switch
                  value={preferences.privacy.showMessagePreview}
                  onValueChange={(value) => updatePrivacySettings('showMessagePreview', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.privacy.showMessagePreview ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>

              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Show on Lock Screen</Text>
                <Switch
                  value={preferences.privacy.showOnLockScreen}
                  onValueChange={(value) => updatePrivacySettings('showOnLockScreen', value)}
                  trackColor={{ false: '#E5E7EB', true: '#8B5CF6' }}
                  thumbColor={preferences.privacy.showOnLockScreen ? '#FFFFFF' : '#9CA3AF'}
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  masterToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  masterToggleText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  categoryContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  categoryOptions: {
    paddingLeft: 16,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  optionLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  priorityContainer: {
    marginTop: 8,
  },
  priorityButtons: {
    flexDirection: 'row',
    marginTop: 8,
  },
  priorityButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  priorityButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  priorityButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  priorityButtonTextActive: {
    color: '#FFFFFF',
  },
  timeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginVertical: 4,
  },
  timeButtonLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeButtonValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
  },
  sliderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  sliderValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
  },
});

export default NotificationSettingsScreen;