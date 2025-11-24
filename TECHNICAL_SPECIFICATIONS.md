# Technical Specifications - NestQuest Mental Load Manager

## Table of Contents
1. [Redux Architecture](#redux-architecture)
2. [Component Architecture](#component-architecture)
3. [Service Layer](#service-layer)
4. [API Contracts](#api-contracts)
5. [Data Models](#data-models)
6. [Navigation Structure](#navigation-structure)
7. [Feature Specifications](#feature-specifications)
8. [Performance Requirements](#performance-requirements)
9. [Security Specifications](#security-specifications)
10. [Testing Requirements](#testing-requirements)

## Redux Architecture

### New Redux Slices

#### 1. mentalLoadSlice.ts

```typescript
// mobile/src/features/mentalLoad/store/mentalLoadSlice.ts

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { MentalLoadService } from '../services/mentalLoadService';

// Types
interface LoadCategory {
  id: string;
  name: string;
  weight: number; // 0-100
  taskCount: number;
  timeSpent: number; // minutes
  isInvisible: boolean;
}

interface InvisibleTask {
  id: string;
  name: string;
  category: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  estimatedTime: number; // minutes
  lastCompleted?: Date;
  assignedTo?: string;
}

interface DelegationOpportunity {
  taskId: string;
  taskName: string;
  suggestedAssignee: string;
  reason: string;
  potentialTimeSaved: number;
}

interface DailyMetrics {
  date: string;
  totalLoad: number;
  categoriesBreakdown: LoadCategory[];
  invisibleTasksCount: number;
  delegatedTasksCount: number;
  automatedTasksCount: number;
  stressLevel: number; // 1-10
}

interface MentalLoadState {
  dashboard: {
    todayLoad: number;
    weeklyTrend: number[];
    categories: LoadCategory[];
    invisibleTasks: InvisibleTask[];
    delegationOpportunities: DelegationOpportunity[];
  };
  metrics: {
    dailyMetrics: DailyMetrics[];
    weeklyAnalysis: any;
    monthlyReport: any;
    stressPoints: any[];
  };
  loading: boolean;
  error: string | null;
}

const initialState: MentalLoadState = {
  dashboard: {
    todayLoad: 0,
    weeklyTrend: [],
    categories: [],
    invisibleTasks: [],
    delegationOpportunities: [],
  },
  metrics: {
    dailyMetrics: [],
    weeklyAnalysis: null,
    monthlyReport: null,
    stressPoints: [],
  },
  loading: false,
  error: null,
};

// Async Thunks
export const calculateDailyLoad = createAsyncThunk(
  'mentalLoad/calculateDaily',
  async (date: string) => {
    return await MentalLoadService.calculateDailyLoad(date);
  }
);

export const detectInvisibleTasks = createAsyncThunk(
  'mentalLoad/detectInvisible',
  async () => {
    return await MentalLoadService.detectInvisibleTasks();
  }
);

export const findDelegationOpportunities = createAsyncThunk(
  'mentalLoad/findDelegation',
  async () => {
    return await MentalLoadService.analyzeDelegationOpportunities();
  }
);

// Slice
const mentalLoadSlice = createSlice({
  name: 'mentalLoad',
  initialState,
  reducers: {
    updateTodayLoad: (state, action: PayloadAction<number>) => {
      state.dashboard.todayLoad = action.payload;
    },
    setInvisibleTasks: (state, action: PayloadAction<InvisibleTask[]>) => {
      state.dashboard.invisibleTasks = action.payload;
    },
    addDelegationOpportunity: (state, action: PayloadAction<DelegationOpportunity>) => {
      state.dashboard.delegationOpportunities.push(action.payload);
    },
    updateCategory: (state, action: PayloadAction<LoadCategory>) => {
      const index = state.dashboard.categories.findIndex(c => c.id === action.payload.id);
      if (index >= 0) {
        state.dashboard.categories[index] = action.payload;
      }
    },
    recordDailyMetrics: (state, action: PayloadAction<DailyMetrics>) => {
      state.metrics.dailyMetrics.push(action.payload);
    },
    setWeeklyTrend: (state, action: PayloadAction<number[]>) => {
      state.dashboard.weeklyTrend = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(calculateDailyLoad.pending, (state) => {
        state.loading = true;
      })
      .addCase(calculateDailyLoad.fulfilled, (state, action) => {
        state.dashboard.todayLoad = action.payload.totalLoad;
        state.dashboard.categories = action.payload.categories;
        state.loading = false;
      })
      .addCase(calculateDailyLoad.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to calculate load';
        state.loading = false;
      });
  },
});

// Actions
export const {
  updateTodayLoad,
  setInvisibleTasks,
  addDelegationOpportunity,
  updateCategory,
  recordDailyMetrics,
  setWeeklyTrend,
} = mentalLoadSlice.actions;

// Selectors
export const selectTodayLoad = (state: RootState) => state.mentalLoad.dashboard.todayLoad;
export const selectWeeklyTrend = (state: RootState) => state.mentalLoad.dashboard.weeklyTrend;
export const selectLoadCategories = (state: RootState) => state.mentalLoad.dashboard.categories;
export const selectInvisibleTasks = (state: RootState) => state.mentalLoad.dashboard.invisibleTasks;
export const selectDelegationOpportunities = (state: RootState) => state.mentalLoad.dashboard.delegationOpportunities;

export default mentalLoadSlice.reducer;
```

#### 2. dailyBriefingSlice.ts

```typescript
// mobile/src/features/briefing/store/dailyBriefingSlice.ts

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { BriefingService } from '../services/briefingService';

// Types
interface BriefingItem {
  id: string;
  type: 'task' | 'event' | 'reminder' | 'delegation' | 'automated';
  title: string;
  description?: string;
  time?: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  actionRequired: boolean;
}

interface DailyBriefing {
  id: string;
  date: string;
  generatedAt: string;
  priority: BriefingItem[];
  delegated: BriefingItem[];
  automated: BriefingItem[];
  upcoming: BriefingItem[];
  summary: {
    totalTasks: number;
    completedYesterday: number;
    delegatedToday: number;
    automatedToday: number;
  };
}

interface BriefingSettings {
  deliveryTime: string; // "08:00"
  categories: string[];
  notificationEnabled: boolean;
  includeWeekend: boolean;
  briefingType: 'morning' | 'evening' | 'both';
}

interface DailyBriefingState {
  currentBriefing: DailyBriefing | null;
  briefingHistory: DailyBriefing[];
  settings: BriefingSettings;
  loading: boolean;
  error: string | null;
}

const initialState: DailyBriefingState = {
  currentBriefing: null,
  briefingHistory: [],
  settings: {
    deliveryTime: '08:00',
    categories: ['all'],
    notificationEnabled: true,
    includeWeekend: true,
    briefingType: 'morning',
  },
  loading: false,
  error: null,
};

// Async Thunks
export const generateDailyBriefing = createAsyncThunk(
  'briefing/generate',
  async (date?: string) => {
    return await BriefingService.generateBriefing(date);
  }
);

export const scheduleBriefingDelivery = createAsyncThunk(
  'briefing/schedule',
  async (settings: BriefingSettings) => {
    return await BriefingService.scheduleDelivery(settings);
  }
);

// Slice
const dailyBriefingSlice = createSlice({
  name: 'dailyBriefing',
  initialState,
  reducers: {
    setCurrentBriefing: (state, action: PayloadAction<DailyBriefing>) => {
      state.currentBriefing = action.payload;
      state.briefingHistory.unshift(action.payload);
      if (state.briefingHistory.length > 30) {
        state.briefingHistory = state.briefingHistory.slice(0, 30);
      }
    },
    updateSettings: (state, action: PayloadAction<Partial<BriefingSettings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    markItemComplete: (state, action: PayloadAction<string>) => {
      if (state.currentBriefing) {
        // Mark item as complete in current briefing
        ['priority', 'delegated', 'automated', 'upcoming'].forEach(category => {
          const items = state.currentBriefing![category as keyof typeof state.currentBriefing] as BriefingItem[];
          const item = items.find(i => i.id === action.payload);
          if (item) {
            item.actionRequired = false;
          }
        });
      }
    },
    clearHistory: (state) => {
      state.briefingHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateDailyBriefing.pending, (state) => {
        state.loading = true;
      })
      .addCase(generateDailyBriefing.fulfilled, (state, action) => {
        state.currentBriefing = action.payload;
        state.briefingHistory.unshift(action.payload);
        state.loading = false;
      })
      .addCase(generateDailyBriefing.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to generate briefing';
        state.loading = false;
      });
  },
});

// Actions
export const {
  setCurrentBriefing,
  updateSettings,
  markItemComplete,
  clearHistory,
} = dailyBriefingSlice.actions;

// Selectors
export const selectCurrentBriefing = (state: RootState) => state.dailyBriefing.currentBriefing;
export const selectBriefingSettings = (state: RootState) => state.dailyBriefing.settings;
export const selectBriefingHistory = (state: RootState) => state.dailyBriefing.briefingHistory;

export default dailyBriefingSlice.reducer;
```

#### 3. delegationSlice.ts (Transformed from missionSlice)

```typescript
// mobile/src/features/delegation/store/delegationSlice.ts

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { DelegationService } from '../services/delegationService';

// Types
interface DelegationTask {
  id: string;
  title: string;
  description: string;
  category: string;
  assignedTo: string;
  assignedBy: string;
  dueDate?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  followUpCount: number;
  createdAt: string;
  completedAt?: string;
  estimatedTime: number; // minutes
  actualTime?: number;
  recurringPattern?: string;
  notes?: string;
  attachments?: string[];
}

interface Assignee {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
  preferredCategories: string[];
  completionRate: number;
  averageResponseTime: number; // hours
  currentTaskCount: number;
}

interface DelegationTemplate {
  id: string;
  name: string;
  category: string;
  tasks: Partial<DelegationTask>[];
  instructions: string;
  estimatedTotalTime: number;
}

interface DelegationAnalytics {
  delegationRate: number; // percentage
  completionRate: number; // percentage
  averageCompletionTime: number; // hours
  topDelegates: Array<{
    assigneeId: string;
    taskCount: number;
    completionRate: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    count: number;
    averageTime: number;
  }>;
}

interface DelegationState {
  tasks: DelegationTask[];
  assignees: Assignee[];
  templates: DelegationTemplate[];
  history: DelegationTask[];
  analytics: DelegationAnalytics;
  activeFilter: string;
  loading: boolean;
  error: string | null;
}

const initialState: DelegationState = {
  tasks: [],
  assignees: [],
  templates: [],
  history: [],
  analytics: {
    delegationRate: 0,
    completionRate: 0,
    averageCompletionTime: 0,
    topDelegates: [],
    categoryBreakdown: [],
  },
  activeFilter: 'all',
  loading: false,
  error: null,
};

// Async Thunks
export const createDelegation = createAsyncThunk(
  'delegation/create',
  async (task: Partial<DelegationTask>) => {
    return await DelegationService.createTask(task);
  }
);

export const assignTask = createAsyncThunk(
  'delegation/assign',
  async ({ taskId, assigneeId }: { taskId: string; assigneeId: string }) => {
    return await DelegationService.assignTask(taskId, assigneeId);
  }
);

export const sendFollowUp = createAsyncThunk(
  'delegation/followUp',
  async (taskId: string) => {
    return await DelegationService.sendFollowUp(taskId);
  }
);

// Slice
const delegationSlice = createSlice({
  name: 'delegation',
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<DelegationTask>) => {
      state.tasks.push(action.payload);
    },
    updateTask: (state, action: PayloadAction<Partial<DelegationTask>>) => {
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index >= 0) {
        state.tasks[index] = { ...state.tasks[index], ...action.payload };
      }
    },
    completeTask: (state, action: PayloadAction<string>) => {
      const task = state.tasks.find(t => t.id === action.payload);
      if (task) {
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        state.history.push(task);
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
      }
    },
    addAssignee: (state, action: PayloadAction<Assignee>) => {
      state.assignees.push(action.payload);
    },
    addTemplate: (state, action: PayloadAction<DelegationTemplate>) => {
      state.templates.push(action.payload);
    },
    setFilter: (state, action: PayloadAction<string>) => {
      state.activeFilter = action.payload;
    },
    updateAnalytics: (state, action: PayloadAction<DelegationAnalytics>) => {
      state.analytics = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDelegation.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        const task = state.tasks.find(t => t.id === action.payload.id);
        if (task) {
          task.assignedTo = action.payload.assignedTo;
        }
      });
  },
});

// Actions
export const {
  addTask,
  updateTask,
  completeTask,
  addAssignee,
  addTemplate,
  setFilter,
  updateAnalytics,
} = delegationSlice.actions;

// Selectors
export const selectActiveTasks = (state: RootState) =>
  state.delegation.tasks.filter(t => t.status !== 'completed');
export const selectTasksByAssignee = (assigneeId: string) => (state: RootState) =>
  state.delegation.tasks.filter(t => t.assignedTo === assigneeId);
export const selectDelegationAnalytics = (state: RootState) => state.delegation.analytics;
export const selectDelegationTemplates = (state: RootState) => state.delegation.templates;

export default delegationSlice.reducer;
```

### Modified Redux Slices

#### Updated mealsSlice.ts (With Auto-Pilot and Rotation)

```typescript
// Additions to existing mealsSlice.ts

interface MealRotationPreset {
  id: string;
  name: string; // "Taco Tuesday", "Pizza Friday"
  dayOfWeek: number; // 0-6
  meals: {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
  };
  groceryItems: string[];
}

interface AutoPilotSettings {
  enabled: boolean;
  familySize: number;
  dietaryRestrictions: string[];
  budgetPerWeek: number;
  preferredCuisines: string[];
  avoidanceList: string[];
  rotationPresets: MealRotationPreset[];
}

// Add to MealsState
interface MealsState {
  // ... existing fields
  rotationPresets: MealRotationPreset[];
  autoPilotSettings: AutoPilotSettings;
  autoPilotSuggestions: MealSuggestion[];
}

// New actions
export const createRotationPreset = createAsyncThunk(
  'meals/createRotation',
  async (preset: MealRotationPreset) => {
    return await MealsService.createRotationPreset(preset);
  }
);

export const generateAutoPilotPlan = createAsyncThunk(
  'meals/generateAutoPilot',
  async (weekStartDate: string) => {
    return await MealsService.generateAutoPilotPlan(weekStartDate);
  }
);

// Add to reducers
reducers: {
  // ... existing reducers
  addRotationPreset: (state, action: PayloadAction<MealRotationPreset>) => {
    state.rotationPresets.push(action.payload);
  },
  applyRotationPreset: (state, action: PayloadAction<{ presetId: string; date: string }>) => {
    const preset = state.rotationPresets.find(p => p.id === action.payload.presetId);
    if (preset && state.currentMealPlan) {
      // Apply preset to meal plan
      const dayIndex = new Date(action.payload.date).getDay();
      if (preset.dayOfWeek === dayIndex) {
        // Update meal plan with preset meals
      }
    }
  },
  updateAutoPilotSettings: (state, action: PayloadAction<Partial<AutoPilotSettings>>) => {
    state.autoPilotSettings = { ...state.autoPilotSettings, ...action.payload };
  },
}
```

## Component Architecture

### Core Components

#### 1. Mental Load Dashboard Components

```typescript
// mobile/src/features/mentalLoad/components/MentalLoadDashboard.tsx

interface MentalLoadDashboardProps {
  onDelegatePress: () => void;
  onViewDetails: (category: string) => void;
}

export const MentalLoadDashboard: React.FC<MentalLoadDashboardProps> = ({
  onDelegatePress,
  onViewDetails,
}) => {
  const todayLoad = useAppSelector(selectTodayLoad);
  const categories = useAppSelector(selectLoadCategories);
  const weeklyTrend = useAppSelector(selectWeeklyTrend);

  return (
    <ScrollView>
      <LoadMeter value={todayLoad} />
      <WeeklyTrendChart data={weeklyTrend} />
      <CategoryBreakdown categories={categories} onPress={onViewDetails} />
      <InvisibleTasksSection />
      <QuickActions onDelegate={onDelegatePress} />
    </ScrollView>
  );
};

// Sub-components
interface LoadMeterProps {
  value: number; // 0-100
  threshold?: { low: number; medium: number; high: number };
}

export const LoadMeter: React.FC<LoadMeterProps> = ({
  value,
  threshold = { low: 30, medium: 60, high: 80 }
}) => {
  const getColor = () => {
    if (value < threshold.low) return '#10b981'; // green
    if (value < threshold.medium) return '#f59e0b'; // yellow
    if (value < threshold.high) return '#ef4444'; // red
    return '#991b1b'; // dark red
  };

  return (
    <View style={styles.meterContainer}>
      <CircularProgress
        value={value}
        radius={100}
        progressValueColor={getColor()}
        activeStrokeColor={getColor()}
        inActiveStrokeColor="#e5e7eb"
        duration={1000}
      />
      <Text style={styles.meterLabel}>Today's Mental Load</Text>
    </View>
  );
};
```

#### 2. Daily Briefing Components

```typescript
// mobile/src/features/briefing/components/DailyBriefing.tsx

interface DailyBriefingProps {
  briefing: DailyBriefing;
  onItemPress: (item: BriefingItem) => void;
  onMarkComplete: (itemId: string) => void;
}

export const DailyBriefingScreen: React.FC<DailyBriefingProps> = ({
  briefing,
  onItemPress,
  onMarkComplete,
}) => {
  const { t } = useTranslation();

  return (
    <ScrollView style={styles.container}>
      <BriefingHeader
        date={briefing.date}
        summary={briefing.summary}
      />

      <PrioritySection
        items={briefing.priority}
        onPress={onItemPress}
        onComplete={onMarkComplete}
      />

      <DelegatedSection
        items={briefing.delegated}
        onPress={onItemPress}
      />

      <AutomatedSection
        items={briefing.automated}
      />

      <UpcomingSection
        items={briefing.upcoming}
        onPress={onItemPress}
      />
    </ScrollView>
  );
};
```

#### 3. Delegation Center Components

```typescript
// mobile/src/features/delegation/components/DelegationCenter.tsx

interface DelegationCenterProps {
  filter: string;
  onFilterChange: (filter: string) => void;
  onCreateTask: () => void;
  onAssignTask: (taskId: string) => void;
}

export const DelegationCenter: React.FC<DelegationCenterProps> = ({
  filter,
  onFilterChange,
  onCreateTask,
  onAssignTask,
}) => {
  const tasks = useAppSelector(selectActiveTasks);
  const assignees = useAppSelector(state => state.delegation.assignees);
  const analytics = useAppSelector(selectDelegationAnalytics);

  return (
    <View style={styles.container}>
      <DelegationStats analytics={analytics} />

      <FilterBar
        activeFilter={filter}
        onFilterChange={onFilterChange}
        filters={['all', 'pending', 'in_progress', 'overdue']}
      />

      <TaskList
        tasks={tasks}
        onTaskPress={onAssignTask}
        renderItem={(task) => (
          <DelegationTaskCard
            task={task}
            assignee={assignees.find(a => a.id === task.assignedTo)}
            onPress={() => onAssignTask(task.id)}
          />
        )}
      />

      <FAB
        icon="plus"
        onPress={onCreateTask}
        style={styles.fab}
      />
    </View>
  );
};
```

### Navigation Components

```typescript
// mobile/app/(drawer)/(tabs)/_layout.tsx

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#6b7280',
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="mental-load-dashboard"
        options={{
          title: 'Mental Load',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="speedometer-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="delegation-center"
        options={{
          title: 'Delegate',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="daily-briefing"
        options={{
          title: 'Daily Brief',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="today-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="meals"
        options={{
          title: 'Meals',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

## Service Layer

### Mental Load Service

```typescript
// mobile/src/features/mentalLoad/services/mentalLoadService.ts

export class MentalLoadService {
  // Weight factors for different task types
  private static readonly TASK_WEIGHTS = {
    appointment: 15,
    meal_planning: 20,
    homework_help: 25,
    household_chore: 10,
    bill_payment: 15,
    emotional_support: 30,
    planning_event: 35,
    medical_management: 25,
    shopping: 15,
    childcare_coordination: 20,
  };

  static async calculateDailyLoad(date: string): Promise<{
    totalLoad: number;
    categories: LoadCategory[];
  }> {
    try {
      // Fetch all tasks for the day
      const tasks = await this.fetchTasksForDate(date);
      const events = await CalendarService.getEventsForDate(date);
      const meals = await MealsService.getMealsForDate(date);

      // Calculate load for each category
      const categories: LoadCategory[] = [];
      let totalWeight = 0;

      // Process regular tasks
      for (const task of tasks) {
        const weight = this.TASK_WEIGHTS[task.type] || 10;
        totalWeight += weight;

        const category = categories.find(c => c.name === task.category);
        if (category) {
          category.taskCount++;
          category.weight += weight;
          category.timeSpent += task.estimatedTime;
        } else {
          categories.push({
            id: uuidv4(),
            name: task.category,
            weight,
            taskCount: 1,
            timeSpent: task.estimatedTime,
            isInvisible: this.isInvisibleTask(task),
          });
        }
      }

      // Calculate total load (normalized to 0-100)
      const maxDailyWeight = 200; // Calibrated maximum
      const totalLoad = Math.min((totalWeight / maxDailyWeight) * 100, 100);

      return { totalLoad, categories };
    } catch (error) {
      console.error('Failed to calculate daily load:', error);
      throw error;
    }
  }

  static async detectInvisibleTasks(): Promise<InvisibleTask[]> {
    const invisibleTasks: InvisibleTask[] = [];

    // Analyze calendar patterns for recurring invisible tasks
    const recurringPatterns = await this.analyzeRecurringPatterns();

    // Common invisible tasks
    const commonInvisible = [
      { name: 'Meal planning', frequency: 'weekly', estimatedTime: 60 },
      { name: 'Grocery list creation', frequency: 'weekly', estimatedTime: 30 },
      { name: 'Appointment scheduling', frequency: 'monthly', estimatedTime: 45 },
      { name: 'Homework supervision', frequency: 'daily', estimatedTime: 45 },
      { name: 'Bedtime routine', frequency: 'daily', estimatedTime: 30 },
      { name: 'Morning coordination', frequency: 'daily', estimatedTime: 20 },
      { name: 'Emotional check-ins', frequency: 'daily', estimatedTime: 15 },
      { name: 'Activity planning', frequency: 'weekly', estimatedTime: 30 },
    ];

    // Match patterns with common invisible tasks
    for (const task of commonInvisible) {
      const pattern = recurringPatterns.find(p =>
        p.name.toLowerCase().includes(task.name.toLowerCase())
      );

      invisibleTasks.push({
        id: uuidv4(),
        name: task.name,
        category: 'Invisible Labor',
        frequency: task.frequency as any,
        estimatedTime: task.estimatedTime,
        lastCompleted: pattern?.lastOccurrence,
      });
    }

    return invisibleTasks;
  }

  static async analyzeDelegationOpportunities(): Promise<DelegationOpportunity[]> {
    const opportunities: DelegationOpportunity[] = [];
    const tasks = await this.getAllActiveTasks();
    const familyMembers = await FamilyService.getMembers();

    for (const task of tasks) {
      // Check if task is suitable for delegation
      if (this.isDelegatable(task)) {
        const bestAssignee = this.findBestAssignee(task, familyMembers);

        if (bestAssignee) {
          opportunities.push({
            taskId: task.id,
            taskName: task.name,
            suggestedAssignee: bestAssignee.id,
            reason: this.getDelegationReason(task, bestAssignee),
            potentialTimeSaved: task.estimatedTime,
          });
        }
      }
    }

    return opportunities;
  }

  private static isDelegatable(task: any): boolean {
    // Logic to determine if task can be delegated
    const nonDelegatableTypes = ['medical_appointment', 'personal_care'];
    return !nonDelegatableTypes.includes(task.type);
  }

  private static findBestAssignee(task: any, members: any[]): any {
    // Algorithm to find best person for the task
    return members
      .filter(m => m.age >= 12) // Age appropriate
      .sort((a, b) => {
        // Sort by availability and skill match
        const aScore = this.calculateAssigneeScore(a, task);
        const bScore = this.calculateAssigneeScore(b, task);
        return bScore - aScore;
      })[0];
  }

  private static calculateAssigneeScore(assignee: any, task: any): number {
    let score = 0;

    // Factor in current task load
    score -= assignee.currentTasks * 5;

    // Factor in skill match
    if (assignee.skills?.includes(task.category)) {
      score += 20;
    }

    // Factor in availability
    if (assignee.availability?.includes(task.timeSlot)) {
      score += 15;
    }

    return score;
  }
}
```

### Delegation Service

```typescript
// mobile/src/features/delegation/services/delegationService.ts

export class DelegationService {
  static async createTask(task: Partial<DelegationTask>): Promise<DelegationTask> {
    const newTask: DelegationTask = {
      id: uuidv4(),
      title: task.title!,
      description: task.description || '',
      category: task.category || 'general',
      assignedTo: task.assignedTo || '',
      assignedBy: await this.getCurrentUserId(),
      priority: task.priority || 'medium',
      status: 'pending',
      followUpCount: 0,
      createdAt: new Date().toISOString(),
      estimatedTime: task.estimatedTime || 30,
      ...task,
    };

    // Save to backend
    await api.post('/delegations', newTask);

    // Schedule follow-up if needed
    if (task.dueDate) {
      await this.scheduleFollowUp(newTask.id, task.dueDate);
    }

    return newTask;
  }

  static async assignTask(taskId: string, assigneeId: string): Promise<DelegationTask> {
    const response = await api.patch(`/delegations/${taskId}`, {
      assignedTo: assigneeId,
      status: 'in_progress',
    });

    // Send notification to assignee
    await NotificationService.send({
      userId: assigneeId,
      title: 'New Task Assigned',
      body: `You've been assigned: ${response.data.title}`,
      data: { taskId, type: 'delegation' },
    });

    return response.data;
  }

  static async sendFollowUp(taskId: string): Promise<void> {
    const task = await api.get(`/delegations/${taskId}`);

    // Increment follow-up count
    await api.patch(`/delegations/${taskId}`, {
      followUpCount: task.data.followUpCount + 1,
    });

    // Send follow-up notification
    await NotificationService.send({
      userId: task.data.assignedTo,
      title: 'Task Reminder',
      body: `Friendly reminder about: ${task.data.title}`,
      data: { taskId, type: 'follow_up' },
    });
  }

  static async scheduleFollowUp(taskId: string, dueDate: string): Promise<void> {
    const reminderTime = new Date(dueDate);
    reminderTime.setHours(reminderTime.getHours() - 24); // 24 hours before

    await NotificationService.scheduleNotification({
      id: `follow-up-${taskId}`,
      title: 'Task Due Tomorrow',
      body: 'Check on delegated task progress',
      trigger: reminderTime,
      data: { taskId, type: 'scheduled_follow_up' },
    });
  }

  static async getAccountabilityMetrics(assigneeId: string): Promise<{
    completionRate: number;
    averageCompletionTime: number;
    onTimeRate: number;
  }> {
    const tasks = await api.get(`/delegations/by-assignee/${assigneeId}`);

    const completed = tasks.data.filter((t: any) => t.status === 'completed');
    const completionRate = (completed.length / tasks.data.length) * 100;

    const completionTimes = completed.map((t: any) => {
      const created = new Date(t.createdAt);
      const completed = new Date(t.completedAt);
      return (completed.getTime() - created.getTime()) / (1000 * 60 * 60); // hours
    });

    const averageCompletionTime =
      completionTimes.reduce((a: number, b: number) => a + b, 0) / completionTimes.length;

    const onTime = completed.filter((t: any) =>
      !t.dueDate || new Date(t.completedAt) <= new Date(t.dueDate)
    );
    const onTimeRate = (onTime.length / completed.length) * 100;

    return {
      completionRate,
      averageCompletionTime,
      onTimeRate,
    };
  }
}
```

### Daily Briefing Service

```typescript
// mobile/src/features/briefing/services/briefingService.ts

export class BriefingService {
  static async generateBriefing(date?: string): Promise<DailyBriefing> {
    const briefingDate = date || new Date().toISOString().split('T')[0];

    // Aggregate data from all sources
    const [calendar, tasks, meals, health, delegations] = await Promise.all([
      CalendarService.getEventsForDate(briefingDate),
      DelegationService.getTasksForDate(briefingDate),
      MealsService.getMealsForDate(briefingDate),
      HealthService.getMedicationReminders(briefingDate),
      DelegationService.getDelegatedTasks(briefingDate),
    ]);

    // Process and prioritize items
    const priorityItems = this.extractPriorityItems(calendar, tasks, health);
    const delegatedItems = this.formatDelegatedItems(delegations);
    const automatedItems = this.getAutomatedCompletions(briefingDate);
    const upcomingItems = this.getUpcomingItems(briefingDate);

    const briefing: DailyBriefing = {
      id: uuidv4(),
      date: briefingDate,
      generatedAt: new Date().toISOString(),
      priority: priorityItems.slice(0, 5), // Top 5 priority items
      delegated: delegatedItems,
      automated: automatedItems,
      upcoming: upcomingItems.slice(0, 3), // Next 3 upcoming
      summary: {
        totalTasks: priorityItems.length + delegatedItems.length,
        completedYesterday: await this.getYesterdayCompletions(),
        delegatedToday: delegatedItems.length,
        automatedToday: automatedItems.length,
      },
    };

    // Cache briefing
    await AsyncStorage.setItem(`briefing-${briefingDate}`, JSON.stringify(briefing));

    return briefing;
  }

  static async scheduleDelivery(settings: BriefingSettings): Promise<void> {
    // Cancel existing scheduled notifications
    await NotificationService.cancelScheduledNotifications('daily-briefing');

    if (!settings.notificationEnabled) {
      return;
    }

    // Parse delivery time
    const [hours, minutes] = settings.deliveryTime.split(':').map(Number);

    // Schedule for next 30 days
    for (let i = 0; i < 30; i++) {
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + i);
      deliveryDate.setHours(hours, minutes, 0, 0);

      // Skip weekends if configured
      if (!settings.includeWeekend && [0, 6].includes(deliveryDate.getDay())) {
        continue;
      }

      await NotificationService.scheduleNotification({
        id: `daily-briefing-${i}`,
        title: 'Your Daily Briefing is Ready',
        body: 'Tap to view today\'s priorities and delegated tasks',
        trigger: deliveryDate,
        data: { type: 'daily_briefing', date: deliveryDate.toISOString() },
      });
    }
  }

  private static extractPriorityItems(
    calendar: any[],
    tasks: any[],
    health: any[]
  ): BriefingItem[] {
    const items: BriefingItem[] = [];

    // Add high-priority calendar events
    calendar
      .filter(e => e.priority === 'high' || e.allDay)
      .forEach(event => {
        items.push({
          id: event.id,
          type: 'event',
          title: event.title,
          description: event.description,
          time: event.startTime,
          priority: 'high',
          category: 'calendar',
          actionRequired: true,
        });
      });

    // Add urgent tasks
    tasks
      .filter(t => t.priority === 'high' || t.dueToday)
      .forEach(task => {
        items.push({
          id: task.id,
          type: 'task',
          title: task.title,
          description: task.description,
          priority: task.priority,
          category: task.category,
          actionRequired: true,
        });
      });

    // Add medication reminders
    health.forEach(med => {
      items.push({
        id: med.id,
        type: 'reminder',
        title: `Medication: ${med.name}`,
        description: med.instructions,
        time: med.time,
        priority: 'high',
        category: 'health',
        actionRequired: true,
      });
    });

    // Sort by priority and time
    return items.sort((a, b) => {
      if (a.priority !== b.priority) {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      if (a.time && b.time) {
        return new Date(a.time).getTime() - new Date(b.time).getTime();
      }
      return 0;
    });
  }
}
```

## API Contracts

### Mental Load API

```typescript
// GET /api/mental-load/daily
interface GetDailyLoadResponse {
  date: string;
  totalLoad: number;
  categories: LoadCategory[];
  invisibleTasks: InvisibleTask[];
  recommendations: string[];
}

// POST /api/mental-load/calculate
interface CalculateLoadRequest {
  date: string;
  includePredictions: boolean;
}

// GET /api/mental-load/trends
interface GetTrendsResponse {
  daily: Array<{ date: string; load: number }>;
  weekly: Array<{ week: string; average: number }>;
  monthly: Array<{ month: string; average: number }>;
}
```

### Delegation API

```typescript
// POST /api/delegations
interface CreateDelegationRequest {
  title: string;
  description: string;
  category: string;
  assignedTo: string;
  dueDate?: string;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: number;
}

// GET /api/delegations
interface GetDelegationsResponse {
  tasks: DelegationTask[];
  total: number;
  page: number;
  pageSize: number;
}

// PATCH /api/delegations/:id
interface UpdateDelegationRequest {
  status?: 'pending' | 'in_progress' | 'completed';
  assignedTo?: string;
  dueDate?: string;
  notes?: string;
}

// POST /api/delegations/:id/follow-up
interface SendFollowUpRequest {
  message?: string;
  urgency: 'low' | 'normal' | 'high';
}
```

## Data Models

### Core Entities

```typescript
// User Model Extensions
interface UserProfile {
  id: string;
  // ... existing fields
  mentalLoadProfile: {
    averageDailyLoad: number;
    peakLoadTime: string; // "morning" | "afternoon" | "evening"
    stressThreshold: number;
    preferredDelegationStyle: 'direct' | 'suggestive' | 'collaborative';
    automationPreferences: {
      meals: boolean;
      bills: boolean;
      appointments: boolean;
      reminders: boolean;
    };
  };
  partnerProfile?: {
    userId: string;
    delegationAcceptanceRate: number;
    preferredTaskCategories: string[];
    availability: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }>;
  };
}

// Mental Load Metrics
interface MentalLoadMetric {
  id: string;
  userId: string;
  date: string;
  metrics: {
    morningLoad: number;
    afternoonLoad: number;
    eveningLoad: number;
    peakLoad: number;
    invisibleTaskCount: number;
    delegatedTaskCount: number;
    automatedTaskCount: number;
    stressLevel: number; // 1-10
    timeSpentCoordinating: number; // minutes
    interruptionCount: number;
  };
  categories: Array<{
    name: string;
    load: number;
    taskCount: number;
  }>;
  notes?: string;
}

// Transfer Template
interface TransferTemplate {
  id: string;
  name: string;
  description: string;
  category: 'household' | 'childcare' | 'medical' | 'financial' | 'meal' | 'scheduling';
  tasks: Array<{
    title: string;
    description: string;
    frequency: string;
    estimatedTime: number;
    instructions: string[];
    resources: string[];
  }>;
  prerequisites: string[];
  estimatedLearningTime: number; // hours
  difficultyLevel: 'easy' | 'medium' | 'hard';
  createdBy: string;
  successRate: number;
  usageCount: number;
}
```

## Performance Requirements

### Load Time Targets
- App launch: < 2 seconds
- Screen navigation: < 300ms
- Data refresh: < 500ms
- Image loading: < 1 second
- API responses: < 500ms (p95)

### Optimization Strategies

```typescript
// Lazy loading for heavy components
const MentalLoadDashboard = lazy(() =>
  import('../features/mentalLoad/components/MentalLoadDashboard')
);

// Memoized selectors
export const selectFilteredTasks = createSelector(
  [selectAllTasks, selectActiveFilter],
  (tasks, filter) => {
    if (filter === 'all') return tasks;
    return tasks.filter(task => task.status === filter);
  }
);

// Optimized list rendering
const TaskList = memo(({ tasks }: { tasks: Task[] }) => {
  return (
    <FlatList
      data={tasks}
      keyExtractor={item => item.id}
      renderItem={renderTaskItem}
      getItemLayout={(data, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
      })}
      removeClippedSubviews
      maxToRenderPerBatch={10}
      windowSize={10}
    />
  );
});
```

## Security Specifications

### Authentication & Authorization
```typescript
// Token refresh middleware
export const tokenRefreshMiddleware: Middleware = (store) => (next) => async (action) => {
  if (action.type.endsWith('/pending')) {
    const token = store.getState().auth.token;
    const tokenExpiry = store.getState().auth.tokenExpiry;

    if (tokenExpiry && new Date(tokenExpiry) < new Date()) {
      await store.dispatch(refreshToken());
    }
  }

  return next(action);
};

// Secure storage for sensitive data
export const SecureStorage = {
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      await SecureStore.setItemAsync(key, value);
    } else {
      await AsyncStorage.setItem(key, encrypt(value));
    }
  },

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      return await SecureStore.getItemAsync(key);
    } else {
      const encrypted = await AsyncStorage.getItem(key);
      return encrypted ? decrypt(encrypted) : null;
    }
  },
};
```

### Data Encryption
- All API communications over HTTPS
- Sensitive data encrypted at rest
- PII anonymized in analytics
- Secure key storage using Keychain/Keystore

## Testing Requirements

### Unit Testing

```typescript
// Example Redux slice test
describe('mentalLoadSlice', () => {
  it('should calculate daily load correctly', async () => {
    const store = configureStore({
      reducer: { mentalLoad: mentalLoadReducer },
    });

    await store.dispatch(calculateDailyLoad('2024-01-15'));

    const state = store.getState().mentalLoad;
    expect(state.dashboard.todayLoad).toBeGreaterThanOrEqual(0);
    expect(state.dashboard.todayLoad).toBeLessThanOrEqual(100);
    expect(state.dashboard.categories).toHaveLength(greaterThan(0));
  });

  it('should detect invisible tasks', async () => {
    const tasks = await MentalLoadService.detectInvisibleTasks();
    expect(tasks).toContainEqual(
      expect.objectContaining({
        category: 'Invisible Labor',
        frequency: expect.any(String),
      })
    );
  });
});
```

### Integration Testing

```typescript
// Example screen integration test
describe('Mental Load Dashboard', () => {
  it('should display load meter and update on refresh', async () => {
    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <MentalLoadDashboard />
      </Provider>
    );

    expect(getByTestId('load-meter')).toBeTruthy();
    expect(getByText("Today's Mental Load")).toBeTruthy();

    // Trigger refresh
    const scrollView = getByTestId('dashboard-scroll');
    fireEvent.scroll(scrollView, {
      nativeEvent: { contentOffset: { y: -100 } },
    });

    await waitFor(() => {
      expect(getByTestId('load-meter-value')).toHaveTextContent(/\d+%/);
    });
  });
});
```

### E2E Testing

```typescript
// Detox E2E test example
describe('Mental Load Management Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password');
    await element(by.id('login-button')).tap();
  });

  it('should complete delegation flow', async () => {
    await element(by.id('tab-delegate')).tap();
    await element(by.id('create-delegation-button')).tap();

    await element(by.id('task-title')).typeText('Pick up groceries');
    await element(by.id('assignee-select')).tap();
    await element(by.text('Partner')).tap();
    await element(by.id('save-button')).tap();

    await expect(element(by.text('Pick up groceries'))).toBeVisible();
    await expect(element(by.text('Assigned to: Partner'))).toBeVisible();
  });
});
```

## Migration Specifications

### Data Migration Strategy

```typescript
// mobile/src/migrations/mentalLoadMigration.ts

