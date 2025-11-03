export interface Goal {
  id: string;
  title: string;
  description: string;
  category: 'financial' | 'health' | 'education' | 'family' | 'personal';
  icon?: string;
  targetAmount?: number;
  currentAmount?: number;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  targetDate: string;
  dueDate: string;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  scope?: 'personal' | 'family' | 'shared';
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
}

export interface CreateGoalInput {
  title: string;
  description: string;
  category: Goal['category'];
  targetAmount?: number;
  targetDate: string;
  priority: Goal['priority'];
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