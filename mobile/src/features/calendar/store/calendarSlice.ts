import { createSlice, PayloadAction, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { LocalCalendarService } from '../services/localCalendarService';
import { MentalLoadCalculationService } from '../services/mentalLoadCalculationService';
import {
  DailyLoadMetrics,
  WeeklyLoadMetrics,
  LoadIntensity,
  MentalLoadMetrics,
  CalendarEvent,
  RecurrenceRule,
  Reminder,
} from '../types/calendar';
import { RootState } from '@/store';

// Re-export for backwards compatibility
export type { CalendarEvent, RecurrenceRule, Reminder };

export interface CalendarState {
  events: CalendarEvent[];
  reminders: Reminder[];
  selectedDate: string;
  viewMode: 'month' | 'week' | 'day';
  categories: string[];
  isLoading: boolean;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';

  // Mental Load metrics
  loadFilters: {
    intensity?: LoadIntensity[];
    showOnlyHighLoad: boolean;
    loadThreshold: number;
    heatMapView?: boolean;
  };
  dailyLoadCache: Record<string, DailyLoadMetrics>; // date -> metrics
  weeklyLoadCache: Record<string, WeeklyLoadMetrics>; // week start date -> metrics
  heatMapView: boolean;
}

const initialState: CalendarState = {
  events: [],
  reminders: [],
  selectedDate: new Date().toISOString().split('T')[0],
  viewMode: 'month',
  categories: [
    'Work',
    'Personal',
    'Family',
    'Health',
    'Education',
    'Social',
    'Travel',
    'Other',
  ],
  isLoading: false,
  error: null,
  syncStatus: 'idle',

  // Mental Load initial state
  loadFilters: {
    intensity: undefined,
    showOnlyHighLoad: false,
    loadThreshold: 50,
  },
  dailyLoadCache: {},
  weeklyLoadCache: {},
  heatMapView: false,
};

// Async thunks for local storage operations
export const fetchEvents = createAsyncThunk(
  'calendar/fetchEvents',
  async ({ familyId, startDate, endDate }: { familyId: string; startDate?: string; endDate?: string }) => {
    return await LocalCalendarService.getEvents(familyId, startDate, endDate);
  }
);

export const createEvent = createAsyncThunk(
  'calendar/createEvent',
  async ({ familyId, event }: { familyId: string; event: Omit<CalendarEvent, 'id'> }) => {
    return await LocalCalendarService.createEvent(familyId, event);
  }
);

export const updateEvent = createAsyncThunk(
  'calendar/updateEvent',
  async ({ familyId, eventId, updates }: { familyId: string; eventId: string; updates: Partial<CalendarEvent> }) => {
    return await LocalCalendarService.updateEvent(familyId, eventId, updates);
  }
);

export const deleteEvent = createAsyncThunk(
  'calendar/deleteEvent',
  async ({ familyId, eventId }: { familyId: string; eventId: string }) => {
    await LocalCalendarService.deleteEvent(familyId, eventId);
    return eventId;
  }
);

export const fetchReminders = createAsyncThunk(
  'calendar/fetchReminders',
  async (familyId: string) => {
    return await LocalCalendarService.getReminders(familyId);
  }
);

export const createReminder = createAsyncThunk(
  'calendar/createReminder',
  async ({ familyId, reminder }: { familyId: string; reminder: Omit<Reminder, 'id'> }) => {
    return await LocalCalendarService.createReminder(familyId, reminder);
  }
);

export const updateReminder = createAsyncThunk(
  'calendar/updateReminder',
  async ({ familyId, reminderId, updates }: { familyId: string; reminderId: string; updates: Partial<Reminder> }) => {
    return await LocalCalendarService.updateReminder(familyId, reminderId, updates);
  }
);

export const deleteReminder = createAsyncThunk(
  'calendar/deleteReminder',
  async ({ familyId, reminderId }: { familyId: string; reminderId: string }) => {
    await LocalCalendarService.deleteReminder(familyId, reminderId);
    return reminderId;
  }
);

const calendarSlice = createSlice({
  name: 'calendar',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setEvents: (state, action: PayloadAction<CalendarEvent[]>) => {
      state.events = action.payload;
    },
    addEvent: (state, action: PayloadAction<CalendarEvent>) => {
      state.events.push(action.payload);
    },
    updateEventLocal: (state, action: PayloadAction<CalendarEvent>) => {
      const index = state.events.findIndex(e => e.id === action.payload.id);
      if (index !== -1) {
        state.events[index] = action.payload;
      }
    },
    removeEvent: (state, action: PayloadAction<string>) => {
      state.events = state.events.filter(e => e.id !== action.payload);
    },
    setReminders: (state, action: PayloadAction<Reminder[]>) => {
      state.reminders = action.payload;
    },
    addReminder: (state, action: PayloadAction<Reminder>) => {
      state.reminders.push(action.payload);
    },
    updateReminderLocal: (state, action: PayloadAction<Reminder>) => {
      const index = state.reminders.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.reminders[index] = action.payload;
      }
    },
    removeReminder: (state, action: PayloadAction<string>) => {
      state.reminders = state.reminders.filter(r => r.id !== action.payload);
    },
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    setViewMode: (state, action: PayloadAction<'month' | 'week' | 'day'>) => {
      state.viewMode = action.payload;
    },
    setSyncStatus: (state, action: PayloadAction<'idle' | 'syncing' | 'success' | 'error'>) => {
      state.syncStatus = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },

    // Mental Load reducers
    setLoadFilters: (state, action: PayloadAction<Partial<CalendarState['loadFilters']>>) => {
      state.loadFilters = { ...state.loadFilters, ...action.payload };
    },
    toggleHeatMapView: (state) => {
      state.heatMapView = !state.heatMapView;
    },
    setHeatMapView: (state, action: PayloadAction<boolean>) => {
      state.heatMapView = action.payload;
    },
    cacheDailyLoad: (state, action: PayloadAction<{ date: string; metrics: DailyLoadMetrics }>) => {
      state.dailyLoadCache[action.payload.date] = action.payload.metrics;
    },
    cacheWeeklyLoad: (state, action: PayloadAction<{ startDate: string; metrics: WeeklyLoadMetrics }>) => {
      state.weeklyLoadCache[action.payload.startDate] = action.payload.metrics;
    },
    clearLoadCache: (state) => {
      state.dailyLoadCache = {};
      state.weeklyLoadCache = {};
    },
    setLoadThreshold: (state, action: PayloadAction<number>) => {
      state.loadFilters.loadThreshold = action.payload;
    },
    setLoadIntensityFilter: (state, action: PayloadAction<LoadIntensity[] | undefined>) => {
      state.loadFilters.intensity = action.payload;
    },
    toggleHighLoadFilter: (state) => {
      state.loadFilters.showOnlyHighLoad = !state.loadFilters.showOnlyHighLoad;
    },
  },
  extraReducers: (builder) => {
    // Fetch events
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch events';
      })
      
    // Create event
    builder
      .addCase(createEvent.fulfilled, (state, action) => {
        state.events.push(action.payload);
      })
      
    // Update event
    builder
      .addCase(updateEvent.fulfilled, (state, action) => {
        const index = state.events.findIndex(e => e.id === action.payload.id);
        if (index !== -1) {
          state.events[index] = action.payload;
        }
      })
      
    // Delete event
    builder
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.events = state.events.filter(e => e.id !== action.payload);
      })
      
    // Fetch reminders
    builder
      .addCase(fetchReminders.fulfilled, (state, action) => {
        state.reminders = action.payload;
      })
      
    // Create reminder
    builder
      .addCase(createReminder.fulfilled, (state, action) => {
        state.reminders.push(action.payload);
      })
      
    // Update reminder
    builder
      .addCase(updateReminder.fulfilled, (state, action) => {
        const index = state.reminders.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.reminders[index] = action.payload;
        }
      })
      
    // Delete reminder
    builder
      .addCase(deleteReminder.fulfilled, (state, action) => {
        state.reminders = state.reminders.filter(r => r.id !== action.payload);
      });
  },
});

