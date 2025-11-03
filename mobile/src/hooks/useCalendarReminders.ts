import { useState, useEffect } from 'react';
import { CalendarEvent } from '../features/calendar/types/calendar';

export interface Reminder {
  id: string;
  eventId: string;
  eventTitle: string;
  title: string;
  description?: string;
  reminderTime: string;
  scheduledFor: string;
  minutesBefore: number;
  isActive: boolean;
  type: 'notification' | 'email' | 'sms' | 'medical' | 'medication' | 'activity' | 'other';
  createdAt: string;
  isRead?: boolean;
  eventType?: string; // Event type for icon display
  message?: string; // Message content for notifications
  read?: boolean; // Read status (alias for isRead)
}

export interface NotificationPreferences {
  enablePush: boolean;
  enableEmail: boolean;
  enableSMS: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  categories: {
    [key: string]: boolean;
  };
}

export interface UseCalendarRemindersReturn {
  reminders: Reminder[];
  notifications: Reminder[];
  unreadCount: number;
  upcomingReminders: Reminder[];
  preferences: NotificationPreferences;
  loading: boolean;
  error: string | null;
  createReminder: (eventId: string, reminderData: Partial<Reminder>) => Promise<void>;
  updateReminder: (reminderId: string, updates: Partial<Reminder>) => Promise<void>;
  deleteReminder: (reminderId: string) => Promise<void>;
  toggleReminder: (reminderId: string) => Promise<void>;
  markAsRead: (reminderId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  updatePreference: (key: string, value: any) => Promise<void>;
  getRemindersForEvent: (eventId: string) => Reminder[];
}

export function useCalendarReminders(options?: {
  memberId?: string;
  autoProcess?: boolean;
  pollInterval?: number;
}): UseCalendarRemindersReturn {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    enablePush: true,
    enableEmail: false,
    enableSMS: false,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00',
    },
    categories: {
      medical: true,
      medication: true,
      activity: true,
      other: true,
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReminders();
    loadPreferences();
  }, []);

  const loadReminders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // For now, load from local storage - replace with actual API call
      const storedReminders = localStorage.getItem('calendar_reminders');
      if (storedReminders) {
        setReminders(JSON.parse(storedReminders));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const storedPreferences = localStorage.getItem('reminder_preferences');
      if (storedPreferences) {
        setPreferences(JSON.parse(storedPreferences));
      }
    } catch (err) {
      console.error('Failed to load preferences:', err);
    }
  };

  const saveReminders = async (updatedReminders: Reminder[]) => {
    try {
      // For now, save to local storage - replace with actual API call
      localStorage.setItem('calendar_reminders', JSON.stringify(updatedReminders));
      setReminders(updatedReminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save reminders');
    }
  };

  const createReminder = async (eventId: string, reminderData: Partial<Reminder>) => {
    try {
      const newReminder: Reminder = {
        id: Date.now().toString(),
        eventId,
        eventTitle: reminderData.eventTitle || 'Event',
        title: reminderData.title || 'Event Reminder',
        description: reminderData.description,
        reminderTime: reminderData.reminderTime || new Date().toISOString(),
        scheduledFor: reminderData.scheduledFor || new Date().toISOString(),
        minutesBefore: reminderData.minutesBefore || 15,
        isActive: reminderData.isActive ?? true,
        type: reminderData.type || 'notification',
        createdAt: new Date().toISOString(),
        isRead: false,
      };

      const updatedReminders = [...reminders, newReminder];
      await saveReminders(updatedReminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reminder');
    }
  };

  const updateReminder = async (reminderId: string, updates: Partial<Reminder>) => {
    try {
      const updatedReminders = reminders.map(reminder =>
        reminder.id === reminderId
          ? { ...reminder, ...updates }
          : reminder
      );
      await saveReminders(updatedReminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update reminder');
    }
  };

  const deleteReminder = async (reminderId: string) => {
    try {
      const updatedReminders = reminders.filter(reminder => reminder.id !== reminderId);
      await saveReminders(updatedReminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete reminder');
    }
  };

  const toggleReminder = async (reminderId: string) => {
    try {
      const reminder = reminders.find(r => r.id === reminderId);
      if (reminder) {
        await updateReminder(reminderId, { isActive: !reminder.isActive });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle reminder');
    }
  };

  const markAsRead = async (reminderId: string) => {
    try {
      await updateReminder(reminderId, { isRead: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark reminder as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      const updatedReminders = reminders.map(reminder => ({
        ...reminder,
        isRead: true,
      }));
      await saveReminders(updatedReminders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark all reminders as read');
    }
  };

  const updatePreference = async (key: string, value: any) => {
    try {
      const updatedPreferences = { ...preferences, [key]: value };
      setPreferences(updatedPreferences);
      localStorage.setItem('reminder_preferences', JSON.stringify(updatedPreferences));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preference');
    }
  };

  const getRemindersForEvent = (eventId: string): Reminder[] => {
    return reminders.filter(reminder => reminder.eventId === eventId);
  };

  // Computed values
  const notifications = reminders.filter(r => !r.isRead);
  const unreadCount = notifications.length;
  const upcomingReminders = reminders
    .filter(r => r.isActive && new Date(r.scheduledFor) > new Date())
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());

  return {
    reminders,
    notifications,
    unreadCount,
    upcomingReminders,
    preferences,
    loading,
    error,
    createReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    markAsRead,
    markAllAsRead,
    updatePreference,
    getRemindersForEvent,
  };
}