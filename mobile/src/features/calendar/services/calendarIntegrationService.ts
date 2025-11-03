import { CalendarEvent } from '../types/calendar';
import { GoogleCalendarService } from './googleCalendarService';
import { MobileCalendarService } from './mobileCalendarService';
import { CalendarApi } from './calendarApi';

export interface CalendarSource {
  id: string;
  name: string;
  type: 'google' | 'mobile' | 'outlook' | 'icloud' | 'ics';
  isConnected: boolean;
  lastSync?: Date;
  eventCount?: number;
}

export interface ImportResult {
  success: boolean;
  eventsImported: number;
  eventsFailed: number;
  errors: string[];
  duplicatesSkipped: number;
}

export interface ExportResult {
  success: boolean;
  eventsExported: number;
  eventsFailed: number;
  errors: string[];
}

export interface BackupInfo {
  id: string;
  name: string;
  createdAt: Date;
  eventCount: number;
  size: number;
  familyId: string;
}

export class CalendarIntegrationService {
  private static connectedSources: Map<string, CalendarSource> = new Map();

  // Source Management
  static async getAvailableSources(): Promise<CalendarSource[]> {
    const sources: CalendarSource[] = [
      {
        id: 'google',
        name: 'Google Calendar',
        type: 'google',
        isConnected: GoogleCalendarService.isAuthenticated(),
        lastSync: this.getLastSyncTime('google'),
      },
      {
        id: 'mobile',
        name: 'Device Calendar',
        type: 'mobile',
        isConnected: await this.checkMobileCalendarPermissions(),
        lastSync: this.getLastSyncTime('mobile'),
      },
    ];

    // Add other sources based on platform capabilities
    if (await this.isOutlookAvailable()) {
      sources.push({
        id: 'outlook',
        name: 'Outlook Calendar',
        type: 'outlook',
        isConnected: false, // Would check actual connection
        lastSync: this.getLastSyncTime('outlook'),
      });
    }

    // Always available - ICS file import
    sources.push({
      id: 'ics',
      name: 'ICS File Import',
      type: 'ics',
      isConnected: true, // Always available
      lastSync: this.getLastSyncTime('ics'),
    });

    return sources;
  }

