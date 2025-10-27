import { BaseRepository } from './BaseRepository';
import { CalendarEvent, DatabaseResult } from '../../../types/database';

export class CalendarRepository extends BaseRepository<CalendarEvent> {
  constructor() {
    super('calendar_events');
  }

  /**
   * Find events by family ID
   */
  async findByFamilyId(familyId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    return await this.findAll({
      where: { family_id: familyId },
      orderBy: 'start_date',
      orderDirection: 'ASC',
    });
  }

  /**
   * Find events by date range
   */
  async findByDateRange(familyId: string, startDate: string, endDate: string): Promise<DatabaseResult<CalendarEvent[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND start_date >= ? 
          AND start_date <= ?
        ORDER BY start_date ASC
      `;
      
      return await this.executeCustomQuery(query, [familyId, startDate, endDate]);
    } catch (error) {
      console.error('Error finding events by date range:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find events for today
   */
  async findToday(familyId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

    return await this.findByDateRange(familyId, startOfDay, endOfDay);
  }

  /**
   * Find events for this week
   */
  async findThisWeek(familyId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    return await this.findByDateRange(familyId, startOfWeek.toISOString(), endOfWeek.toISOString());
  }

  /**
   * Find events for this month
   */
  async findThisMonth(familyId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59).toISOString();

    return await this.findByDateRange(familyId, startOfMonth, endOfMonth);
  }

  /**
   * Find events by type
   */
  async findByType(familyId: string, type: CalendarEvent['type']): Promise<DatabaseResult<CalendarEvent[]>> {
    return await this.findAll({
      where: { family_id: familyId, type },
      orderBy: 'start_date',
      orderDirection: 'ASC',
    });
  }

  /**
   * Find events with specific attendee
   */
  async findByAttendee(familyId: string, attendeeId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND attendees LIKE ?
        ORDER BY start_date ASC
      `;
      
      // Search for the attendee ID in the JSON array
      const attendeePattern = `%"${attendeeId}"%`;
      return await this.executeCustomQuery(query, [familyId, attendeePattern]);
    } catch (error) {
      console.error('Error finding events by attendee:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find upcoming events (next 7 days)
   */
  async findUpcoming(familyId: string, days: number = 7): Promise<DatabaseResult<CalendarEvent[]>> {
    const now = new Date().toISOString();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return await this.findByDateRange(familyId, now, futureDate.toISOString());
  }

  /**
   * Find recurring events
   */
  async findRecurring(familyId: string): Promise<DatabaseResult<CalendarEvent[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND recurrence IS NOT NULL
        ORDER BY start_date ASC
      `;
      
      return await this.executeCustomQuery(query, [familyId]);
    } catch (error) {
      console.error('Error finding recurring events:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Search events by title or description
   */
  async search(familyId: string, searchTerm: string): Promise<DatabaseResult<CalendarEvent[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND (title LIKE ? OR description LIKE ?)
        ORDER BY start_date ASC
      `;
      
      const searchPattern = `%${searchTerm}%`;
      return await this.executeCustomQuery(query, [familyId, searchPattern, searchPattern]);
    } catch (error) {
      console.error('Error searching events:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check for conflicting events
   */
  async findConflicts(familyId: string, startDate: string, endDate: string, excludeEventId?: string): Promise<DatabaseResult<CalendarEvent[]>> {
    try {
      let query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND (
            (start_date <= ? AND end_date >= ?) OR
            (start_date <= ? AND end_date >= ?) OR
            (start_date >= ? AND end_date <= ?)
          )
      `;
      
      const params = [familyId, startDate, startDate, endDate, endDate, startDate, endDate];

      if (excludeEventId) {
        query += ' AND id != ?';
        params.push(excludeEventId);
      }

      query += ' ORDER BY start_date ASC';
      
      return await this.executeCustomQuery(query, params);
    } catch (error) {
      console.error('Error finding conflicting events:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get calendar statistics
   */
  async getStatistics(familyId: string): Promise<DatabaseResult<{
    total: number;
    thisWeek: number;
    thisMonth: number;
    appointments: number;
    reminders: number;
    familyEvents: number;
    recurring: number;
  }>> {
    try {
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);

      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59).toISOString();

      const queries = [
        { key: 'total', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ?`, params: [familyId] },
        { key: 'thisWeek', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND start_date >= ? AND start_date < ?`, params: [familyId, startOfWeek.toISOString(), endOfWeek.toISOString()] },
        { key: 'thisMonth', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND start_date >= ? AND start_date <= ?`, params: [familyId, startOfMonth, endOfMonth] },
        { key: 'appointments', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND type = 'appointment'`, params: [familyId] },
        { key: 'reminders', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND type = 'reminder'`, params: [familyId] },
        { key: 'familyEvents', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND type = 'family_event'`, params: [familyId] },
        { key: 'recurring', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND recurrence IS NOT NULL`, params: [familyId] },
      ];

      const stats: any = {};
      
      for (const { key, query, params } of queries) {
        const result = await this.executeCustomQuery(query, params);
        if (result.success && result.data && result.data.length > 0) {
          stats[key] = result.data[0].count;
        } else {
          stats[key] = 0;
        }
      }

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      console.error('Error getting calendar statistics:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Add attendee to event
   */
  async addAttendee(eventId: string, attendeeId: string): Promise<DatabaseResult<CalendarEvent>> {
    try {
      const eventResult = await this.findById(eventId);
      if (!eventResult.success || !eventResult.data) {
        return {
          success: false,
          error: 'Event not found',
        };
      }

      const currentAttendees = eventResult.data.attendees || [];
      if (!currentAttendees.includes(attendeeId)) {
        const updatedAttendees = [...currentAttendees, attendeeId];
        return await this.update(eventId, { attendees: updatedAttendees });
      }

      return eventResult;
    } catch (error) {
      console.error('Error adding attendee to event:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Remove attendee from event
   */
  async removeAttendee(eventId: string, attendeeId: string): Promise<DatabaseResult<CalendarEvent>> {
    try {
      const eventResult = await this.findById(eventId);
      if (!eventResult.success || !eventResult.data) {
        return {
          success: false,
          error: 'Event not found',
        };
      }

      const currentAttendees = eventResult.data.attendees || [];
      const updatedAttendees = currentAttendees.filter(id => id !== attendeeId);
      
      return await this.update(eventId, { attendees: updatedAttendees });
    } catch (error) {
      console.error('Error removing attendee from event:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  protected validateRecord(data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.family_id || typeof data.family_id !== 'string') {
      errors.push('Family ID is required');
    }

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Event title is required and must be a non-empty string');
    }

    if (data.title && data.title.length > 200) {
      errors.push('Event title must be less than 200 characters');
    }

    if (data.description && data.description.length > 1000) {
      errors.push('Event description must be less than 1000 characters');
    }

    if (!data.start_date || isNaN(Date.parse(data.start_date))) {
      errors.push('Start date is required and must be a valid ISO date string');
    }

    if (!data.end_date || isNaN(Date.parse(data.end_date))) {
      errors.push('End date is required and must be a valid ISO date string');
    }

    if (data.start_date && data.end_date && new Date(data.start_date) >= new Date(data.end_date)) {
      errors.push('End date must be after start date');
    }

    if (!data.type || !['appointment', 'reminder', 'family_event'].includes(data.type)) {
      errors.push('Type must be one of: appointment, reminder, family_event');
    }

    if (data.attendees && !Array.isArray(data.attendees)) {
      errors.push('Attendees must be an array if provided');
    }

    if (data.recurrence && typeof data.recurrence !== 'object') {
      errors.push('Recurrence must be an object if provided');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}