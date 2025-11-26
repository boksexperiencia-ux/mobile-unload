import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import MetricsCollectionService, {
  MetricsSnapshot,
  StressPointMetric,
} from '../services/metricsCollectionService';
import MetricsAggregationService, {
  DailyAggregation,
  WeeklyAggregation,
  MonthlyAggregation,
} from '../services/metricsAggregationService';

// Types for Mental Load tracking
export interface MentalLoadCategory {
  id: string;
  name: string;
  description: string;
  currentLoad: number; // 0-100 scale
  tasks: InvisibleTask[];
  icon?: string;
  color?: string;
}

export interface InvisibleTask {
  id: string;
  title: string;
  description?: string;
  categoryId: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'as-needed';
  lastCompleted?: string;
  nextDue?: string;
  assignedTo?: string;
  loadWeight: number; // 1-10 scale of mental burden
  isAutomatable?: boolean;
  isDelegatable?: boolean;
  estimatedTime?: number; // in minutes
  createdAt: string;
  updatedAt: string;
}

export interface MentalLoadAssessment {
  id: string;
  userId: string;
  familyId: string;
  totalLoad: number; // 0-100 scale
  categories: MentalLoadCategory[];
  assessmentDate: string;
  recommendations: string[];
}

export interface LoadDistribution {
  userId: string;
  userName: string;
  currentLoad: number;
  taskCount: number;
  categories: { categoryId: string; load: number }[];
}

export interface MentalLoadState {
  currentAssessment: MentalLoadAssessment | null;
  invisibleTasks: InvisibleTask[];
  categories: MentalLoadCategory[];
  loadDistribution: LoadDistribution[];
  historicalAssessments: MentalLoadAssessment[];
  loadThreshold: number; // User's personal threshold for feeling overwhelmed
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
  // Metrics tracking
  currentMetrics: MetricsSnapshot | null;
  recentMetrics: MetricsSnapshot[];
  stressPoints: StressPointMetric[];
  dailyAggregation: DailyAggregation | null;
  weeklyAggregation: WeeklyAggregation | null;
  monthlyAggregation: MonthlyAggregation | null;
  metricsCollectionActive: boolean;
}

const defaultCategories: Omit<MentalLoadCategory, 'tasks'>[] = [
  {
    id: 'household',
    name: 'Household Management',
    description: 'Cleaning, organizing, maintenance',
    currentLoad: 0,
    icon: 'home',
    color: '#4CAF50',
  },
  {
    id: 'childcare',
    name: 'Childcare & Education',
    description: 'School, activities, appointments',
    currentLoad: 0,
    icon: 'child',
    color: '#2196F3',
  },
  {
    id: 'meals',
    name: 'Meal Planning',
    description: 'Groceries, cooking, dietary needs',
    currentLoad: 0,
    icon: 'restaurant',
    color: '#FF9800',
  },
  {
    id: 'finances',
    name: 'Financial Management',
    description: 'Bills, budgets, investments',
    currentLoad: 0,
    icon: 'attach-money',
    color: '#9C27B0',
  },
  {
    id: 'health',
    name: 'Health & Wellness',
    description: 'Appointments, medications, fitness',
    currentLoad: 0,
    icon: 'health-and-safety',
    color: '#F44336',
  },
  {
    id: 'social',
    name: 'Social & Events',
    description: 'Birthdays, gatherings, relationships',
    currentLoad: 0,
    icon: 'people',
    color: '#E91E63',
  },
  {
    id: 'planning',
    name: 'Planning & Coordination',
    description: 'Schedules, logistics, communication',
    currentLoad: 0,
    icon: 'calendar-today',
    color: '#00BCD4',
  },
  {
    id: 'emotional',
    name: 'Emotional Labor',
    description: 'Support, conflict resolution, well-being',
    currentLoad: 0,
    icon: 'favorite',
    color: '#FF5722',
  },
];

