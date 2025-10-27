import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { LocalMissionService } from '../services/localMissionService';

export interface Mission {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  reward: {
    xp: number;
    tickets: number;
  };
  status: 'available' | 'in_progress' | 'completed' | 'expired';
  assignedTo: string[];
  createdBy: string;
  createdAt: string;
  dueDate?: string;
  progress: MissionProgress;
  isCollaborative: boolean;
  familyId: string;
}

export interface MissionProgress {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  completedBy: { [stepId: string]: string };
  startedAt?: string;
  completedAt?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  requirements: AchievementRequirement[];
  reward: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

export interface AchievementRequirement {
  type: 'missions_completed' | 'xp_earned' | 'streak_days' | 'category_mastery';
  target: number;
  category?: string;
}

export interface MissionState {
  missions: Mission[];
  achievements: Achievement[];
  categories: string[];
  filters: {
    difficulty: string[];
    category: string[];
    status: string[];
  };
  sortBy: 'created' | 'difficulty' | 'reward' | 'deadline';
  sortOrder: 'asc' | 'desc';
  isLoading: boolean;
  error: string | null;
}

const initialState: MissionState = {
  missions: [],
  achievements: [],
  categories: [
    'Household',
    'Education',
    'Health',
    'Social',
    'Creative',
    'Outdoor',
    'Technology',
    'Finance',
    'Other',
  ],
  filters: {
    difficulty: [],
    category: [],
    status: [],
  },
  sortBy: 'created',
  sortOrder: 'desc',
  isLoading: false,
  error: null,
};

// Async thunks for local storage operations
export const fetchMissions = createAsyncThunk(
  'missions/fetchMissions',
  async (familyId: string) => {
    return await LocalMissionService.getMissions(familyId);
  }
);

export const createMission = createAsyncThunk(
  'missions/createMission',
  async ({ familyId, mission }: { familyId: string; mission: Omit<Mission, 'id' | 'createdAt'> }) => {
    return await LocalMissionService.createMission(familyId, mission);
  }
);

export const updateMissionStatus = createAsyncThunk(
  'missions/updateMissionStatus',
  async ({ familyId, missionId, status }: { familyId: string; missionId: string; status: Mission['status'] }) => {
    return await LocalMissionService.updateMissionStatus(familyId, missionId, status);
  }
);

export const completeMission = createAsyncThunk(
  'missions/completeMission',
  async ({ familyId, missionId, userId }: { familyId: string; missionId: string; userId: string }) => {
    return await LocalMissionService.completeMission(familyId, missionId, userId);
  }
);

export const deleteMission = createAsyncThunk(
  'missions/deleteMission',
  async ({ familyId, missionId }: { familyId: string; missionId: string }) => {
    await LocalMissionService.deleteMission(familyId, missionId);
    return missionId;
  }
);

export const fetchAchievements = createAsyncThunk(
  'missions/fetchAchievements',
  async (familyId: string) => {
    return await LocalMissionService.getAchievements(familyId);
  }
);

export const updateAchievementProgress = createAsyncThunk(
  'missions/updateAchievementProgress',
  async ({ familyId, userId }: { familyId: string; userId: string }) => {
    return await LocalMissionService.updateAchievementProgress(familyId, userId);
  }
);

const missionSlice = createSlice({
  name: 'missions',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setMissions: (state, action: PayloadAction<Mission[]>) => {
      state.missions = action.payload;
    },
    addMission: (state, action: PayloadAction<Mission>) => {
      state.missions.push(action.payload);
    },
    updateMission: (state, action: PayloadAction<Mission>) => {
      const index = state.missions.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.missions[index] = action.payload;
      }
    },
    removeMission: (state, action: PayloadAction<string>) => {
      state.missions = state.missions.filter(m => m.id !== action.payload);
    },
    updateMissionProgress: (state, action: PayloadAction<{ missionId: string; progress: MissionProgress }>) => {
      const { missionId, progress } = action.payload;
      const mission = state.missions.find(m => m.id === missionId);
      if (mission) {
        mission.progress = progress;
        if (progress.currentStep >= progress.totalSteps) {
          mission.status = 'completed';
          mission.progress.completedAt = new Date().toISOString();
        }
      }
    },
    setAchievements: (state, action: PayloadAction<Achievement[]>) => {
      state.achievements = action.payload;
    },
    addAchievement: (state, action: PayloadAction<Achievement>) => {
      state.achievements.push(action.payload);
    },
    updateAchievement: (state, action: PayloadAction<Achievement>) => {
      const index = state.achievements.findIndex(a => a.id === action.payload.id);
      if (index !== -1) {
        state.achievements[index] = action.payload;
      }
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
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch missions
    builder
      .addCase(fetchMissions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMissions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.missions = action.payload;
      })
      .addCase(fetchMissions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch missions';
      })
      
    // Create mission
    builder
      .addCase(createMission.fulfilled, (state, action) => {
        state.missions.push(action.payload);
      })
      
    // Update mission status
    builder
      .addCase(updateMissionStatus.fulfilled, (state, action) => {
        const index = state.missions.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.missions[index] = action.payload;
        }
      })
      
    // Complete mission
    builder
      .addCase(completeMission.fulfilled, (state, action) => {
        const index = state.missions.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.missions[index] = action.payload;
        }
      })
      
    // Delete mission
    builder
      .addCase(deleteMission.fulfilled, (state, action) => {
        state.missions = state.missions.filter(m => m.id !== action.payload);
      })
      
    // Fetch achievements
    builder
      .addCase(fetchAchievements.fulfilled, (state, action) => {
        state.achievements = action.payload;
      })
      
    // Update achievement progress
    builder
      .addCase(updateAchievementProgress.fulfilled, (state, action) => {
        state.achievements = action.payload;
      });
  },
});

export const {
  setLoading,
  setMissions,
  addMission,
  updateMission,
  removeMission,
  updateMissionProgress,
  setAchievements,
  addAchievement,
  updateAchievement,
  unlockAchievement,
  setFilters,
  setSortBy,
  setSortOrder,
  setError,
  clearError,
} = missionSlice.actions;

export default missionSlice.reducer;