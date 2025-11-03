import { Paths, File } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
// import * as Sharing from 'expo-sharing';
import { CalendarEvent, RecurrenceRule } from '../types/calendar';

export interface ICSEvent {
  uid: string;
  summary: string;
  description?: string;
  location?: string;
  dtstart: string;
  dtend: string;
  rrule?: string;
  categories?: string;
  status?: string;
  created: string;
  lastModified: string;
}

export class ICSService {
  private static readonly ICS_VERSION = '2.0';
  private static readonly PRODID = '-//NestQuest//Family Calendar//EN';

  // Export to ICS format
  static async exportToICS(
    events: CalendarEvent[],
    calendarName: string = 'NestQuest Family Calendar'
  ): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      const icsContent = this.generateICSContent(events, calendarName);
      const fileName = `${calendarName.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.ics`;

      const documentDirectory = Paths.document.uri + '/';
      if (!documentDirectory) {
        return { success: false, error: 'Document directory not available' };
      }

      const file = new File(documentDirectory + fileName);
      file.create();
      file.write(icsContent);

      // Share the file (would use expo-sharing in production)
      // if (await Sharing.isAvailableAsync()) {
      //   await Sharing.shareAsync(file.uri, {
      //     mimeType: 'text/calendar',
      //     dialogTitle: 'Export Calendar',
      //   });
      // }

