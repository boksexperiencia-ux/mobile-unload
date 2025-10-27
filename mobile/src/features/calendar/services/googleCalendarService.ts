import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { CalendarEvent } from '../types/calendar';
import { CalendarApi } from './calendarApi';

WebBrowser.maybeCompleteAuthSession();

export interface GoogleCalendarConfig {
  clientId: string;
  redirectUri: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
  recurrence?: string[];
}

export class GoogleCalendarService {
  private static config: GoogleCalendarConfig;
  private static accessToken: string | null = null;

  static initialize(config: GoogleCalendarConfig) {
    this.config = config;
  }

  static async authenticate(): Promise<{ success: boolean; accessToken?: string; error?: string }> {
    try {
      const [request, response, promptAsync] = Google.useAuthRequest({
        clientId: this.config.clientId,
        scopes: ['https://www.googleapis.com/auth/calendar'],
        redirectUri: this.config.redirectUri,
      });

      if (!request) {
        return { success: false, error: 'Failed to create auth request' };
      }

      const result = await promptAsync();

      if (result.type === 'success') {
        this.accessToken = result.authentication?.accessToken || null;
        return {
          success: true,
          accessToken: this.accessToken,
        };
      } else {
        return {
          success: false,
          error: result.type === 'cancel' ? 'Authentication cancelled' : 'Authentication failed',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async getCalendars(): Promise<Array<{ id: string; summary: string; primary?: boolean }>> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    const response = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Google calendars');
    }

    const data = await response.json();
    return data.items || [];
  }

  static async getEvents(
    calendarId: string = 'primary',
    timeMin?: Date,
    timeMax?: Date
  ): Promise<GoogleCalendarEvent[]> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    const params = new URLSearchParams({
      singleEvents: 'true',
      orderBy: 'startTime',
    });

    if (timeMin) {
      params.append('timeMin', timeMin.toISOString());
    }

    if (timeMax) {
      params.append('timeMax', timeMax.toISOString());
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?${params}`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch Google Calendar events');
    }

    const data = await response.json();
    return data.items || [];
  }

  static async createEvent(
    event: Partial<GoogleCalendarEvent>,
    calendarId: string = 'primary'
  ): Promise<GoogleCalendarEvent> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to create Google Calendar event');
    }

    return response.json();
  }

  static async updateEvent(
    eventId: string,
    event: Partial<GoogleCalendarEvent>,
    calendarId: string = 'primary'
  ): Promise<GoogleCalendarEvent> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${eventId}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to update Google Calendar event');
    }

    return response.json();
  }

  static async deleteEvent(eventId: string, calendarId: string = 'primary'): Promise<void> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${eventId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete Google Calendar event');
    }
  }

  static convertToCalendarEvent(
    googleEvent: GoogleCalendarEvent,
    familyId: string,
    createdBy: string
  ): Omit<CalendarEvent, 'id'> {
    const isAllDay = !googleEvent.start.dateTime;
    
    return {
      title: googleEvent.summary || 'Untitled Event',
      description: googleEvent.description,
      location: googleEvent.location,
      category: 'Personal', // Default category, could be enhanced with AI categorization
      startDate: googleEvent.start.dateTime || googleEvent.start.date || new Date().toISOString(),
      endDate: googleEvent.end.dateTime || googleEvent.end.date || new Date().toISOString(),
      isAllDay,
      familyId,
      createdBy,
      attendees: [], // Could be mapped from googleEvent.attendees
      reminders: [],
      isRecurring: Boolean(googleEvent.recurrence?.length),
      recurrenceRule: googleEvent.recurrence?.length ? {
        frequency: 'weekly', // Simplified, would need proper parsing
        interval: 1,
      } : undefined,
    };
  }

  static convertFromCalendarEvent(event: CalendarEvent): Partial<GoogleCalendarEvent> {
    return {
      summary: event.title,
      description: event.description,
      location: event.location,
      start: event.isAllDay
        ? { date: event.startDate.split('T')[0] }
        : { dateTime: event.startDate },
      end: event.isAllDay
        ? { date: event.endDate.split('T')[0] }
        : { dateTime: event.endDate },
      recurrence: event.isRecurring && event.recurrenceRule
        ? [`RRULE:FREQ=${event.recurrenceRule.frequency.toUpperCase()};INTERVAL=${event.recurrenceRule.interval}`]
        : undefined,
    };
  }

  static async syncWithApp(familyId: string, createdBy: string): Promise<{ imported: number; exported: number }> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }

    try {
      // Use the API service to sync
      const result = await CalendarApi.syncGoogleCalendar(this.accessToken);
      
      return {
        imported: result.eventsImported,
        exported: 0, // Would be implemented based on sync direction
      };
    } catch (error) {
      throw new Error(`Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static isAuthenticated(): boolean {
    return Boolean(this.accessToken);
  }

  static clearAuthentication(): void {
    this.accessToken = null;
  }
}