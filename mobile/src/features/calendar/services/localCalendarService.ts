import { calendarRepository } from '../../../services/storage/repositories';
import { CalendarEvent, Reminder, RecurrenceRule } from '../types/calendar';
import { DatabaseResult } from '../../../types/database';

export class LocalCalendarService {
  private get calendarRepository() {
    return calendarRepository.instance;
  }

  // Static methods that wrap instance methods (for Redux slice compatibility)
  static async getEvents(familyId: string, startDate?: string, endDate?: string): Promise<CalendarEvent[]> {
    if (startDate && endDate) {
      return localCalendarService.getEventsByDateRange(familyId, startDate, endDate);
    }
    return localCalendarService.getEvents(familyId);
  }

  static async createEvent(familyId: string, event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    return localCalendarService.createEvent({ ...event, familyId });
  }

  static async updateEvent(familyId: string, eventId: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    return localCalendarService.updateEvent(eventId, updates);
  }

  static async deleteEvent(familyId: string, eventId: string): Promise<void> {
    return localCalendarService.deleteEvent(eventId);
  }

  static async getReminders(familyId: string): Promise<Reminder[]> {
    // TODO: Implement family-based reminder fetching
    // For now, return empty array
    return [];
  }

  static async createReminder(familyId: string, reminder: Omit<Reminder, 'id'>): Promise<Reminder> {
    return localCalendarService.createReminder(reminder);
  }

  static async updateReminder(familyId: string, reminderId: string, updates: Partial<Reminder>): Promise<Reminder> {
    return localCalendarService.updateReminder(reminderId, updates);
  }

  static async deleteReminder(familyId: string, reminderId: string): Promise<void> {
    return localCalendarService.deleteReminder(reminderId);
  }

  // Event CRUD operations
  async getEvents(familyId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findByFamilyId(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getEvent(eventId: string): Promise<CalendarEvent | null> {
    const result = await this.calendarRepository.findById(eventId);
    
    if (!result.success || !result.data) {
      return null;
    }

    return this.convertDatabaseEventToAppEvent(result.data);
  }

  async createEvent(eventData: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    const now = new Date().toISOString();
    const dbEvent = {
      id: this.generateId(),
      family_id: eventData.familyId,
      title: eventData.title,
      description: eventData.description,
      start_date: eventData.startDate,
      end_date: eventData.endDate,
      attendees: JSON.stringify(eventData.attendees || []),
      type: this.mapAppTypeToDbType(eventData.category),
      recurrence: eventData.recurrenceRule ? JSON.stringify(eventData.recurrenceRule) : undefined,
      created_at: now,
      updated_at: now,
    };

    const result = await this.calendarRepository.create(dbEvent);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create event');
    }

    return this.convertDatabaseEventToAppEvent(result.data);
  }

  async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const dbUpdates: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.startDate !== undefined) dbUpdates.start_date = updates.startDate;
    if (updates.endDate !== undefined) dbUpdates.end_date = updates.endDate;
    if (updates.attendees !== undefined) dbUpdates.attendees = JSON.stringify(updates.attendees);
    if (updates.category !== undefined) dbUpdates.type = this.mapAppTypeToDbType(updates.category);
    if (updates.recurrenceRule !== undefined) {
      dbUpdates.recurrence = updates.recurrenceRule ? JSON.stringify(updates.recurrenceRule) : null;
    }

