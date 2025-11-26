import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import {
  BriefingSettings,
  BriefingContent,
  BriefingSection,
  BriefingItem,
  BriefingTemplate,
  BriefingVariant,
  BriefingHistoryFilter
} from '../types';
import BriefingGenerator, { AggregatedData } from '../services/briefingGenerator';

export interface DailyBriefingState {
  currentBriefing: BriefingContent | null;
  briefingHistory: BriefingContent[];
  settings: BriefingSettings;
  templates: BriefingTemplate[];
  notificationId: string | null;
  isGenerating: boolean;
  isScheduling: boolean;
  lastGenerated: string | null;
  nextScheduled: string | null;
  error: string | null;
}

const defaultSettings: BriefingSettings = {
  enabled: true,
  deliveryTime: '07:00:00',
  eveningDeliveryTime: '20:00:00',
  deliveryMethod: 'notification',
  includeSections: {
    todaysTasks: true,
    upcomingEvents: true,
    mentalLoadSummary: true,
    delegatedTasks: true,
    mealPlan: true,
    budgetUpdate: false,
    familyUpdates: true,
    weatherInfo: true,
    healthReminders: true,
  },
  weekendSchedule: true,
  language: 'en',
  briefingLength: 'medium',
  enableMorningBriefing: true,
  enableEveningBriefing: false,
};

const defaultTemplates: BriefingTemplate[] = [
  {
    id: 'minimal',
    name: 'Minimal Morning',
    description: 'Just the essentials for a quick morning review',
    isDefault: true,
    settings: {
      briefingLength: 'short',
      includeSections: {
        todaysTasks: true,
        upcomingEvents: true,
        mentalLoadSummary: false,
        delegatedTasks: true,
        mealPlan: false,
        budgetUpdate: false,
        familyUpdates: false,
        weatherInfo: false,
        healthReminders: false,
      },
    },
  },
  {
    id: 'comprehensive',
    name: 'Comprehensive Daily',
    description: 'Full daily overview with all available information',
    isDefault: true,
    settings: {
      briefingLength: 'detailed',
      includeSections: {
        todaysTasks: true,
        upcomingEvents: true,
        mentalLoadSummary: true,
        delegatedTasks: true,
        mealPlan: true,
        budgetUpdate: true,
        familyUpdates: true,
        weatherInfo: true,
        healthReminders: true,
      },
    },
  },
  {
    id: 'weekend',
    name: 'Weekend Mode',
    description: 'Relaxed briefing for weekends',
    isDefault: true,
    settings: {
      briefingLength: 'medium',
      includeSections: {
        todaysTasks: true,
        upcomingEvents: true,
        mentalLoadSummary: false,
        delegatedTasks: false,
        mealPlan: true,
        budgetUpdate: false,
        familyUpdates: true,
        weatherInfo: true,
        healthReminders: false,
      },
    },
  },
];

const initialState: DailyBriefingState = {
  currentBriefing: null,
  briefingHistory: [],
  settings: defaultSettings,
  templates: defaultTemplates,
  notificationId: null,
  isGenerating: false,
  isScheduling: false,
  lastGenerated: null,
  nextScheduled: null,
  error: null,
};

// Storage keys
const BRIEFING_SETTINGS_KEY = '@DailyBriefing:settings';
const BRIEFING_HISTORY_KEY = '@DailyBriefing:history';
const NOTIFICATION_ID_KEY = '@DailyBriefing:notificationId';


// Async thunks
export const generateBriefing = createAsyncThunk(
  'dailyBriefing/generate',
  async (
    { userId, familyId, variant = 'morning' }: {
      userId: string;
      familyId: string;
      variant?: BriefingVariant
    },
    { getState }
  ) => {
    const state = getState() as any;
    const settings = state.dailyBriefing.settings;

    // Aggregate data from all features
    const aggregatedData: AggregatedData = {
      tasks: state.missions?.missions || [],
      events: state.calendar?.events || [],
      delegations: state.delegation?.delegations || [],
      meals: state.meals?.meals || [],
      health: state.health?.reminders || [],
      budget: [
        ...(state.budget?.transactions || []),
        ...(state.budget?.alerts || [])
      ],
      family: state.family?.updates || [],
      mentalLoad: state.mentalLoad,
    };

    // Generate briefing using the service
    const generator = new BriefingGenerator(settings, variant);
    const briefing = await generator.generate(userId, familyId, aggregatedData);

    // Save to history
    const existingHistory = await AsyncStorage.getItem(`${BRIEFING_HISTORY_KEY}:${userId}`);
    const history = existingHistory ? JSON.parse(existingHistory) : [];
    const updatedHistory = [briefing, ...history].slice(0, 30); // Keep last 30 briefings

    await AsyncStorage.setItem(
      `${BRIEFING_HISTORY_KEY}:${userId}`,
      JSON.stringify(updatedHistory)
    );

    return briefing;
  }
);

export const updateSettings = createAsyncThunk(
  'dailyBriefing/updateSettings',
  async (newSettings: Partial<BriefingSettings>) => {
    await AsyncStorage.setItem(BRIEFING_SETTINGS_KEY, JSON.stringify(newSettings));
    return newSettings;
  }
);

