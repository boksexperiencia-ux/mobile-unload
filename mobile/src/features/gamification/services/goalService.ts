import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, GoalStats, CreateGoalInput, UpdateGoalInput, SubGoal } from '../../../types/goal';
import type { GoalStatistics } from '../types/goal';

const STORAGE_KEY = 'goals';

// Mock data for development
const MOCK_GOALS: Goal[] = [
  {
    id: 'goal_1',
    title: 'Emergency Fund',
    description: 'Build an emergency fund covering 6 months of expenses',
    category: 'financial',
    icon: '💰',
    targetAmount: 10000,
    currentAmount: 3500,
    targetValue: 10000,
    currentValue: 3500,
    unit: 'USD',
    targetDate: '2024-12-31',
    dueDate: '2024-12-31',
    status: 'active',
    priority: 'high',
    scope: 'family',
    responsibles: ['John Doe', 'Jane Doe'],
    rewards: [
      { type: 'xp', amount: 500, label: 'Emergency Fund Master' },
      { type: 'badge', amount: 1, label: 'Financial Security Badge' },
    ],
    progress: {
      percentage: 35,
      completedTasks: 1,
      totalTasks: 3,
    },
    subGoals: [
      { 
        id: 'sub_1', 
        title: 'Save first $1000', 
        completed: true, 
        completedAt: '2024-01-15', 
        order: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
      },
      { 
        id: 'sub_2', 
        title: 'Reach $5000 milestone', 
        completed: false, 
        order: 2,
        dueDate: '2024-06-30',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      { 
        id: 'sub_3', 
        title: 'Complete full emergency fund', 
        completed: false, 
        order: 3,
        dueDate: '2024-12-31',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    userId: 'user_123',
  },
  {
    id: 'goal_2',
    title: 'Learn Spanish',
    description: 'Achieve conversational fluency in Spanish',
    category: 'education',
    icon: '🇪🇸',
    targetDate: '2024-06-30',
    dueDate: '2024-06-30',
    status: 'active',
    priority: 'medium',
    scope: 'personal',
    responsibles: ['John Doe'],
    rewards: [
      { type: 'xp', amount: 300, label: 'Language Learner' },
    ],
    progress: {
      percentage: 50,
      completedTasks: 1,
      totalTasks: 2,
    },
    subGoals: [
      { 
        id: 'sub_4', 
        title: 'Complete beginner course', 
        completed: true, 
        completedAt: '2024-02-01', 
        order: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-02-01T15:20:00Z',
      },
      { 
        id: 'sub_5', 
        title: 'Practice daily for 30 days', 
        completed: false, 
        order: 2,
        dueDate: '2024-06-30',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-02-01T15:20:00Z',
    userId: 'user_123',
  },
];

const generateId = () => `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const fetchGoals = async (): Promise<{ success: boolean; data?: Goal[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const goals = stored ? JSON.parse(stored) : MOCK_GOALS;
    
    // Save mock data if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_GOALS));
    }
    
    return { success: true, data: goals };
  } catch (error) {
    return { success: false, error: 'Failed to fetch goals' };
  }
};

export const fetchGoalById = async (goalId: string): Promise<{ success: boolean; data?: Goal; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }
    
    const goal = goalsResult.data.find(g => g.id === goalId);
    
    if (!goal) {
      return { success: false, error: 'Goal not found' };
    }
    
    return { success: true, data: goal };
  } catch (error) {
    return { success: false, error: 'Failed to fetch goal' };
  }
};
export const getGoalStats = async (): Promise<{ success: boolean; data?: GoalStatistics; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }

    const goals = goalsResult.data;
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.status === 'completed').length;
    const activeGoals = goals.filter(g => g.status === 'active').length;
    const abandonedGoals = goals.filter(g => g.status === 'cancelled' || g.status === 'paused').length;
    const completionRate = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

    // Calculate average completion time (mock calculation)
    const averageCompletionTime = 45; // days

    const stats: GoalStatistics = {
      totalGoals,
      completedGoals,
      activeGoals,
      abandonedGoals,
      totalXPEarned: 0, // TODO: Calculate from completed goals
      totalTicketsEarned: 0, // TODO: Calculate from completed goals
      completionRate,
      averageCompletionTime,
      streakDays: 0, // TODO: Calculate streak
    };

    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: 'Failed to calculate goal stats' };
  }
};

export const createGoal = async (input: CreateGoalInput): Promise<{ success: boolean; data?: Goal; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }
    
    const goals = goalsResult.data;
    const now = new Date().toISOString();
    const newGoal: Goal = {
      id: generateId(),
      ...input,
      dueDate: input.targetDate,
      currentAmount: input.targetAmount ? 0 : undefined,
      currentValue: input.targetAmount ? 0 : undefined,
      targetValue: input.targetAmount,
      status: 'active',
      progress: {
        percentage: 0,
        completedTasks: 0,
        totalTasks: input.subGoals?.length || 0,
      },
      subGoals: input.subGoals?.map((sub, index) => ({
        id: `sub_${Date.now()}_${index}`,
        ...sub,
        completed: false,
        order: index + 1,
        createdAt: now,
        updatedAt: now,
      })) || [],
      createdAt: now,
      updatedAt: now,
      userId: 'user_123', // In real app, get from auth context
    };
    
    goals.push(newGoal);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    
    return { success: true, data: newGoal };
  } catch (error) {
    return { success: false, error: 'Failed to create goal' };
  }
};
export const updateGoal = async (goalId: string, input: UpdateGoalInput): Promise<{ success: boolean; data?: Goal; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }
    
    const goals = goalsResult.data;
    const goalIndex = goals.findIndex(g => g.id === goalId);
    
    if (goalIndex === -1) {
      return { success: false, error: 'Goal not found' };
    }
    
    goals[goalIndex] = {
      ...goals[goalIndex],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    
    return { success: true, data: goals[goalIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to update goal' };
  }
};

export const addSubGoal = async (goalId: string, subGoal: Omit<SubGoal, 'id'>): Promise<{ success: boolean; data?: Goal; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }
    
    const goals = goalsResult.data;
    const goalIndex = goals.findIndex(g => g.id === goalId);
    
    if (goalIndex === -1) {
      return { success: false, error: 'Goal not found' };
    }
    
    const now = new Date().toISOString();
    const newSubGoal: SubGoal = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...subGoal,
      createdAt: now,
      updatedAt: now,
    };
    
    goals[goalIndex].subGoals.push(newSubGoal);
    goals[goalIndex].updatedAt = new Date().toISOString();
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    
    return { success: true, data: goals[goalIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to add sub-goal' };
  }
};

export const completeSubGoal = async (goalId: string, subGoalId: string, completed: boolean): Promise<{ success: boolean; data?: Goal; error?: string }> => {
  try {
    const goalsResult = await fetchGoals();
    if (!goalsResult.success || !goalsResult.data) {
      return { success: false, error: 'Failed to load goals' };
    }
    
    const goals = goalsResult.data;
    const goalIndex = goals.findIndex(g => g.id === goalId);
    
    if (goalIndex === -1) {
      return { success: false, error: 'Goal not found' };
    }
    
    const subGoalIndex = goals[goalIndex].subGoals.findIndex(sg => sg.id === subGoalId);
    
    if (subGoalIndex === -1) {
      return { success: false, error: 'Sub-goal not found' };
    }
    
    goals[goalIndex].subGoals[subGoalIndex].completed = completed;
    if (completed) {
      goals[goalIndex].subGoals[subGoalIndex].completedAt = new Date().toISOString();
    } else {
      delete goals[goalIndex].subGoals[subGoalIndex].completedAt;
    }
    goals[goalIndex].updatedAt = new Date().toISOString();
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    
    return { success: true, data: goals[goalIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to update sub-goal' };
  }
};