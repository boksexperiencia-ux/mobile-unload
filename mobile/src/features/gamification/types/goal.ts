export type GoalType = 'budget' | 'health' | 'task' | 'custom' | 'savings' | 'fitness' | 'learning';

export type GoalStatus = 'active' | 'completed' | 'paused' | 'abandoned';

export type GoalFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'one-time';

export interface Goal {
  id: string;
  userId: string;
  familyId?: string;
  type: GoalType;
  title: string;
  description?: string;
  status: GoalStatus;
  frequency: GoalFrequency;

  // Target values
  targetValue: number;
  currentValue: number;
  unit?: string; // e.g., 'tasks', 'minutes', 'dollars'

  // Dates
  startDate: string; // ISO timestamp
  endDate?: string; // ISO timestamp
  completedAt?: string; // ISO timestamp

  // Progress tracking
  progress: number; // 0-100
  milestones?: GoalMilestone[];

  // Rewards
  xpReward: number;
  ticketsReward: number;
  badgeId?: string;

  // Metadata
  tags?: string[];
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  isPublic?: boolean; // Visible to family members

  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  targetValue: number;
  completed: boolean;
  completedAt?: string;
  xpReward?: number;
  ticketsReward?: number;
}

export interface GoalProgress {
  goalId: string;
  date: string; // ISO timestamp
  value: number;
  notes?: string;
}

export interface GoalTemplate {
  id: string;
  type: GoalType;
  title: string;
  description: string;
  suggestedTargetValue: number;
  suggestedDuration: number; // in days
  unit: string;
  xpReward: number;
  ticketsReward: number;
  tags: string[];
}

export interface CreateGoalRequest {
  type: GoalType;
  title: string;
  description?: string;
  frequency: GoalFrequency;
  targetValue: number;
  unit?: string;
  startDate?: string;
  endDate?: string;
  milestones?: Omit<GoalMilestone, 'id' | 'goalId' | 'completed' | 'completedAt'>[];
  tags?: string[];
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  isPublic?: boolean;
}

export interface UpdateGoalRequest {
  title?: string;
  description?: string;
  status?: GoalStatus;
  targetValue?: number;
  currentValue?: number;
  endDate?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  isPublic?: boolean;
}

export interface GoalStatistics {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  abandonedGoals: number;
  totalXPEarned: number;
  totalTicketsEarned: number;
  averageCompletionTime: number; // in days
  completionRate: number; // percentage
  streakDays: number;
}