export const scheduleDelivery = createAsyncThunk(
  'dailyBriefing/scheduleDelivery',
  async ({ time, userId }: { time: string; userId: string }) => {
    // Cancel existing notification if any
    const existingId = await AsyncStorage.getItem(`${NOTIFICATION_ID_KEY}:${userId}`);
    if (existingId) {
      await Notifications.cancelScheduledNotificationAsync(existingId);
    }

    // Parse time (HH:MM:SS format)
    const [hours, minutes] = time.split(':').map(Number);

    // Schedule new notification
    const trigger: Notifications.CalendarTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour: hours,
      minute: minutes,
      repeats: true,
    };

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Your Daily Briefing is Ready',
        body: 'Tap to view your personalized daily overview',
        data: { screen: 'briefing' },
        sound: true,
      },
      trigger,
    });

    // Save notification ID
    await AsyncStorage.setItem(`${NOTIFICATION_ID_KEY}:${userId}`, notificationId);

    // Calculate next scheduled time
    const now = new Date();
    const scheduled = new Date();
    scheduled.setHours(hours, minutes, 0, 0);
    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }

    return {
      notificationId,
      nextScheduled: scheduled.toISOString(),
    };
  }
);

export const loadBriefingHistory = createAsyncThunk(
  'dailyBriefing/loadHistory',
  async (userId: string) => {
    const historyJson = await AsyncStorage.getItem(`${BRIEFING_HISTORY_KEY}:${userId}`);
    return historyJson ? JSON.parse(historyJson) : [];
  }
);

export const markBriefingAsRead = createAsyncThunk(
  'dailyBriefing/markAsRead',
  async (briefingId: string) => {
    return briefingId;
  }
);

export const applyTemplate = createAsyncThunk(
  'dailyBriefing/applyTemplate',
  async (templateId: string, { getState }) => {
    const state = getState() as any;
    const template = state.dailyBriefing.templates.find((t: BriefingTemplate) => t.id === templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    const newSettings = { ...state.dailyBriefing.settings, ...template.settings };
    await AsyncStorage.setItem(BRIEFING_SETTINGS_KEY, JSON.stringify(newSettings));
    return newSettings;
  }
);

const dailyBriefingSlice = createSlice({
  name: 'dailyBriefing',
  initialState,
  reducers: {
    setCurrentBriefing: (state, action: PayloadAction<BriefingContent | null>) => {
      state.currentBriefing = action.payload;
    },
    clearHistory: (state) => {
      state.briefingHistory = [];
    },
    updateSectionPreference: (state, action: PayloadAction<{ section: keyof BriefingSettings['includeSections']; enabled: boolean }>) => {
      state.settings.includeSections[action.payload.section] = action.payload.enabled;
    },
    setBriefingLength: (state, action: PayloadAction<BriefingSettings['briefingLength']>) => {
      state.settings.briefingLength = action.payload;
    },
    setDeliveryMethod: (state, action: PayloadAction<BriefingSettings['deliveryMethod']>) => {
      state.settings.deliveryMethod = action.payload;
    },
    toggleBriefing: (state, action: PayloadAction<boolean>) => {
      state.settings.enabled = action.payload;
    },
    addCustomTemplate: (state, action: PayloadAction<BriefingTemplate>) => {
      state.templates.push(action.payload);
    },
    removeTemplate: (state, action: PayloadAction<string>) => {
      state.templates = state.templates.filter(t => t.id !== action.payload || t.isDefault);
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate briefing
      .addCase(generateBriefing.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateBriefing.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.currentBriefing = action.payload;
        state.lastGenerated = action.payload.generatedAt;
        // Add to history (keep last 7 days)
        state.briefingHistory = [action.payload, ...state.briefingHistory].slice(0, 7);
      })
      .addCase(generateBriefing.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.error.message || 'Failed to generate briefing';
      })

      // Update settings
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.settings = { ...state.settings, ...action.payload };
      })

      // Schedule delivery
      .addCase(scheduleDelivery.pending, (state) => {
        state.isScheduling = true;
        state.error = null;
      })
      .addCase(scheduleDelivery.fulfilled, (state, action) => {
        state.isScheduling = false;
        state.notificationId = action.payload.notificationId;
        state.nextScheduled = action.payload.nextScheduled;
      })
      .addCase(scheduleDelivery.rejected, (state, action) => {
        state.isScheduling = false;
        state.error = action.error.message || 'Failed to schedule delivery';
      })

      // Load history
      .addCase(loadBriefingHistory.fulfilled, (state, action) => {
        state.briefingHistory = action.payload;
      })

      // Mark as read
      .addCase(markBriefingAsRead.fulfilled, (state, action) => {
        if (state.currentBriefing?.id === action.payload) {
          state.currentBriefing.readStatus = true;
        }
        const historyItem = state.briefingHistory.find(b => b.id === action.payload);
        if (historyItem) {
          historyItem.readStatus = true;
        }
      })

      // Apply template
      .addCase(applyTemplate.fulfilled, (state, action) => {
        state.settings = action.payload;
      });
  },
});

// Selectors
export const selectDailyBriefingState = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing;
export const selectCurrentBriefing = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.currentBriefing;
export const selectBriefingSettings = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.settings;
export const selectBriefingHistory = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.briefingHistory;
export const selectBriefingTemplates = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.templates;
export const selectNextScheduled = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.nextScheduled;
export const selectIsBriefingEnabled = (state: { dailyBriefing: DailyBriefingState }) => state.dailyBriefing.settings.enabled;
export const selectUnreadBriefings = (state: { dailyBriefing: DailyBriefingState }) =>
  state.dailyBriefing.briefingHistory.filter(b => !b.readStatus);

export const {
  setCurrentBriefing,
  clearHistory,
  updateSectionPreference,
  setBriefingLength,
  setDeliveryMethod,
  toggleBriefing,
  addCustomTemplate,
  removeTemplate,
  setError,
} = dailyBriefingSlice.actions;

export default dailyBriefingSlice.reducer;