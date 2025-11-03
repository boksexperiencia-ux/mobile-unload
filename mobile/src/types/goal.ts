// Type aliases for Goal properties
export type GoalCategory = 'financial' | 'finances' | 'health' | 'education' | 'family' | 'personal' | 'household' | 'other';
export type GoalStatus = 'active' | 'completed' | 'paused' | 'cancelled';
export type GoalPriority = 'low' | 'medium' | 'high' | 'critical';
export type GoalScope = 'personal' | 'family' | 'shared';
export type ProgressTrackingType = 'percentage' | 'amount' | 'value' | 'tasks' | 'manual' | 'automatic' | 'hybrid';

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  icon?: string;
  targetAmount?: number;
  currentAmount?: number;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  targetDate: string;
  dueDate: string;
  status: GoalStatus;
  priority: GoalPriority;
  scope?: GoalScope;
  responsibles?: string[];
  rewards?: GoalReward[];
  progress?: {
    percentage: number;
    completedTasks?: number;
    totalTasks?: number;
  };
  subGoals: SubGoal[];
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface GoalReward {
  type: 'xp' | 'points' | 'badge' | 'privilege';
  amount: number;
  label: string;
}

export interface SubGoal {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoalStats {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  completionRate: number;
  averageCompletionTime: number;
  averageProgress: number; // Average progress percentage across all active goals
}

export interface CreateGoalInput {
  title: string;
  description: string;
  category: Goal['category'];
  targetAmount?: number;
  targetValue?: number;
  unit?: string;
  targetDate: string;
  dueDate?: string; // Alias for targetDate for backwards compatibility
  priority: Goal['priority'];
  scope?: Goal['scope'];
  responsibles?: string[]; // User IDs responsible for the goal
  trackingType?: ProgressTrackingType; // How progress should be tracked
  subGoals?: Omit<SubGoal, 'id' | 'completed' | 'completedAt'>[];
}

export interface UpdateGoalInput {
  title?: string;
  description?: string;
  category?: Goal['category'];
  targetAmount?: number;
  currentAmount?: number;
  targetDate?: string;
  status?: Goal['status'];
  priority?: Goal['priority'];
}