    const result = await this.calendarRepository.update(eventId, dbUpdates);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update event');
    }

    return this.convertDatabaseEventToAppEvent(result.data);
  }

  async deleteEvent(eventId: string): Promise<void> {
    const result = await this.calendarRepository.delete(eventId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete event');
    }
  }

  // Event queries
  async getEventsByDateRange(familyId: string, startDate: string, endDate: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findByDateRange(familyId, startDate, endDate);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get events by date range');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getTodayEvents(familyId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findToday(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get today events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getThisWeekEvents(familyId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findThisWeek(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get this week events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getThisMonthEvents(familyId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findThisMonth(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get this month events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getEventsByType(familyId: string, type: string): Promise<CalendarEvent[]> {
    const dbType = this.mapAppTypeToDbType(type);
    const result = await this.calendarRepository.findByType(familyId, dbType as any);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get events by type');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getEventsByAttendee(familyId: string, attendeeId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findByAttendee(familyId, attendeeId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get events by attendee');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getUpcomingEvents(familyId: string, days: number = 7): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findUpcoming(familyId, days);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get upcoming events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async getRecurringEvents(familyId: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findRecurring(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get recurring events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async searchEvents(familyId: string, searchTerm: string): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.search(familyId, searchTerm);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to search events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  async findConflictingEvents(
    familyId: string, 
    startDate: string, 
    endDate: string, 
    excludeEventId?: string
  ): Promise<CalendarEvent[]> {
    const result = await this.calendarRepository.findConflicts(familyId, startDate, endDate, excludeEventId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to find conflicting events');
    }

    return this.convertDatabaseEventsToAppEvents(result.data || []);
  }

  // Attendee management
  async addAttendee(eventId: string, attendeeId: string): Promise<CalendarEvent> {
    const result = await this.calendarRepository.addAttendee(eventId, attendeeId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to add attendee');
    }

    return this.convertDatabaseEventToAppEvent(result.data);
  }

  async removeAttendee(eventId: string, attendeeId: string): Promise<CalendarEvent> {
    const result = await this.calendarRepository.removeAttendee(eventId, attendeeId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to remove attendee');
    }

    return this.convertDatabaseEventToAppEvent(result.data);
  }

  // Calendar statistics
  async getCalendarStatistics(familyId: string): Promise<{
    total: number;
    thisWeek: number;
    thisMonth: number;
    appointments: number;
    reminders: number;
    familyEvents: number;
    recurring: number;
  }> {
    const result = await this.calendarRepository.getStatistics(familyId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get calendar statistics');
    }

    return result.data;
  }

  // Recurring event expansion
  async expandRecurringEvents(
    event: CalendarEvent, 
    startDate: Date, 
    endDate: Date
  ): Promise<CalendarEvent[]> {
    if (!event.isRecurring || !event.recurrenceRule) {
      return [event];
    }

    const expandedEvents: CalendarEvent[] = [];
    const rule = event.recurrenceRule;
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    const eventDuration = eventEnd.getTime() - eventStart.getTime();

    const currentDate = new Date(eventStart);
    let count = 0;
    const maxCount = rule.count || 100; // Limit to prevent infinite loops

    while (currentDate <= endDate && count < maxCount) {
      if (currentDate >= startDate) {
        const expandedEvent: CalendarEvent = {
          ...event,
          id: `${event.id}-${count}`,
          startDate: currentDate.toISOString(),
          endDate: new Date(currentDate.getTime() + eventDuration).toISOString(),
        };
        expandedEvents.push(expandedEvent);
      }

      // Calculate next occurrence
      switch (rule.frequency) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + rule.interval);
          break;
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + (7 * rule.interval));
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + rule.interval);
          break;
        case 'yearly':
          currentDate.setFullYear(currentDate.getFullYear() + rule.interval);
          break;
      }

      count++;

      // Check end conditions
      if (rule.endDate && currentDate > new Date(rule.endDate)) {
        break;
      }
    }

    return expandedEvents;
  }

  // Reminder operations (simplified for now)
  async getReminders(eventId: string): Promise<Reminder[]> {
    // For now, return empty array - reminders will be implemented later
    return [];
  }

  async createReminder(reminder: Omit<Reminder, 'id'>): Promise<Reminder> {
    // For now, throw error - reminders will be implemented later
    throw new Error('Reminder system not yet implemented');
  }

  async updateReminder(reminderId: string, reminder: Partial<Reminder>): Promise<Reminder> {
    // For now, throw error - reminders will be implemented later
    throw new Error('Reminder system not yet implemented');
  }

  async deleteReminder(reminderId: string): Promise<void> {
    // For now, throw error - reminders will be implemented later
    throw new Error('Reminder system not yet implemented');
  }

  // Integration operations (simplified for now)
  async syncGoogleCalendar(accessToken: string): Promise<{ success: boolean; eventsImported: number }> {
    // For now, return success with 0 imports - Google Calendar sync will be implemented later
    return { success: true, eventsImported: 0 };
  }

  async exportToGoogleCalendar(eventIds: string[], accessToken: string): Promise<{ success: boolean; eventsExported: number }> {
    // For now, return success with 0 exports - Google Calendar export will be implemented later
    return { success: true, eventsExported: 0 };
  }

  async exportToMobileCalendar(eventIds: string[]): Promise<{ success: boolean; calendarUrl: string }> {
    // For now, return success with empty URL - mobile calendar export will be implemented later
    return { success: true, calendarUrl: '' };
  }

  // Backup operations (simplified for now)
  async backupCalendar(familyId: string): Promise<{ success: boolean; backupId: string }> {
    // For now, return success with generated backup ID - backup will be implemented later
    return { success: true, backupId: this.generateId() };
  }

  async restoreCalendar(backupId: string): Promise<{ success: boolean; eventsRestored: number }> {
    // For now, return success with 0 restored - restore will be implemented later
    return { success: true, eventsRestored: 0 };
  }

  async getBackups(familyId: string): Promise<Array<{ id: string; createdAt: string; eventCount: number }>> {
    // For now, return empty array - backups will be implemented later
    return [];
  }

  // Private helper methods
  private convertDatabaseEventToAppEvent(dbEvent: any): CalendarEvent {
    return {
      id: dbEvent.id,
      title: dbEvent.title,
      description: dbEvent.description || '',
      startDate: dbEvent.start_date,
      endDate: dbEvent.end_date,
      location: '', // Not stored in current schema
      category: this.mapDbTypeToAppType(dbEvent.type),
      color: '', // Not stored in current schema
      familyId: dbEvent.family_id,
      createdBy: '', // Not stored in current schema
      attendees: dbEvent.attendees ? JSON.parse(dbEvent.attendees) : [],
      reminders: [], // Will be loaded separately when reminders are implemented
      isRecurring: !!dbEvent.recurrence,
      recurrenceRule: dbEvent.recurrence ? JSON.parse(dbEvent.recurrence) : undefined,
      isAllDay: false, // Not stored in current schema
    };
  }

  private convertDatabaseEventsToAppEvents(dbEvents: any[]): CalendarEvent[] {
    return dbEvents.map(dbEvent => this.convertDatabaseEventToAppEvent(dbEvent));
  }

  private mapAppTypeToDbType(appType: string): string {
    switch (appType.toLowerCase()) {
      case 'appointment':
      case 'meeting':
        return 'appointment';
      case 'reminder':
      case 'task':
        return 'reminder';
      case 'family':
      case 'family_event':
      case 'celebration':
        return 'family_event';
      default:
        return 'appointment';
    }
  }

  private mapDbTypeToAppType(dbType: string): string {
    switch (dbType) {
      case 'appointment':
        return 'appointment';
      case 'reminder':
        return 'reminder';
      case 'family_event':
        return 'family';
      default:
        return 'appointment';
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const localCalendarService = new LocalCalendarService();