export type EventType = 'event' | 'task' | 'reminder' | 'birthday' | 'appointment' | 'meeting' | 'medical' | 'medication' | 'activity' | 'school' | 'family' | 'work' | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  type?: EventType; // Optional event type
  startDate: string;
  endDate: string;
  startDateTime?: string; // Alias for startDate (for compatibility)
  endDateTime?: string; // Alias for endDate (for compatibility)
  location?: string;
  category: string;
  color?: string;
  familyId: string;
  createdBy: string;
  attendees: string[];
  reminders: Reminder[];
  notifications?: number[]; // Alias for reminders (minutes before)
  recurrence?: RecurrenceRule; // Alias for recurrenceRule
  isRecurring: boolean;
  recurrenceRule?: RecurrenceRule;
  isAllDay?: boolean;
  allDay?: boolean; // Alias for isAllDay (for compatibility)
  userId?: string; // Optional user ID for some use cases
  createdAt?: string; // Creation timestamp
}

export interface Reminder {
  id: string;
  eventId: string;
  type: 'notification' | 'email' | 'sms';
  minutesBefore: number;
  isActive: boolean;
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: string;
  count?: number;
  daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, etc.
  dayOfMonth?: number; // For monthly recurrence
  weekOfMonth?: number; // For monthly recurrence (1st, 2nd, 3rd, 4th, last)
}

export interface CalendarViewProps {
  events: CalendarEvent[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
  onEventCreate: (date: Date) => void;
}

export interface EventFilters {
  categories: string[];
  familyMembers: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export type CalendarViewMode = 'month' | 'week' | 'day';

export interface CalendarNavigationGesture {
  direction: 'left' | 'right' | 'up' | 'down';
  velocity: number;
}

// Export Format for calendar export functionality
export type ExportFormat = 'pdf' | 'icalendar' | 'csv' | 'json' | 'whatsapp' | 'files' | 'share';

// Default colors for different event types
export const DEFAULT_EVENT_COLORS: Record<EventType, string> = {
  event: '#3B82F6', // Blue
  task: '#10B981', // Green
  reminder: '#F59E0B', // Amber
  birthday: '#EC4899', // Pink
  appointment: '#8B5CF6', // Purple
  meeting: '#6366F1', // Indigo
  medical: '#EF4444', // Red
  medication: '#F97316', // Orange
  activity: '#14B8A6', // Teal
  school: '#3B82F6', // Blue
  family: '#EC4899', // Pink
  work: '#6366F1', // Indigo
  other: '#6B7280', // Gray
};