  static async connectSource(sourceId: string): Promise<{ success: boolean; error?: string }> {
    try {
      switch (sourceId) {
        case 'google':
          const googleResult = await GoogleCalendarService.authenticate();
          if (googleResult.success) {
            this.connectedSources.set(sourceId, {
              id: sourceId,
              name: 'Google Calendar',
              type: 'google',
              isConnected: true,
              lastSync: new Date(),
            });
          }
          return googleResult;

        case 'mobile':
          const hasPermission = await MobileCalendarService.requestPermissions();
          if (hasPermission) {
            this.connectedSources.set(sourceId, {
              id: sourceId,
              name: 'Device Calendar',
              type: 'mobile',
              isConnected: true,
              lastSync: new Date(),
            });
            return { success: true };
          }
          return { success: false, error: 'Calendar permissions denied' };

        case 'outlook':
          // Implement Outlook connection
          return await this.connectOutlook();

        default:
          return { success: false, error: 'Unknown calendar source' };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async disconnectSource(sourceId: string): Promise<void> {
    switch (sourceId) {
      case 'google':
        GoogleCalendarService.clearAuthentication();
        break;
      // Other sources would have their own disconnect logic
    }
    
    this.connectedSources.delete(sourceId);
    this.clearLastSyncTime(sourceId);
  }

  // Import Functionality
  static async importFromSource(
    sourceId: string,
    familyId: string,
    createdBy: string,
    options?: {
      dateRange?: { start: Date; end: Date };
      categories?: string[];
      skipDuplicates?: boolean;
    }
  ): Promise<ImportResult> {
    const result: ImportResult = {
      success: false,
      eventsImported: 0,
      eventsFailed: 0,
      errors: [],
      duplicatesSkipped: 0,
    };

    try {
      let importedEvents: CalendarEvent[] = [];

      switch (sourceId) {
        case 'google':
          importedEvents = await this.importFromGoogle(familyId, createdBy, options);
          break;
        case 'mobile':
          importedEvents = await this.importFromMobile(familyId, createdBy, options);
          break;
        case 'outlook':
          importedEvents = await this.importFromOutlook(familyId, createdBy, options);
          break;
        case 'ics':
          importedEvents = await this.importFromICS(familyId, createdBy, options);
          break;
        default:
          throw new Error(`Unsupported source: ${sourceId}`);
      }

      // Process imported events
      for (const event of importedEvents) {
        try {
          // Check for duplicates if enabled
          if (options?.skipDuplicates) {
            const isDuplicate = await this.checkForDuplicate(event);
            if (isDuplicate) {
              result.duplicatesSkipped++;
              continue;
            }
          }

          // Create event in the app
          await CalendarApi.createEvent(event);
          result.eventsImported++;
        } catch (error) {
          result.eventsFailed++;
          result.errors.push(
            `Failed to import "${event.title}": ${
              error instanceof Error ? error.message : 'Unknown error'
            }`
          );
        }
      }

      result.success = result.eventsImported > 0 || result.eventsFailed === 0;
      this.setLastSyncTime(sourceId, new Date());

      return result;
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : 'Unknown error');
      return result;
    }
  }

  // Export Functionality
  static async exportToSource(
    sourceId: string,
    events: CalendarEvent[],
    options?: {
      calendarId?: string;
      createNewCalendar?: boolean;
      calendarName?: string;
    }
  ): Promise<ExportResult> {
    const result: ExportResult = {
      success: false,
      eventsExported: 0,
      eventsFailed: 0,
      errors: [],
    };

    try {
      switch (sourceId) {
        case 'google':
          return await this.exportToGoogle(events, options);
        case 'mobile':
          return await this.exportToMobile(events, options);
        case 'outlook':
          return await this.exportToOutlook(events, options);
        default:
          throw new Error(`Unsupported export destination: ${sourceId}`);
      }
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : 'Unknown error');
      return result;
    }
  }

  // Backup and Restore
  static async createBackup(
    familyId: string,
    name?: string,
    includeSharedEvents: boolean = true
  ): Promise<{ success: boolean; backupId?: string; error?: string }> {
    try {
      const backupName = name || `Backup ${new Date().toLocaleDateString()}`;
      const result = await CalendarApi.backupCalendar(familyId);
      
      if (result.success && result.backupId) {
        // Store backup metadata locally for quick access
        await this.storeBackupMetadata({
          id: result.backupId,
          name: backupName,
          createdAt: new Date(),
          eventCount: 0, // Would be populated by the API
          size: 0, // Would be calculated
          familyId,
        });
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async restoreFromBackup(
    backupId: string,
    options?: {
      replaceExisting?: boolean;
      dateRange?: { start: Date; end: Date };
    }
  ): Promise<{ success: boolean; eventsRestored?: number; error?: string }> {
    try {
      const result = await CalendarApi.restoreCalendar(backupId);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async getBackups(familyId: string): Promise<BackupInfo[]> {
    try {
      const backups = await CalendarApi.getBackups(familyId);
      return backups.map(backup => ({
        id: backup.id,
        name: `Backup ${new Date(backup.createdAt).toLocaleDateString()}`,
        createdAt: new Date(backup.createdAt),
        eventCount: backup.eventCount,
        size: 0, // Would be calculated
        familyId,
      }));
    } catch (error) {
      console.error('Failed to get backups:', error);
      return [];
    }
  }

  static async deleteBackup(backupId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Would call API to delete backup
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Private helper methods
  private static async importFromGoogle(
    familyId: string,
    createdBy: string,
    options?: any
  ): Promise<CalendarEvent[]> {
    if (!GoogleCalendarService.isAuthenticated()) {
      throw new Error('Google Calendar not connected');
    }

    const calendars = await GoogleCalendarService.getCalendars();
    const allEvents: CalendarEvent[] = [];

    for (const calendar of calendars) {
      const googleEvents = await GoogleCalendarService.getEvents(
        calendar.id,
        options?.dateRange?.start,
        options?.dateRange?.end
      );

      for (const googleEvent of googleEvents) {
        const calendarEvent = GoogleCalendarService.convertToCalendarEvent(
          googleEvent,
          familyId,
          createdBy
        );
        allEvents.push({ ...calendarEvent, id: `google_${googleEvent.id}` });
      }
    }

    return allEvents;
  }

  private static async importFromMobile(
    familyId: string,
    createdBy: string,
    options?: any
  ): Promise<CalendarEvent[]> {
    const calendars = await MobileCalendarService.getCalendars();
    const allEvents: CalendarEvent[] = [];

    for (const calendar of calendars) {
      if (calendar.allowsModifications) {
        const events = await MobileCalendarService.importEvents(
          calendar.id,
          familyId,
          createdBy
        );
        allEvents.push(...events);
      }
    }

    return allEvents;
  }

  private static async importFromOutlook(
    familyId: string,
    createdBy: string,
    options?: any
  ): Promise<CalendarEvent[]> {
    // Placeholder for Outlook integration
    // Would implement Microsoft Graph API integration
    throw new Error('Outlook integration not yet implemented');
  }

  private static async importFromICS(
    familyId: string,
    createdBy: string,
    options?: any
  ): Promise<CalendarEvent[]> {
    const ICSService = require('./icsService').ICSService;
    const result = await ICSService.importFromICS(familyId, createdBy);
    
    if (result.success && result.events) {
      return result.events;
    } else {
      throw new Error(result.error || 'ICS import failed');
    }
  }

  private static async exportToGoogle(
    events: CalendarEvent[],
    options?: any
  ): Promise<ExportResult> {
    const result: ExportResult = {
      success: false,
      eventsExported: 0,
      eventsFailed: 0,
      errors: [],
    };

    if (!GoogleCalendarService.isAuthenticated()) {
      result.errors.push('Google Calendar not connected');
      return result;
    }

    for (const event of events) {
      try {
        const googleEvent = GoogleCalendarService.convertFromCalendarEvent(event);
        await GoogleCalendarService.createEvent(googleEvent, options?.calendarId);
        result.eventsExported++;
      } catch (error) {
        result.eventsFailed++;
        result.errors.push(
          `Failed to export "${event.title}": ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        );
      }
    }

    result.success = result.eventsExported > 0;
    return result;
  }

  private static async exportToMobile(
    events: CalendarEvent[],
    options?: any
  ): Promise<ExportResult> {
    const result = await MobileCalendarService.exportEvents(events, options?.calendarId);
    
    return {
      success: result.success > 0,
      eventsExported: result.success,
      eventsFailed: result.failed,
      errors: result.errors,
    };
  }

  private static async exportToOutlook(
    events: CalendarEvent[],
    options?: any
  ): Promise<ExportResult> {
    // Placeholder for Outlook export
    throw new Error('Outlook export not yet implemented');
  }

  private static async checkForDuplicate(event: CalendarEvent): Promise<boolean> {
    // Simple duplicate check based on title, date, and time
    // In a real implementation, this would be more sophisticated
    try {
      const existingEvents = await CalendarApi.getEvents(event.familyId);
      return existingEvents.some(existing => 
        existing.title === event.title &&
        existing.startDate === event.startDate &&
        existing.endDate === event.endDate
      );
    } catch (error) {
      return false;
    }
  }

  private static async checkMobileCalendarPermissions(): Promise<boolean> {
    try {
      return await MobileCalendarService.requestPermissions();
    } catch (error) {
      return false;
    }
  }

  private static async isOutlookAvailable(): Promise<boolean> {
    // Check if Outlook integration is available on this platform
    return false; // Placeholder
  }

  private static async connectOutlook(): Promise<{ success: boolean; error?: string }> {
    // Placeholder for Outlook connection
    return { success: false, error: 'Outlook integration not yet implemented' };
  }

  private static getLastSyncTime(sourceId: string): Date | undefined {
    // Would retrieve from AsyncStorage or similar
    return undefined;
  }

  private static setLastSyncTime(sourceId: string, time: Date): void {
    // Would store in AsyncStorage or similar
  }

  private static clearLastSyncTime(sourceId: string): void {
    // Would clear from AsyncStorage or similar
  }

  private static async storeBackupMetadata(backup: BackupInfo): Promise<void> {
    // Would store backup metadata locally for quick access
  }
}