import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { pushNotificationService } from '../services/notifications/pushNotificationService';
import { NotificationCategories } from '../services/notifications/notificationService';
import { useI18n } from '@/i18n/hooks';

const NotificationTestScreen: React.FC = () => {
  const { t } = useI18n();
  const [testTitle, setTestTitle] = useState(t('settings:notificationTest.customNotification.titlePlaceholder', 'Test Notification'));
  const [testBody, setTestBody] = useState(t('settings:notificationTest.customNotification.bodyPlaceholder', 'This is a test notification'));
  const [selectedCategory, setSelectedCategory] = useState(NotificationCategories.MISSION);
  const [analytics, setAnalytics] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const analyticsData = pushNotificationService.getNotificationAnalytics();
      const metricsData = pushNotificationService.getNotificationMetrics();
      setAnalytics(analyticsData);
      setMetrics(metricsData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  const sendTestNotification = async () => {
    try {
      const notificationId = await pushNotificationService.sendPushNotification({
        title: testTitle,
        body: testBody,
        categoryId: selectedCategory,
        priority: 'normal',
        targetUserId: 'test_user',
      });

      if (notificationId) {
        Alert.alert(
          t('settings:notificationTest.alerts.success', 'Success'),
          t('settings:notificationTest.alerts.testSent', 'Test notification sent successfully!')
        );
        loadAnalytics();
      } else {
        Alert.alert(
          t('settings:notificationTest.alerts.blocked', 'Blocked'),
          t('settings:notificationTest.alerts.blockedByPreferences', 'Notification was blocked by preferences')
        );
      }
    } catch (error) {
      console.error('Failed to send test notification:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.sendFailed', 'Failed to send test notification')
      );
    }
  };

  const sendTemplateNotification = async (type: string) => {
    try {
      const templates = pushNotificationService.getTemplates();
      let notification;

      switch (type) {
        case 'mission_reminder':
          notification = templates.mission.reminder('Complete Daily Exercise', 'mission_123');
          break;
        case 'budget_alert':
          notification = templates.budget.limitWarning('Groceries', 85);
          break;
        case 'calendar_reminder':
          notification = templates.calendar.eventReminder('Family Dinner', 'event_123', 15);
          break;
        case 'chat_message':
          notification = templates.chat.newMessage('John Doe', 'Hey there!', 'channel_123', 'Family Chat');
          break;
        case 'health_medication':
          notification = templates.health.medicationReminder('Vitamin D', 'med_123', '1000 IU');
          break;
        case 'family_achievement':
          notification = templates.family.memberAchievement('Alice', 'Mission Master');
          break;
        default:
          return;
      }

      const notificationId = await pushNotificationService.sendPushNotification(notification);

      if (notificationId) {
        Alert.alert(
          t('settings:notificationTest.alerts.success', 'Success'),
          t('settings:notificationTest.alerts.templateSent', '{{type}} notification sent!', { type })
        );
        loadAnalytics();
      } else {
        Alert.alert(
          t('settings:notificationTest.alerts.blocked', 'Blocked'),
          t('settings:notificationTest.alerts.blockedByPreferences', 'Notification was blocked by preferences')
        );
      }
    } catch (error) {
      console.error('Failed to send template notification:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.templateFailed', 'Failed to send template notification')
      );
    }
  };

  const scheduleTestNotification = async () => {
    try {
      const scheduleTime = new Date(Date.now() + 10000); // 10 seconds from now
      
      const notificationId = await pushNotificationService.schedulePushNotification({
        title: 'Scheduled Test',
        body: 'This notification was scheduled 10 seconds ago',
        categoryId: selectedCategory,
        priority: 'normal',
      }, {
        type: 'date',
        date: scheduleTime,
      } as any);

      Alert.alert(
        t('settings:notificationTest.alerts.scheduled', 'Scheduled'),
        t('settings:notificationTest.alerts.scheduledMessage', 'Notification scheduled for 10 seconds from now')
      );
      loadAnalytics();
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.scheduleFailed', 'Failed to schedule notification')
      );
    }
  };

  const sendBatchNotifications = async () => {
    try {
      const notifications = [
        {
          title: 'Batch Notification 1',
          body: 'First notification in batch',
          categoryId: NotificationCategories.MISSION,
          priority: 'normal' as const,
        },
        {
          title: 'Batch Notification 2',
          body: 'Second notification in batch',
          categoryId: NotificationCategories.MISSION,
          priority: 'normal' as const,
        },
        {
          title: 'High Priority',
          body: 'This should be sent separately',
          categoryId: NotificationCategories.HEALTH,
          priority: 'high' as const,
        },
      ];

      const results = await pushNotificationService.sendBatchNotifications(notifications);
      Alert.alert(
        t('settings:notificationTest.alerts.batchSent', 'Batch Sent'),
        t('settings:notificationTest.alerts.batchSentMessage', 'Sent {{count}} notification(s)', { count: results.length })
      );
      loadAnalytics();
    } catch (error) {
      console.error('Failed to send batch notifications:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.batchFailed', 'Failed to send batch notifications')
      );
    }
  };

  const clearAnalytics = async () => {
    try {
      await pushNotificationService.clearOldAnalytics(0); // Clear all
      Alert.alert(
        t('settings:notificationTest.alerts.cleared', 'Cleared'),
        t('settings:notificationTest.alerts.clearedMessage', 'All analytics data cleared')
      );
      loadAnalytics();
    } catch (error) {
      console.error('Failed to clear analytics:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.clearFailed', 'Failed to clear analytics')
      );
    }
  };

  const testQuietHours = async () => {
    try {
      // Set quiet hours to current time
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      await pushNotificationService.updatePreferences({
        quietHours: {
          enabled: true,
          start: currentTime,
          end: currentTime,
          allowUrgent: false,
        },
      });

      // Try to send notification
      const result = await pushNotificationService.sendPushNotification({
        title: 'Quiet Hours Test',
        body: 'This should be blocked',
        categoryId: NotificationCategories.MISSION,
        priority: 'normal',
      });

      if (result) {
        Alert.alert(
          t('settings:notificationTest.alerts.quietHoursUnexpected', 'Unexpected'),
          t('settings:notificationTest.alerts.quietHoursUnexpectedMessage', 'Notification was sent despite quiet hours')
        );
      } else {
        Alert.alert(
          t('settings:notificationTest.alerts.quietHoursSuccess', 'Success'),
          t('settings:notificationTest.alerts.quietHoursSuccessMessage', 'Notification was correctly blocked by quiet hours')
        );
      }

      // Reset quiet hours
      await pushNotificationService.updatePreferences({
        quietHours: {
          enabled: false,
          start: '22:00',
          end: '08:00',
          allowUrgent: true,
        },
      });
    } catch (error) {
      console.error('Failed to test quiet hours:', error);
      Alert.alert(
        t('settings:notificationTest.alerts.error', 'Error'),
        t('settings:notificationTest.alerts.quietHoursFailed', 'Failed to test quiet hours')
      );
    }
  };

  const categories: Array<{ key: string; label: string }> = [
    { key: NotificationCategories.MISSION as string, label: t('settings:notificationTest.categories.mission', 'Mission') },
    { key: NotificationCategories.BUDGET as string, label: t('settings:notificationTest.categories.budget', 'Budget') },
    { key: NotificationCategories.CALENDAR as string, label: t('settings:notificationTest.categories.calendar', 'Calendar') },
    { key: NotificationCategories.CHAT as string, label: t('settings:notificationTest.categories.chat', 'Chat') },
    { key: NotificationCategories.HEALTH as string, label: t('settings:notificationTest.categories.health', 'Health') },
    { key: NotificationCategories.FAMILY as string, label: t('settings:notificationTest.categories.family', 'Family') },
    { key: NotificationCategories.SYSTEM as string, label: t('settings:notificationTest.categories.system', 'System') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('settings:notificationTest.title', 'Notification Testing')}</Text>
          <Text style={styles.subtitle}>{t('settings:notificationTest.subtitle', 'Test push notification system')}</Text>
        </View>

        {/* Custom Notification */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings:notificationTest.customNotification.title', 'Custom Notification')}</Text>

          <TextInput
            style={styles.input}
            placeholder={t('settings:notificationTest.customNotification.titlePlaceholder', 'Notification Title')}
            value={testTitle}
            onChangeText={setTestTitle}
          />

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder={t('settings:notificationTest.customNotification.bodyPlaceholder', 'Notification Body')}
            value={testBody}
            onChangeText={setTestBody}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>{t('settings:notificationTest.customNotification.categoryLabel', 'Category:')}</Text>
          <View style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.key}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.key && styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(category.key as any)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category.key && styles.categoryButtonTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={sendTestNotification}>
            <Ionicons name="send" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>{t('settings:notificationTest.customNotification.sendButton', 'Send Test Notification')}</Text>
          </TouchableOpacity>
        </View>

        {/* Template Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings:notificationTest.templates.title', 'Template Notifications')}</Text>

          <View style={styles.templateGrid}>
            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('mission_reminder')}
            >
              <Ionicons name="checkmark-circle" size={24} color="#8B5CF6" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.missionReminder', 'Mission Reminder')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('budget_alert')}
            >
              <Ionicons name="wallet" size={24} color="#10B981" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.budgetAlert', 'Budget Alert')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('calendar_reminder')}
            >
              <Ionicons name="calendar" size={24} color="#F59E0B" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.eventReminder', 'Event Reminder')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('chat_message')}
            >
              <Ionicons name="chatbubble" size={24} color="#3B82F6" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.chatMessage', 'Chat Message')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('health_medication')}
            >
              <Ionicons name="medical" size={24} color="#EF4444" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.medication', 'Medication')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('family_achievement')}
            >
              <Ionicons name="trophy" size={24} color="#8B5A2B" />
              <Text style={styles.templateButtonText}>{t('settings:notificationTest.templates.achievement', 'Achievement')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Advanced Testing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings:notificationTest.advanced.title', 'Advanced Testing')}</Text>

          <TouchableOpacity style={styles.button} onPress={scheduleTestNotification}>
            <Ionicons name="time" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>{t('settings:notificationTest.advanced.scheduleButton', 'Schedule Notification (10s)')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={sendBatchNotifications}>
            <Ionicons name="layers" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>{t('settings:notificationTest.advanced.batchButton', 'Send Batch Notifications')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={testQuietHours}>
            <Ionicons name="moon" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>{t('settings:notificationTest.advanced.quietHoursButton', 'Test Quiet Hours')}</Text>
          </TouchableOpacity>
        </View>

        {/* Analytics */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('settings:notificationTest.analytics.title', 'Analytics')}</Text>
            <TouchableOpacity onPress={loadAnalytics}>
              <Ionicons name="refresh" size={20} color="#8B5CF6" />
            </TouchableOpacity>
          </View>

          {metrics && (
            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('settings:notificationTest.analytics.totalSent', 'Total Sent')}</Text>
                <Text style={styles.metricValue}>{metrics.totalSent}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('settings:notificationTest.analytics.delivered', 'Delivered')}</Text>
                <Text style={styles.metricValue}>{metrics.totalDelivered}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('settings:notificationTest.analytics.opened', 'Opened')}</Text>
                <Text style={styles.metricValue}>{metrics.totalOpened}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('settings:notificationTest.analytics.deliveryRate', 'Delivery Rate')}</Text>
                <Text style={styles.metricValue}>{metrics.deliveryRate.toFixed(1)}%</Text>
              </View>
            </View>
          )}

          <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={clearAnalytics}>
            <Ionicons name="trash" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>{t('settings:notificationTest.analytics.clearButton', 'Clear Analytics')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  categoryButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  dangerButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  templateButton: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    margin: 4,
  },
  templateButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  metricItem: {
    width: '48%',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    margin: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
});

export default NotificationTestScreen;