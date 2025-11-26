import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import {
  DelegatedTask,
  DelegationTemplate,
  Achievement,
  DelegationState,
  TaskProgress,
  FollowUpReminder,
  DelegationPreferences,
  DelegationStats,
  TaskFeedback
} from '../types';

// Re-export types for convenience
export type {
  DelegatedTask,
  DelegationTemplate,
  Achievement,
  DelegationState,
  TaskProgress,
  FollowUpReminder,
  DelegationPreferences,
  DelegationStats
};

const defaultPreferences: DelegationPreferences = {
  autoAccept: false,
  autoAcceptFrom: [],
  preferredCategories: [],
  maxTasksPerDay: 10,
  availableHours: {
    monday: { start: '09:00', end: '17:00' },
    tuesday: { start: '09:00', end: '17:00' },
    wednesday: { start: '09:00', end: '17:00' },
    thursday: { start: '09:00', end: '17:00' },
    friday: { start: '09:00', end: '17:00' },
    saturday: { start: '10:00', end: '14:00' },
    sunday: { start: '10:00', end: '14:00' },
  },
  notificationPreferences: {
    newTask: true,
    reminder: true,
    overdue: true,
    feedback: false,
  },
};

const defaultStats: DelegationStats = {
  totalDelegated: 0,
  totalCompleted: 0,
  averageCompletionTime: 0,
  acceptanceRate: 0,
  onTimeCompletionRate: 0,
  topDelegates: [],
  topCategories: [],
  mentalLoadReduced: 0,
  timeReclaimed: 0,
};

const defaultTemplates: DelegationTemplate[] = [
  {
    id: 'grocery-shopping',
    name: 'Grocery Shopping',
    description: 'Weekly grocery shopping trip',
    category: 'Household',
    defaultTitle: 'Get groceries for the week',
    defaultDescription: 'Shop for weekly groceries based on meal plan',
    defaultPriority: 'medium',
    estimatedTime: 60,
    steps: ['Check meal plan', 'Make shopping list', 'Go to store', 'Put away groceries'],
    isRecurring: true,
    recurrencePattern: {
      type: 'weekly',
      interval: 1,
      daysOfWeek: [6], // Saturday
    },
    mentalLoadReduction: 15,
    createdBy: 'system',
    isShared: true,
    usageCount: 0,
  },
  {
    id: 'school-pickup',
    name: 'School Pickup',
    description: 'Pick up kids from school',
    category: 'Childcare',
    defaultTitle: 'School pickup',
    defaultDescription: 'Pick up the kids from school',
    defaultPriority: 'high',
    estimatedTime: 30,
    steps: ['Leave on time', 'Drive to school', 'Pick up kids', 'Drive home'],
    isRecurring: true,
    recurrencePattern: {
      type: 'weekly',
      interval: 1,
      daysOfWeek: [1, 2, 3, 4, 5], // Weekdays
    },
    mentalLoadReduction: 20,
    createdBy: 'system',
    isShared: true,
    usageCount: 0,
  },
  {
    id: 'meal-prep',
    name: 'Meal Preparation',
    description: 'Prepare dinner for the family',
    category: 'Meals',
    defaultTitle: 'Prepare dinner',
    defaultDescription: 'Cook dinner according to meal plan',
    defaultPriority: 'medium',
    estimatedTime: 45,
    steps: ['Check recipe', 'Prep ingredients', 'Cook meal', 'Set table', 'Clean up'],
    isRecurring: true,
    recurrencePattern: {
      type: 'daily',
      interval: 1,
    },
    mentalLoadReduction: 25,
    createdBy: 'system',
    isShared: true,
    usageCount: 0,
  },
  {
    id: 'laundry',
    name: 'Laundry',
    description: 'Complete laundry cycle',
    category: 'Household',
    defaultTitle: 'Do laundry',
    defaultDescription: 'Wash, dry, and fold laundry',
    defaultPriority: 'low',
    estimatedTime: 90,
    steps: ['Sort clothes', 'Start wash', 'Move to dryer', 'Fold clothes', 'Put away'],
    isRecurring: true,
    recurrencePattern: {
      type: 'weekly',
      interval: 1,
      daysOfWeek: [0, 3], // Sunday and Wednesday
    },
    mentalLoadReduction: 10,
    createdBy: 'system',
    isShared: true,
    usageCount: 0,
  },
];

