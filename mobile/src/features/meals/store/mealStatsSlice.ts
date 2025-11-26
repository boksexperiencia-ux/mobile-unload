import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MealStats, MealStreak, FamilyCompetition } from '../types/gamification';
import { StreakTypeKey } from '../constants/gamification';

interface MealStatsState {
  stats: { [userId: string]: MealStats };
  streaks: { [userId: string]: { [type: string]: MealStreak } };
  competitions: FamilyCompetition[];
  activeCompetitions: FamilyCompetition[];
  loading: {
    stats: boolean;
    streaks: boolean;
    competitions: boolean;
  };
  error: string | null;
}

const initialState: MealStatsState = {
  stats: {},
  streaks: {},
  competitions: [],
  activeCompetitions: [],
  loading: {
    stats: false,
    streaks: false,
    competitions: false,
  },
  error: null,
};

// Async Thunks
export const loadMealStats = createAsyncThunk(
  'mealStats/loadMealStats',
  async (userId: string) => {
    const key = `meal_stats_${userId}`;
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
);

export const saveMealStats = createAsyncThunk(
  'mealStats/saveMealStats',
  async ({ userId, stats }: { userId: string; stats: MealStats }) => {
    const key = `meal_stats_${userId}`;
    await AsyncStorage.setItem(key, JSON.stringify(stats));
    return { userId, stats };
  }
);

export const loadMealStreaks = createAsyncThunk(
  'mealStats/loadMealStreaks',
  async (userId: string) => {
    const key = `meal_streaks_${userId}`;
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
);

export const saveMealStreaks = createAsyncThunk(
  'mealStats/saveMealStreaks',
  async ({ userId, streaks }: { userId: string; streaks: { [type: string]: MealStreak } }) => {
    const key = `meal_streaks_${userId}`;
    await AsyncStorage.setItem(key, JSON.stringify(streaks));
    return { userId, streaks };
  }
);

export const loadCompetitions = createAsyncThunk(
  'mealStats/loadCompetitions',
  async (familyId: string) => {
    const key = `meal_competitions_${familyId}`;
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }
);

export const saveCompetitions = createAsyncThunk(
  'mealStats/saveCompetitions',
  async ({ familyId, competitions }: { familyId: string; competitions: FamilyCompetition[] }) => {
    const key = `meal_competitions_${familyId}`;
    await AsyncStorage.setItem(key, JSON.stringify(competitions));
    return competitions;
  }
);

const mealStatsSlice = createSlice({
  name: 'mealStats',
  initialState,
  reducers: {
    // Stats Actions
    initializeUserStats: (state, action: PayloadAction<{ userId: string; familyId: string }>) => {
      const { userId, familyId } = action.payload;
      if (!state.stats[userId]) {
        state.stats[userId] = {
          userId,
          familyId,
          recipesCreated: 0,
          mealsCooked: 0,
          favoriteRecipes: 0,
          fiveStarRecipes: 0,
          uniqueCuisines: 0,
          mealPlansCreated: 0,
          consecutivePlanningDays: 0,
          advancePlanningDays: 0,
          weeklyPlansCompleted: 0,
          shoppingListsCompleted: 0,
          pantryItemsCount: 0,
          pantryMaintenanceDays: 0,
          healthyMealsCompleted: 0,
          zeroWasteWeeks: 0,
          budgetStreakWeeks: 0,
          recipesShared: 0,
          recipesReviewed: 0,
          currentDailyStreak: 0,
          longestDailyStreak: 0,
          currentWeeklyStreak: 0,
          longestWeeklyStreak: 0,
          currentCookingStreak: 0,
          longestCookingStreak: 0,
          lastActivityDate: new Date().toISOString(),
          lastMealCookedDate: new Date().toISOString(),
          lastPlanningDate: new Date().toISOString(),
          totalXPFromMeals: 0,
          mealAchievementsUnlocked: 0,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    incrementStat: (
      state,
      action: PayloadAction<{ userId: string; stat: keyof MealStats; amount?: number }>
    ) => {
      const { userId, stat, amount = 1 } = action.payload;
      const userStats = state.stats[userId];
      if (userStats && typeof userStats[stat] === 'number') {
        (userStats[stat] as number) += amount;
        userStats.updatedAt = new Date().toISOString();
      }
    },

    setStat: (
      state,
      action: PayloadAction<{ userId: string; stat: keyof MealStats; value: any }>
    ) => {
      const { userId, stat, value } = action.payload;
      const userStats = state.stats[userId];
      if (userStats) {
        (userStats as any)[stat] = value;
        userStats.updatedAt = new Date().toISOString();
      }
    },

    addXPToMeals: (state, action: PayloadAction<{ userId: string; xp: number }>) => {
      const { userId, xp } = action.payload;
      const userStats = state.stats[userId];
      if (userStats) {
        userStats.totalXPFromMeals += xp;
        userStats.updatedAt = new Date().toISOString();
      }
    },

    unlockMealAchievement: (state, action: PayloadAction<{ userId: string }>) => {
      const { userId } = action.payload;
      const userStats = state.stats[userId];
      if (userStats) {
        userStats.mealAchievementsUnlocked += 1;
        userStats.updatedAt = new Date().toISOString();
      }
    },

    // Streak Actions
    initializeStreak: (
      state,
      action: PayloadAction<{ userId: string; familyId?: string; type: StreakTypeKey }>
    ) => {
      const { userId, familyId, type } = action.payload;
      if (!state.streaks[userId]) {
        state.streaks[userId] = {};
      }

      if (!state.streaks[userId][type]) {
        const now = new Date().toISOString();
        state.streaks[userId][type] = {
          id: `${userId}_${type}_${Date.now()}`,
          userId,
          familyId: familyId || 'default-family',
          type,
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: now,
          streakStartDate: now,
          bonusMultiplier: 1,
          freezesAvailable: 1,
          freezesUsed: 0,
          milestones: [],
          isActive: true,
          createdAt: now,
          updatedAt: now,
        };
      }
    },

    incrementStreak: (
      state,
      action: PayloadAction<{ userId: string; type: StreakTypeKey; date?: string }>
    ) => {
      const { userId, type, date } = action.payload;
      const streak = state.streaks[userId]?.[type];

      if (streak) {
        const activityDate = date || new Date().toISOString();
        const lastActivity = new Date(streak.lastActivityDate);
        const currentActivity = new Date(activityDate);
        const daysDiff = Math.floor(
          (currentActivity.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
        );

        // First activity after initialization
        if (streak.currentStreak === 0) {
          streak.currentStreak = 1;
          streak.longestStreak = 1;
          streak.streakStartDate = activityDate;
          streak.lastActivityDate = activityDate;
          streak.isActive = true;
        } else if (daysDiff === 1) {
          // Consecutive day
          streak.currentStreak += 1;
          if (streak.currentStreak > streak.longestStreak) {
            streak.longestStreak = streak.currentStreak;
          }
          streak.lastActivityDate = activityDate;
        } else if (daysDiff === 0) {
          // Same day - update lastActivityDate but don't increment
          streak.lastActivityDate = activityDate;
        } else if (daysDiff > 1) {
          // Streak broken
          streak.currentStreak = 1;
          streak.streakStartDate = activityDate;
          streak.lastActivityDate = activityDate;
          streak.bonusMultiplier = 1;
        }

        streak.updatedAt = new Date().toISOString();
      }
    },

    breakStreak: (state, action: PayloadAction<{ userId: string; type: StreakTypeKey }>) => {
      const { userId, type } = action.payload;
      const streak = state.streaks[userId]?.[type];

      if (streak) {
        streak.currentStreak = 0;
        streak.bonusMultiplier = 1;
        streak.isActive = false;
        streak.updatedAt = new Date().toISOString();
      }
    },

    useStreakFreeze: (state, action: PayloadAction<{ userId: string; type: StreakTypeKey }>) => {
      const { userId, type } = action.payload;
      const streak = state.streaks[userId]?.[type];

      if (streak && streak.freezesAvailable > 0) {
        streak.freezesUsed += 1;
        streak.freezesAvailable -= 1;
        streak.lastFreezeDate = new Date().toISOString();
        streak.updatedAt = new Date().toISOString();
      }
    },

    addStreakMilestone: (
      state,
      action: PayloadAction<{ userId: string; type: StreakTypeKey; days: number; xpAwarded: number }>
    ) => {
      const { userId, type, days, xpAwarded } = action.payload;
      const streak = state.streaks[userId]?.[type];

      if (streak) {
        streak.milestones.push({
          days,
          achievedAt: new Date().toISOString(),
          xpAwarded,
        });
        streak.updatedAt = new Date().toISOString();
      }
    },

    updateStreakMultiplier: (
      state,
      action: PayloadAction<{ userId: string; type: StreakTypeKey; multiplier: number }>
    ) => {
      const { userId, type, multiplier } = action.payload;
      const streak = state.streaks[userId]?.[type];

      if (streak) {
        streak.bonusMultiplier = multiplier;
        streak.updatedAt = new Date().toISOString();
      }
    },

    // Competition Actions
    createCompetition: (state, action: PayloadAction<FamilyCompetition>) => {
      state.competitions.push(action.payload);
      if (action.payload.status === 'active') {
        state.activeCompetitions.push(action.payload);
      }
    },

    updateCompetition: (state, action: PayloadAction<FamilyCompetition>) => {
      const index = state.competitions.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.competitions[index] = action.payload;
      }

      const activeIndex = state.activeCompetitions.findIndex((c) => c.id === action.payload.id);
      if (activeIndex !== -1) {
        if (action.payload.status === 'active') {
          state.activeCompetitions[activeIndex] = action.payload;
        } else {
          state.activeCompetitions.splice(activeIndex, 1);
        }
      } else if (action.payload.status === 'active') {
        state.activeCompetitions.push(action.payload);
      }
    },

    deleteCompetition: (state, action: PayloadAction<string>) => {
      state.competitions = state.competitions.filter((c) => c.id !== action.payload);
      state.activeCompetitions = state.activeCompetitions.filter((c) => c.id !== action.payload);
    },

    updateCompetitionLeaderboard: (
      state,
      action: PayloadAction<{ competitionId: string; leaderboard: FamilyCompetition['leaderboard'] }>
    ) => {
      const { competitionId, leaderboard } = action.payload;
      const competition = state.competitions.find((c) => c.id === competitionId);
      if (competition) {
        competition.leaderboard = leaderboard;
        competition.updatedAt = new Date().toISOString();
      }

      const activeCompetition = state.activeCompetitions.find((c) => c.id === competitionId);
      if (activeCompetition) {
        activeCompetition.leaderboard = leaderboard;
        activeCompetition.updatedAt = new Date().toISOString();
      }
    },

    clearError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // Load Stats
    builder
      .addCase(loadMealStats.pending, (state) => {
        state.loading.stats = true;
      })
      .addCase(loadMealStats.fulfilled, (state, action) => {
        state.loading.stats = false;
        if (action.payload) {
          state.stats[action.payload.userId] = action.payload;
        }
      })
      .addCase(loadMealStats.rejected, (state, action) => {
        state.loading.stats = false;
        state.error = action.error.message || 'Failed to load meal stats';
      });

    // Save Stats
    builder
      .addCase(saveMealStats.fulfilled, (state, action) => {
        state.stats[action.payload.userId] = action.payload.stats;
      });

    // Load Streaks
    builder
      .addCase(loadMealStreaks.pending, (state) => {
        state.loading.streaks = true;
      })
      .addCase(loadMealStreaks.fulfilled, (state, action) => {
        state.loading.streaks = false;
        if (action.payload) {
          state.streaks[action.meta.arg] = action.payload;
        }
      })
      .addCase(loadMealStreaks.rejected, (state, action) => {
        state.loading.streaks = false;
        state.error = action.error.message || 'Failed to load meal streaks';
      });

    // Save Streaks
    builder
      .addCase(saveMealStreaks.fulfilled, (state, action) => {
        state.streaks[action.payload.userId] = action.payload.streaks;
      });

    // Load Competitions
    builder
      .addCase(loadCompetitions.pending, (state) => {
        state.loading.competitions = true;
      })
      .addCase(loadCompetitions.fulfilled, (state, action) => {
        state.loading.competitions = false;
        state.competitions = action.payload;
        state.activeCompetitions = action.payload.filter(
          (c: FamilyCompetition) => c.status === 'active'
        );
      })
      .addCase(loadCompetitions.rejected, (state, action) => {
        state.loading.competitions = false;
        state.error = action.error.message || 'Failed to load competitions';
      });

    // Save Competitions
    builder
      .addCase(saveCompetitions.fulfilled, (state, action) => {
        state.competitions = action.payload;
        state.activeCompetitions = action.payload.filter(
          (c: FamilyCompetition) => c.status === 'active'
        );
      });
  },
});

export const {
  initializeUserStats,
  incrementStat,
  setStat,
  addXPToMeals,
  unlockMealAchievement,
  initializeStreak,
  incrementStreak,
  breakStreak,
  useStreakFreeze,
  addStreakMilestone,
  updateStreakMultiplier,
  createCompetition,
  updateCompetition,
  deleteCompetition,
  updateCompetitionLeaderboard,
  clearError,
} = mealStatsSlice.actions;

export default mealStatsSlice.reducer;
