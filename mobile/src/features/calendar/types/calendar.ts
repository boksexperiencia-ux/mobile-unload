export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  category: string;
  color?: string;
  familyId: string;
  createdBy: string;
  attendees: string[];
  reminders: Reminder[];
  isRecurring: boolean;
  recurrenceRule?: RecurrenceRule;
  isAllDay?: boolean;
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