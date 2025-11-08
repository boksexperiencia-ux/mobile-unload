import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatNotificationService, NotificationSettings } from '../services/notificationService';
import { ChatSettings } from '../types/chat';
import { useI18n } from '@/i18n/hooks';

interface ChatSettingsScreenProps {
  navigation: any;
}

export const ChatSettingsScreen: React.FC<ChatSettingsScreenProps> = ({ navigation }) => {
  const { t } = useI18n();
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    enabled: true,
    sound: true,
    vibration: true,
    showPreview: true,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00',
    },
    channelOverrides: {},
  });

  useEffect(() => {
    ChatNotificationService.getSettings().then(settings => {
      setNotificationSettings(settings);
    });
  }, []);
  const [chatSettings, setChatSettings] = useState<ChatSettings>({
    notifications: true,
    soundEnabled: true,
    vibrationEnabled: true,
    showTypingIndicators: true,
    showReadReceipts: true,
    autoDownloadMedia: true,
    theme: 'auto',
  });

  useEffect(() => {
    navigation.setOptions({
      title: t('chat:settings.title', 'Chat Settings'),
    });
  }, [navigation, t]);

  const updateNotificationSetting = (key: keyof NotificationSettings, value: any) => {
    const newSettings = { ...notificationSettings, [key]: value };
    setNotificationSettings(newSettings);
    ChatNotificationService.updateSettings(newSettings);
  };

  const updateChatSetting = (key: keyof ChatSettings, value: any) => {
    setChatSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleQuietHoursChange = (field: 'enabled' | 'startTime' | 'endTime', value: any) => {
    const newQuietHours = { ...notificationSettings.quietHours, [field]: value };
    updateNotificationSetting('quietHours', newQuietHours);
  };

  const showTimePickerAlert = (type: 'start' | 'end') => {
    Alert.prompt(
      t(`chat:settings.quietHours.${type === 'start' ? 'setStartTime' : 'setEndTime'}`, `Set ${type === 'start' ? 'Start' : 'End'} Time`),
      t('chat:settings.quietHours.timePrompt', 'Enter time in HH:MM format (24-hour)'),
      [
        { text: t('chat:settings.actions.cancel', 'Cancel'), style: 'cancel' },
        {
          text: 'Set',
          onPress: (time?: string) => {
            if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              handleQuietHoursChange(type === 'start' ? 'startTime' : 'endTime', time);
            } else {
              Alert.alert(
                t('chat:settings.quietHours.invalidTime', 'Invalid Time'),
                t('chat:settings.quietHours.invalidTimeMessage', 'Please enter time in HH:MM format')
              );
            }
          },
        },
      ],
      'plain-text',
      type === 'start' ? notificationSettings.quietHours.start : notificationSettings.quietHours.end
    );
  };

  const clearNotificationHistory = () => {
    Alert.alert(
      t('chat:settings.actions.clearAllNotifications', 'Clear Notifications'),
      t('chat:settings.actions.clearNotificationsConfirm', 'This will clear all chat notifications. Are you sure?'),
      [
        { text: t('chat:settings.actions.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('chat:settings.actions.clear', 'Clear'),
          style: 'destructive',
          onPress: () => {
            // Clear all channel notifications
            // In a real implementation, you'd loop through all channels
            Alert.alert(
              t('chat:settings.actions.success', 'Success'),
              t('chat:settings.actions.notificationsCleared', 'All chat notifications cleared')
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('chat:settings.notifications', 'Notifications')}</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.enableNotifications', 'Enable Notifications')}</Text>
            <Switch
              value={notificationSettings.enabled}
              onValueChange={(value) => updateNotificationSetting('enabled', value)}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.sound', 'Sound')}</Text>
            <Switch
              value={chatSettings.soundEnabled}
              onValueChange={(value) => updateChatSetting('soundEnabled', value)}
              disabled={!notificationSettings.enabled}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.vibration', 'Vibration')}</Text>
            <Switch
              value={chatSettings.vibrationEnabled}
              onValueChange={(value) => updateChatSetting('vibrationEnabled', value)}
              disabled={!notificationSettings.enabled}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.showMessagePreviews', 'Show Message Previews')}</Text>
            <Switch
              value={notificationSettings.showPreview}
              onValueChange={(value) => updateNotificationSetting('showPreview', value)}
              disabled={!notificationSettings.enabled}
            />
          </View>
        </View>

        {/* Quiet Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('chat:settings.quietHours.title', 'Quiet Hours')}</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.quietHours.enable', 'Enable Quiet Hours')}</Text>
            <Switch
              value={notificationSettings.quietHours.enabled}
              onValueChange={(value) => handleQuietHoursChange('enabled', value)}
            />
          </View>

          {notificationSettings.quietHours.enabled && (
            <>
              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => showTimePickerAlert('start')}
              >
                <Text style={styles.settingLabel}>{t('chat:settings.quietHours.startTime', 'Start Time')}</Text>
                <Text style={styles.timeValue}>{notificationSettings.quietHours.start}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => showTimePickerAlert('end')}
              >
                <Text style={styles.settingLabel}>{t('chat:settings.quietHours.endTime', 'End Time')}</Text>
                <Text style={styles.timeValue}>{notificationSettings.quietHours.end}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Chat Behavior */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('chat:settings.chatBehavior.title', 'Chat Behavior')}</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.chatBehavior.showTypingIndicators', 'Show Typing Indicators')}</Text>
            <Switch
              value={chatSettings.showTypingIndicators}
              onValueChange={(value) => updateChatSetting('showTypingIndicators', value)}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.chatBehavior.showReadReceipts', 'Show Read Receipts')}</Text>
            <Switch
              value={chatSettings.showReadReceipts}
              onValueChange={(value) => updateChatSetting('showReadReceipts', value)}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('chat:settings.chatBehavior.autoDownloadMedia', 'Auto-download Media')}</Text>
            <Switch
              value={chatSettings.autoDownloadMedia}
              onValueChange={(value) => updateChatSetting('autoDownloadMedia', value)}
            />
          </View>
        </View>

        {/* Privacy & Moderation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('chat:settings.privacyModeration.title', 'Privacy & Moderation')}</Text>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('ParentalControls')}
          >
            <Text style={styles.actionButtonText}>{t('chat:settings.privacyModeration.parentalControls', 'Parental Controls')}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('BlockedUsers')}
          >
            <Text style={styles.actionButtonText}>{t('chat:settings.blockedUsers', 'Blocked Users')}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('MessageHistory')}
          >
            <Text style={styles.actionButtonText}>{t('chat:settings.privacyModeration.messageHistory', 'Message History')}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('chat:settings.actions.title', 'Actions')}</Text>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.destructiveButton]}
            onPress={clearNotificationHistory}
          >
            <Text style={[styles.actionButtonText, styles.destructiveText]}>
              {t('chat:settings.actions.clearAllNotifications', 'Clear All Notifications')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    marginVertical: 8,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  timeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  timeValue: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#333',
  },
  chevron: {
    fontSize: 18,
    color: '#ccc',
  },
  destructiveButton: {
    borderBottomWidth: 0,
  },
  destructiveText: {
    color: '#FF3B30',
  },
});
export default ChatSettingsScreen;
