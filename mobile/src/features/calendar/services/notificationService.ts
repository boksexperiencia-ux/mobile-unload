import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { CalendarEvent, Reminder } from '../types/calendar';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface EventNotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  defaultReminderMinutes: number[];
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
  };
}

export class EventNotificationService {
  private static settings: EventNotificationSettings = {
    enabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    defaultReminderMinutes: [15, 60], // 15 minutes and 1 hour before
    quietHours: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00',
    },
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
        console.log('Event notification permissions not granted');
        return false;
      }

      // Configure notification categories
      await this.setupNotificationCategories();

      return true;
    } catch (error) {
      console.error('Failed to initialize event notifications:', error);
      return false;
    }
  }

  private static async setupNotificationCategories(): Promise<void> {
    await Notifications.setNotificationCategoryAsync('event_reminder', [
      {
        identifier: 'view_event',
        buttonTitle: 'View Event',
        options: {
          opensAppToForeground: true,
        },
      },
      {
        identifier: 'snooze',
        buttonTitle: 'Snooze 5min',
        options: {
          opensAppToForeground: false,
        },
      },
    ]);

    await Notifications.setNotificationCategoryAsync('event_invitation', [
      {
        identifier: 'accept',
        buttonTitle: 'Accept',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: 'decline',
        buttonTitle: 'Decline',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: 'view_details',
        buttonTitle: 'View Details',
        options: {
          opensAppToForeground: true,
        },
      },
    ]);
  }

  static async scheduleEventReminders(event: CalendarEvent): Promise<void> {
    if (!this.settings.enabled) {
      return;
    }

    // Cancel existing reminders for this event
    await this.cancelEventReminders(event.id);

    const eventStartTime = new Date(event.startDate);
    const now = new Date();

    // Schedule reminders
    for (const reminder of event.reminders) {
      if (!reminder.isActive) continue;

      const reminderTime = new Date(eventStartTime.getTime() - reminder.minutesBefore * 60 * 1000);
      
      // Don't schedule reminders in the past
      if (reminderTime <= now) continue;

      // Check if it's during quiet hours
      if (this.isQuietHours(reminderTime)) continue;

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: this.getReminderTitle(event, reminder.minutesBefore),
            body: this.getReminderBody(event),
            sound: this.settings.soundEnabled ? 'default' : undefined,
            badge: 1,
            categoryIdentifier: 'event_reminder',
            data: {
              type: 'event_reminder',
              eventId: event.id,
              reminderId: reminder.id,
              minutesBefore: reminder.minutesBefore,
            },
          },
          trigger: {
            type: 'date',
            date: reminderTime,
          } as Notifications.NotificationTriggerInput,
          identifier: `event_${event.id}_reminder_${reminder.id}`,
        });
      } catch (error) {
        console.error('Failed to schedule event reminder:', error);
      }
    }

    // Schedule recurring event reminders if applicable
    if (event.isRecurring && event.recurrenceRule) {
      await this.scheduleRecurringReminders(event);
    }
  }

  private static async scheduleRecurringReminders(event: CalendarEvent): Promise<void> {
    if (!event.recurrenceRule) return;

    const { frequency, interval, endDate, count } = event.recurrenceRule;
    const startDate = new Date(event.startDate);
    const now = new Date();
    
    const occurrenceDate = new Date(startDate);
    let occurrenceCount = 0;
    const maxOccurrences = count || 52; // Default to 1 year of occurrences

    while (occurrenceCount < maxOccurrences) {
      // Calculate next occurrence
      switch (frequency) {
        case 'daily':
          occurrenceDate.setDate(occurrenceDate.getDate() + interval);
          break;
        case 'weekly':
          occurrenceDate.setDate(occurrenceDate.getDate() + (7 * interval));
          break;
        case 'monthly':
          occurrenceDate.setMonth(occurrenceDate.getMonth() + interval);
          break;
        case 'yearly':
          occurrenceDate.setFullYear(occurrenceDate.getFullYear() + interval);
          break;
      }

      // Stop if we've reached the end date
      if (endDate && occurrenceDate > new Date(endDate)) break;

      // Stop if the occurrence is too far in the future (1 year)
      if (occurrenceDate > new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)) break;

      // Schedule reminders for this occurrence
      for (const reminder of event.reminders) {
        if (!reminder.isActive) continue;

        const reminderTime = new Date(occurrenceDate.getTime() - reminder.minutesBefore * 60 * 1000);
        
        if (reminderTime <= now) continue;
        if (this.isQuietHours(reminderTime)) continue;

        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: this.getReminderTitle(event, reminder.minutesBefore),
              body: this.getReminderBody(event),
              sound: this.settings.soundEnabled ? 'default' : undefined,
              badge: 1,
              categoryIdentifier: 'event_reminder',
              data: {
                type: 'event_reminder',
                eventId: event.id,
                reminderId: reminder.id,
                minutesBefore: reminder.minutesBefore,
                occurrenceDate: occurrenceDate.toISOString(),
              },
            },
            trigger: {
              type: 'date',
              date: reminderTime,
            } as Notifications.NotificationTriggerInput,
            identifier: `event_${event.id}_reminder_${reminder.id}_${occurrenceDate.getTime()}`,
          });
        } catch (error) {
          console.error('Failed to schedule recurring reminder:', error);
        }
      }

      occurrenceCount++;
    }
  }

  private static getReminderTitle(event: CalendarEvent, minutesBefore: number): string {
    if (minutesBefore === 0) {
      return `${event.title} is starting now`;
    } else if (minutesBefore < 60) {
      return `${event.title} in ${minutesBefore} minutes`;
    } else if (minutesBefore < 1440) {
      const hours = Math.floor(minutesBefore / 60);
      return `${event.title} in ${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
      const days = Math.floor(minutesBefore / 1440);
      return `${event.title} in ${days} day${days > 1 ? 's' : ''}`;
    }
  }

  private static getReminderBody(event: CalendarEvent): string {
    const startTime = new Date(event.startDate);
    const timeString = event.isAllDay 
      ? 'All day'
      : startTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });

    let body = timeString;
    if (event.location) {
      body += ` • ${event.location}`;
    }
    if (event.description) {
      body += `\n${event.description}`;
    }

    return body;
  }

  static async cancelEventReminders(eventId: string): Promise<void> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      const eventNotifications = notifications.filter(
        notification => notification.content.data?.eventId === eventId
      );

      for (const notification of eventNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error('Failed to cancel event reminders:', error);
    }
  }

  static async sendEventInvitation(
    event: CalendarEvent,
    inviteeId: string,
    inviterName: string
  ): Promise<void> {
    if (!this.settings.enabled) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Event Invitation: ${event.title}`,
          body: `${inviterName} invited you to ${event.title}`,
          sound: this.settings.soundEnabled ? 'default' : undefined,
          badge: 1,
          categoryIdentifier: 'event_invitation',
          data: {
            type: 'event_invitation',
            eventId: event.id,
            inviterId: event.createdBy,
            inviteeId,
          },
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('Failed to send event invitation:', error);
    }
  }

  static async snoozeReminder(eventId: string, reminderId: string, minutes: number = 5): Promise<void> {
    const snoozeTime = new Date(Date.now() + minutes * 60 * 1000);

    try {
      const event = await this.getEventById(eventId); // This would need to be implemented
      if (!event) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Reminder: ${event.title}`,
          body: this.getReminderBody(event),
          sound: this.settings.soundEnabled ? 'default' : undefined,
          badge: 1,
          categoryIdentifier: 'event_reminder',
          data: {
            type: 'event_reminder',
            eventId: event.id,
            reminderId,
            snoozed: true,
          },
        },
        trigger: {
          type: 'date',
          date: snoozeTime,
        } as Notifications.NotificationTriggerInput,
        identifier: `event_${eventId}_reminder_${reminderId}_snoozed`,
      });
    } catch (error) {
      console.error('Failed to snooze reminder:', error);
    }
  }

  private static async getEventById(eventId: string): Promise<CalendarEvent | null> {
    // This would typically fetch from Redux store or API
    // For now, return null - this should be implemented based on your store structure
    return null;
  }

  private static isQuietHours(date?: Date): boolean {
    if (!this.settings.quietHours.enabled) {
      return false;
    }

    const checkDate = date || new Date();
    const currentTime = `${checkDate.getHours().toString().padStart(2, '0')}:${checkDate.getMinutes().toString().padStart(2, '0')}`;
    
    const { startTime, endTime } = this.settings.quietHours;
    
    // Handle overnight quiet hours (e.g., 22:00 to 08:00)
    if (startTime > endTime) {
      return currentTime >= startTime || currentTime <= endTime;
    } else {
      return currentTime >= startTime && currentTime <= endTime;
    }
  }

  static updateSettings(newSettings: Partial<EventNotificationSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
  }

  static getSettings(): EventNotificationSettings {
    return { ...this.settings };
  }

  static onNotificationReceived(handler: (notification: Notifications.Notification) => void): void {
    Notifications.addNotificationReceivedListener(handler);
  }

  static onNotificationResponse(handler: (response: Notifications.NotificationResponse) => void): void {
    Notifications.addNotificationResponseReceivedListener(handler);
  }

  static async clearAllEventNotifications(): Promise<void> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      const eventNotifications = notifications.filter(
        notification => 
          notification.content.data?.type === 'event_reminder' ||
          notification.content.data?.type === 'event_invitation'
      );

      for (const notification of eventNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error('Failed to clear event notifications:', error);
    }
  }
}