export class MentalLoadMigration {
  static async migrate(): Promise<void> {
    try {
      // 1. Backup existing data
      await this.backupData();

      // 2. Transform missions to delegations
      await this.transformMissions();

      // 3. Initialize mental load metrics
      await this.initializeMetrics();

      // 4. Update user preferences
      await this.updatePreferences();

      // 5. Mark migration complete
      await AsyncStorage.setItem('migration-v2-complete', 'true');

    } catch (error) {
      console.error('Migration failed:', error);
      await this.rollback();
      throw error;
    }
  }

  private static async transformMissions(): Promise<void> {
    const missions = await AsyncStorage.getItem('missions');
    if (!missions) return;

    const missionData = JSON.parse(missions);
    const delegations = missionData.map((mission: any) => ({
      id: mission.id,
      title: mission.title,
      description: mission.description,
      category: mission.category || 'general',
      assignedTo: mission.assignedTo || '',
      assignedBy: mission.createdBy,
      priority: this.mapPriority(mission.difficulty),
      status: this.mapStatus(mission.status),
      createdAt: mission.createdAt,
      estimatedTime: mission.xpReward * 5, // Convert XP to minutes
    }));

    await AsyncStorage.setItem('delegations', JSON.stringify(delegations));
  }

  private static mapPriority(difficulty: string): string {
    const mapping: any = {
      easy: 'low',
      medium: 'medium',
      hard: 'high',
    };
    return mapping[difficulty] || 'medium';
  }

