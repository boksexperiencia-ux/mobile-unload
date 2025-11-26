export type EventType = 'event' | 'task' | 'reminder' | 'birthday' | 'appointment' | 'meeting' | 'medical' | 'medication' | 'activity' | 'school' | 'family' | 'work' | 'other';

// Mental Load Types
export type LoadIntensity = 'low' | 'moderate' | 'high' | 'overwhelming';

export interface MentalLoadMetrics {
  intensity: LoadIntensity;
  score: number; // 0-100
  factors: {
    complexity: number; // 0-10
    urgency: number; // 0-10
    emotionalWeight: number; // 0-10
    timeRequired: number; // in minutes
    decisionCount: number; // number of decisions required
  };
  category?: string; // links to mental load category
  isDelegatable?: boolean;
  isAutomatable?: boolean;
}

export interface DailyLoadMetrics {
  date: string;
  totalScore: number; // 0-100
  intensity: LoadIntensity;
  eventCount: number;
  breakdown: {
    tasks: number;
    appointments: number;
    reminders: number;
    decisions: number;
    preventions: number;
  };
  peakHours: number[]; // hours with highest load (0-23)
  categories: Record<string, number>; // category -> load score
}

export interface WeeklyLoadMetrics {
  startDate: string;
  endDate: string;
  averageScore: number;
  dailyMetrics: DailyLoadMetrics[];
  distribution: Record<string, number>; // day of week -> score
  trends: {
    direction: 'increasing' | 'stable' | 'decreasing';
    changePercent: number;
  };
}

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

  // Mental load properties
  mentalLoad?: MentalLoadMetrics;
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

// Mental Load Intensity Colors for heat map
export const LOAD_INTENSITY_COLORS: Record<LoadIntensity, string> = {
  low: '#10B981', // Green - manageable
  moderate: '#F59E0B', // Amber - attention needed
  high: '#F97316', // Orange - high load
  overwhelming: '#EF4444', // Red - critical
};

// Load score thresholds
export const LOAD_THRESHOLDS = {
  low: 25,
  moderate: 50,
  high: 75,
  overwhelming: 100,
};

// Get intensity from score
export const getLoadIntensity = (score: number): LoadIntensity => {
  if (score <= LOAD_THRESHOLDS.low) return 'low';
  if (score <= LOAD_THRESHOLDS.moderate) return 'moderate';
  if (score <= LOAD_THRESHOLDS.high) return 'high';
  return 'overwhelming';
};