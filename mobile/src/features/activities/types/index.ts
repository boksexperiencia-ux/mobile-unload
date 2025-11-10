/**
 * Activities Feature Types
 * Types for family activities, birthdays, traditions, and events
 */

// Base activity type
export interface Activity {
  id: string;
  title: string;
  description: string;
  category: 'birthday' | 'tradition' | 'travel' | 'event' | 'other';
  date: string;
  endDate?: string;
  participants: string[]; // Array of family member IDs
  recurring?: boolean;
  recurrencePattern?: RecurrencePattern;
  location?: string;
  notes?: string;
  reminders?: ActivityReminder[];
  photos?: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// Birthday tracking
export interface Birthday {
  id: string;
  familyMemberId: string;
  name: string;
  date: string; // ISO date string (MM-DD format for recurring)
  age?: number;
  reminder: boolean;
  reminderDays?: number; // Days before to remind
  notes?: string;
  celebrationPlanned?: boolean;
  celebrationDetails?: string;
}

// Family traditions
export interface Tradition {
  id: string;
  name: string;
  description: string;
  frequency: 'yearly' | 'monthly' | 'weekly' | 'custom';
  customFrequency?: string;
  nextDate: string;
  lastCelebrated?: string;
  participants: string[];
  photos?: string[];
  notes?: string;
  isActive: boolean;
}

// Travel planning
export interface TravelPlan {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  participants: string[];
  budget?: number;
  budgetSpent?: number;
  accommodation?: string;
  transportation?: string;
  activities: string[];
  packing: PackingItem[];
  documents: TravelDocument[];
  notes?: string;
  status: 'planning' | 'booked' | 'in_progress' | 'completed' | 'cancelled';
}

export interface PackingItem {
  id: string;
  item: string;
  packed: boolean;
  assignedTo?: string;
}

export interface TravelDocument {
  id: string;
  type: 'passport' | 'visa' | 'ticket' | 'reservation' | 'insurance' | 'other';
  name: string;
  expiryDate?: string;
  documentUrl?: string;
}

// Recurrence pattern
export interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number; // Every N days/weeks/months/years
  daysOfWeek?: number[]; // For weekly: 0=Sunday, 6=Saturday
  dayOfMonth?: number; // For monthly
  endDate?: string;
  occurrences?: number; // End after N occurrences
}

// Activity reminders
export interface ActivityReminder {
  id: string;
  activityId: string;
  timing: 'on_date' | 'before';
  minutesBefore?: number;
  notified: boolean;
  notificationId?: string;
}

// Activity filters
export interface ActivityFilters {
  category?: Activity['category'];
  participants?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
  recurring?: boolean;
}

// Statistics
export interface ActivitiesStats {
  totalActivities: number;
  upcomingActivities: number;
  activitiesThisMonth: number;
  upcomingBirthdays: number;
  activeTraditions: number;
  activeTravelPlans: number;
}