const initialState: MentalLoadState = {
  currentAssessment: null,
  invisibleTasks: [],
  categories: defaultCategories.map(cat => ({ ...cat, tasks: [] })),
  loadDistribution: [],
  historicalAssessments: [],
  loadThreshold: 70, // Default threshold
  isLoading: false,
  error: null,
  lastUpdated: null,
  // Metrics tracking
  currentMetrics: null,
  recentMetrics: [],
  stressPoints: [],
  dailyAggregation: null,
  weeklyAggregation: null,
  monthlyAggregation: null,
  metricsCollectionActive: false,
};

// Async thunks
export const performMentalLoadAssessment = createAsyncThunk(
  'mentalLoad/performAssessment',
  async ({ userId, familyId }: { userId: string; familyId: string }) => {
    // In production, this would call an API
    // For now, we'll simulate the assessment
    const assessment: MentalLoadAssessment = {
      id: `assessment-${Date.now()}`,
      userId,
      familyId,
      totalLoad: 0,
      categories: [],
      assessmentDate: new Date().toISOString(),
      recommendations: [],
    };

    return assessment;
  }
);

export const addInvisibleTask = createAsyncThunk(
  'mentalLoad/addTask',
  async (task: Omit<InvisibleTask, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: InvisibleTask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newTask;
  }
);

export const updateTaskAssignment = createAsyncThunk(
  'mentalLoad/updateAssignment',
  async ({ taskId, assignedTo }: { taskId: string; assignedTo: string }) => {
    return { taskId, assignedTo, updatedAt: new Date().toISOString() };
  }
);

export const calculateLoadDistribution = createAsyncThunk(
  'mentalLoad/calculateDistribution',
  async ({ familyId }: { familyId: string }) => {
    // This would normally fetch from an API
    // For now, return empty distribution
    return [] as LoadDistribution[];
  }
);

// Metrics collection thunks
export const startMetricsCollection = createAsyncThunk(
  'mentalLoad/startMetrics',
  async (intervalMs: number = 60000) => {
    MetricsCollectionService.startCollection(intervalMs);
    return true;
  }
);

export const stopMetricsCollection = createAsyncThunk(
  'mentalLoad/stopMetrics',
  async () => {
    MetricsCollectionService.stopCollection();
    return false;
  }
);

export const collectCurrentMetrics = createAsyncThunk(
  'mentalLoad/collectMetrics',
  async () => {
    const metrics = await MetricsCollectionService.collectMetrics();
    return metrics;
  }
);

export const aggregateDailyMetrics = createAsyncThunk(
  'mentalLoad/aggregateDaily',
  async (date: Date) => {
    const aggregation = await MetricsAggregationService.aggregateDaily(date);
    return aggregation;
  }
);

export const aggregateWeeklyMetrics = createAsyncThunk(
  'mentalLoad/aggregateWeekly',
  async (weekStartDate: Date) => {
    const aggregation = await MetricsAggregationService.aggregateWeekly(weekStartDate);
    return aggregation;
  }
);

export const aggregateMonthlyMetrics = createAsyncThunk(
  'mentalLoad/aggregateMonthly',
  async ({ month, year }: { month: number; year: number }) => {
    const aggregation = await MetricsAggregationService.aggregateMonthly(month, year);
    return aggregation;
  }
);

