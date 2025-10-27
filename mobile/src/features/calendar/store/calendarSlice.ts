import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { LocalCalendarService } from '../services/localCalendarService';

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: string;
  count?: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  weekOfMonth?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  category: string;
  color?: string;
  familyId: string;
  createdBy: string;
  attendees: string[];
  reminders: Reminder[];
  isRecurring: boolean;
  recurrenceRule?: RecurrenceRule;
  isAllDay?: boolean;
}

export interface Reminder {
  id: string;
  eventId: string;
  type: 'notification' | 'email' | 'sms';
  minutesBefore: number;
  isActive: boolean;
}

export interface CalendarState {
  events: CalendarEvent[];
  reminders: Reminder[];
  selectedDate: string;
  viewMode: 'month' | 'week' | 'day';
  categories: string[];
  isLoading: boolean;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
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
} = calendarSlice.actions;

export default calendarSlice.reducer;