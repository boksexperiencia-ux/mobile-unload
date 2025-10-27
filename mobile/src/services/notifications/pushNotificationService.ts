import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notificationService, NotificationConfig, NotificationCategories } from './notificationService';
import { NotificationTemplates } from './notificationTemplates';
import { deepLinkManager } from './deepLinking';

export interface PushNotificationConfig extends NotificationConfig {
  scheduledFor?: Date;
  expiresAt?: Date;
  targetAudience?: 'all' | 'family' | 'individual';
  targetUserId?: string;
  targetFamilyId?: string;
  metadata?: Record<string, any>;
}

export interface NotificationAnalytics {
  id: string;
  type: string;
  category: string;
  sentAt: Date;
  deliveredAt?: Date;
  openedAt?: Date;
  actionTaken?: string;
  userId: string;
  familyId?: string;
  metadata?: Record<string, any>;
}

export interface NotificationDeliveryStatus {
  id: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'expired';
  attempts: number;
  lastAttempt?: Date;
  error?: string;
}

export interface NotificationPreferencesExtended {
  enabled: boolean;
  categories: {
    [key in keyof typeof NotificationCategories]: {
      enabled: boolean;
      priority: 'low' | 'normal' | 'high' | 'max';
      sound: boolean;
      vibration: boolean;
      showPreview: boolean;
      quietHours: boolean;
    };
  };
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
    allowUrgent: boolean;
  };
  delivery: {
    batchNotifications: boolean;
    maxPerHour: number;
    respectDoNotDisturb: boolean;
  };
  privacy: {
    showSenderName: boolean;
    showMessagePreview: boolean;
    showOnLockScreen: boolean;
  };
}

class PushNotificationManager {
  private analytics: Map<string, NotificationAnalytics> = new Map();
  private deliveryStatus: Map<string, NotificationDeliveryStatus> = new Map();
  private templates = new NotificationTemplates();
  private isInitialized = false;

