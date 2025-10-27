import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { HealthService } from '../services/healthService';
import {
  HealthRecord,
  Medication,
  EmergencyContact,
  HealthGoal,
  WellnessActivity,
  HealthAnalytics,
  CreateHealthRecordRequest,
  CreateMedicationRequest,
  CreateEmergencyContactRequest,
  CreateHealthGoalRequest,
  UpdateHealthGoalProgressRequest,
} from '../types/health';

interface HealthState {
  healthRecords: { [memberId: string]: HealthRecord[] };
  medications: { [memberId: string]: Medication[] };
  emergencyContacts: EmergencyContact[];
  healthGoals: { [memberId: string]: HealthGoal[] };
  wellnessActivities: { [memberId: string]: WellnessActivity[] };
  analytics: { [memberId: string]: HealthAnalytics };
  upcomingReminders: any[];
  overdueReminders: any[];
  loading: {
    healthRecords: boolean;
    medications: boolean;
    emergencyContacts: boolean;
    healthGoals: boolean;
    wellnessActivities: boolean;
    analytics: boolean;
    reminders: boolean;
  };
  error: string | null;
}

const initialState: HealthState = {
  healthRecords: {},
  medications: {},
  emergencyContacts: [],
  healthGoals: {},
  wellnessActivities: {},
  analytics: {},
  upcomingReminders: [],
  overdueReminders: [],
  loading: {
    healthRecords: false,
    medications: false,
    emergencyContacts: false,
    healthGoals: false,
    wellnessActivities: false,
    analytics: false,
    reminders: false,
  },
  error: null,
};

// Health Records Thunks
export const fetchHealthRecords = createAsyncThunk(
  'health/fetchHealthRecords',
  async (familyMemberId: string) => {
    const records = await HealthService.getHealthRecordsForMember(familyMemberId);
    return { familyMemberId, records };
  }
);

export const createHealthRecord = createAsyncThunk(
  'health/createHealthRecord',
  async (record: CreateHealthRecordRequest) => {
    const newRecord = await HealthService.createHealthRecord(record);
    return newRecord;
  }
);

export const updateHealthRecord = createAsyncThunk(
  'health/updateHealthRecord',
  async ({ id, updates }: { id: string; updates: Partial<HealthRecord> }) => {
    const updatedRecord = await HealthService.updateHealthRecord(id, updates);
    return updatedRecord;
  }
);

export const deleteHealthRecord = createAsyncThunk(
  'health/deleteHealthRecord',
  async (id: string) => {
    await HealthService.deleteHealthRecord(id);
    return id;
  }
);

// Medications Thunks
export const fetchMedications = createAsyncThunk(
  'health/fetchMedications',
  async (familyMemberId: string) => {
    const medications = await HealthService.getMedicationsForMember(familyMemberId);
    return { familyMemberId, medications };
  }
);

export const createMedication = createAsyncThunk(
  'health/createMedication',
  async (medication: CreateMedicationRequest) => {
    const newMedication = await HealthService.createMedication(medication);
    return newMedication;
  }
);

export const updateMedication = createAsyncThunk(
  'health/updateMedication',
  async ({ id, updates }: { id: string; updates: Partial<Medication> }) => {
    const updatedMedication = await HealthService.updateMedication(id, updates);
    return updatedMedication;
  }
);

export const deleteMedication = createAsyncThunk(
  'health/deleteMedication',
  async (id: string) => {
    await HealthService.deleteMedication(id);
    return id;
  }
);

export const markMedicationTaken = createAsyncThunk(
  'health/markMedicationTaken',
  async ({ medicationId, reminderId }: { medicationId: string; reminderId: string }) => {
    await HealthService.markMedicationTaken(medicationId, reminderId);
    return { medicationId, reminderId };
  }
);

// Emergency Contacts Thunks
export const fetchEmergencyContacts = createAsyncThunk(
  'health/fetchEmergencyContacts',
  async (familyId: string) => {
    return await HealthService.getEmergencyContacts(familyId);
  }
);

export const createEmergencyContact = createAsyncThunk(
  'health/createEmergencyContact',
  async (contact: CreateEmergencyContactRequest) => {
    return await HealthService.createEmergencyContact(contact);
  }
);

export const updateEmergencyContact = createAsyncThunk(
  'health/updateEmergencyContact',
  async ({ id, updates }: { id: string; updates: Partial<EmergencyContact> }) => {
    return await HealthService.updateEmergencyContact(id, updates);
  }
);