      return { success: true, filePath: file.uri };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Import from ICS format
  static async importFromICS(
    familyId: string,
    createdBy: string
  ): Promise<{ success: boolean; events?: CalendarEvent[]; error?: string }> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/calendar',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return { success: false, error: 'Import cancelled' };
      }

      const file = new File(result.assets[0].uri);
      const fileContent = await file.text();
      const events = this.parseICSContent(fileContent, familyId, createdBy);

      return { success: true, events };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import ICS file',
      };
    }
  }

  // Generate ICS content from events
  private static generateICSContent(events: CalendarEvent[], calendarName: string): string {
    const lines: string[] = [];
    
    // Calendar header
    lines.push('BEGIN:VCALENDAR');
    lines.push(`VERSION:${this.ICS_VERSION}`);
    lines.push(`PRODID:${this.PRODID}`);
    lines.push(`X-WR-CALNAME:${calendarName}`);
    lines.push('CALSCALE:GREGORIAN');
    lines.push('METHOD:PUBLISH');

    // Add events
    for (const event of events) {
      lines.push(...this.generateEventLines(event));
    }

    // Calendar footer
    lines.push('END:VCALENDAR');

    return lines.join('\r\n');
  }

  // Generate ICS lines for a single event
  private static generateEventLines(event: CalendarEvent): string[] {
    const lines: string[] = [];
    
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${event.id}@nestquest.app`);
    lines.push(`SUMMARY:${this.escapeText(event.title)}`);
    
    if (event.description) {
      lines.push(`DESCRIPTION:${this.escapeText(event.description)}`);
    }
    
    if (event.location) {
      lines.push(`LOCATION:${this.escapeText(event.location)}`);
    }

    // Date/time formatting
    if (event.isAllDay) {
      lines.push(`DTSTART;VALUE=DATE:${this.formatDateOnly(event.startDate)}`);
      lines.push(`DTEND;VALUE=DATE:${this.formatDateOnly(event.endDate)}`);
    } else {
      lines.push(`DTSTART:${this.formatDateTime(event.startDate)}`);
      lines.push(`DTEND:${this.formatDateTime(event.endDate)}`);
    }

    // Recurrence rule
    if (event.isRecurring && event.recurrenceRule) {
      const rrule = this.generateRRule(event.recurrenceRule);
      if (rrule) {
        lines.push(`RRULE:${rrule}`);
      }
    }

    // Categories
    if (event.category) {
      lines.push(`CATEGORIES:${event.category}`);
    }

    // Status
    lines.push('STATUS:CONFIRMED');

    // Timestamps
    const now = this.formatDateTime(new Date().toISOString());
    lines.push(`CREATED:${now}`);
    lines.push(`LAST-MODIFIED:${now}`);
    lines.push(`DTSTAMP:${now}`);

    lines.push('END:VEVENT');

    return lines;
  }

  // Parse ICS content into events
  private static parseICSContent(
    icsContent: string,
    familyId: string,
    createdBy: string
  ): CalendarEvent[] {
    const events: CalendarEvent[] = [];
    const lines = icsContent.split(/\r?\n/);
    
    let currentEvent: Partial<CalendarEvent> | null = null;
    let inEvent = false;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      
      // Handle line folding (lines starting with space or tab)
      while (i + 1 < lines.length && /^[ \t]/.test(lines[i + 1])) {
        i++;
        line += lines[i].substring(1);
      }

      if (line === 'BEGIN:VEVENT') {
        inEvent = true;
        currentEvent = {
          familyId,
          createdBy,
          attendees: [],
          reminders: [],
          isRecurring: false,
          category: 'Personal',
        };
      } else if (line === 'END:VEVENT' && inEvent && currentEvent) {
        // Validate and add event
        if (currentEvent.title && currentEvent.startDate && currentEvent.endDate) {
          events.push(currentEvent as CalendarEvent);
        }
        currentEvent = null;
        inEvent = false;
      } else if (inEvent && currentEvent) {
        this.parseEventProperty(line, currentEvent);
      }
    }

    return events;
  }

  // Parse individual event property
  private static parseEventProperty(line: string, event: Partial<CalendarEvent>): void {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) return;

    const property = line.substring(0, colonIndex);
    const value = line.substring(colonIndex + 1);

    // Handle property parameters (e.g., DTSTART;VALUE=DATE)
    const [propName, ...params] = property.split(';');
    const paramMap = new Map<string, string>();
    
    for (const param of params) {
      const [key, val] = param.split('=');
      if (key && val) {
        paramMap.set(key.toUpperCase(), val);
      }
    }

    switch (propName.toUpperCase()) {
      case 'UID':
        event.id = value.split('@')[0]; // Remove domain part
        break;
      case 'SUMMARY':
        event.title = this.unescapeText(value);
        break;
      case 'DESCRIPTION':
        event.description = this.unescapeText(value);
        break;
      case 'LOCATION':
        event.location = this.unescapeText(value);
        break;
      case 'DTSTART':
        if (paramMap.get('VALUE') === 'DATE') {
          event.startDate = this.parseDateOnly(value);
          event.isAllDay = true;
        } else {
          event.startDate = this.parseDateTime(value);
        }
        break;
      case 'DTEND':
        if (paramMap.get('VALUE') === 'DATE') {
          event.endDate = this.parseDateOnly(value);
          event.isAllDay = true;
        } else {
          event.endDate = this.parseDateTime(value);
        }
        break;
      case 'RRULE':
        event.isRecurring = true;
        event.recurrenceRule = this.parseRRule(value);
        break;
      case 'CATEGORIES':
        event.category = value;
        break;
    }
  }

  // Format date-time for ICS
  private static formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  // Format date only for ICS
  private static formatDateOnly(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().substring(0, 10).replace(/-/g, '');
  }

  // Parse ICS date-time
  private static parseDateTime(icsDateTime: string): string {
    // ICS format: 20231225T120000Z
    const year = icsDateTime.substring(0, 4);
    const month = icsDateTime.substring(4, 6);
    const day = icsDateTime.substring(6, 8);
    const hour = icsDateTime.substring(9, 11);
    const minute = icsDateTime.substring(11, 13);
    const second = icsDateTime.substring(13, 15);
    
    return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`).toISOString();
  }

  // Parse ICS date only
  private static parseDateOnly(icsDate: string): string {
    // ICS format: 20231225
    const year = icsDate.substring(0, 4);
    const month = icsDate.substring(4, 6);
    const day = icsDate.substring(6, 8);
    
    return new Date(`${year}-${month}-${day}T00:00:00Z`).toISOString();
  }

  // Generate RRULE from RecurrenceRule
  private static generateRRule(rule: RecurrenceRule): string {
    const parts: string[] = [];
    
    parts.push(`FREQ=${rule.frequency.toUpperCase()}`);
    
    if (rule.interval > 1) {
      parts.push(`INTERVAL=${rule.interval}`);
    }
    
    if (rule.count) {
      parts.push(`COUNT=${rule.count}`);
    } else if (rule.endDate) {
      parts.push(`UNTIL=${this.formatDateTime(rule.endDate)}`);
    }
    
    if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
      const days = rule.daysOfWeek.map(day => {
        const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
        return dayNames[day];
      }).join(',');
      parts.push(`BYDAY=${days}`);
    }
    
    if (rule.dayOfMonth) {
      parts.push(`BYMONTHDAY=${rule.dayOfMonth}`);
    }
    
    return parts.join(';');
  }

  // Parse RRULE into RecurrenceRule
  private static parseRRule(rrule: string): RecurrenceRule {
    const rule: Partial<RecurrenceRule> = {};
    const parts = rrule.split(';');
    
    for (const part of parts) {
      const [key, value] = part.split('=');
      
      switch (key.toUpperCase()) {
        case 'FREQ':
          rule.frequency = value.toLowerCase() as 'daily' | 'weekly' | 'monthly' | 'yearly';
          break;
        case 'INTERVAL':
          rule.interval = parseInt(value, 10);
          break;
        case 'COUNT':
          rule.count = parseInt(value, 10);
          break;
        case 'UNTIL':
          rule.endDate = this.parseDateTime(value);
          break;
        case 'BYDAY':
          const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
          rule.daysOfWeek = value.split(',').map(day => dayNames.indexOf(day)).filter(day => day !== -1);
          break;
        case 'BYMONTHDAY':
          rule.dayOfMonth = parseInt(value, 10);
          break;
      }
    }
    
    return {
      frequency: rule.frequency || 'weekly',
      interval: rule.interval || 1,
      endDate: rule.endDate,
      count: rule.count,
      daysOfWeek: rule.daysOfWeek,
      dayOfMonth: rule.dayOfMonth,
    };
  }

  // Escape text for ICS format
  private static escapeText(text: string): string {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '');
  }

  // Unescape text from ICS format
  private static unescapeText(text: string): string {
    return text
      .replace(/\\n/g, '\n')
      .replace(/\\,/g, ',')
      .replace(/\\;/g, ';')
      .replace(/\\\\/g, '\\');
  }
}