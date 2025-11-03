import { sqliteHelpers, asyncStorageHelpers } from './offlineStorage';
import { offlineQueue } from './offlineQueue';
import NetInfo from '@react-native-community/netinfo';

export interface OfflineCalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  location?: string;
  attendees: string[];
  reminders: OfflineReminder[];
  recurrence?: RecurrenceRule;
  status: 'confirmed' | 'tentative' | 'cancelled';
  createdOffline: boolean;
  lastUpdated: number;
  familyId: string;
  createdBy: string;
}

export interface OfflineReminder {
  id: string;
  eventId: string;
  type: 'notification' | 'email' | 'sms';
  minutesBefore: number;
  message?: string;
  triggered: boolean;
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: string;
  count?: number;
  daysOfWeek?: number[];
}

class OfflineCalendarService {
  private readonly EVENTS_CACHE_KEY = 'offline_calendar_events';
  private readonly REMINDERS_CACHE_KEY = 'offline_calendar_reminders';

  // Get cached events for offline access
  async getCachedEvents(
    startDate?: string,
    endDate?: string,
    familyId?: string
  ): Promise<OfflineCalendarEvent[]> {
    try {
      let query = 'SELECT * FROM cached_events';
      const params: any[] = [];

      if (familyId) {
        query += ' WHERE JSON_EXTRACT(data, "$.familyId") = ?';
        params.push(familyId);
      }

      if (startDate && endDate) {
        const whereClause = familyId ? ' AND' : ' WHERE';
        query += `${whereClause} (JSON_EXTRACT(data, "$.startDate") >= ? AND JSON_EXTRACT(data, "$.startDate") <= ?)`;
        params.push(startDate, endDate);
      }

      query += ' ORDER BY JSON_EXTRACT(data, "$.startDate") ASC';

      const result = await sqliteHelpers.executeQuery(query, params);
      
      const events: OfflineCalendarEvent[] = [];
      for (let i = 0; i < result.rows.length; i++) {
        const row = result.rows.item(i);
        const eventData = JSON.parse(row.data);
        
        events.push({
          ...eventData,
          createdOffline: eventData.createdOffline || false,
          lastUpdated: row.last_updated,
        });
      }
      
      return events;
    } catch (error) {
      console.error('Error getting cached events:', error);
      return [];
    }
  }