export const deleteEmergencyContact = createAsyncThunk(
  'health/deleteEmergencyContact',
  async (id: string) => {
    await HealthService.deleteEmergencyContact(id);
    return id;
  }
);

// Health Goals Thunks
export const fetchHealthGoals = createAsyncThunk(
  'health/fetchHealthGoals',
  async (familyMemberId: string) => {
    const goals = await HealthService.getHealthGoalsForMember(familyMemberId);
    return { familyMemberId, goals };
  }
);

export const createHealthGoal = createAsyncThunk(
  'health/createHealthGoal',
  async (goal: CreateHealthGoalRequest) => {
    return await HealthService.createHealthGoal(goal);
  }
);

export const updateHealthGoal = createAsyncThunk(
  'health/updateHealthGoal',
  async ({ id, updates }: { id: string; updates: Partial<HealthGoal> }) => {
    return await HealthService.updateHealthGoal(id, updates);
  }
);

export const updateHealthGoalProgress = createAsyncThunk(
  'health/updateHealthGoalProgress',
  async (progress: UpdateHealthGoalProgressRequest) => {
    await HealthService.updateHealthGoalProgress(progress);
    return progress;
  }
);

// Wellness Activities Thunks
export const fetchWellnessActivities = createAsyncThunk(
  'health/fetchWellnessActivities',
  async ({ familyMemberId, startDate, endDate }: { familyMemberId: string; startDate?: Date; endDate?: Date }) => {
    const activities = await HealthService.getWellnessActivities(familyMemberId, startDate, endDate);
    return { familyMemberId, activities };
  }
);

export const createWellnessActivity = createAsyncThunk(
  'health/createWellnessActivity',
  async (activity: Omit<WellnessActivity, 'id'>) => {
    return await HealthService.createWellnessActivity(activity);
  }
);

// Analytics Thunks
export const fetchHealthAnalytics = createAsyncThunk(
  'health/fetchHealthAnalytics',
  async ({ memberId, period }: { memberId: string; period: 'week' | 'month' | 'year' }) => {
    const analytics = await HealthService.getHealthAnalytics(memberId, period);
    return { memberId, analytics };
  }
);

// Reminders Thunks
export const fetchReminders = createAsyncThunk(
  'health/fetchReminders',
  async (familyId: string) => {
    const [upcoming, overdue] = await Promise.all([
      HealthService.getUpcomingReminders(familyId),
      HealthService.getOverdueReminders(familyId),
    ]);
    return { upcoming, overdue };
  }
);