const initialState: DelegationState = {
  tasks: [],
  templates: defaultTemplates,
  achievements: [],
  categories: [
    'Household',
    'Childcare',
    'Education',
    'Health',
    'Meals',
    'Finance',
    'Social',
    'Outdoor',
    'Technology',
    'Planning',
    'Other',
  ],
  preferences: defaultPreferences,
  stats: defaultStats,
  filters: {
    priority: [],
    category: [],
    status: [],
    assignee: [],
  },
  sortBy: 'created',
  sortOrder: 'desc',
  isLoading: false,
  error: null,
};

// Helper function to migrate missions data to delegated tasks
const migrateMissionToTask = (mission: any): DelegatedTask => {
  return {
    id: mission.id,
    title: mission.title,
    description: mission.description,
    priority: mission.difficulty === 'hard' ? 'high' : mission.difficulty === 'medium' ? 'medium' : 'low',
    category: mission.category,
    status: mission.status === 'completed' ? 'completed' :
            mission.status === 'in_progress' ? 'in_progress' :
            mission.status === 'expired' ? 'overdue' : 'pending',
    delegatedBy: mission.createdBy,
    delegatedTo: mission.assignedTo?.[0] || '',
    assignedTo: mission.assignedTo || [],
    createdAt: mission.createdAt,
    dueDate: mission.dueDate,
    progress: {
      ...mission.progress,
      percentComplete: mission.progress.totalSteps > 0
        ? (mission.progress.currentStep / mission.progress.totalSteps) * 100
        : 0,
    },
    isRecurring: false,
    followUpReminders: [],
    familyId: mission.familyId,
    mentalLoadReduction: mission.reward?.xp ? Math.floor(mission.reward.xp / 10) : 5,
  };
};

// Async thunks
export const fetchDelegatedTasks = createAsyncThunk(
  'delegation/fetchTasks',
  async (familyId: string) => {
    // In production, this would call an API
    // For now, return empty array or migrated data
    return [] as DelegatedTask[];
  }
);

export const createDelegatedTask = createAsyncThunk(
  'delegation/createTask',
  async ({ task }: { task: Omit<DelegatedTask, 'id' | 'createdAt'> }) => {
    const newTask: DelegatedTask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    return newTask;
  }
);

