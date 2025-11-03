import { Message, ChatChannel } from '../types/chat';

export interface NotificationSettings {
  enabled: boolean;
  sound: boolean;
  vibration: boolean;
  showPreview: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  channelOverrides: Record<string, {
    enabled: boolean;
    sound: boolean;
  }>;
}

export class ChatNotificationService {
  private static settings: NotificationSettings = {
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
  };
  private static instance: ChatNotificationService;

  static getInstance(): ChatNotificationService {
    if (!ChatNotificationService.instance) {
      ChatNotificationService.instance = new ChatNotificationService();
    }
    return ChatNotificationService.instance;
  }

  async sendMessageNotification(message: Message, recipientIds: string[]): Promise<void> {
    try {
      // Implement push notification logic
      console.log('Sending message notification:', message.id, 'to:', recipientIds);
      
      // For now, just log - implement actual notification service
      // This could integrate with Firebase, Expo Notifications, etc.
    } catch (error) {
      console.error('Error sending message notification:', error);
    }
  }

  async sendChannelInviteNotification(channelId: string, inviteeId: string, inviterId: string): Promise<void> {
    try {
      console.log('Sending channel invite notification:', { channelId, inviteeId, inviterId });
      
      // Implement actual notification logic
    } catch (error) {
      console.error('Error sending channel invite notification:', error);
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      console.log('Marking notification as read:', notificationId);
      
      // Implement actual notification marking logic
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    try {
      // For now, return 0 - implement actual count logic
      return 0;
    } catch (error) {
      console.error('Error getting unread notification count:', error);
      return 0;
    }
  }

  static showMessageNotification(message: Message, channel: ChatChannel, userId: string): void {
    try {
      // Show notification if the message is not from the current user
      if (message.senderId !== userId) {
        console.log('Showing message notification:', {
          messageId: message.id,
          channelId: channel.id,
          channelName: channel.name,
          senderName: message.senderName || 'Unknown',
          content: message.content,
        });
        
        // Here you would integrate with actual notification service
        // For example, Expo Notifications:
        // await Notifications.scheduleNotificationAsync({
        //   content: {
        //     title: `New message in ${channel.name}`,
        //     body: `${message.senderName}: ${message.content}`,
        //     data: { channelId: channel.id, messageId: message.id },
        //   },
        //   trigger: null,
        // });
      }
    } catch (error) {
      console.error('Error showing message notification:', error);
    }
  }

  static clearChannelNotifications(channelId: string): void {
    try {
      console.log('Clearing notifications for channel:', channelId);

      // Here you would clear/cancel notifications for the specific channel
      // For example, with Expo Notifications:
      // await Notifications.dismissAllNotificationsAsync();
      // Or filter by channel ID if your notification system supports it
    } catch (error) {
      console.error('Error clearing channel notifications:', error);
    }
  }

  static async getSettings(): Promise<NotificationSettings> {
    return this.settings;
  }

  static async updateSettings(updates: Partial<NotificationSettings>): Promise<void> {
    this.settings = {
      ...this.settings,
      ...updates,
    };
    console.log('Notification settings updated:', this.settings);
    // TODO: Persist settings to AsyncStorage
  }
}