  private static mapStatus(status: string): string {
    const mapping: any = {
      available: 'pending',
      active: 'in_progress',
      completed: 'completed',
    };
    return mapping[status] || 'pending';
  }
}
```

## Appendix: File Structure

```
mobile/
├── app/
│   ├── (drawer)/
│   │   ├── (tabs)/
│   │   │   ├── mental-load-dashboard.tsx
│   │   │   ├── delegation-center.tsx
│   │   │   ├── daily-briefing.tsx
│   │   │   └── meals.tsx
│   │   ├── coordination-hub.tsx
│   │   ├── bill-autopilot.tsx
│   │   ├── transfer-wizard.tsx
│   │   └── settings.tsx
│   └── (modals)/
│       └── quick-delegate.tsx
│
├── src/
│   ├── features/
│   │   ├── mentalLoad/
│   │   │   ├── components/
│   │   │   ├── store/
│   │   │   ├── services/
│   │   │   ├── hooks/
│   │   │   └── types/
│   │   ├── delegation/
│   │   │   ├── components/
│   │   │   ├── store/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── briefing/
│   │   │   ├── components/
│   │   │   ├── store/
│   │   │   ├── services/
│   │   │   └── types/
│   │   └── meals/ (enhanced)
│   │       ├── components/
│   │       │   ├── AutoPilot/
│   │       │   └── RotationPresets/
│   │       └── services/
│   │
│   ├── services/
│   │   ├── mentalLoadCalculator.ts
│   │   ├── delegationEngine.ts
│   │   ├── briefingGenerator.ts
│   │   └── automationRecommender.ts
│   │
│   └── migrations/
│       ├── mentalLoadMigration.ts
│       └── featureFlagMigration.ts
```