export const createTaskFromTemplate = createAsyncThunk(
  'delegation/createFromTemplate',
  async ({ templateId, assignedTo, dueDate }: { templateId: string; assignedTo: string; dueDate?: string }) => {
    // This would normally call an API
    const template = initialState.templates.find(t => t.id === templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    const newTask: DelegatedTask = {
      id: `task-${Date.now()}`,
      title: template.defaultTitle,
      description: template.defaultDescription,
      priority: template.defaultPriority,
      category: template.category,
      status: 'pending',
      delegatedBy: 'current-user', // Would get from auth state
      delegatedTo: assignedTo,
      assignedTo: [assignedTo],
      createdAt: new Date().toISOString(),
      dueDate,
      estimatedTime: template.estimatedTime,
      progress: {
        currentStep: 0,
        totalSteps: template.steps?.length || 1,
        completedSteps: [],
        completedBy: {},
        percentComplete: 0,
      },
      isRecurring: template.isRecurring,
      recurrencePattern: template.recurrencePattern,
      followUpReminders: [],
      delegationTemplate: template.id,
      familyId: 'current-family', // Would get from auth state
      mentalLoadReduction: template.mentalLoadReduction,
    };

    return newTask;
  }
);

export const acceptTask = createAsyncThunk(
  'delegation/acceptTask',
  async ({ taskId, userId }: { taskId: string; userId: string }) => {
    return {
      taskId,
      acceptedAt: new Date().toISOString(),
      status: 'accepted' as const,
    };
  }
);

export const updateTaskStatus = createAsyncThunk(
  'delegation/updateTaskStatus',
  async ({ taskId, status }: { taskId: string; status: DelegatedTask['status'] }) => {
    return { taskId, status, updatedAt: new Date().toISOString() };
  }
);

export const completeTask = createAsyncThunk(
  'delegation/completeTask',
  async ({ taskId, userId, actualTime }: { taskId: string; userId: string; actualTime?: number }) => {
    return {
      taskId,
      completedAt: new Date().toISOString(),
      actualTime,
      status: 'completed' as const,
    };
  }
);

export const scheduleFollowUp = createAsyncThunk(
  'delegation/scheduleFollowUp',
  async ({ taskId, reminder }: { taskId: string; reminder: Omit<FollowUpReminder, 'id' | 'sent' | 'sentAt'> }) => {
    const newReminder: FollowUpReminder = {
      ...reminder,
      id: `reminder-${Date.now()}`,
      sent: false,
    };
    return { taskId, reminder: newReminder };
  }
);

export const provideTaskFeedback = createAsyncThunk(
  'delegation/provideFeedback',
  async ({ taskId, feedback }: { taskId: string; feedback: Omit<TaskFeedback, 'providedAt'> }) => {
    const completeFeedback: TaskFeedback = {
      ...feedback,
      providedAt: new Date().toISOString(),
    };
    return { taskId, feedback: completeFeedback };
  }
);

export const updateDelegationPreferences = createAsyncThunk(
  'delegation/updatePreferences',
  async (preferences: Partial<DelegationPreferences>) => {
    return preferences;
  }
);

export const calculateDelegationStats = createAsyncThunk(
  'delegation/calculateStats',
  async ({ familyId, period }: { familyId: string; period: 'week' | 'month' | 'all' }) => {
    // This would normally call an API to calculate stats
    return defaultStats;
  }
);

// Migration thunk for existing missions data
export const migrateMissionsToTasks = createAsyncThunk(
  'delegation/migrateMissions',
  async (missions: any[]) => {
    return missions.map(migrateMissionToTask);
  }
);

const delegationSlice = createSlice({
  name: 'delegation',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setTasks: (state, action: PayloadAction<DelegatedTask[]>) => {
      state.tasks = action.payload;
    },
    addTask: (state, action: PayloadAction<DelegatedTask>) => {
      state.tasks.push(action.payload);
      // Update stats
      state.stats.totalDelegated++;
      if (action.payload.mentalLoadReduction) {
        state.stats.mentalLoadReduced += action.payload.mentalLoadReduction;
      }
    },
    updateTask: (state, action: PayloadAction<DelegatedTask>) => {
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    },
    removeTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter(t => t.id !== action.payload);
    },
    updateTaskProgress: (state, action: PayloadAction<{ taskId: string; progress: TaskProgress }>) => {
      const { taskId, progress } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (task) {
        task.progress = progress;
        if (progress.percentComplete >= 100) {
          task.status = 'completed';
          task.completedAt = new Date().toISOString();
          // Update stats
          state.stats.totalCompleted++;
        }
      }
    },
    addTemplate: (state, action: PayloadAction<DelegationTemplate>) => {
      state.templates.push(action.payload);
    },
    updateTemplate: (state, action: PayloadAction<DelegationTemplate>) => {
      const index = state.templates.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.templates[index] = action.payload;
      }
    },
    removeTemplate: (state, action: PayloadAction<string>) => {
      state.templates = state.templates.filter(t => t.id !== action.payload);
    },
    incrementTemplateUsage: (state, action: PayloadAction<string>) => {
      const template = state.templates.find(t => t.id === action.payload);
      if (template) {
        template.usageCount++;
      }
    },
    setAchievements: (state, action: PayloadAction<Achievement[]>) => {
      state.achievements = action.payload;
    },
    unlockAchievement: (state, action: PayloadAction<string>) => {
      const achievement = state.achievements.find(a => a.id === action.payload);
      if (achievement && !achievement.unlockedAt) {
        achievement.unlockedAt = new Date().toISOString();
      }
    },
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSortBy: (state, action: PayloadAction<typeof initialState.sortBy>) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<typeof initialState.sortOrder>) => {
      state.sortOrder = action.payload;
    },
    setPreferences: (state, action: PayloadAction<DelegationPreferences>) => {
      state.preferences = action.payload;
    },
    setStats: (state, action: PayloadAction<DelegationStats>) => {
      state.stats = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch tasks
    builder
      .addCase(fetchDelegatedTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDelegatedTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchDelegatedTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch tasks';
      })

    // Create task
    builder
      .addCase(createDelegatedTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
        state.stats.totalDelegated++;
        if (action.payload.mentalLoadReduction) {
          state.stats.mentalLoadReduced += action.payload.mentalLoadReduction;
        }
      })

    // Create from template
    builder
      .addCase(createTaskFromTemplate.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
        state.stats.totalDelegated++;
        if (action.payload.delegationTemplate) {
          const template = state.templates.find(t => t.id === action.payload.delegationTemplate);
          if (template) {
            template.usageCount++;
          }
        }
      })

    // Accept task
    builder
      .addCase(acceptTask.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.status = action.payload.status;
          task.acceptedAt = action.payload.acceptedAt;
        }
      })

    // Update task status
    builder
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.status = action.payload.status;
        }
      })

    // Complete task
    builder
      .addCase(completeTask.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.status = action.payload.status;
          task.completedAt = action.payload.completedAt;
          task.actualTime = action.payload.actualTime;
          state.stats.totalCompleted++;
          if (task.estimatedTime && action.payload.actualTime) {
            state.stats.timeReclaimed += task.estimatedTime;
          }
        }
      })

    // Schedule follow-up
    builder
      .addCase(scheduleFollowUp.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.followUpReminders.push(action.payload.reminder);
        }
      })

    // Provide feedback
    builder
      .addCase(provideTaskFeedback.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.feedback = action.payload.feedback;
        }
      })

    // Update preferences
    builder
      .addCase(updateDelegationPreferences.fulfilled, (state, action) => {
        state.preferences = { ...state.preferences, ...action.payload };
      })

    // Calculate stats
    builder
      .addCase(calculateDelegationStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

    // Migrate missions
    builder
      .addCase(migrateMissionsToTasks.fulfilled, (state, action) => {
        state.tasks = [...state.tasks, ...action.payload];
      });
  },
});

