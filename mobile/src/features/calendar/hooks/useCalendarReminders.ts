import { useState, useEffect } from 'react';
import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

export interface CalendarReminder {
  id: string;
  title: string;
  startDate: Date;
  endDate?: Date;
  alarms?: Calendar.Alarm[];
  notes?: string;
  calendarId: string;
}

export interface ReminderNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  eventType?: string;
  eventId?: string;
}

export interface UpcomingReminder {
  id: string;
  eventTitle: string;
  eventId: string;
  type?: string;
  minutesBefore: number;
  scheduledFor: string;
}

export interface EventTypePreference {
  enableReminders: boolean;
  defaultTimings: number[];
  quietHours?: {
    enabled: boolean;
    start?: string;
    end?: string;
  };
}

export interface ReminderPreferences {
  categories: {
    [eventType: string]: boolean | EventTypePreference;
  };
}

export interface UseCalendarRemindersOptions {
  memberId?: string;
  autoProcess?: boolean;
  pollInterval?: number;
}

export const useCalendarReminders = (options?: UseCalendarRemindersOptions) => {
  const [reminders, setReminders] = useState<CalendarReminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  // Additional state for RemindersScreen
  const [notifications, setNotifications] = useState<ReminderNotification[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<UpcomingReminder[]>([]);

  const defaultEventTypePreference: EventTypePreference = {
    enableReminders: true,
    defaultTimings: [15, 60],
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00',
    },
  };

  const [preferences, setPreferences] = useState<ReminderPreferences>({
    categories: {
      medical: defaultEventTypePreference,
      medication: defaultEventTypePreference,
      activity: defaultEventTypePreference,
      school: defaultEventTypePreference,
      birthday: defaultEventTypePreference,
      appointment: defaultEventTypePreference,
      family: defaultEventTypePreference,
      work: defaultEventTypePreference,
      other: defaultEventTypePreference,
    },
  });

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status === 'granted') {
        loadReminders();
      }
    } catch (err) {
      setError('Failed to request calendar permissions');
      console.error('Calendar permission error:', err);
    }
  };

  const loadReminders = async () => {
    if (!hasPermission) {
      setError('Calendar permission not granted');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.REMINDER);

      if (calendars.length === 0) {
        setReminders([]);
        setLoading(false);
        return;
      }

      // Get reminders from the next 30 days
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30);

      const calendarIds = calendars.map(cal => cal.id);
      const events = await Calendar.getEventsAsync(
        calendarIds,
        startDate,
        endDate
      );

      const reminderData: CalendarReminder[] = events.map(event => ({
        id: event.id,
        title: event.title,
        startDate: new Date(event.startDate),
        endDate: event.endDate ? new Date(event.endDate) : undefined,
        alarms: event.alarms,
        notes: event.notes,
        calendarId: event.calendarId,
      }));

      setReminders(reminderData);
    } catch (err) {
      setError('Failed to load reminders');
      console.error('Load reminders error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createReminder = async (
    title: string,
    startDate: Date,
    notes?: string,
    alarms?: Calendar.Alarm[]
  ): Promise<string | null> => {
    if (!hasPermission) {
      setError('Calendar permission not granted');
      return null;
    }

    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.REMINDER);

      if (calendars.length === 0) {
        setError('No calendars available');
        return null;
      }

      const defaultCalendar = calendars.find(cal => cal.allowsModifications) || calendars[0];

      const eventId = await Calendar.createEventAsync(defaultCalendar.id, {
        title,
        startDate,
        endDate: startDate,
        notes,
        alarms: alarms || [{ relativeOffset: -15, method: Calendar.AlarmMethod.ALERT }],
      });

      await loadReminders();
      return eventId;
    } catch (err) {
      setError('Failed to create reminder');
      console.error('Create reminder error:', err);
      return null;
    }
  };

  const deleteReminder = async (reminderId: string): Promise<boolean> => {
    if (!hasPermission) {
      setError('Calendar permission not granted');
      return false;
    }

    try {
      await Calendar.deleteEventAsync(reminderId);
      await loadReminders();
      return true;
    } catch (err) {
      setError('Failed to delete reminder');
      console.error('Delete reminder error:', err);
      return false;
    }
  };

  const updateReminder = async (
    reminderId: string,
    updates: {
      title?: string;
      startDate?: Date;
      notes?: string;
      alarms?: Calendar.Alarm[];
    }
  ): Promise<boolean> => {
    if (!hasPermission) {
      setError('Calendar permission not granted');
      return false;
    }

    try {
      const reminder = reminders.find(r => r.id === reminderId);
      if (!reminder) {
        setError('Reminder not found');
        return false;
      }

      await Calendar.updateEventAsync(reminderId, {
        title: updates.title,
        startDate: updates.startDate,
        endDate: updates.startDate,
        notes: updates.notes,
        alarms: updates.alarms,
      });

      await loadReminders();
      return true;
    } catch (err) {
      setError('Failed to update reminder');
      console.error('Update reminder error:', err);
      return false;
    }
  };

  // Helper functions for RemindersScreen
  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({ ...notif, read: true }))
    );
  };

  const updatePreference = (eventType: string, updates: Partial<EventTypePreference>) => {
    setPreferences((prev) => {
      const currentPref = prev.categories[eventType];
      const updatedPref = typeof currentPref === 'boolean'
        ? { ...defaultEventTypePreference, enableReminders: currentPref, ...updates }
        : { ...currentPref, ...updates };

      return {
        ...prev,
        categories: {
          ...prev.categories,
          [eventType]: updatedPref,
        },
      };
    });
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    reminders,
    loading,
    error,
    hasPermission,
    loadReminders,
    createReminder,
    deleteReminder,
    updateReminder,
    requestPermissions,
    // Properties for RemindersScreen
    notifications,
    unreadCount,
    upcomingReminders,
    preferences,
    markAsRead,
    markAllAsRead,
    updatePreference,
  };
};
