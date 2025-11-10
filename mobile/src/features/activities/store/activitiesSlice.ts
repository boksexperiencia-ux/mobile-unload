/**
 * Activities Redux Slice
 * Manages activities, birthdays, traditions, and travel plans
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/store';
import type {
  Activity,
  Birthday,
  Tradition,
  TravelPlan,
  ActivityFilters,
  ActivitiesStats,
} from '../types';

// State interface
export interface ActivitiesState {
  // Activities
  activities: Activity[];
  birthdays: Birthday[];
  traditions: Tradition[];
  travelPlans: TravelPlan[];

  // Current selections
  selectedActivity: Activity | null;
  selectedBirthday: Birthday | null;
  selectedTradition: Tradition | null;
  selectedTravelPlan: TravelPlan | null;

  // Filters
  filters: ActivityFilters;

  // Statistics
  stats: ActivitiesStats;

  // UI state
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  // View preferences
  viewMode: 'list' | 'calendar' | 'grid';
  sortBy: 'date' | 'title' | 'category';
  sortOrder: 'asc' | 'desc';
}

// Initial state
const initialState: ActivitiesState = {
  activities: [],
  birthdays: [],
  traditions: [],
  travelPlans: [],
  selectedActivity: null,
  selectedBirthday: null,
  selectedTradition: null,
  selectedTravelPlan: null,
  filters: {},
  stats: {
    totalActivities: 0,
    upcomingActivities: 0,
    activitiesThisMonth: 0,
    upcomingBirthdays: 0,
    activeTraditions: 0,
    activeTravelPlans: 0,
  },
  isLoading: false,
  isSaving: false,
  error: null,
  viewMode: 'list',
  sortBy: 'date',
  sortOrder: 'asc',
};

// Async thunks (placeholders for API integration)

export const fetchActivities = createAsyncThunk<{
  activities: Activity[];
  birthdays: Birthday[];
  traditions: Tradition[];
  travelPlans: TravelPlan[];
}>(
  'activities/fetchActivities',
  async () => {
    // TODO: Implement API call
    // For now, return mock data or empty array
    return {
      activities: [],
      birthdays: [],
      traditions: [],
      travelPlans: [],
    };
  }
);

export const createActivity = createAsyncThunk(
  'activities/createActivity',
  async (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => {
    // TODO: Implement API call
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newActivity;
  }
);

export const updateActivity = createAsyncThunk(
  'activities/updateActivity',
  async (activity: Activity) => {
    // TODO: Implement API call
    return {
      ...activity,
      updatedAt: new Date().toISOString(),
    };
  }
);

export const deleteActivity = createAsyncThunk(
  'activities/deleteActivity',
  async (activityId: string) => {
    // TODO: Implement API call
    return activityId;
  }
);

export const createBirthday = createAsyncThunk(
  'activities/createBirthday',
  async (birthday: Omit<Birthday, 'id'>) => {
    // TODO: Implement API call
    const newBirthday: Birthday = {
      ...birthday,
      id: Date.now().toString(),
    };
    return newBirthday;
  }
);

export const updateBirthday = createAsyncThunk(
  'activities/updateBirthday',
  async (birthday: Birthday) => {
    // TODO: Implement API call
    return birthday;
  }
);

export const deleteBirthday = createAsyncThunk(
  'activities/deleteBirthday',
  async (birthdayId: string) => {
    // TODO: Implement API call
    return birthdayId;
  }
);

export const createTradition = createAsyncThunk(
  'activities/createTradition',
  async (tradition: Omit<Tradition, 'id'>) => {
    // TODO: Implement API call
    const newTradition: Tradition = {
      ...tradition,
      id: Date.now().toString(),
    };
    return newTradition;
  }
);

export const updateTradition = createAsyncThunk(
  'activities/updateTradition',
  async (tradition: Tradition) => {
    // TODO: Implement API call
    return tradition;
  }
);

export const deleteTradition = createAsyncThunk(
  'activities/deleteTradition',
  async (traditionId: string) => {
    // TODO: Implement API call
    return traditionId;
  }
);

export const createTravelPlan = createAsyncThunk(
  'activities/createTravelPlan',
  async (travelPlan: Omit<TravelPlan, 'id'>) => {
    // TODO: Implement API call
    const newTravelPlan: TravelPlan = {
      ...travelPlan,
      id: Date.now().toString(),
    };
    return newTravelPlan;
  }
);

export const updateTravelPlan = createAsyncThunk(
  'activities/updateTravelPlan',
  async (travelPlan: TravelPlan) => {
    // TODO: Implement API call
    return travelPlan;
  }
);

export const deleteTravelPlan = createAsyncThunk(
  'activities/deleteTravelPlan',
  async (travelPlanId: string) => {
    // TODO: Implement API call
    return travelPlanId;
  }
);

// Slice
const activitiesSlice = createSlice({
  name: 'activities',
  initialState,
  reducers: {
    // Selection
    setSelectedActivity: (state, action: PayloadAction<Activity | null>) => {
      state.selectedActivity = action.payload;
    },
    setSelectedBirthday: (state, action: PayloadAction<Birthday | null>) => {
      state.selectedBirthday = action.payload;
    },
    setSelectedTradition: (state, action: PayloadAction<Tradition | null>) => {
      state.selectedTradition = action.payload;
    },
    setSelectedTravelPlan: (state, action: PayloadAction<TravelPlan | null>) => {
      state.selectedTravelPlan = action.payload;
    },

    // Filters
    setFilters: (state, action: PayloadAction<Partial<ActivityFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },

    // View preferences
    setViewMode: (state, action: PayloadAction<'list' | 'calendar' | 'grid'>) => {
      state.viewMode = action.payload;
    },
    setSortBy: (state, action: PayloadAction<'date' | 'title' | 'category'>) => {
      state.sortBy = action.payload;
    },
    toggleSortOrder: (state) => {
      state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
    },

    // Error handling
    clearError: (state) => {
      state.error = null;
    },

    // Manual updates
    addActivity: (state, action: PayloadAction<Activity>) => {
      state.activities.push(action.payload);
      state.stats.totalActivities++;
    },
    addBirthday: (state, action: PayloadAction<Birthday>) => {
      state.birthdays.push(action.payload);
    },
    addTradition: (state, action: PayloadAction<Tradition>) => {
      state.traditions.push(action.payload);
      if (action.payload.isActive) {
        state.stats.activeTraditions++;
      }
    },
    addTravelPlan: (state, action: PayloadAction<TravelPlan>) => {
      state.travelPlans.push(action.payload);
      if (action.payload.status === 'planning' || action.payload.status === 'booked') {
        state.stats.activeTravelPlans++;
      }
    },
  },

  extraReducers: (builder) => {
    // Fetch activities
    builder
      .addCase(fetchActivities.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activities = action.payload.activities;
        state.birthdays = action.payload.birthdays;
        state.traditions = action.payload.traditions;
        state.travelPlans = action.payload.travelPlans;

        // Update stats
        state.stats.totalActivities = action.payload.activities.length;
        state.stats.activeTraditions = action.payload.traditions.filter(
          (t) => t.isActive
        ).length;
        state.stats.activeTravelPlans = action.payload.travelPlans.filter(
          (t) => t.status === 'planning' || t.status === 'booked'
        ).length;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch activities';
      });

    // Create activity
    builder
      .addCase(createActivity.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(createActivity.fulfilled, (state, action) => {
        state.isSaving = false;
        state.activities.push(action.payload);
        state.stats.totalActivities++;
      })
      .addCase(createActivity.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || 'Failed to create activity';
      });

    // Update activity
    builder
      .addCase(updateActivity.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(updateActivity.fulfilled, (state, action) => {
        state.isSaving = false;
        const index = state.activities.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.activities[index] = action.payload;
        }
      })
      .addCase(updateActivity.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.error.message || 'Failed to update activity';
      });

    // Delete activity
    builder
      .addCase(deleteActivity.fulfilled, (state, action) => {
        state.activities = state.activities.filter((a) => a.id !== action.payload);
        state.stats.totalActivities--;
        if (state.selectedActivity?.id === action.payload) {
          state.selectedActivity = null;
        }
      });

    // Birthday CRUD
    builder
      .addCase(createBirthday.fulfilled, (state, action) => {
        state.birthdays.push(action.payload);
      })
      .addCase(updateBirthday.fulfilled, (state, action) => {
        const index = state.birthdays.findIndex((b) => b.id === action.payload.id);
        if (index !== -1) {
          state.birthdays[index] = action.payload;
        }
      })
      .addCase(deleteBirthday.fulfilled, (state, action) => {
        state.birthdays = state.birthdays.filter((b) => b.id !== action.payload);
      });

    // Tradition CRUD
    builder
      .addCase(createTradition.fulfilled, (state, action) => {
        state.traditions.push(action.payload);
        if (action.payload.isActive) {
          state.stats.activeTraditions++;
        }
      })
      .addCase(updateTradition.fulfilled, (state, action) => {
        const index = state.traditions.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.traditions[index] = action.payload;
        }
      })
      .addCase(deleteTradition.fulfilled, (state, action) => {
        state.traditions = state.traditions.filter((t) => t.id !== action.payload);
      });

    // Travel Plan CRUD
    builder
      .addCase(createTravelPlan.fulfilled, (state, action) => {
        state.travelPlans.push(action.payload);
        if (
          action.payload.status === 'planning' ||
          action.payload.status === 'booked'
        ) {
          state.stats.activeTravelPlans++;
        }
      })
      .addCase(updateTravelPlan.fulfilled, (state, action) => {
        const index = state.travelPlans.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.travelPlans[index] = action.payload;
        }
      })
      .addCase(deleteTravelPlan.fulfilled, (state, action) => {
        state.travelPlans = state.travelPlans.filter((t) => t.id !== action.payload);
      });
  },
});

// Actions
export const {
  setSelectedActivity,
  setSelectedBirthday,
  setSelectedTradition,
  setSelectedTravelPlan,
  setFilters,
  clearFilters,
  setViewMode,
  setSortBy,
  toggleSortOrder,
  clearError,
  addActivity,
  addBirthday,
  addTradition,
  addTravelPlan,
} = activitiesSlice.actions;

// Selectors
export const selectActivities = (state: RootState) => state.activities.activities;
export const selectBirthdays = (state: RootState) => state.activities.birthdays;
export const selectTraditions = (state: RootState) => state.activities.traditions;
export const selectTravelPlans = (state: RootState) => state.activities.travelPlans;
export const selectSelectedActivity = (state: RootState) =>
  state.activities.selectedActivity;
export const selectSelectedBirthday = (state: RootState) =>
  state.activities.selectedBirthday;
export const selectSelectedTradition = (state: RootState) =>
  state.activities.selectedTradition;
export const selectSelectedTravelPlan = (state: RootState) =>
  state.activities.selectedTravelPlan;
export const selectFilters = (state: RootState) => state.activities.filters;
export const selectStats = (state: RootState) => state.activities.stats;
export const selectIsLoading = (state: RootState) => state.activities.isLoading;
export const selectIsSaving = (state: RootState) => state.activities.isSaving;
export const selectError = (state: RootState) => state.activities.error;
export const selectViewMode = (state: RootState) => state.activities.viewMode;

// Computed selectors
export const selectUpcomingActivities = (state: RootState) => {
  const now = new Date();
  return state.activities.activities.filter(
    (activity) => new Date(activity.date) > now
  );
};

export const selectUpcomingBirthdays = (state: RootState) => {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return state.activities.birthdays.filter((birthday) => {
    const birthdayDate = new Date(birthday.date);
    return birthdayDate >= now && birthdayDate <= thirtyDaysFromNow;
  });
};

export const selectActiveTraditions = (state: RootState) =>
  state.activities.traditions.filter((t) => t.isActive);

export const selectActiveTravelPlans = (state: RootState) =>
  state.activities.travelPlans.filter(
    (t) => t.status === 'planning' || t.status === 'booked'
  );

export default activitiesSlice.reducer;
