import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AvatarAccessory } from '@/types/avatar';

export interface UserStats {
  userId: string;
  level: number;
  xp: number;
  totalXP: number;
  tickets: number;
  streak: number;
  longestStreak: number;
  lastActivityDate: string;
  achievements: string[];
  badges: string[];
}

export interface AvatarEvolutionState {
  userId: string;
  currentStage: number;
  unlockedAccessories: string[];
  equippedAccessories: Record<string, string | null>;
  evolutionHistory: {
    stage: number;
    unlockedAt: string;
    accessories: string[];
  }[];
  lastEvolutionDate?: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  avatar?: string;
  level: number;
  xp: number;
  totalXP: number;
  rank: number;
  weeklyXP: number;
  monthlyXP: number;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  cost: number;
  category: 'avatar' | 'privilege' | 'physical' | 'digital';
  isAvailable: boolean;
  isLimited: boolean;
  limitedQuantity?: number;
  expiresAt?: string;
}

export interface Purchase {
  id: string;
  userId: string;
  rewardId: string;
  cost: number;
  purchasedAt: string;
  status: 'pending' | 'approved' | 'delivered' | 'cancelled';
}

export interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  streakType: 'daily' | 'weekly';
  bonusMultiplier: number;
}

export interface LevelUpEvent {
  fromLevel: number;
  toLevel: number;
  xpGained: number;
  rewards: {
    tickets: number;
    unlockedAvatars?: string[];
    unlockedFeatures?: string[];
    unlockedAccessories?: string[];
  };
  timestamp: string;
  celebrated: boolean;
}

export interface GamificationState {
  userStats: { [userId: string]: UserStats };
  leaderboard: LeaderboardEntry[];
  rewards: Reward[];
  purchases: Purchase[];
  streaks: { [userId: string]: Streak };
  xpHistory: { [userId: string]: { date: string; xp: number; source: string }[] };
  avatarEvolution: { [userId: string]: AvatarEvolutionState };
  levelUpQueue: LevelUpEvent[];
  isLoading: boolean;
  error: string | null;
}

