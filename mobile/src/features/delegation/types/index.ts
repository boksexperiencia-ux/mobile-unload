export interface DelegatedTask {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'declined' | 'overdue';
  delegatedBy: string;
  delegatedTo: string;
  assignedTo: string[]; // Support for multiple assignees
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  dueDate?: string;
  dueTime?: string;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  progress: TaskProgress;
  isRecurring: boolean;
  recurrencePattern?: RecurrencePattern;
  followUpReminders: FollowUpReminder[];
  delegationTemplate?: string; // Reference to template ID
  familyId: string;
  notes?: string;
  attachments?: string[];
  feedback?: TaskFeedback;
  mentalLoadReduction?: number; // How much this reduces mental load when delegated
}

export interface TaskProgress {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  completedBy: { [stepId: string]: string };
  startedAt?: string;
  lastUpdatedAt?: string;
  percentComplete: number;
}

export interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  interval: number;
  daysOfWeek?: number[]; // 0-6, Sunday-Saturday
  dayOfMonth?: number;
  endDate?: string;
  occurrences?: number;
}

export interface FollowUpReminder {
  id: string;
  scheduledFor: string;
  type: 'gentle' | 'standard' | 'urgent';
  message?: string;
  sent: boolean;
  sentAt?: string;
  acknowledged?: boolean;
}

export interface DelegationTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultPriority: 'low' | 'medium' | 'high';
  estimatedTime: number;
  steps?: string[];
  defaultAssignee?: string;
  isRecurring: boolean;
  recurrencePattern?: RecurrencePattern;
  mentalLoadReduction?: number;
  createdBy: string;
  isShared: boolean; // Available to all family members
  usageCount: number;
}

export interface TaskFeedback {
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  difficulty?: 'easier' | 'as_expected' | 'harder';
  timeAccuracy?: 'overestimated' | 'accurate' | 'underestimated';
  wouldDelegateAgain?: boolean;
  providedBy: string;
  providedAt: string;
}

export interface DelegationStats {
  totalDelegated: number;
  totalCompleted: number;
  averageCompletionTime: number;
  acceptanceRate: number;
  onTimeCompletionRate: number;
  topDelegates: { userId: string; count: number; rating: number }[];
  topCategories: { category: string; count: number }[];
  mentalLoadReduced: number;
  timeReclaimed: number; // Total time saved in minutes
}

export interface DelegationPreferences {
  autoAccept: boolean;
  autoAcceptFrom: string[]; // User IDs
  preferredCategories: string[];
  maxTasksPerDay: number;
  availableHours: {
    [day: string]: { start: string; end: string };
  };
  notificationPreferences: {
    newTask: boolean;
    reminder: boolean;
    overdue: boolean;
    feedback: boolean;
  };
}

// Legacy Mission types converted to Delegation context
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  requirements: AchievementRequirement[];
  reward: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

export interface AchievementRequirement {
  type: 'tasks_completed' | 'tasks_delegated' | 'streak_days' | 'category_mastery' | 'mental_load_reduced';
  target: number;
  category?: string;
}

export interface DelegationState {
  tasks: DelegatedTask[];
  templates: DelegationTemplate[];
  achievements: Achievement[];
  categories: string[];
  preferences: DelegationPreferences;
  stats: DelegationStats;
  filters: {
    priority: string[];
    category: string[];
    status: string[];
    assignee: string[];
  };
  sortBy: 'created' | 'priority' | 'dueDate' | 'status';
  sortOrder: 'asc' | 'desc';
  isLoading: boolean;
  error: string | null;
}

// Migration helper type to map old Mission to new DelegatedTask
export interface MissionToDelegationMigration {
  missionId: string;
  delegatedTaskId: string;
  migratedAt: string;
}