// Selectors
export const selectDelegationState = (state: { delegation: DelegationState }) => state.delegation;
export const selectDelegatedTasks = (state: { delegation: DelegationState }) => state.delegation.tasks;
export const selectMyTasks = (userId: string) => (state: { delegation: DelegationState }) =>
  state.delegation.tasks.filter(task => task.assignedTo.includes(userId));
export const selectTasksIDelegated = (userId: string) => (state: { delegation: DelegationState }) =>
  state.delegation.tasks.filter(task => task.delegatedBy === userId);
export const selectPendingTasks = (state: { delegation: DelegationState }) =>
  state.delegation.tasks.filter(task => task.status === 'pending');
export const selectOverdueTasks = (state: { delegation: DelegationState }) =>
  state.delegation.tasks.filter(task => task.status === 'overdue');
export const selectTemplates = (state: { delegation: DelegationState }) => state.delegation.templates;
export const selectPreferences = (state: { delegation: DelegationState }) => state.delegation.preferences;
export const selectStats = (state: { delegation: DelegationState }) => state.delegation.stats;
export const selectTaskById = (taskId: string) => (state: { delegation: DelegationState }) =>
  state.delegation.tasks.find(task => task.id === taskId);

export const {
  setLoading,
  setTasks,
  addTask,
  updateTask,
  removeTask,
  updateTaskProgress,
  addTemplate,
  updateTemplate,
  removeTemplate,
  incrementTemplateUsage,
  setAchievements,
  unlockAchievement,
  setFilters,
  setSortBy,
  setSortOrder,
  setPreferences,
  setStats,
  setError,
  clearError,
} = delegationSlice.actions;

export default delegationSlice.reducer;