export type BriefingVariant = 'morning' | 'evening';

export interface BriefingSettings {
  enabled: boolean;
  deliveryTime: string; // ISO time string (e.g., "07:00:00")
  eveningDeliveryTime?: string; // Optional evening briefing time
  deliveryMethod: 'notification' | 'email' | 'both';
  includeSections: {
    todaysTasks: boolean;
    upcomingEvents: boolean;
    mentalLoadSummary: boolean;
    delegatedTasks: boolean;
    mealPlan: boolean;
    budgetUpdate: boolean;
    familyUpdates: boolean;
    weatherInfo: boolean;
    healthReminders: boolean;
  };
  weekendSchedule: boolean;
  language: 'en' | 'es' | 'fr';
  briefingLength: 'short' | 'medium' | 'detailed';
  enableMorningBriefing: boolean;
  enableEveningBriefing: boolean;
}

export interface BriefingContent {
  id: string;
  userId: string;
  familyId: string;
  variant: BriefingVariant;
  generatedAt: string;
  scheduledFor: string;
  sections: BriefingSection[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  readStatus: boolean;
  deliveryStatus: 'pending' | 'delivered' | 'failed';
  estimatedReadTime: number; // in minutes
}

export interface BriefingSection {
  id: string;
  type: keyof BriefingSettings['includeSections'];
  title: string;
  content: string;
  items?: BriefingItem[];
  priority: number;
  actionRequired?: boolean;
  insights?: string[];
  stats?: Record<string, any>;
}

export interface BriefingItem {
  id: string;
  text: string;
  time?: string;
  assignedTo?: string;
  assignedFrom?: string;
  completed?: boolean;
  urgent?: boolean;
  link?: string;
  category?: string;
  location?: string;
  attendees?: string[];
  status?: string;
  dueDate?: string;
  prepTime?: number;
  servings?: number;
  member?: string;
  metric?: number;
  priorityScore?: number;
}

export interface BriefingTemplate {
  id: string;
  name: string;
  description: string;
  settings: Partial<BriefingSettings>;
  isDefault?: boolean;
}

export interface BriefingHistoryFilter {
  startDate?: string;
  endDate?: string;
  variant?: BriefingVariant;
  priority?: BriefingContent['priority'];
  readStatus?: boolean;
  searchTerm?: string;
}