const mentalLoadSlice = createSlice({
  name: 'mentalLoad',
  initialState,
  reducers: {
    setCurrentAssessment: (state, action: PayloadAction<MentalLoadAssessment>) => {
      state.currentAssessment = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    updateCategory: (state, action: PayloadAction<MentalLoadCategory>) => {
      const index = state.categories.findIndex(cat => cat.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
    },
    addTask: (state, action: PayloadAction<InvisibleTask>) => {
      state.invisibleTasks.push(action.payload);
      // Update category tasks
      const category = state.categories.find(cat => cat.id === action.payload.categoryId);
      if (category) {
        category.tasks.push(action.payload);
        // Recalculate load for the category
        category.currentLoad = Math.min(
          100,
          category.tasks.reduce((sum, task) => sum + task.loadWeight * 10, 0)
        );
      }
      state.lastUpdated = new Date().toISOString();
    },
    updateTask: (state, action: PayloadAction<InvisibleTask>) => {
      const taskIndex = state.invisibleTasks.findIndex(t => t.id === action.payload.id);
      if (taskIndex !== -1) {
        state.invisibleTasks[taskIndex] = action.payload;

        // Update in category as well
        const category = state.categories.find(cat => cat.id === action.payload.categoryId);
        if (category) {
          const catTaskIndex = category.tasks.findIndex(t => t.id === action.payload.id);
          if (catTaskIndex !== -1) {
            category.tasks[catTaskIndex] = action.payload;
          }
        }
      }
      state.lastUpdated = new Date().toISOString();
    },
    removeTask: (state, action: PayloadAction<string>) => {
      const task = state.invisibleTasks.find(t => t.id === action.payload);
      if (task) {
        state.invisibleTasks = state.invisibleTasks.filter(t => t.id !== action.payload);

        // Remove from category
        const category = state.categories.find(cat => cat.id === task.categoryId);
        if (category) {
          category.tasks = category.tasks.filter(t => t.id !== action.payload);
          // Recalculate load
          category.currentLoad = Math.min(
            100,
            category.tasks.reduce((sum, t) => sum + t.loadWeight * 10, 0)
          );
        }
      }
      state.lastUpdated = new Date().toISOString();
    },
    setLoadThreshold: (state, action: PayloadAction<number>) => {
      state.loadThreshold = action.payload;
    },
    updateLoadDistribution: (state, action: PayloadAction<LoadDistribution[]>) => {
      state.loadDistribution = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    calculateTotalLoad: (state) => {
      if (state.currentAssessment) {
        const totalLoad = state.categories.reduce((sum, cat) => sum + cat.currentLoad, 0) / state.categories.length;
        state.currentAssessment.totalLoad = totalLoad;

        // Generate recommendations based on load
        const recommendations: string[] = [];
        if (totalLoad > state.loadThreshold) {
          recommendations.push('Consider delegating some tasks to reduce your mental load');
          recommendations.push('Look for tasks that can be automated');
          recommendations.push('Schedule regular check-ins with family members');
        }

        const highLoadCategories = state.categories.filter(cat => cat.currentLoad > 70);
        highLoadCategories.forEach(cat => {
          recommendations.push(`Focus on reducing load in ${cat.name}`);
        });

        state.currentAssessment.recommendations = recommendations;
        state.currentAssessment.categories = [...state.categories];
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    // Metrics reducers
    updateCurrentMetrics: (state, action: PayloadAction<MetricsSnapshot>) => {
      state.currentMetrics = action.payload;
      state.recentMetrics = [action.payload, ...state.recentMetrics].slice(0, 100); // Keep last 100
      state.stressPoints = [...state.stressPoints, ...action.payload.stressPoints]
        .filter((sp, index, self) =>
          index === self.findIndex(s => s.id === sp.id)
        ); // Remove duplicates
      state.lastUpdated = new Date().toISOString();
    },
    clearStressPoint: (state, action: PayloadAction<string>) => {
      state.stressPoints = state.stressPoints.map(sp =>
        sp.id === action.payload ? { ...sp, wasAddressed: true } : sp
      );
    },
    clearOldMetrics: (state, action: PayloadAction<number>) => {
      const cutoffDate = new Date(Date.now() - action.payload);
      state.recentMetrics = state.recentMetrics.filter(
        m => new Date(m.timestamp) > cutoffDate
      );
      state.stressPoints = state.stressPoints.filter(
        sp => new Date(sp.detectedAt) > cutoffDate
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // Perform assessment
      .addCase(performMentalLoadAssessment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(performMentalLoadAssessment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAssessment = action.payload;
        state.historicalAssessments.push(action.payload);
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(performMentalLoadAssessment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to perform assessment';
      })

      // Add task
      .addCase(addInvisibleTask.fulfilled, (state, action) => {
        state.invisibleTasks.push(action.payload);
        const category = state.categories.find(cat => cat.id === action.payload.categoryId);
        if (category) {
          category.tasks.push(action.payload);
          category.currentLoad = Math.min(
            100,
            category.tasks.reduce((sum, task) => sum + task.loadWeight * 10, 0)
          );
        }
        state.lastUpdated = new Date().toISOString();
      })

      // Update task assignment
      .addCase(updateTaskAssignment.fulfilled, (state, action) => {
        const task = state.invisibleTasks.find(t => t.id === action.payload.taskId);
        if (task) {
          task.assignedTo = action.payload.assignedTo;
          task.updatedAt = action.payload.updatedAt;
        }
      })

      // Calculate distribution
      .addCase(calculateLoadDistribution.fulfilled, (state, action) => {
        state.loadDistribution = action.payload;
      })

      // Metrics collection
      .addCase(startMetricsCollection.fulfilled, (state, action) => {
        state.metricsCollectionActive = action.payload;
      })
      .addCase(stopMetricsCollection.fulfilled, (state, action) => {
        state.metricsCollectionActive = action.payload;
      })
      .addCase(collectCurrentMetrics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(collectCurrentMetrics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentMetrics = action.payload;
        state.recentMetrics = [action.payload, ...state.recentMetrics].slice(0, 100);
        state.stressPoints = [...state.stressPoints, ...action.payload.stressPoints]
          .filter((sp, index, self) =>
            index === self.findIndex(s => s.id === sp.id)
          );
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(collectCurrentMetrics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to collect metrics';
      })

      // Aggregations
      .addCase(aggregateDailyMetrics.fulfilled, (state, action) => {
        state.dailyAggregation = action.payload;
      })
      .addCase(aggregateWeeklyMetrics.fulfilled, (state, action) => {
        state.weeklyAggregation = action.payload;
      })
      .addCase(aggregateMonthlyMetrics.fulfilled, (state, action) => {
        state.monthlyAggregation = action.payload;
      });
  },
});

// Selectors
export const selectMentalLoadState = (state: { mentalLoad: MentalLoadState }) => state.mentalLoad;
export const selectCurrentAssessment = (state: { mentalLoad: MentalLoadState }) => state.mentalLoad.currentAssessment;
export const selectInvisibleTasks = (state: { mentalLoad: MentalLoadState }) => state.mentalLoad.invisibleTasks;
export const selectCategories = (state: { mentalLoad: MentalLoadState }) => state.mentalLoad.categories;
export const selectLoadDistribution = (state: { mentalLoad: MentalLoadState }) => state.mentalLoad.loadDistribution;
export const selectTotalLoad = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.currentAssessment?.totalLoad || 0;
export const selectIsOverloaded = (state: { mentalLoad: MentalLoadState }) =>
  (state.mentalLoad.currentAssessment?.totalLoad || 0) > state.mentalLoad.loadThreshold;
export const selectTasksByCategory = (categoryId: string) => (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.invisibleTasks.filter(task => task.categoryId === categoryId);
export const selectHighPriorityTasks = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.invisibleTasks.filter(task => task.loadWeight >= 7);

// Metrics selectors
export const selectCurrentMetrics = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.currentMetrics;
export const selectRecentMetrics = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.recentMetrics;
export const selectStressPoints = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.stressPoints;
export const selectActiveStressPoints = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.stressPoints.filter(sp => !sp.wasAddressed);
export const selectDailyAggregation = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.dailyAggregation;
export const selectWeeklyAggregation = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.weeklyAggregation;
export const selectMonthlyAggregation = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.monthlyAggregation;
export const selectMetricsActive = (state: { mentalLoad: MentalLoadState }) =>
  state.mentalLoad.metricsCollectionActive;

export const {
  setCurrentAssessment,
  updateCategory,
  addTask,
  updateTask,
  removeTask,
  setLoadThreshold,
  updateLoadDistribution,
  calculateTotalLoad,
  setError,
  setLoading,
  updateCurrentMetrics,
  clearStressPoint,
  clearOldMetrics,
} = mentalLoadSlice.actions;

export default mentalLoadSlice.reducer;