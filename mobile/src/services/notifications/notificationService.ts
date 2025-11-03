import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationConfig {
  title: string;
  body: string;
  data?: Record<string, any>;
  categoryId?: string;
  priority?: 'low' | 'normal' | 'high' | 'max';
  sound?: boolean;
  vibrate?: boolean;
  badge?: number;
  icon?: string;
  color?: string;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  id: string;
  title: string;
  icon?: string;
  destructive?: boolean;
  authenticationRequired?: boolean;
}

export interface ScheduledNotification {
  id: string;
  config: NotificationConfig;
  trigger: Notifications.NotificationTriggerInput;
  scheduledAt: number;
}

export interface NotificationPreferences {
  enabled: boolean;
  categories: {
    missions: boolean;
    budget: boolean;
    calendar: boolean;
    chat: boolean;
    health: boolean;
    family: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;   // HH:MM format
  };
  sound: boolean;
  vibration: boolean;
  badge: boolean;
}

// Notification categories
export const NotificationCategories = {
  MISSION: 'mission',
  BUDGET: 'budget',
  CALENDAR: 'calendar',
  CHAT: 'chat',
  HEALTH: 'health',
  FAMILY: 'family',
  SYSTEM: 'system',
} as const;

// Default notification preferences
const DEFAULT_PREFERENCES: NotificationPreferences = {
  enabled: true,
  categories: {
    missions: true,
    budget: true,
    calendar: true,
    chat: true,
    health: true,
    family: true,
  },
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '08:00',
  },
  sound: true,
  vibration: true,
  badge: true,
};

class NotificationManager {
  private isInitialized = false;
  private expoPushToken: string | null = null;
  private preferences: NotificationPreferences = DEFAULT_PREFERENCES;
  private scheduledNotifications: Map<string, ScheduledNotification> = new Map();

  constructor() {
    this.setupNotificationHandler();
  }