const initialState: GamificationState = {
  userStats: {},
  leaderboard: [],
  rewards: [],
  purchases: [],
  streaks: {},
  xpHistory: {},
  avatarEvolution: {},
  levelUpQueue: [],
  isLoading: false,
  error: null,
};

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    // User Stats
    setUserStats: (state, action: PayloadAction<{ [userId: string]: UserStats }>) => {
      state.userStats = action.payload;
    },
    
    updateUserStats: (state, action: PayloadAction<UserStats>) => {
      state.userStats[action.payload.userId] = action.payload;
    },
    
    addXP: (state, action: PayloadAction<{ userId: string; xp: number; source: string }>) => {
      const { userId, xp, source } = action.payload;
      const userStats = state.userStats[userId];
      
      if (userStats) {
        userStats.xp += xp;
        userStats.totalXP += xp;
        
        // Level up calculation (100 XP per level with increasing requirements)
        const newLevel = Math.floor(userStats.totalXP / 100) + 1;
        if (newLevel > userStats.level) {
          userStats.level = newLevel;
        }
        
        // Add to XP history
        if (!state.xpHistory[userId]) {
          state.xpHistory[userId] = [];
        }
        state.xpHistory[userId].push({
          date: new Date().toISOString(),
          xp,
          source,
        });
      }
    },
    
    spendTickets: (state, action: PayloadAction<{ userId: string; tickets: number }>) => {
      const { userId, tickets } = action.payload;
      const userStats = state.userStats[userId];
      
      if (userStats && userStats.tickets >= tickets) {
        userStats.tickets -= tickets;
      }
    },
    
    addTickets: (state, action: PayloadAction<{ userId: string; tickets: number }>) => {
      const { userId, tickets } = action.payload;
      const userStats = state.userStats[userId];
      
      if (userStats) {
        userStats.tickets += tickets;
      }
    },
    
    // Leaderboard
    setLeaderboard: (state, action: PayloadAction<LeaderboardEntry[]>) => {
      state.leaderboard = action.payload;
    },
    
    updateLeaderboardEntry: (state, action: PayloadAction<LeaderboardEntry>) => {
      const index = state.leaderboard.findIndex(entry => entry.userId === action.payload.userId);
      if (index !== -1) {
        state.leaderboard[index] = action.payload;
      } else {
        state.leaderboard.push(action.payload);
      }
      
      // Re-sort by XP
      state.leaderboard.sort((a, b) => b.totalXP - a.totalXP);
      
      // Update ranks
      state.leaderboard.forEach((entry, index) => {
        entry.rank = index + 1;
      });
    },
    
    // Rewards
    setRewards: (state, action: PayloadAction<Reward[]>) => {
      state.rewards = action.payload;
    },
    
    addReward: (state, action: PayloadAction<Reward>) => {
      state.rewards.push(action.payload);
    },
    
    updateReward: (state, action: PayloadAction<Reward>) => {
      const index = state.rewards.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.rewards[index] = action.payload;
      }
    },
    
    removeReward: (state, action: PayloadAction<string>) => {
      state.rewards = state.rewards.filter(r => r.id !== action.payload);
    },
    
    // Purchases
    setPurchases: (state, action: PayloadAction<Purchase[]>) => {
      state.purchases = action.payload;
    },
    
    addPurchase: (state, action: PayloadAction<Purchase>) => {
      state.purchases.push(action.payload);
    },
    
    updatePurchase: (state, action: PayloadAction<Purchase>) => {
      const index = state.purchases.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.purchases[index] = action.payload;
      }
    },
    
    // Streaks
    setStreaks: (state, action: PayloadAction<{ [userId: string]: Streak }>) => {
      state.streaks = action.payload;
    },
    
    updateStreak: (state, action: PayloadAction<Streak>) => {
      state.streaks[action.payload.userId] = action.payload;
    },
    
    incrementStreak: (state, action: PayloadAction<{ userId: string; activityDate: string }>) => {
      const { userId, activityDate } = action.payload;
      const streak = state.streaks[userId];
      
      if (streak) {
        const lastActivity = new Date(streak.lastActivityDate);
        const currentActivity = new Date(activityDate);
        const daysDiff = Math.floor((currentActivity.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          // Consecutive day
          streak.currentStreak += 1;
          if (streak.currentStreak > streak.longestStreak) {
            streak.longestStreak = streak.currentStreak;
          }
        } else if (daysDiff > 1) {
          // Streak broken
          streak.currentStreak = 1;
        }
        
        streak.lastActivityDate = activityDate;
        
        // Update bonus multiplier based on streak
        streak.bonusMultiplier = Math.min(1 + (streak.currentStreak * 0.1), 2.0);
      }
    },
    
    // Achievements
    unlockAchievement: (state, action: PayloadAction<{ userId: string; achievementId: string }>) => {
      const { userId, achievementId } = action.payload;
      const userStats = state.userStats[userId];
      
      if (userStats && !userStats.achievements.includes(achievementId)) {
        userStats.achievements.push(achievementId);
      }
    },
    
    addBadge: (state, action: PayloadAction<{ userId: string; badgeId: string }>) => {
      const { userId, badgeId } = action.payload;
      const userStats = state.userStats[userId];

      if (userStats && !userStats.badges.includes(badgeId)) {
        userStats.badges.push(badgeId);
      }
    },

    // Avatar Evolution
    setAvatarEvolution: (state, action: PayloadAction<AvatarEvolutionState>) => {
      state.avatarEvolution[action.payload.userId] = action.payload;
    },

    unlockAccessory: (state, action: PayloadAction<{ userId: string; accessoryId: string }>) => {
      const { userId, accessoryId } = action.payload;
      const evolution = state.avatarEvolution[userId];

      if (evolution && !evolution.unlockedAccessories.includes(accessoryId)) {
        evolution.unlockedAccessories.push(accessoryId);
      }
    },

    equipAccessory: (state, action: PayloadAction<{ userId: string; type: string; accessoryId: string }>) => {
      const { userId, type, accessoryId } = action.payload;
      const evolution = state.avatarEvolution[userId];

      if (evolution) {
        evolution.equippedAccessories[type] = accessoryId;
      }
    },

    unequipAccessory: (state, action: PayloadAction<{ userId: string; type: string }>) => {
      const { userId, type } = action.payload;
      const evolution = state.avatarEvolution[userId];

      if (evolution) {
        evolution.equippedAccessories[type] = null;
      }
    },

    recordEvolution: (state, action: PayloadAction<{ userId: string; stage: number; accessories: string[] }>) => {
      const { userId, stage, accessories } = action.payload;
      const evolution = state.avatarEvolution[userId];

      if (evolution) {
        evolution.currentStage = stage;
        evolution.lastEvolutionDate = new Date().toISOString();
        evolution.evolutionHistory.push({
          stage,
          unlockedAt: new Date().toISOString(),
          accessories,
        });
      }
    },

    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },

    clearError: (state) => {
      state.error = null;
    },

    // Level Up Queue
    queueLevelUp: (state, action: PayloadAction<LevelUpEvent>) => {
      state.levelUpQueue.push(action.payload);
    },

    celebrateLevelUp: (state, action: PayloadAction<number>) => {
      const level = action.payload;
      const event = state.levelUpQueue.find(e => e.toLevel === level && !e.celebrated);
      if (event) {
        event.celebrated = true;
      }
    },

    clearCelebratedLevelUps: (state) => {
      state.levelUpQueue = state.levelUpQueue.filter(e => !e.celebrated);
    },
  },
});

export const {
  setLoading,
  setUserStats,
  updateUserStats,
  addXP,
  spendTickets,
  addTickets,
  setLeaderboard,
  updateLeaderboardEntry,
  setRewards,
  addReward,
  updateReward,
  removeReward,
  setPurchases,
  addPurchase,
  updatePurchase,
  setStreaks,
  updateStreak,
  incrementStreak,
  unlockAchievement,
  addBadge,
  setAvatarEvolution,
  unlockAccessory,
  equipAccessory,
  unequipAccessory,
  recordEvolution,
  setError,
  clearError,
  queueLevelUp,
  celebrateLevelUp,
  clearCelebratedLevelUps,
} = gamificationSlice.actions;

export default gamificationSlice.reducer;

// Selectors
export const selectGamificationState = (state: { gamification: GamificationState }) => state.gamification;
export const selectUserStats = (userId: string) => (state: { gamification: GamificationState }) =>
  state.gamification.userStats[userId];
export const selectLeaderboard = (state: { gamification: GamificationState }) => state.gamification.leaderboard;
export const selectRewards = (state: { gamification: GamificationState }) => state.gamification.rewards;
export const selectPurchases = (state: { gamification: GamificationState }) => state.gamification.purchases;
export const selectUserStreak = (userId: string) => (state: { gamification: GamificationState }) =>
  state.gamification.streaks[userId];
export const selectUserXPHistory = (userId: string) => (state: { gamification: GamificationState }) =>
  state.gamification.xpHistory[userId] || [];
export const selectAvatarEvolution = (userId: string) => (state: { gamification: GamificationState }) =>
  state.gamification.avatarEvolution[userId];
export const selectGamificationLoading = (state: { gamification: GamificationState }) => state.gamification.isLoading;
export const selectGamificationError = (state: { gamification: GamificationState }) => state.gamification.error;
export const selectLevelUpQueue = (state: { gamification: GamificationState }) => state.gamification.levelUpQueue;