const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Health Records
    builder
      .addCase(fetchHealthRecords.pending, (state) => {
        state.loading.healthRecords = true;
        state.error = null;
      })
      .addCase(fetchHealthRecords.fulfilled, (state, action) => {
        state.loading.healthRecords = false;
        state.healthRecords[action.payload.familyMemberId] = action.payload.records;
      })
      .addCase(fetchHealthRecords.rejected, (state, action) => {
        state.loading.healthRecords = false;
        state.error = action.error.message || 'Failed to fetch health records';
      })
      .addCase(createHealthRecord.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (!state.healthRecords[memberId]) {
          state.healthRecords[memberId] = [];
        }
        state.healthRecords[memberId].push(action.payload);
      })
      .addCase(updateHealthRecord.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (state.healthRecords[memberId]) {
          const index = state.healthRecords[memberId].findIndex(record => record.id === action.payload.id);
          if (index !== -1) {
            state.healthRecords[memberId][index] = action.payload;
          }
        }
      })
      .addCase(deleteHealthRecord.fulfilled, (state, action) => {
        Object.keys(state.healthRecords).forEach(memberId => {
          state.healthRecords[memberId] = state.healthRecords[memberId].filter(
            record => record.id !== action.payload
          );
        });
      });

    // Medications
    builder
      .addCase(fetchMedications.pending, (state) => {
        state.loading.medications = true;
        state.error = null;
      })
      .addCase(fetchMedications.fulfilled, (state, action) => {
        state.loading.medications = false;
        state.medications[action.payload.familyMemberId] = action.payload.medications;
      })
      .addCase(fetchMedications.rejected, (state, action) => {
        state.loading.medications = false;
        state.error = action.error.message || 'Failed to fetch medications';
      })
      .addCase(createMedication.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (!state.medications[memberId]) {
          state.medications[memberId] = [];
        }
        state.medications[memberId].push(action.payload);
      })
      .addCase(updateMedication.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (state.medications[memberId]) {
          const index = state.medications[memberId].findIndex(med => med.id === action.payload.id);
          if (index !== -1) {
            state.medications[memberId][index] = action.payload;
          }
        }
      })
      .addCase(deleteMedication.fulfilled, (state, action) => {
        Object.keys(state.medications).forEach(memberId => {
          state.medications[memberId] = state.medications[memberId].filter(
            med => med.id !== action.payload
          );
        });
      });

    // Emergency Contacts
    builder
      .addCase(fetchEmergencyContacts.pending, (state) => {
        state.loading.emergencyContacts = true;
        state.error = null;
      })
      .addCase(fetchEmergencyContacts.fulfilled, (state, action) => {
        state.loading.emergencyContacts = false;
        state.emergencyContacts = action.payload;
      })
      .addCase(fetchEmergencyContacts.rejected, (state, action) => {
        state.loading.emergencyContacts = false;
        state.error = action.error.message || 'Failed to fetch emergency contacts';
      })
      .addCase(createEmergencyContact.fulfilled, (state, action) => {
        state.emergencyContacts.push(action.payload);
      })
      .addCase(updateEmergencyContact.fulfilled, (state, action) => {
        const index = state.emergencyContacts.findIndex(contact => contact.id === action.payload.id);
        if (index !== -1) {
          state.emergencyContacts[index] = action.payload;
        }
      })
      .addCase(deleteEmergencyContact.fulfilled, (state, action) => {
        state.emergencyContacts = state.emergencyContacts.filter(
          contact => contact.id !== action.payload
        );
      });

    // Health Goals
    builder
      .addCase(fetchHealthGoals.pending, (state) => {
        state.loading.healthGoals = true;
        state.error = null;
      })
      .addCase(fetchHealthGoals.fulfilled, (state, action) => {
        state.loading.healthGoals = false;
        state.healthGoals[action.payload.familyMemberId] = action.payload.goals;
      })
      .addCase(fetchHealthGoals.rejected, (state, action) => {
        state.loading.healthGoals = false;
        state.error = action.error.message || 'Failed to fetch health goals';
      })
      .addCase(createHealthGoal.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (!state.healthGoals[memberId]) {
          state.healthGoals[memberId] = [];
        }
        state.healthGoals[memberId].push(action.payload);
      });

    // Wellness Activities
    builder
      .addCase(fetchWellnessActivities.pending, (state) => {
        state.loading.wellnessActivities = true;
        state.error = null;
      })
      .addCase(fetchWellnessActivities.fulfilled, (state, action) => {
        state.loading.wellnessActivities = false;
        state.wellnessActivities[action.payload.familyMemberId] = action.payload.activities;
      })
      .addCase(fetchWellnessActivities.rejected, (state, action) => {
        state.loading.wellnessActivities = false;
        state.error = action.error.message || 'Failed to fetch wellness activities';
      })
      .addCase(createWellnessActivity.fulfilled, (state, action) => {
        const memberId = action.payload.familyMemberId;
        if (!state.wellnessActivities[memberId]) {
          state.wellnessActivities[memberId] = [];
        }
        state.wellnessActivities[memberId].push(action.payload);
      });

    // Analytics
    builder
      .addCase(fetchHealthAnalytics.pending, (state) => {
        state.loading.analytics = true;
        state.error = null;
      })
      .addCase(fetchHealthAnalytics.fulfilled, (state, action) => {
        state.loading.analytics = false;
        state.analytics[action.payload.memberId] = action.payload.analytics;
      })
      .addCase(fetchHealthAnalytics.rejected, (state, action) => {
        state.loading.analytics = false;
        state.error = action.error.message || 'Failed to fetch health analytics';
      });

    // Reminders
    builder
      .addCase(fetchReminders.pending, (state) => {
        state.loading.reminders = true;
        state.error = null;
      })
      .addCase(fetchReminders.fulfilled, (state, action) => {
        state.loading.reminders = false;
        state.upcomingReminders = action.payload.upcoming;
        state.overdueReminders = action.payload.overdue;
      })
      .addCase(fetchReminders.rejected, (state, action) => {
        state.loading.reminders = false;
        state.error = action.error.message || 'Failed to fetch reminders';
      });
  },
});

export const { clearError, setError } = healthSlice.actions;
export default healthSlice.reducer;