  // Create event offline
  async createEventOffline(
    eventData: Omit<OfflineCalendarEvent, 'id' | 'createdOffline' | 'lastUpdated'>
  ): Promise<string> {
    try {
      const eventId = `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const event: OfflineCalendarEvent = {
        ...eventData,
        id: eventId,
        createdOffline: true,
        lastUpdated: Date.now(),
      };

      // Cache event locally
      await this.cacheEvent(event);

      // Add to offline queue for sync
      await offlineQueue.addAction(
        'calendar/createEvent',
        event,
        'medium'
      );

      // Schedule reminders
      await this.scheduleOfflineReminders(event);

      return eventId;
    } catch (error) {
      console.error('Error creating event offline:', error);
      throw error;
    }
  }

  // Update event offline
  async updateEventOffline(
    eventId: string,
    updates: Partial<OfflineCalendarEvent>
  ): Promise<boolean> {
    try {
      const existingEvent = await this.getCachedEvent(eventId);
      if (!existingEvent) {
        throw new Error('Event not found in cache');
      }

      const updatedEvent: OfflineCalendarEvent = {
        ...existingEvent,
        ...updates,
        lastUpdated: Date.now(),
      };

      // Update cached event
      await this.cacheEvent(updatedEvent);

      // Add to offline queue
      await offlineQueue.addAction(
        'calendar/updateEvent',
        {
          eventId,
          updates,
        },
        'medium'
      );

      // Update reminders if needed
      if (updates.reminders || updates.startDate) {
        await this.scheduleOfflineReminders(updatedEvent);
      }

      return true;
    } catch (error) {
      console.error('Error updating event offline:', error);
      return false;
    }
  }

  // Delete event offline
  async deleteEventOffline(eventId: string): Promise<boolean> {
    try {
      // Remove from cache
      await sqliteHelpers.deleteById('cached_events', eventId);

      // Cancel reminders
      await this.cancelEventReminders(eventId);

      // Add to offline queue
      await offlineQueue.addAction(
        'calendar/deleteEvent',
        { eventId },
        'medium'
      );

      return true;
    } catch (error) {
      console.error('Error deleting event offline:', error);
      return false;
    }
  }

  // Get cached event by ID
  async getCachedEvent(eventId: string): Promise<OfflineCalendarEvent | null> {
    try {
      const result = await sqliteHelpers.executeQuery(
        'SELECT * FROM cached_events WHERE id = ?',
        [eventId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows.item(0);
      const eventData = JSON.parse(row.data);

      return {
        ...eventData,
        createdOffline: eventData.createdOffline || false,
        lastUpdated: row.last_updated,
      };
    } catch (error) {
      console.error('Error getting cached event:', error);
      return null;
    }
  }

  // Cache event
  private async cacheEvent(event: OfflineCalendarEvent): Promise<void> {
    await sqliteHelpers.upsert('cached_events', {
      id: event.id,
      data: JSON.stringify(event),
      last_updated: event.lastUpdated,
    }, 'id');
  }

  // Schedule offline reminders
  private async scheduleOfflineReminders(event: OfflineCalendarEvent): Promise<void> {
    try {
      // Cancel existing reminders
      await this.cancelEventReminders(event.id);

      // Schedule new reminders
      for (const reminder of event.reminders) {
        const reminderTime = new Date(event.startDate).getTime() - (reminder.minutesBefore * 60 * 1000);
        
        if (reminderTime > Date.now()) {
          // Store reminder for offline notification
          await this.storeOfflineReminder({
            ...reminder,
            eventId: event.id,
          }, reminderTime);
        }
      }
    } catch (error) {
      console.error('Error scheduling offline reminders:', error);
    }
  }

  // Store offline reminder
  private async storeOfflineReminder(reminder: OfflineReminder, triggerTime: number): Promise<void> {
    const reminders = await asyncStorageHelpers.getJSON(this.REMINDERS_CACHE_KEY) || [];
    
    reminders.push({
      ...reminder,
      triggerTime,
      triggered: false,
    });

    await asyncStorageHelpers.setJSON(this.REMINDERS_CACHE_KEY, reminders);
  }

  // Cancel event reminders
  private async cancelEventReminders(eventId: string): Promise<void> {
    const reminders = await asyncStorageHelpers.getJSON(this.REMINDERS_CACHE_KEY) || [];
    const filteredReminders = reminders.filter((r: any) => r.eventId !== eventId);
    await asyncStorageHelpers.setJSON(this.REMINDERS_CACHE_KEY, filteredReminders);
  }

  // Check and trigger pending reminders
  async checkPendingReminders(): Promise<void> {
    try {
      const reminders = await asyncStorageHelpers.getJSON(this.REMINDERS_CACHE_KEY) || [];
      const now = Date.now();
      const triggeredReminders = [];

      for (const reminder of reminders) {
        if (!reminder.triggered && reminder.triggerTime <= now) {
          // Trigger reminder
          await this.triggerReminder(reminder);
          reminder.triggered = true;
          triggeredReminders.push(reminder);
        }
      }

      // Update reminders list
      if (triggeredReminders.length > 0) {
        await asyncStorageHelpers.setJSON(this.REMINDERS_CACHE_KEY, reminders);
      }
    } catch (error) {
      console.error('Error checking pending reminders:', error);
    }
  }

  // Trigger reminder
  private async triggerReminder(reminder: any): Promise<void> {
    try {
      const event = await this.getCachedEvent(reminder.eventId);
      if (!event) return;

      // Import notification service dynamically
      const { notificationService } = await import('../notifications/notificationService');

      // Calculate trigger time (now for immediate notification)
      const trigger: any = { seconds: 1, repeats: false };

      await notificationService.scheduleNotification({
        title: `Reminder: ${event.title}`,
        body: reminder.message || `Event starts in ${reminder.minutesBefore} minutes`,
        data: {
          type: 'calendar_reminder',
          eventId: event.id,
          reminderId: reminder.id,
        },
      }, trigger);
    } catch (error) {
      console.error('Error triggering reminder:', error);
    }
  }

  // Get events for a specific date range
  async getEventsForDateRange(
    startDate: string,
    endDate: string,
    familyId?: string
  ): Promise<OfflineCalendarEvent[]> {
    return this.getCachedEvents(startDate, endDate, familyId);
  }

  // Get events for today
  async getTodaysEvents(familyId?: string): Promise<OfflineCalendarEvent[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();
    
    return this.getEventsForDateRange(startOfDay, endOfDay, familyId);
  }

  // Get upcoming events
  async getUpcomingEvents(days: number = 7, familyId?: string): Promise<OfflineCalendarEvent[]> {
    const now = new Date();
    const future = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
    
    return this.getEventsForDateRange(now.toISOString(), future.toISOString(), familyId);
  }

  // Search events
  async searchEvents(query: string, familyId?: string): Promise<OfflineCalendarEvent[]> {
    const allEvents = await this.getCachedEvents(undefined, undefined, familyId);
    const lowercaseQuery = query.toLowerCase();
    
    return allEvents.filter(event => 
      event.title.toLowerCase().includes(lowercaseQuery) ||
      event.description?.toLowerCase().includes(lowercaseQuery) ||
      event.location?.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Export events to mobile calendar
  async exportToMobileCalendar(eventIds: string[]): Promise<boolean> {
    try {
      const events = [];
      for (const eventId of eventIds) {
        const event = await this.getCachedEvent(eventId);
        if (event) {
          events.push(event);
        }
      }

      // Add to offline queue for sync when online
      await offlineQueue.addAction(
        'calendar/exportToMobile',
        { events },
        'low'
      );

      return true;
    } catch (error) {
      console.error('Error exporting to mobile calendar:', error);
      return false;
    }
  }

  // Sync offline calendar changes
  async syncOfflineChanges(): Promise<void> {
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      return;
    }

    try {
      // Process offline queue
      await offlineQueue.processQueue();
    } catch (error) {
      console.error('Error syncing offline calendar changes:', error);
    }
  }

  // Get calendar statistics
  async getCalendarStats(familyId?: string): Promise<{
    totalEvents: number;
    upcomingEvents: number;
    todaysEvents: number;
    offlineEvents: number;
  }> {
    const allEvents = await this.getCachedEvents(undefined, undefined, familyId);
    const todaysEvents = await this.getTodaysEvents(familyId);
    const upcomingEvents = await this.getUpcomingEvents(7, familyId);
    const offlineEvents = allEvents.filter(event => event.createdOffline);

    return {
      totalEvents: allEvents.length,
      upcomingEvents: upcomingEvents.length,
      todaysEvents: todaysEvents.length,
      offlineEvents: offlineEvents.length,
    };
  }

  // Initialize reminder checking
  initializeReminderChecking(): void {
    // Check reminders every minute
    setInterval(() => {
      this.checkPendingReminders();
    }, 60000);
  }
}

export const offlineCalendarService = new OfflineCalendarService();