export const {
  setLoading,
  setEvents,
  addEvent,
  updateEventLocal,
  removeEvent,
  setReminders,
  addReminder,
  updateReminderLocal,
  removeReminder,
  setSelectedDate,
  setViewMode,
  setSyncStatus,
  setError,
  clearError,
  // Mental Load actions
  setLoadFilters,
  toggleHeatMapView,
  setHeatMapView,
  cacheDailyLoad,
  cacheWeeklyLoad,
  clearLoadCache,
  setLoadThreshold,
  setLoadIntensityFilter,
  toggleHighLoadFilter,
} = calendarSlice.actions;

// Base selectors
export const selectCalendarState = (state: RootState) => state.calendar;
export const selectEvents = (state: RootState) => state.calendar.events;
export const selectSelectedDate = (state: RootState) => state.calendar.selectedDate;
export const selectViewMode = (state: RootState) => state.calendar.viewMode;
export const selectLoadFilters = (state: RootState) => state.calendar.loadFilters;
export const selectHeatMapView = (state: RootState) => state.calendar.heatMapView;
export const selectDailyLoadCache = (state: RootState) => state.calendar.dailyLoadCache;
export const selectWeeklyLoadCache = (state: RootState) => state.calendar.weeklyLoadCache;

// Mental Load Selectors with memoization
export const selectFilteredEventsByLoad = createSelector(
  [selectEvents, selectLoadFilters, (state: RootState) => state.mentalLoad?.invisibleTasks || []],
  (events, filters, invisibleTasks) => {
    if (!filters.intensity && !filters.showOnlyHighLoad) {
      return events;
    }

    return events.filter(event => {
      const loadMetrics = MentalLoadCalculationService.calculateEventLoad(event, invisibleTasks);

      if (filters.showOnlyHighLoad && loadMetrics.score < filters.loadThreshold) {
        return false;
      }

      if (filters.intensity && filters.intensity.length > 0) {
        return filters.intensity.includes(loadMetrics.intensity);
      }

      return true;
    });
  }
);