  // Default extended preferences
  private defaultPreferences: NotificationPreferencesExtended = {
    enabled: true,
    categories: {
      [NotificationCategories.MISSION]: {
        enabled: true,
        priority: 'normal',
        sound: true,
        vibration: true,
        showPreview: true,
        quietHours: false,
      },
      [NotificationCategories.BUDGET]: {
        enabled: true,
        priority: 'normal',
        sound: true,
        vibration: false,
        showPreview: true,
        quietHours: true,
      },
      [NotificationCategories.CALENDAR]: {
        enabled: true,
        priority: 'high',
        sound: true,
        vibration: true,
        showPreview: true,
        quietHours: false,
      },
      [NotificationCategories.CHAT]: {
        enabled: true,
        priority: 'normal',
        sound: true,
        vibration: true,
        showPreview: true,
        quietHours: true,
      },
      [NotificationCategories.HEALTH]: {
        enabled: true,
        priority: 'high',
        sound: true,
        vibration: true,
        showPreview: true,
        quietHours: false,
      },
      [NotificationCategories.FAMILY]: {
        enabled: true,
        priority: 'normal',
        sound: true,
        vibration: false,
        showPreview: true,
        quietHours: true,
      },
      [NotificationCategories.SYSTEM]: {
        enabled: true,
        priority: 'low',
        sound: false,
        vibration: false,
        showPreview: true,
        quietHours: true,
      },
    },
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '08:00',
      allowUrgent: true,
    },
    delivery: {
      batchNotifications: true,
      maxPerHour: 10,
      respectDoNotDisturb: true,
    },
    privacy: {
      showSenderName: true,
      showMessagePreview: true,
      showOnLockScreen: true,
    },
  };

  private preferences: NotificationPreferencesExtended = this.defaultPreferences;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load preferences and analytics
      await this.loadPreferences();
      await this.loadAnalytics();
      await this.loadDeliveryStatus();

      // Setup notification handlers
      this.setupNotificationHandlers();

      // Setup periodic cleanup
      this.setupPeriodicCleanup();

      this.isInitialized = true;
      console.log('Push notification service initialized');
    } catch (error) {
      console.error('Failed to initialize push notification service:', error);
      throw error;
    }
  }

  // Setup notification handlers for analytics
  private setupNotificationHandlers(): void {
    // Track when notifications are received
    Notifications.addNotificationReceivedListener((notification) => {
      this.trackNotificationDelivered(notification);
    });

    // Track when notifications are opened/responded to
    Notifications.addNotificationResponseReceivedListener((response) => {
      this.trackNotificationOpened(response);
    });
  }

  // Send push notification with analytics tracking
  async sendPushNotification(config: PushNotificationConfig): Promise<string> {
    const notificationId = await this.generateNotificationId();

    try {
      // Check if notifications should be sent
      if (!this.shouldSendNotification(config)) {
        console.log('Notification blocked by preferences:', config.categoryId);
        return '';
      }

      // Apply rate limiting
      if (!(await this.checkRateLimit(config.categoryId))) {
        console.log('Notification blocked by rate limit:', config.categoryId);
        return '';
      }

      // Create analytics entry
      const analytics: NotificationAnalytics = {
        id: notificationId,
        type: config.categoryId || 'unknown',
        category: config.categoryId || 'system',
        sentAt: new Date(),
        userId: config.targetUserId || 'unknown',
        familyId: config.targetFamilyId,
        metadata: config.metadata,
      };

      this.analytics.set(notificationId, analytics);

      // Create delivery status entry
      const deliveryStatus: NotificationDeliveryStatus = {
        id: notificationId,
        status: 'pending',
        attempts: 0,
      };

      this.deliveryStatus.set(notificationId, deliveryStatus);

      // Send notification
      const result = await this.sendNotificationWithRetry(notificationId, config);

      // Update delivery status
      if (result) {
        deliveryStatus.status = 'sent';
        deliveryStatus.lastAttempt = new Date();
      } else {
        deliveryStatus.status = 'failed';
        deliveryStatus.error = 'Failed to send notification';
      }

      // Save analytics and status
      await this.saveAnalytics();
      await this.saveDeliveryStatus();

      return result || '';
    } catch (error) {
      console.error('Failed to send push notification:', error);
      
      // Update delivery status with error
      const deliveryStatus = this.deliveryStatus.get(notificationId);
      if (deliveryStatus) {
        deliveryStatus.status = 'failed';
        deliveryStatus.error = error instanceof Error ? error.message : 'Unknown error';
        await this.saveDeliveryStatus();
      }

      throw error;
    }
  }

  // Send notification with retry logic
  private async sendNotificationWithRetry(
    notificationId: string,
    config: PushNotificationConfig,
    maxRetries: number = 3
  ): Promise<string | null> {
    const deliveryStatus = this.deliveryStatus.get(notificationId);
    if (!deliveryStatus) return null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        deliveryStatus.attempts = attempt;
        deliveryStatus.lastAttempt = new Date();

        // Prepare notification content
        const notificationContent = this.prepareNotificationContent(config);

        // Send via local notification service
        const result = await notificationService.sendLocalNotification(notificationContent);

        if (result) {
          deliveryStatus.status = 'sent';
          return result;
        }
      } catch (error) {
        console.error(`Notification send attempt ${attempt} failed:`, error);
        
        if (attempt === maxRetries) {
          deliveryStatus.status = 'failed';
          deliveryStatus.error = error instanceof Error ? error.message : 'Max retries exceeded';
        }
        
        // Wait before retry (exponential backoff)
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    return null;
  }

  // Prepare notification content based on preferences
  private prepareNotificationContent(config: PushNotificationConfig): NotificationConfig {
    const categoryPrefs = this.preferences.categories[config.categoryId as keyof typeof this.preferences.categories];
    
    return {
      ...config,
      sound: categoryPrefs?.sound !== false && config.sound !== false,
      vibrate: categoryPrefs?.vibration !== false && config.vibrate !== false,
      priority: categoryPrefs?.priority || config.priority || 'normal',
      // Apply privacy settings
      title: this.preferences.privacy.showSenderName ? config.title : 'NestQuest',
      body: this.preferences.privacy.showMessagePreview ? config.body : 'You have a new notification',
    };
  }

  // Schedule push notification
  async schedulePushNotification(
    config: PushNotificationConfig,
    trigger: Notifications.NotificationTriggerInput
  ): Promise<string> {
    const notificationId = await this.generateNotificationId();

    try {
      // Create analytics entry for scheduled notification
      const analytics: NotificationAnalytics = {
        id: notificationId,
        type: config.categoryId || 'unknown',
        category: config.categoryId || 'system',
        sentAt: new Date(),
        userId: config.targetUserId || 'unknown',
        familyId: config.targetFamilyId,
        metadata: { ...config.metadata, scheduled: true, trigger },
      };

      this.analytics.set(notificationId, analytics);

      // Schedule via notification service
      const result = await notificationService.scheduleNotification(
        this.prepareNotificationContent(config),
        trigger
      );

      // Create delivery status
      const deliveryStatus: NotificationDeliveryStatus = {
        id: result,
        status: 'pending',
        attempts: 1,
        lastAttempt: new Date(),
      };

      this.deliveryStatus.set(result, deliveryStatus);

      // Save analytics and status
      await this.saveAnalytics();
      await this.saveDeliveryStatus();

      return result;
    } catch (error) {
      console.error('Failed to schedule push notification:', error);
      throw error;
    }
  }

  // Batch send notifications
  async sendBatchNotifications(configs: PushNotificationConfig[]): Promise<string[]> {
    if (!this.preferences.delivery.batchNotifications) {
      // Send individually if batching is disabled
      const results: string[] = [];
      for (const config of configs) {
        try {
          const result = await this.sendPushNotification(config);
          if (result) results.push(result);
        } catch (error) {
          console.error('Failed to send notification in batch:', error);
        }
      }
      return results;
    }

    // Group notifications by category and priority
    const grouped = this.groupNotificationsByPriority(configs);
    const results: string[] = [];

    // Send high priority notifications first
    for (const config of grouped.high) {
      try {
        const result = await this.sendPushNotification(config);
        if (result) results.push(result);
      } catch (error) {
        console.error('Failed to send high priority notification:', error);
      }
    }

    // Batch normal and low priority notifications
    const batchedContent = this.createBatchedNotification(grouped.normal.concat(grouped.low));
    if (batchedContent) {
      try {
        const result = await this.sendPushNotification(batchedContent);
        if (result) results.push(result);
      } catch (error) {
        console.error('Failed to send batched notification:', error);
      }
    }

    return results;
  }

  // Group notifications by priority
  private groupNotificationsByPriority(configs: PushNotificationConfig[]) {
    return configs.reduce(
      (groups, config) => {
        const priority = config.priority || 'normal';
        if (priority === 'high' || priority === 'max') {
          groups.high.push(config);
        } else if (priority === 'low') {
          groups.low.push(config);
        } else {
          groups.normal.push(config);
        }
        return groups;
      },
      { high: [] as PushNotificationConfig[], normal: [] as PushNotificationConfig[], low: [] as PushNotificationConfig[] }
    );
  }

  // Create batched notification content
  private createBatchedNotification(configs: PushNotificationConfig[]): PushNotificationConfig | null {
    if (configs.length === 0) return null;
    if (configs.length === 1) return configs[0];

    const categoryCount = configs.reduce((count, config) => {
      const category = config.categoryId || 'system';
      count[category] = (count[category] || 0) + 1;
      return count;
    }, {} as Record<string, number>);

    const totalCount = configs.length;
    const categories = Object.keys(categoryCount);

    let title = 'NestQuest';
    let body = '';

    if (categories.length === 1) {
      const category = categories[0];
      title = `${totalCount} ${category} notifications`;
      body = `You have ${totalCount} new ${category} notifications`;
    } else {
      title = `${totalCount} new notifications`;
      body = categories.map(cat => `${categoryCount[cat]} ${cat}`).join(', ');
    }

    return {
      title,
      body,
      categoryId: NotificationCategories.SYSTEM,
      priority: 'normal',
      data: {
        type: 'batch',
        count: totalCount,
        categories: categoryCount,
        notifications: configs.map(c => c.data).filter(Boolean),
      },
      metadata: {
        batchedNotifications: configs.length,
        categories: categoryCount,
      },
    };
  }

  // Check if notification should be sent based on preferences
  private shouldSendNotification(config: PushNotificationConfig): boolean {
    if (!this.preferences.enabled) return false;

    const categoryId = config.categoryId as keyof typeof this.preferences.categories;
    const categoryPrefs = this.preferences.categories[categoryId];

    if (!categoryPrefs?.enabled) return false;

    // Check quiet hours
    if (this.isQuietHours() && categoryPrefs.quietHours) {
      // Allow urgent notifications during quiet hours if enabled
      if (this.preferences.quietHours.allowUrgent && config.priority === 'max') {
        return true;
      }
      return false;
    }

    return true;
  }

  // Check rate limiting
  private async checkRateLimit(categoryId?: string): Promise<boolean> {
    const maxPerHour = this.preferences.delivery.maxPerHour;
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    // Count notifications sent in the last hour
    const recentNotifications = Array.from(this.analytics.values()).filter(
      analytics => analytics.sentAt > oneHourAgo
    );

    if (recentNotifications.length >= maxPerHour) {
      console.log('Rate limit exceeded:', recentNotifications.length, 'notifications in last hour');
      return false;
    }

    return true;
  }

  // Check if current time is in quiet hours
  private isQuietHours(): boolean {
    if (!this.preferences.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const { start, end } = this.preferences.quietHours;
    
    // Handle overnight quiet hours
    if (start > end) {
      return currentTime >= start || currentTime <= end;
    }
    
    return currentTime >= start && currentTime <= end;
  }

  // Track notification delivered
  private trackNotificationDelivered(notification: Notifications.Notification): void {
    const notificationId = notification.request.identifier;
    const analytics = this.analytics.get(notificationId);
    const deliveryStatus = this.deliveryStatus.get(notificationId);

    if (analytics) {
      analytics.deliveredAt = new Date();
    }

    if (deliveryStatus) {
      deliveryStatus.status = 'delivered';
    }

    // Save updated analytics
    this.saveAnalytics();
    this.saveDeliveryStatus();
  }

  // Track notification opened
  private trackNotificationOpened(response: Notifications.NotificationResponse): void {
    const notificationId = response.notification.request.identifier;
    const analytics = this.analytics.get(notificationId);

    if (analytics) {
      analytics.openedAt = new Date();
      analytics.actionTaken = response.actionIdentifier || 'opened';
    }

    // Save updated analytics
    this.saveAnalytics();
  }

  // Get notification analytics
  getNotificationAnalytics(timeRange?: { start: Date; end: Date }): NotificationAnalytics[] {
    let analytics = Array.from(this.analytics.values());

    if (timeRange) {
      analytics = analytics.filter(
        a => a.sentAt >= timeRange.start && a.sentAt <= timeRange.end
      );
    }

    return analytics.sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime());
  }

  // Get delivery status for notifications
  getDeliveryStatus(notificationIds?: string[]): NotificationDeliveryStatus[] {
    let statuses = Array.from(this.deliveryStatus.values());

    if (notificationIds) {
      statuses = statuses.filter(s => notificationIds.includes(s.id));
    }

    return statuses;
  }

  // Get notification metrics
  getNotificationMetrics(timeRange?: { start: Date; end: Date }) {
    const analytics = this.getNotificationAnalytics(timeRange);
    
    const metrics = {
      totalSent: analytics.length,
      totalDelivered: analytics.filter(a => a.deliveredAt).length,
      totalOpened: analytics.filter(a => a.openedAt).length,
      deliveryRate: 0,
      openRate: 0,
      categoryBreakdown: {} as Record<string, number>,
      hourlyDistribution: {} as Record<string, number>,
      actionBreakdown: {} as Record<string, number>,
    };

    if (metrics.totalSent > 0) {
      metrics.deliveryRate = (metrics.totalDelivered / metrics.totalSent) * 100;
    }

    if (metrics.totalDelivered > 0) {
      metrics.openRate = (metrics.totalOpened / metrics.totalDelivered) * 100;
    }

    // Category breakdown
    analytics.forEach(a => {
      metrics.categoryBreakdown[a.category] = (metrics.categoryBreakdown[a.category] || 0) + 1;
    });

    // Hourly distribution
    analytics.forEach(a => {
      const hour = a.sentAt.getHours().toString();
      metrics.hourlyDistribution[hour] = (metrics.hourlyDistribution[hour] || 0) + 1;
    });

    // Action breakdown
    analytics.forEach(a => {
      if (a.actionTaken) {
        metrics.actionBreakdown[a.actionTaken] = (metrics.actionBreakdown[a.actionTaken] || 0) + 1;
      }
    });

    return metrics;
  }

  // Update notification preferences
  async updatePreferences(preferences: Partial<NotificationPreferencesExtended>): Promise<void> {
    this.preferences = { ...this.preferences, ...preferences };
    await this.savePreferences();
  }

  // Get notification preferences
  getPreferences(): NotificationPreferencesExtended {
    return { ...this.preferences };
  }

  // Clear old analytics data
  async clearOldAnalytics(olderThanDays: number = 30): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    const toDelete: string[] = [];
    
    this.analytics.forEach((analytics, id) => {
      if (analytics.sentAt < cutoffDate) {
        toDelete.push(id);
      }
    });

    toDelete.forEach(id => {
      this.analytics.delete(id);
      this.deliveryStatus.delete(id);
    });

    await this.saveAnalytics();
    await this.saveDeliveryStatus();

    console.log(`Cleared ${toDelete.length} old notification analytics entries`);
  }

  // Setup periodic cleanup
  private setupPeriodicCleanup(): void {
    // Clean up old analytics every 24 hours
    setInterval(() => {
      this.clearOldAnalytics(30);
    }, 24 * 60 * 60 * 1000);
  }

  // Generate unique notification ID
  private async generateNotificationId(): Promise<string> {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Storage methods
  private async loadPreferences(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('push_notification_preferences');
      if (stored) {
        this.preferences = { ...this.defaultPreferences, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Failed to load push notification preferences:', error);
    }
  }

  private async savePreferences(): Promise<void> {
    try {
      await AsyncStorage.setItem('push_notification_preferences', JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Failed to save push notification preferences:', error);
    }
  }

  private async loadAnalytics(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('notification_analytics');
      if (stored) {
        const analyticsArray = JSON.parse(stored) as NotificationAnalytics[];
        this.analytics = new Map(
          analyticsArray.map(a => [a.id, { ...a, sentAt: new Date(a.sentAt), deliveredAt: a.deliveredAt ? new Date(a.deliveredAt) : undefined, openedAt: a.openedAt ? new Date(a.openedAt) : undefined }])
        );
      }
    } catch (error) {
      console.error('Failed to load notification analytics:', error);
    }
  }

  private async saveAnalytics(): Promise<void> {
    try {
      const analyticsArray = Array.from(this.analytics.values());
      await AsyncStorage.setItem('notification_analytics', JSON.stringify(analyticsArray));
    } catch (error) {
      console.error('Failed to save notification analytics:', error);
    }
  }

  private async loadDeliveryStatus(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('notification_delivery_status');
      if (stored) {
        const statusArray = JSON.parse(stored) as NotificationDeliveryStatus[];
        this.deliveryStatus = new Map(
          statusArray.map(s => [s.id, { ...s, lastAttempt: s.lastAttempt ? new Date(s.lastAttempt) : undefined }])
        );
      }
    } catch (error) {
      console.error('Failed to load notification delivery status:', error);
    }
  }

  private async saveDeliveryStatus(): Promise<void> {
    try {
      const statusArray = Array.from(this.deliveryStatus.values());
      await AsyncStorage.setItem('notification_delivery_status', JSON.stringify(statusArray));
    } catch (error) {
      console.error('Failed to save notification delivery status:', error);
    }
  }

  // Get notification templates
  getTemplates(): NotificationTemplates {
    return this.templates;
  }
}

// Export singleton instance
export const pushNotificationService = new PushNotificationManager();