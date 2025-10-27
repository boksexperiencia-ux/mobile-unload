import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Message, ChatChannel } from '../types/chat';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  showPreviews: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
  };
  channelSettings: {
    [channelId: string]: {
      enabled: boolean;
      mentionsOnly: boolean;
    };
  };
}

export class ChatNotificationService {
  private static settings: NotificationSettings = {
    enabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    showPreviews: true,
    quietHours: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00',
    },
    channelSettings: {},
  };

  static async initialize(): Promise<boolean> {
    try {
      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Notification permissions not granted');
        return false;
      }

      // Configure notification categories
      await this.setupNotificationCategories();

      return true;
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
      return false;
    }
  }

  private static async setupNotificationCategories(): Promise<void> {
    await Notifications.setNotificationCategoryAsync('chat_message', [
      {
        identifier: 'reply',
        buttonTitle: 'Reply',
        options: {
          opensAppToForeground: true,
        },
      },
      {
        identifier: 'mark_read',
        buttonTitle: 'Mark as Read',
        options: {
          opensAppToForeground: false,
        },
      },
    ]);

    await Notifications.setNotificationCategoryAsync('chat_mention', [
      {
        identifier: 'reply',
        buttonTitle: 'Reply',
        options: {
          opensAppToForeground: true,
        },
      },
      {
        identifier: 'mark_read',
        buttonTitle: 'Mark as Read',
        options: {
          opensAppToForeground: false,
        },
      },
    ]);
  }

  static async showMessageNotification(
    message: Message,
    channel: ChatChannel,
    currentUserId: string
  ): Promise<void> {
    // Don't show notification for own messages
    if (message.senderId === currentUserId) {
      return;
    }

    // Check if notifications are enabled
    if (!this.settings.enabled) {
      return;
    }

    // Check channel-specific settings
    const channelSettings = this.settings.channelSettings[channel.id];
    if (channelSettings && !channelSettings.enabled) {
      return;
    }

    // Check if it's during quiet hours
    if (this.isQuietHours()) {
      return;
    }

    // Check if it's mentions only for this channel
    if (channelSettings?.mentionsOnly && !this.isMentioned(message, currentUserId)) {
      return;
    }

    const isMention = this.isMentioned(message, currentUserId);
    const title = isMention ? `${message.senderName} mentioned you` : message.senderName;
    const body = this.getNotificationBody(message);

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          subtitle: channel.name,
          sound: this.settings.soundEnabled ? 'default' : undefined,
          badge: 1,
          categoryIdentifier: isMention ? 'chat_mention' : 'chat_message',
          data: {
            type: 'chat_message',
            channelId: channel.id,
            messageId: message.id,
            senderId: message.senderId,
          },
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  private static getNotificationBody(message: Message): string {
    if (!this.settings.showPreviews) {
      return 'New message';
    }

    switch (message.type) {
      case 'image':
        return '📷 Sent a photo';
      case 'file':
        return '📎 Sent a file';
      case 'system':
        return message.content;
      default:
        return message.content.length > 100 
          ? message.content.substring(0, 100) + '...'
          : message.content;
    }
  }

  private static isMentioned(message: Message, userId: string): boolean {
    // Check if user is mentioned in the message content
    // This is a simple implementation - in a real app, you'd have proper mention parsing
    return message.content.includes(`@${userId}`) || 
           message.content.toLowerCase().includes('@everyone') ||
           message.content.toLowerCase().includes('@here');
  }

  private static isQuietHours(): boolean {
    if (!this.settings.quietHours.enabled) {
      return false;
    }

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const { startTime, endTime } = this.settings.quietHours;
    
    // Handle overnight quiet hours (e.g., 22:00 to 08:00)
    if (startTime > endTime) {
      return currentTime >= startTime || currentTime <= endTime;
    } else {
      return currentTime >= startTime && currentTime <= endTime;
    }
  }

  static async clearChannelNotifications(channelId: string): Promise<void> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      const channelNotifications = notifications.filter(
        notification => notification.content.data?.channelId === channelId
      );

      for (const notification of channelNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error('Failed to clear channel notifications:', error);
    }
  }

  static async clearAllChatNotifications(): Promise<void> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      const chatNotifications = notifications.filter(
        notification => notification.content.data?.type === 'chat_message'
      );

      for (const notification of chatNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error('Failed to clear chat notifications:', error);
    }
  }

  static updateSettings(newSettings: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
  }

  static getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  static async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Failed to set badge count:', error);
    }
  }

  static async getPushToken(): Promise<string | null> {
    try {
      const token = await Notifications.getExpoPushTokenAsync();
      return token.data;
    } catch (error) {
      console.error('Failed to get push token:', error);
      return null;
    }
  }

  static onNotificationReceived(handler: (notification: Notifications.Notification) => void): void {
    Notifications.addNotificationReceivedListener(handler);
  }

  static onNotificationResponse(handler: (response: Notifications.NotificationResponse) => void): void {
    Notifications.addNotificationResponseReceivedListener(handler);
  }
}