  // Setup notification handler
  private setupNotificationHandler(): void {
    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        const { categoryId } = notification.request.content.data || {};

        // Check if notifications are enabled for this category
        if (!this.shouldShowNotification(categoryId as string | undefined)) {
          return {
            shouldShowAlert: false,
            shouldPlaySound: false,
            shouldSetBadge: false,
            shouldShowBanner: false,
            shouldShowList: false,
          };
        }

        // Check quiet hours
        if (this.isQuietHours()) {
          return {
            shouldShowAlert: false,
            shouldPlaySound: false,
            shouldSetBadge: this.preferences.badge,
            shouldShowBanner: false,
            shouldShowList: true,
          };
        }

        return {
          shouldShowAlert: true,
          shouldPlaySound: this.preferences.sound,
          shouldSetBadge: this.preferences.badge,
          shouldShowBanner: true,
          shouldShowList: true,
        };
      },
    });
  }

  // Initialize notification service
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load preferences
      await this.loadPreferences();

      // Register for push notifications
      await this.registerForPushNotifications();

      // Setup notification categories
      await this.setupNotificationCategories();

      // Load scheduled notifications
      await this.loadScheduledNotifications();

      this.isInitialized = true;
      console.log('Notification service initialized');
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
      throw error;
    }
  }

  // Register for push notifications
  private async registerForPushNotifications(): Promise<void> {
    if (!Device.isDevice) {
      console.warn('Push notifications only work on physical devices');
      return;
    }

    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permissions if not granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Push notification permissions not granted');
      return;
    }

    // Get push token
    try {
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      this.expoPushToken = token;
      console.log('Expo push token:', token);
    } catch (error) {
      console.error('Failed to get push token:', error);
    }

    // Configure notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#8B5CF6',
      });
    }
  }

  // Setup notification categories with actions
  private async setupNotificationCategories(): Promise<void> {
    const categories: Notifications.NotificationCategory[] = [
      {
        identifier: NotificationCategories.MISSION,
        actions: [
          {
            identifier: 'complete',
            buttonTitle: 'Complete',
            options: {
              opensAppToForeground: true,
            },
          },
          {
            identifier: 'snooze',
            buttonTitle: 'Snooze',
            options: {
              opensAppToForeground: false,
            },
          },
        ],
      },
      {
        identifier: NotificationCategories.BUDGET,
        actions: [
          {
            identifier: 'view',
            buttonTitle: 'View',
            options: {
              opensAppToForeground: true,
            },
          },
          {
            identifier: 'dismiss',
            buttonTitle: 'Dismiss',
            options: {
              opensAppToForeground: false,
            },
          },
        ],
      },
      {
        identifier: NotificationCategories.CALENDAR,
        actions: [
          {
            identifier: 'view_event',
            buttonTitle: 'View Event',
            options: {
              opensAppToForeground: true,
            },
          },
          {
            identifier: 'snooze_reminder',
            buttonTitle: 'Snooze',
            options: {
              opensAppToForeground: false,
            },
          },
        ],
      },
      {
        identifier: NotificationCategories.CHAT,
        actions: [
          {
            identifier: 'reply',
            buttonTitle: 'Reply',
            textInput: {
              submitButtonTitle: 'Send',
              placeholder: 'Type a message...',
            },
            options: {
              opensAppToForeground: false,
            },
          },
          {
            identifier: 'mark_read',
            buttonTitle: 'Mark as Read',
            options: {
              opensAppToForeground: false,
            },
          },
        ],
      },
      {
        identifier: NotificationCategories.HEALTH,
        actions: [
          {
            identifier: 'take_medication',
            buttonTitle: 'Taken',
            options: {
              opensAppToForeground: false,
            },
          },
          {
            identifier: 'snooze_medication',
            buttonTitle: 'Snooze',
            options: {
              opensAppToForeground: false,
            },
          },
        ],
      },
    ];

    // Set notification categories one by one
    for (const category of categories) {
      await Notifications.setNotificationCategoryAsync(
        category.identifier,
        category.actions,
        category.options
      );
    }
  }

  // Send local notification
  async sendLocalNotification(config: NotificationConfig): Promise<string> {
    if (!this.preferences.enabled) {
      console.log('Notifications disabled');
      return '';
    }

    if (!this.shouldShowNotification(config.categoryId)) {
      console.log(`Notifications disabled for category: ${config.categoryId}`);
      return '';
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: config.title,
          body: config.body,
          data: config.data || {},
          categoryIdentifier: config.categoryId,
          sound: config.sound !== false ? 'default' : undefined,
          badge: config.badge,
        },
        trigger: null, // Send immediately
      });

      console.log('Local notification sent:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Failed to send local notification:', error);
      throw error;
    }
  }

  // Schedule notification
  async scheduleNotification(
    config: NotificationConfig,
    trigger: Notifications.NotificationTriggerInput
  ): Promise<string> {
    if (!this.preferences.enabled) {
      console.log('Notifications disabled');
      return '';
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: config.title,
          body: config.body,
          data: config.data || {},
          categoryIdentifier: config.categoryId,
          sound: config.sound !== false ? 'default' : undefined,
          badge: config.badge,
        },
        trigger,
      });

      // Store scheduled notification
      const scheduledNotification: ScheduledNotification = {
        id: notificationId,
        config,
        trigger,
        scheduledAt: Date.now(),
      };

      this.scheduledNotifications.set(notificationId, scheduledNotification);
      await this.saveScheduledNotifications();

      console.log('Notification scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      throw error;
    }
  }

  // Cancel notification
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      this.scheduledNotifications.delete(notificationId);
      await this.saveScheduledNotifications();
      console.log('Notification cancelled:', notificationId);
    } catch (error) {
      console.error('Failed to cancel notification:', error);
      throw error;
    }
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      this.scheduledNotifications.clear();
      await this.saveScheduledNotifications();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Failed to cancel all notifications:', error);
      throw error;
    }
  }

  // Get scheduled notifications
  getScheduledNotifications(): ScheduledNotification[] {
    return Array.from(this.scheduledNotifications.values());
  }

  // Update notification preferences
  async updatePreferences(preferences: Partial<NotificationPreferences>): Promise<void> {
    this.preferences = { ...this.preferences, ...preferences };
    await this.savePreferences();
    console.log('Notification preferences updated');
  }

  // Get notification preferences
  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  // Check if notification should be shown for category
  private shouldShowNotification(categoryId?: string): boolean {
    if (!this.preferences.enabled) return false;
    
    if (!categoryId) return true;

    const categoryKey = categoryId as keyof typeof this.preferences.categories;
    return this.preferences.categories[categoryKey] !== false;
  }

  // Check if current time is in quiet hours
  private isQuietHours(): boolean {
    if (!this.preferences.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const { start, end } = this.preferences.quietHours;
    
    // Handle overnight quiet hours (e.g., 22:00 to 08:00)
    if (start > end) {
      return currentTime >= start || currentTime <= end;
    }
    
    // Handle same-day quiet hours (e.g., 12:00 to 14:00)
    return currentTime >= start && currentTime <= end;
  }

  // Load preferences from storage
  private async loadPreferences(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('notification_preferences');
      if (stored) {
        this.preferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
    }
  }

  // Save preferences to storage
  private async savePreferences(): Promise<void> {
    try {
      await AsyncStorage.setItem('notification_preferences', JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Failed to save notification preferences:', error);
    }
  }

  // Load scheduled notifications from storage
  private async loadScheduledNotifications(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('scheduled_notifications');
      if (stored) {
        const notifications = JSON.parse(stored) as ScheduledNotification[];
        this.scheduledNotifications = new Map(
          notifications.map(notification => [notification.id, notification])
        );
      }
    } catch (error) {
      console.error('Failed to load scheduled notifications:', error);
    }
  }

  // Save scheduled notifications to storage
  private async saveScheduledNotifications(): Promise<void> {
    try {
      const notifications = Array.from(this.scheduledNotifications.values());
      await AsyncStorage.setItem('scheduled_notifications', JSON.stringify(notifications));
    } catch (error) {
      console.error('Failed to save scheduled notifications:', error);
    }
  }

  // Get push token
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  // Handle notification response (when user taps notification or action)
  handleNotificationResponse(response: Notifications.NotificationResponse): void {
    const { notification, actionIdentifier } = response;
    const { categoryIdentifier, data } = notification.request.content;

    console.log('Notification response:', {
      categoryIdentifier,
      actionIdentifier,
      data,
    });

    // Handle different actions based on category and action
    this.processNotificationAction(
      categoryIdentifier ?? undefined,
      actionIdentifier,
      data,
      response
    );
  }

  // Process notification actions
  private processNotificationAction(
    categoryId: string | undefined,
    actionId: string,
    data: any,
    response: Notifications.NotificationResponse
  ): void {
    switch (categoryId) {
      case NotificationCategories.MISSION:
        this.handleMissionAction(actionId, data);
        break;
      case NotificationCategories.BUDGET:
        this.handleBudgetAction(actionId, data);
        break;
      case NotificationCategories.CALENDAR:
        this.handleCalendarAction(actionId, data);
        break;
      case NotificationCategories.CHAT:
        this.handleChatAction(actionId, data, response);
        break;
      case NotificationCategories.HEALTH:
        this.handleHealthAction(actionId, data);
        break;
      default:
        console.log('Unknown notification category:', categoryId);
    }
  }

  // Handle mission notification actions
  private handleMissionAction(actionId: string, data: any): void {
    switch (actionId) {
      case 'complete':
        // Navigate to mission and mark as complete
        console.log('Complete mission:', data.missionId);
        break;
      case 'snooze':
        // Snooze mission reminder
        this.snoozeMissionReminder(data.missionId);
        break;
    }
  }

  // Handle budget notification actions
  private handleBudgetAction(actionId: string, data: any): void {
    switch (actionId) {
      case 'view':
        // Navigate to budget screen
        console.log('View budget:', data);
        break;
      case 'dismiss':
        // Dismiss notification
        console.log('Dismiss budget notification');
        break;
    }
  }

  // Handle calendar notification actions
  private handleCalendarAction(actionId: string, data: any): void {
    switch (actionId) {
      case 'view_event':
        // Navigate to event detail
        console.log('View event:', data.eventId);
        break;
      case 'snooze_reminder':
        // Snooze event reminder
        this.snoozeEventReminder(data.eventId);
        break;
    }
  }

  // Handle chat notification actions
  private handleChatAction(actionId: string, data: any, response: Notifications.NotificationResponse): void {
    switch (actionId) {
      case 'reply':
        // Send reply message
        const userText = response.userText;
        if (userText) {
          console.log('Reply to chat:', data.channelId, userText);
          // TODO: Send message via chat service
        }
        break;
      case 'mark_read':
        // Mark message as read
        console.log('Mark message as read:', data.messageId);
        break;
    }
  }

  // Handle health notification actions
  private handleHealthAction(actionId: string, data: any): void {
    switch (actionId) {
      case 'take_medication':
        // Mark medication as taken
        console.log('Mark medication as taken:', data.medicationId);
        break;
      case 'snooze_medication':
        // Snooze medication reminder
        this.snoozeMedicationReminder(data.medicationId);
        break;
    }
  }

  // Snooze mission reminder
  private async snoozeMissionReminder(missionId: string): Promise<void> {
    // Schedule reminder for 1 hour later
    const trigger: any = {
      seconds: 60 * 60, // 1 hour
      repeats: false,
    };

    await this.scheduleNotification({
      title: 'Mission Reminder',
      body: 'Don\'t forget to complete your mission!',
      data: { missionId },
      categoryId: NotificationCategories.MISSION,
    }, trigger);
  }

  // Snooze event reminder
  private async snoozeEventReminder(eventId: string): Promise<void> {
    // Schedule reminder for 15 minutes later
    const trigger: any = {
      seconds: 15 * 60, // 15 minutes
      repeats: false,
    };

    await this.scheduleNotification({
      title: 'Event Reminder',
      body: 'Your event is coming up soon!',
      data: { eventId },
      categoryId: NotificationCategories.CALENDAR,
    }, trigger);
  }

  // Snooze medication reminder
  private async snoozeMedicationReminder(medicationId: string): Promise<void> {
    // Schedule reminder for 30 minutes later
    const trigger: any = {
      seconds: 30 * 60, // 30 minutes
      repeats: false,
    };

    await this.scheduleNotification({
      title: 'Medication Reminder',
      body: 'Time to take your medication',
      data: { medicationId },
      categoryId: NotificationCategories.HEALTH,
    }, trigger);
  }
}

// Export singleton instance
export const notificationService = new NotificationManager();