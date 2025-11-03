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

const NotificationTestScreen: React.FC = () => {
  const [testTitle, setTestTitle] = useState('Test Notification');
  const [testBody, setTestBody] = useState('This is a test notification');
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
        Alert.alert('Success', 'Test notification sent successfully!');
        loadAnalytics();
      } else {
        Alert.alert('Blocked', 'Notification was blocked by preferences');
      }
    } catch (error) {
      console.error('Failed to send test notification:', error);
      Alert.alert('Error', 'Failed to send test notification');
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
        Alert.alert('Success', `${type} notification sent!`);
        loadAnalytics();
      } else {
        Alert.alert('Blocked', 'Notification was blocked by preferences');
      }
    } catch (error) {
      console.error('Failed to send template notification:', error);
      Alert.alert('Error', 'Failed to send template notification');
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

      Alert.alert('Scheduled', 'Notification scheduled for 10 seconds from now');
      loadAnalytics();
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      Alert.alert('Error', 'Failed to schedule notification');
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
      Alert.alert('Batch Sent', `Sent ${results.length} notification(s)`);
      loadAnalytics();
    } catch (error) {
      console.error('Failed to send batch notifications:', error);
      Alert.alert('Error', 'Failed to send batch notifications');
    }
  };

  const clearAnalytics = async () => {
    try {
      await pushNotificationService.clearOldAnalytics(0); // Clear all
      Alert.alert('Cleared', 'All analytics data cleared');
      loadAnalytics();
    } catch (error) {
      console.error('Failed to clear analytics:', error);
      Alert.alert('Error', 'Failed to clear analytics');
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
        Alert.alert('Unexpected', 'Notification was sent despite quiet hours');
      } else {
        Alert.alert('Success', 'Notification was correctly blocked by quiet hours');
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
      Alert.alert('Error', 'Failed to test quiet hours');
    }
  };

  const categories: Array<{ key: string; label: string }> = [
    { key: NotificationCategories.MISSION as string, label: 'Mission' },
    { key: NotificationCategories.BUDGET as string, label: 'Budget' },
    { key: NotificationCategories.CALENDAR as string, label: 'Calendar' },
    { key: NotificationCategories.CHAT as string, label: 'Chat' },
    { key: NotificationCategories.HEALTH as string, label: 'Health' },
    { key: NotificationCategories.FAMILY as string, label: 'Family' },
    { key: NotificationCategories.SYSTEM as string, label: 'System' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Notification Testing</Text>
          <Text style={styles.subtitle}>Test push notification system</Text>
        </View>

        {/* Custom Notification */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Custom Notification</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Notification Title"
            value={testTitle}
            onChangeText={setTestTitle}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Notification Body"
            value={testBody}
            onChangeText={setTestBody}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Category:</Text>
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
            <Text style={styles.buttonText}>Send Test Notification</Text>
          </TouchableOpacity>
        </View>

        {/* Template Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Template Notifications</Text>
          
          <View style={styles.templateGrid}>
            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('mission_reminder')}
            >
              <Ionicons name="checkmark-circle" size={24} color="#8B5CF6" />
              <Text style={styles.templateButtonText}>Mission Reminder</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('budget_alert')}
            >
              <Ionicons name="wallet" size={24} color="#10B981" />
              <Text style={styles.templateButtonText}>Budget Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('calendar_reminder')}
            >
              <Ionicons name="calendar" size={24} color="#F59E0B" />
              <Text style={styles.templateButtonText}>Event Reminder</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('chat_message')}
            >
              <Ionicons name="chatbubble" size={24} color="#3B82F6" />
              <Text style={styles.templateButtonText}>Chat Message</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('health_medication')}
            >
              <Ionicons name="medical" size={24} color="#EF4444" />
              <Text style={styles.templateButtonText}>Medication</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => sendTemplateNotification('family_achievement')}
            >
              <Ionicons name="trophy" size={24} color="#8B5A2B" />
              <Text style={styles.templateButtonText}>Achievement</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Advanced Testing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advanced Testing</Text>
          
          <TouchableOpacity style={styles.button} onPress={scheduleTestNotification}>
            <Ionicons name="time" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Schedule Notification (10s)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={sendBatchNotifications}>
            <Ionicons name="layers" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Send Batch Notifications</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={testQuietHours}>
            <Ionicons name="moon" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Test Quiet Hours</Text>
          </TouchableOpacity>
        </View>

        {/* Analytics */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Analytics</Text>
            <TouchableOpacity onPress={loadAnalytics}>
              <Ionicons name="refresh" size={20} color="#8B5CF6" />
            </TouchableOpacity>
          </View>

          {metrics && (
            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Total Sent</Text>
                <Text style={styles.metricValue}>{metrics.totalSent}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Delivered</Text>
                <Text style={styles.metricValue}>{metrics.totalDelivered}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Opened</Text>
                <Text style={styles.metricValue}>{metrics.totalOpened}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Delivery Rate</Text>
                <Text style={styles.metricValue}>{metrics.deliveryRate.toFixed(1)}%</Text>
              </View>
            </View>
          )}

          <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={clearAnalytics}>
            <Ionicons name="trash" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Clear Analytics</Text>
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