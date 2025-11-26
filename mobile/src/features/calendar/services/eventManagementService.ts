import { CalendarEvent } from '../types/calendar';
import { CalendarApi } from './calendarApi';
import { EventNotificationService } from './notificationService';
import { EventSharingService } from './eventSharingService';

/**
 * Centralized service for managing calendar events with notifications and sharing
 */
export class EventManagementService {
  /**
   * Create a new event with automatic reminder scheduling
   */
  static async createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    try {
      // Create the event via API
      const createdEvent = await CalendarApi.createEvent(event);
      
      // Schedule reminders if any
      if (createdEvent.reminders.length > 0) {
        await EventNotificationService.scheduleEventReminders(createdEvent);
      }
      
      return createdEvent;
    } catch (error) {
      console.error('Failed to create event:', error);
      throw error;
    }
  }

  /**
   * Update an existing event and reschedule reminders
   */
  static async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    try {
      // Update the event via API
      const updatedEvent = await CalendarApi.updateEvent(eventId, updates);
      
      // Cancel existing reminders and schedule new ones
      await EventNotificationService.cancelEventReminders(eventId);
      if (updatedEvent.reminders.length > 0) {
        await EventNotificationService.scheduleEventReminders(updatedEvent);
      }
      
      return updatedEvent;
    } catch (error) {
      console.error('Failed to update event:', error);
      throw error;
    }
  }

  /**
   * Delete an event and cancel all reminders
   */
  static async deleteEvent(eventId: string): Promise<void> {
    try {
      // Cancel all reminders first
      await EventNotificationService.cancelEventReminders(eventId);
      
      // Delete the event via API
      await CalendarApi.deleteEvent(eventId);
    } catch (error) {
      console.error('Failed to delete event:', error);
      throw error;
    }
  }

  /**
   * Share an event with family members
   */
  static async shareEvent(
    event: CalendarEvent,
    familyMemberIds: string[],
    options?: any
  ): Promise<void> {
    try {
      await EventSharingService.shareEventWithFamily(event, familyMemberIds, options);
    } catch (error) {
      console.error('Failed to share event:', error);
      throw error;
    }
  }

  /**
   * Initialize notification service
   */
  static async initializeNotifications(): Promise<boolean> {
    return await EventNotificationService.initialize();
  }

  /**
   * Handle notification responses (when user taps on notification)
   */
  static handleNotificationResponse(response: any): void {
    const { data } = response.notification.request.content;
    
    switch (data?.type) {
      case 'event_reminder':
        // Navigate to event detail or handle reminder action
        this.handleReminderResponse(response, data);
        break;
      case 'event_invitation':
        // Navigate to invitation or handle invitation action
        this.handleInvitationResponse(response, data);
        break;
    }
  }

  private static handleReminderResponse(response: any, data: any): void {
    const { actionIdentifier } = response;
    
    switch (actionIdentifier) {
      case 'snooze':
        EventNotificationService.snoozeReminder(data.eventId, data.reminderId, 5);
        break;
      case 'view_event':
        // Navigate to event detail screen
        // This would be handled by the navigation system
        break;
    }
  }

  private static handleInvitationResponse(response: any, data: any): void {
    const { actionIdentifier } = response;
    
    switch (actionIdentifier) {
      case 'accept':
        EventSharingService.respondToInvitation(data.invitationId, 'accepted');
        break;
      case 'decline':
        EventSharingService.respondToInvitation(data.invitationId, 'declined');
        break;
      case 'view_details':
        // Navigate to event detail screen
        // This would be handled by the navigation system
        break;
    }
  }

  /**
   * Get events with proper date filtering and sorting
   */
  static async getEvents(familyId: string, startDate?: Date, endDate?: Date): Promise<CalendarEvent[]> {
    try {
      const events = await CalendarApi.getEvents(familyId);
      
      // Filter by date range if provided
      if (startDate || endDate) {
        return events.filter(event => {
          const eventStart = new Date(event.startDate);
          const eventEnd = new Date(event.endDate);
          
          if (startDate && eventEnd < startDate) return false;
          if (endDate && eventStart > endDate) return false;
          
          return true;
        });
      }
      
      return events.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    } catch (error) {
      console.error('Failed to get events:', error);
      return [];
    }
  }

  /**
   * Get upcoming events for notifications and widgets
   */
  static async getUpcomingEvents(familyId: string, days: number = 7): Promise<CalendarEvent[]> {
    const now = new Date();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    
    return this.getEvents(familyId, now, endDate);
  }

  /**
   * Check for conflicting events
   */
  static async checkEventConflicts(
    event: CalendarEvent,
    familyId: string,
    excludeEventId?: string
  ): Promise<CalendarEvent[]> {
    try {
      const events = await CalendarApi.getEvents(familyId);
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      
      return events.filter(existingEvent => {
        if (excludeEventId && existingEvent.id === excludeEventId) return false;
        
        const existingStart = new Date(existingEvent.startDate);
        const existingEnd = new Date(existingEvent.endDate);
        
        // Check for overlap
        return (eventStart < existingEnd && eventEnd > existingStart);
      });
    } catch (error) {
      console.error('Failed to check event conflicts:', error);
      return [];
    }
  }

  /**
   * Generate recurring event instances
   */
  static generateRecurringInstances(
    event: CalendarEvent,
    startDate: Date,
    endDate: Date
  ): CalendarEvent[] {
    if (!event.isRecurring || !event.recurrenceRule) {
      return [event];
    }

    const instances: CalendarEvent[] = [];
    const { frequency, interval, count, endDate: ruleEndDate } = event.recurrenceRule;
    
    const currentDate = new Date(event.startDate);
    let instanceCount = 0;
    const maxInstances = count || 100; // Reasonable limit
    const ruleEnd = ruleEndDate ? new Date(ruleEndDate) : endDate;

    while (currentDate <= ruleEnd && currentDate <= endDate && instanceCount < maxInstances) {
      if (currentDate >= startDate) {
        const duration = new Date(event.endDate).getTime() - new Date(event.startDate).getTime();
        const instanceEnd = new Date(currentDate.getTime() + duration);

        instances.push({
          ...event,
          id: `${event.id}_${currentDate.getTime()}`,
          startDate: currentDate.toISOString(),
          endDate: instanceEnd.toISOString(),
        });
      }

      // Calculate next occurrence
      switch (frequency) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + interval);
          break;
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + (7 * interval));
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + interval);
          break;
        case 'yearly':
          currentDate.setFullYear(currentDate.getFullYear() + interval);
          break;
      }

      instanceCount++;
    }

    return instances;
  }
}