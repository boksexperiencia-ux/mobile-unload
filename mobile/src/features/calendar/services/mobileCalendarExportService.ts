import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getEvents } from './calendarService';

export type ExportFormat = 'ics' | 'csv' | 'json';

export const exportCalendarMobile = async (format: ExportFormat): Promise<{ success: boolean; data?: string; error?: string }> => {
  try {
    const eventsResult = await getEvents();
    if (!eventsResult.success || !eventsResult.data) {
      return { success: false, error: 'Failed to load calendar events' };
    }
    
    const events = eventsResult.data;
    let exportContent = '';
    let fileName = '';
    let mimeType = '';
    
    switch (format) {
      case 'ics':
        exportContent = generateICSContent(events);
        fileName = `calendar_export_${new Date().toISOString().split('T')[0]}.ics`;
        mimeType = 'text/calendar';
        break;
        
      case 'csv':
        exportContent = generateCSVContent(events);
        fileName = `calendar_export_${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
        break;
        
      case 'json':
        exportContent = JSON.stringify(events, null, 2);
        fileName = `calendar_export_${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
        break;
        
      default:
        return { success: false, error: 'Unsupported export format' };
    }
    
    // Write to file
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, exportContent);
    
    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle: 'Export Calendar',
      });
    }
    
    return { success: true, data: fileUri };
  } catch (error) {
    return { success: false, error: 'Failed to export calendar' };
  }
};const gen
erateICSContent = (events: any[]): string => {
  let ics = 'BEGIN:VCALENDAR\r\n';
  ics += 'VERSION:2.0\r\n';
  ics += 'PRODID:-//Family App//Calendar Export//EN\r\n';
  
  events.forEach(event => {
    ics += 'BEGIN:VEVENT\r\n';
    ics += `UID:${event.id}@familyapp.com\r\n`;
    ics += `DTSTART:${formatDateForICS(event.startDate)}\r\n`;
    ics += `DTEND:${formatDateForICS(event.endDate)}\r\n`;
    ics += `SUMMARY:${event.title}\r\n`;
    if (event.description) {
      ics += `DESCRIPTION:${event.description}\r\n`;
    }
    if (event.location) {
      ics += `LOCATION:${event.location}\r\n`;
    }
    ics += `CREATED:${formatDateForICS(event.createdAt)}\r\n`;
    ics += `LAST-MODIFIED:${formatDateForICS(event.updatedAt)}\r\n`;
    ics += 'END:VEVENT\r\n';
  });
  
  ics += 'END:VCALENDAR\r\n';
  return ics;
};

const generateCSVContent = (events: any[]): string => {
  const headers = ['Title', 'Description', 'Start Date', 'End Date', 'All Day', 'Location'];
  let csv = headers.join(',') + '\n';
  
  events.forEach(event => {
    const row = [
      `"${event.title}"`,
      `"${event.description || ''}"`,
      `"${event.startDate}"`,
      `"${event.endDate}"`,
      `"${event.allDay}"`,
      `"${event.location || ''}"`,
    ];
    csv += row.join(',') + '\n';
  });
  
  return csv;
};

const formatDateForICS = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};