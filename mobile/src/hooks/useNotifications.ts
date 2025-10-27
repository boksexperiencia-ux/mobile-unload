import { useState, useEffect, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import { 
  notificationService, 
  NotificationConfig, 
  NotificationPreferences,
  ScheduledNotification 
} from '../services/notifications/notificationService';
import { NotificationTemplates } from '../services/notifications/notificationTemplates';

export interface NotificationHook {
  // State
  preferences: NotificationPreferences;
  scheduledNotifications: ScheduledNotification[];
  pushToken: string | null;
  
  // Actions
  sendNotification: (config: NotificationConfig) => Promise<string>;
  scheduleNotification: (config: NotificationConfig, trigger: Notifications.NotificationTriggerInput) => Promise<string>;
  cancelNotification: (id: string) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  updatePreferences: (preferences: Partial<NotificationPreferences>) => Promise<void>;
  
  // Templates
  templates: NotificationTemplates;
}

export const useNotifications = (): NotificationHook => {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    notificationService.getPreferences()
  );
  const [scheduledNotifications, setScheduledNotifications] = useState<ScheduledNotification[]>(
    notificationService.getScheduledNotifications()
  );
  const [pushToken, setPushToken] = useState<string | null>(
    notificationService.getPushToken()
  );

  // Initialize templates
  const templates = new NotificationTemplates();

  // Update state when service changes
  useEffect(() => {
    const updateState = () => {
      setPreferences(notificationService.getPreferences());
      setScheduledNotifications(notificationService.getScheduledNotifications());
      setPushToken(notificationService.getPushToken());
    };

    // Initial update
    updateState();

    // Set up periodic updates (in case service state changes)
    const interval = setInterval(updateState, 5000);

    return () => clearInterval(interval);
  }, []);

  // Send notification
  const sendNotification = useCallback(async (config: NotificationConfig): Promise<string> => {
    const id = await notificationService.sendLocalNotification(config);
    setScheduledNotifications(notificationService.getScheduledNotifications());
    return id;
  }, []);

  // Schedule notification
  const scheduleNotification = useCallback(async (
    config: NotificationConfig,
    trigger: Notifications.NotificationTriggerInput
  ): Promise<string> => {
    const id = await notificationService.scheduleNotification(config, trigger);
    setScheduledNotifications(notificationService.getScheduledNotifications());
    return id;
  }, []);

  // Cancel notification
  const cancelNotification = useCallback(async (id: string): Promise<void> => {
    await notificationService.cancelNotification(id);
    setScheduledNotifications(notificationService.getScheduledNotifications());
  }, []);

  // Cancel all notifications
  const cancelAllNotifications = useCallback(async (): Promise<void> => {
    await notificationService.cancelAllNotifications();
    setScheduledNotifications(notificationService.getScheduledNotifications());
  }, []);

  // Update preferences
  const updatePreferences = useCallback(async (newPreferences: Partial<NotificationPreferences>): Promise<void> => {
    await notificationService.updatePreferences(newPreferences);
    setPreferences(notificationService.getPreferences());
  }, []);

  return {
    preferences,
    scheduledNotifications,
    pushToken,
    sendNotification,
    scheduleNotification,
    cancelNotification,
    cancelAllNotifications,
    updatePreferences,
    templates,
  };
};