export const selectDailyLoadMetrics = createSelector(
  [
    selectEvents,
    selectSelectedDate,
    selectDailyLoadCache,
    (state: RootState) => state.mentalLoad?.invisibleTasks || [],
    (state: RootState) => state.mentalLoad?.categories || []
  ],
  (events, selectedDate, cache, invisibleTasks, categories) => {
    // Check cache first
    if (cache[selectedDate]) {
      return cache[selectedDate];
    }

    // Calculate fresh metrics
    return MentalLoadCalculationService.calculateDailyLoad(
      selectedDate,
      events,
      invisibleTasks,
      categories
    );
  }
);

export const selectWeeklyLoadMetrics = createSelector(
  [
    selectEvents,
    selectSelectedDate,
    selectWeeklyLoadCache,
    (state: RootState) => state.mentalLoad?.invisibleTasks || [],
    (state: RootState) => state.mentalLoad?.categories || []
  ],
  (events, selectedDate, cache, invisibleTasks, categories) => {
    const weekStart = new Date(selectedDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];

    // Check cache first
    if (cache[weekStartStr]) {
      return cache[weekStartStr];
    }

    // Calculate fresh metrics
    return MentalLoadCalculationService.calculateWeeklyLoad(
      weekStart,
      events,
      invisibleTasks,
      categories
    );
  }
);

export const selectEventsWithLoad = createSelector(
  [selectEvents, (state: RootState) => state.mentalLoad?.invisibleTasks || []],
  (events, invisibleTasks) => {
    return events.map(event => ({
      ...event,
      mentalLoad: event.mentalLoad || MentalLoadCalculationService.calculateEventLoad(event, invisibleTasks)
    }));
  }
);

export default calendarSlice.reducer;