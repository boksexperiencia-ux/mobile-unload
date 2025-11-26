import * as Calendar from 'expo-calendar';
import { Platform, Alert } from 'react-native';
import { CalendarEvent } from '../types/calendar';

export interface MobileCalendarInfo {
  id: string;
  title: string;
  source: {
    name: string;
    type: string;
  };
  color: string;
  allowsModifications: boolean;
  isPrimary?: boolean;
}

export class MobileCalendarService {
  private static defaultCalendarId: string | null = null;

  static async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request calendar permissions:', error);
      return false;
    }
  }

  static async getCalendars(): Promise<MobileCalendarInfo[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Calendar permissions not granted');
      }

      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);

      return calendars.map(calendar => ({
        id: calendar.id,
        title: calendar.title || 'Untitled Calendar',
        source: {
          name: calendar.source.name || 'Unknown Source',
          type: calendar.source.type || 'Unknown Type',
        },
        color: calendar.color || '#3B82F6',
        allowsModifications: calendar.allowsModifications ?? false,
        isPrimary: calendar.isPrimary,
      }));
    } catch (error) {
      console.error('Failed to get calendars:', error);
      throw error;
    }
  }

  static async getDefaultCalendar(): Promise<string> {
    if (this.defaultCalendarId) {
      return this.defaultCalendarId;
    }

    try {
      const calendars = await this.getCalendars();

      // Find the primary calendar or the first writable calendar
      const primaryCalendar = calendars.find(cal => cal.isPrimary && cal.allowsModifications);
      const writableCalendar = calendars.find(cal => cal.allowsModifications);

      if (primaryCalendar) {
        this.defaultCalendarId = primaryCalendar.id;
      } else if (writableCalendar) {
        this.defaultCalendarId = writableCalendar.id;
      } else {
        // Create a new calendar if none are writable
        this.defaultCalendarId = await this.createCalendar('NestQuest Family Calendar');
      }

      return this.defaultCalendarId;
    } catch (error) {
      console.error('Failed to get default calendar:', error);
      throw error;
    }
  }

  static async createCalendar(title: string, color: string = '#3B82F6'): Promise<string> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Calendar permissions not granted');
      }

      let defaultCalendarSource;

      if (Platform.OS === 'ios') {
        defaultCalendarSource = await Calendar.getDefaultCalendarAsync();
      } else {
        // For Android, we'll use undefined and handle it in the calendar creation
        defaultCalendarSource = undefined;
      }

      const calendarConfig: any = {
        title,
        color,
        entityType: Calendar.EntityTypes.EVENT,
        name: title,
        ownerAccount: 'personal',
        accessLevel: Calendar.CalendarAccessLevel.OWNER,
      };

      if (Platform.OS === 'ios' && defaultCalendarSource) {
        calendarConfig.sourceId = defaultCalendarSource.source?.id;
        calendarConfig.source = defaultCalendarSource.source;
      } else if (Platform.OS === 'android') {
        // For Android, create a local calendar source
        calendarConfig.source = {
          isLocalAccount: true,
          name: 'NestQuest',
          type: Calendar.CalendarType.LOCAL,
        };
      }

      const calendarId = await Calendar.createCalendarAsync(calendarConfig);

      return calendarId;
    } catch (error) {
      console.error('Failed to create calendar:', error);
      throw error;
    }
  }

  static async exportEvent(event: CalendarEvent, calendarId?: string): Promise<string> {
    try {
      const targetCalendarId = calendarId || await this.getDefaultCalendar();

      const eventDetails: Partial<Calendar.Event> & {
        title: string;
        startDate: Date;
        endDate: Date;
        calendarId: string;
      } = {
        title: event.title,
        notes: event.description || '',
        location: event.location || '',
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
        allDay: event.isAllDay || false,
        calendarId: targetCalendarId,
      };

      // Add recurrence rule if the event is recurring
      if (event.isRecurring && event.recurrenceRule) {
        const { frequency, interval } = event.recurrenceRule;

        const recurrenceRule: Calendar.RecurrenceRule = {
          frequency: this.convertFrequency(frequency),
          interval,
        };

        if (event.recurrenceRule.endDate) {
          recurrenceRule.endDate = new Date(event.recurrenceRule.endDate);
        }

        if (event.recurrenceRule.count) {
          recurrenceRule.occurrence = event.recurrenceRule.count;
        }

        eventDetails.recurrenceRule = recurrenceRule;
      }

      const eventId = await Calendar.createEventAsync(targetCalendarId, eventDetails);

      // Add reminders
      if (event.reminders.length > 0) {
        for (const reminder of event.reminders) {
          await Calendar.createReminderAsync(eventId, {
            relativeOffset: -reminder.minutesBefore,
            method: Calendar.AlarmMethod.ALERT,
          } as any); // Type assertion needed due to expo-calendar type definitions
        }
      }

      return eventId;
    } catch (error) {
      console.error('Failed to export event to mobile calendar:', error);
      throw error;
    }
  }

  static async exportEvents(events: CalendarEvent[], calendarId?: string): Promise<{ success: number; failed: number; errors: string[] }> {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const event of events) {
      try {
        await this.exportEvent(event, calendarId);
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(`Failed to export "${event.title}": ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return results;
  }

  static async importEvents(calendarId: string, familyId: string, createdBy: string): Promise<CalendarEvent[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Calendar permissions not granted');
      }

      const events = await Calendar.getEventsAsync(
        [calendarId],
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)  // 1 year from now
      );

      return events.map(event => this.convertToCalendarEvent(event, familyId, createdBy));
    } catch (error) {
      console.error('Failed to import events from mobile calendar:', error);
      throw error;
    }
  }

  static async updateEvent(eventId: string, event: CalendarEvent): Promise<void> {
    try {
      const eventDetails: Partial<Calendar.Event> = {
        title: event.title,
        notes: event.description,
        location: event.location,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
        allDay: event.isAllDay,
      };

      await Calendar.updateEventAsync(eventId, eventDetails);
    } catch (error) {
      console.error('Failed to update mobile calendar event:', error);
      throw error;
    }
  }

  static async deleteEvent(eventId: string): Promise<void> {
    try {
      await Calendar.deleteEventAsync(eventId);
    } catch (error) {
      console.error('Failed to delete mobile calendar event:', error);
      throw error;
    }
  }

  static async showEventInCalendar(eventId: string): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        await Calendar.openEventInCalendar(eventId);
      } else {
        // Android doesn't have direct event opening, show calendar app
        Alert.alert(
          'Event Exported',
          'The event has been added to your calendar. Open your calendar app to view it.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Failed to show event in calendar:', error);
    }
  }

  private static convertFrequency(frequency: string): typeof Calendar.Frequency[keyof typeof Calendar.Frequency] {
    switch (frequency.toLowerCase()) {
      case 'daily':
        return Calendar.Frequency.DAILY;
      case 'weekly':
        return Calendar.Frequency.WEEKLY;
      case 'monthly':
        return Calendar.Frequency.MONTHLY;
      case 'yearly':
        return Calendar.Frequency.YEARLY;
      default:
        return Calendar.Frequency.WEEKLY;
    }
  }

  private static convertToCalendarEvent(
    mobileEvent: Calendar.Event,
    familyId: string,
    createdBy: string
  ): CalendarEvent {
    return {
      id: `mobile_${mobileEvent.id}`,
      title: mobileEvent.title || 'Untitled Event',
      description: mobileEvent.notes || undefined,
      location: mobileEvent.location || undefined,
      category: 'Personal', // Default category
      startDate: (mobileEvent.startDate instanceof Date ? mobileEvent.startDate : new Date(mobileEvent.startDate)).toISOString(),
      endDate: (mobileEvent.endDate instanceof Date ? mobileEvent.endDate : new Date(mobileEvent.endDate)).toISOString(),
      isAllDay: mobileEvent.allDay || false,
      familyId,
      createdBy,
      attendees: [],
      reminders: [], // Would need to fetch separately
      isRecurring: Boolean(mobileEvent.recurrenceRule),
      recurrenceRule: mobileEvent.recurrenceRule ? {
        frequency: this.convertFrequencyBack(mobileEvent.recurrenceRule.frequency),
        interval: mobileEvent.recurrenceRule.interval || 1,
        endDate: mobileEvent.recurrenceRule.endDate ?
          (mobileEvent.recurrenceRule.endDate instanceof Date ?
            mobileEvent.recurrenceRule.endDate :
            new Date(mobileEvent.recurrenceRule.endDate)).toISOString() : undefined,
        count: mobileEvent.recurrenceRule.occurrence,
      } : undefined,
    };
  }

  private static convertFrequencyBack(frequency: typeof Calendar.Frequency[keyof typeof Calendar.Frequency]): 'daily' | 'weekly' | 'monthly' | 'yearly' {
    switch (frequency) {
      case Calendar.Frequency.DAILY:
        return 'daily';
      case Calendar.Frequency.WEEKLY:
        return 'weekly';
      case Calendar.Frequency.MONTHLY:
        return 'monthly';
      case Calendar.Frequency.YEARLY:
        return 'yearly';
      default:
        return 'weekly';
    }
  }
}