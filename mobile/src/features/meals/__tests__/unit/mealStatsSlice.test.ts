import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import mealStatsReducer, {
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
  loadMealStats,
  saveMealStats,
  loadMealStreaks,
  saveMealStreaks,
  loadCompetitions,
  saveCompetitions,
} from '../../store/mealStatsSlice';
import { MealStats, MealStreak, FamilyCompetition } from '../../types/gamification';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

describe('mealStatsSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: { mealStats: mealStatsReducer },
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().mealStats;

      expect(state.stats).toEqual({});
      expect(state.streaks).toEqual({});
      expect(state.competitions).toEqual([]);
      expect(state.activeCompetitions).toEqual([]);
      expect(state.loading.stats).toBe(false);
      expect(state.loading.streaks).toBe(false);
      expect(state.loading.competitions).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('initializeUserStats', () => {
    it('should initialize user stats with default values', () => {
      const userId = 'test-user-001';
      const familyId = 'test-family-001';

      store.dispatch(initializeUserStats({ userId, familyId }));
      const state = store.getState().mealStats;

      expect(state.stats[userId]).toBeDefined();
      expect(state.stats[userId].userId).toBe(userId);
      expect(state.stats[userId].familyId).toBe(familyId);
      expect(state.stats[userId].recipesCreated).toBe(0);
      expect(state.stats[userId].mealsCooked).toBe(0);
      expect(state.stats[userId].totalXPFromMeals).toBe(0);
      expect(state.stats[userId].currentDailyStreak).toBe(0);
    });

    it('should not reinitialize existing user stats', () => {
      const userId = 'test-user-001';
      const familyId = 'test-family-001';

      store.dispatch(initializeUserStats({ userId, familyId }));
      store.dispatch(incrementStat({ userId, stat: 'recipesCreated', amount: 5 }));

      const statsBefore = store.getState().mealStats.stats[userId];
      expect(statsBefore.recipesCreated).toBe(5);

      // Try to reinitialize
      store.dispatch(initializeUserStats({ userId, familyId }));

      const statsAfter = store.getState().mealStats.stats[userId];
      expect(statsAfter.recipesCreated).toBe(5); // Should remain unchanged
    });
  });

  describe('incrementStat', () => {
    beforeEach(() => {
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));
    });

    it('should increment recipesCreated stat', () => {
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'recipesCreated', amount: 1 }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].recipesCreated).toBe(1);
    });

    it('should increment mealsCooked stat by custom amount', () => {
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealsCooked', amount: 3 }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].mealsCooked).toBe(3);
    });

    it('should increment favoriteRecipes stat with default amount (1)', () => {
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'favoriteRecipes' }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].favoriteRecipes).toBe(1);
    });

    it('should update timestamp when incrementing stat', () => {
      const beforeTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;

      // Wait a small amount to ensure timestamp difference
      setTimeout(() => {
        store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealsCooked', amount: 1 }));
        const afterTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;
        expect(afterTimestamp).not.toBe(beforeTimestamp);
      }, 10);
    });

    it('should handle multiple consecutive increments', () => {
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'recipesCreated', amount: 2 }));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'recipesCreated', amount: 3 }));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'recipesCreated', amount: 5 }));

      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].recipesCreated).toBe(10);
    });

    it('should not increment if user stats do not exist', () => {
      store.dispatch(incrementStat({ userId: 'non-existent-user', stat: 'recipesCreated', amount: 1 }));
      const state = store.getState().mealStats;
      expect(state.stats['non-existent-user']).toBeUndefined();
    });

    it('should increment all stat types correctly', () => {
      const userId = 'test-user-001';

      store.dispatch(incrementStat({ userId, stat: 'mealPlansCreated', amount: 2 }));
      store.dispatch(incrementStat({ userId, stat: 'shoppingListsCompleted', amount: 3 }));
      store.dispatch(incrementStat({ userId, stat: 'pantryItemsCount', amount: 10 }));
      store.dispatch(incrementStat({ userId, stat: 'healthyMealsCompleted', amount: 5 }));
      store.dispatch(incrementStat({ userId, stat: 'recipesShared', amount: 1 }));

      const state = store.getState().mealStats.stats[userId];
      expect(state.mealPlansCreated).toBe(2);
      expect(state.shoppingListsCompleted).toBe(3);
      expect(state.pantryItemsCount).toBe(10);
      expect(state.healthyMealsCompleted).toBe(5);
      expect(state.recipesShared).toBe(1);
    });
  });

  describe('setStat', () => {
    beforeEach(() => {
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));
    });

    it('should set stat to specific value', () => {
      store.dispatch(setStat({ userId: 'test-user-001', stat: 'recipesCreated', value: 42 }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].recipesCreated).toBe(42);
    });

    it('should overwrite existing stat value', () => {
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealsCooked', amount: 10 }));
      store.dispatch(setStat({ userId: 'test-user-001', stat: 'mealsCooked', value: 5 }));

      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].mealsCooked).toBe(5);
    });

    it('should update timestamp when setting stat', () => {
      const beforeTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;

      setTimeout(() => {
        store.dispatch(setStat({ userId: 'test-user-001', stat: 'uniqueCuisines', value: 7 }));
        const afterTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;
        expect(afterTimestamp).not.toBe(beforeTimestamp);
      }, 10);
    });

    it('should handle setting string values (date fields)', () => {
      const testDate = '2025-11-14T10:00:00.000Z';
      store.dispatch(setStat({ userId: 'test-user-001', stat: 'lastActivityDate', value: testDate }));

      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].lastActivityDate).toBe(testDate);
    });
  });

  describe('addXPToMeals', () => {
    beforeEach(() => {
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));
    });

    it('should add XP to totalXPFromMeals', () => {
      store.dispatch(addXPToMeals({ userId: 'test-user-001', xp: 50 }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].totalXPFromMeals).toBe(50);
    });

    it('should accumulate XP from multiple additions', () => {
      store.dispatch(addXPToMeals({ userId: 'test-user-001', xp: 50 }));
      store.dispatch(addXPToMeals({ userId: 'test-user-001', xp: 30 }));
      store.dispatch(addXPToMeals({ userId: 'test-user-001', xp: 20 }));

      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].totalXPFromMeals).toBe(100);
    });

    it('should update timestamp when adding XP', () => {
      const beforeTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;

      setTimeout(() => {
        store.dispatch(addXPToMeals({ userId: 'test-user-001', xp: 25 }));
        const afterTimestamp = store.getState().mealStats.stats['test-user-001'].updatedAt;
        expect(afterTimestamp).not.toBe(beforeTimestamp);
      }, 10);
    });
  });

  describe('unlockMealAchievement', () => {
    beforeEach(() => {
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));
    });

    it('should increment mealAchievementsUnlocked', () => {
      store.dispatch(unlockMealAchievement({ userId: 'test-user-001' }));
      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].mealAchievementsUnlocked).toBe(1);
    });

    it('should handle multiple achievement unlocks', () => {
      store.dispatch(unlockMealAchievement({ userId: 'test-user-001' }));
      store.dispatch(unlockMealAchievement({ userId: 'test-user-001' }));
      store.dispatch(unlockMealAchievement({ userId: 'test-user-001' }));

      const state = store.getState().mealStats;
      expect(state.stats['test-user-001'].mealAchievementsUnlocked).toBe(3);
    });
  });

  describe('Streak Management', () => {
    beforeEach(() => {
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));
    });

    describe('initializeStreak', () => {
      it('should initialize a new streak', () => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'DAILY_PREP'
        }));

        const state = store.getState().mealStats;
        const streak = state.streaks['test-user-001']['DAILY_PREP'];

        expect(streak).toBeDefined();
        expect(streak.userId).toBe('test-user-001');
        expect(streak.type).toBe('DAILY_PREP');
        expect(streak.currentStreak).toBe(0);
        expect(streak.longestStreak).toBe(0);
        expect(streak.freezesAvailable).toBe(1);
        expect(streak.freezesUsed).toBe(0);
        expect(streak.isActive).toBe(true);
      });

      it('should not reinitialize existing streak', () => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING'
        }));

        store.dispatch(incrementStreak({ userId: 'test-user-001', type: 'COOKING' }));
        const streakBefore = store.getState().mealStats.streaks['test-user-001']['COOKING'];

        // Try to reinitialize
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING'
        }));

        const streakAfter = store.getState().mealStats.streaks['test-user-001']['COOKING'];
        expect(streakAfter.id).toBe(streakBefore.id);
      });

      it('should initialize multiple streak types for same user', () => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'DAILY_PREP'
        }));
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING'
        }));
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'SHOPPING'
        }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['DAILY_PREP']).toBeDefined();
        expect(state.streaks['test-user-001']['COOKING']).toBeDefined();
        expect(state.streaks['test-user-001']['SHOPPING']).toBeDefined();
      });
    });

    describe('incrementStreak', () => {
      beforeEach(() => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'DAILY_PREP'
        }));
      });

      it('should increment streak on consecutive day', () => {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: today.toISOString()
        }));

        let state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['DAILY_PREP'].currentStreak).toBe(0);

        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: tomorrow.toISOString()
        }));

        state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['DAILY_PREP'].currentStreak).toBe(1);
      });

      it('should update longest streak when current exceeds it', () => {
        // First initialize the streak
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP'
        }));

        const baseDate = new Date('2025-01-01T10:00:00.000Z');

        for (let i = 0; i < 5; i++) {
          const date = new Date(baseDate);
          date.setDate(date.getDate() + i);

          store.dispatch(incrementStreak({
            userId: 'test-user-001',
            type: 'DAILY_PREP',
            date: date.toISOString()
          }));
        }

        const state = store.getState().mealStats;
        const streak = state.streaks['test-user-001']['DAILY_PREP'];
        expect(streak.currentStreak).toBe(4);
        expect(streak.longestStreak).toBe(4);
      });

      it('should reset streak when days gap is > 1', () => {
        // First initialize the streak
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP'
        }));

        const today = new Date('2025-01-01T10:00:00.000Z');
        const threeDaysLater = new Date(today);
        threeDaysLater.setDate(threeDaysLater.getDate() + 3);

        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: today.toISOString()
        }));

        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: threeDaysLater.toISOString()
        }));

        const state = store.getState().mealStats;
        const streak = state.streaks['test-user-001']['DAILY_PREP'];
        expect(streak.currentStreak).toBe(1);
        expect(streak.bonusMultiplier).toBe(1);
      });

      it('should not increment on same day (daysDiff === 0)', () => {
        const today = new Date();

        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: today.toISOString()
        }));

        const streakBefore = store.getState().mealStats.streaks['test-user-001']['DAILY_PREP'].currentStreak;

        // Same day again
        store.dispatch(incrementStreak({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          date: today.toISOString()
        }));

        const streakAfter = store.getState().mealStats.streaks['test-user-001']['DAILY_PREP'].currentStreak;
        expect(streakAfter).toBe(streakBefore);
      });
    });

    describe('breakStreak', () => {
      beforeEach(() => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING'
        }));

        // Build up a streak
        const baseDate = new Date('2025-01-01T10:00:00.000Z');
        for (let i = 0; i < 3; i++) {
          const date = new Date(baseDate);
          date.setDate(date.getDate() + i);
          store.dispatch(incrementStreak({
            userId: 'test-user-001',
            type: 'COOKING',
            date: date.toISOString()
          }));
        }
      });

      it('should reset current streak to 0', () => {
        store.dispatch(breakStreak({ userId: 'test-user-001', type: 'COOKING' }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['COOKING'].currentStreak).toBe(0);
      });

      it('should reset bonus multiplier to 1', () => {
        store.dispatch(updateStreakMultiplier({
          userId: 'test-user-001',
          type: 'COOKING',
          multiplier: 2.5
        }));

        store.dispatch(breakStreak({ userId: 'test-user-001', type: 'COOKING' }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['COOKING'].bonusMultiplier).toBe(1);
      });

      it('should set isActive to false', () => {
        store.dispatch(breakStreak({ userId: 'test-user-001', type: 'COOKING' }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['COOKING'].isActive).toBe(false);
      });

      it('should update timestamp', () => {
        const beforeTimestamp = store.getState().mealStats.streaks['test-user-001']['COOKING'].updatedAt;

        setTimeout(() => {
          store.dispatch(breakStreak({ userId: 'test-user-001', type: 'COOKING' }));
          const afterTimestamp = store.getState().mealStats.streaks['test-user-001']['COOKING'].updatedAt;
          expect(afterTimestamp).not.toBe(beforeTimestamp);
        }, 10);
      });
    });

    describe('useStreakFreeze', () => {
      beforeEach(() => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'WEEKLY_COMPLETION'
        }));
      });

      it('should decrement freezesAvailable and increment freezesUsed', () => {
        store.dispatch(useStreakFreeze({ userId: 'test-user-001', type: 'WEEKLY_COMPLETION' }));

        const state = store.getState().mealStats;
        const streak = state.streaks['test-user-001']['WEEKLY_COMPLETION'];
        expect(streak.freezesAvailable).toBe(0);
        expect(streak.freezesUsed).toBe(1);
      });

      it('should set lastFreezeDate', () => {
        store.dispatch(useStreakFreeze({ userId: 'test-user-001', type: 'WEEKLY_COMPLETION' }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['WEEKLY_COMPLETION'].lastFreezeDate).toBeDefined();
      });

      it('should not use freeze if none available', () => {
        // Use the only available freeze
        store.dispatch(useStreakFreeze({ userId: 'test-user-001', type: 'WEEKLY_COMPLETION' }));

        const stateBefore = store.getState().mealStats.streaks['test-user-001']['WEEKLY_COMPLETION'];
        expect(stateBefore.freezesAvailable).toBe(0);

        // Try to use another freeze
        store.dispatch(useStreakFreeze({ userId: 'test-user-001', type: 'WEEKLY_COMPLETION' }));

        const stateAfter = store.getState().mealStats.streaks['test-user-001']['WEEKLY_COMPLETION'];
        expect(stateAfter.freezesUsed).toBe(1); // Should still be 1
      });
    });

    describe('addStreakMilestone', () => {
      beforeEach(() => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'DAILY_PREP'
        }));
      });

      it('should add milestone to streak', () => {
        store.dispatch(addStreakMilestone({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          days: 7,
          xpAwarded: 100
        }));

        const state = store.getState().mealStats;
        const milestones = state.streaks['test-user-001']['DAILY_PREP'].milestones;

        expect(milestones.length).toBe(1);
        expect(milestones[0].days).toBe(7);
        expect(milestones[0].xpAwarded).toBe(100);
      });

      it('should add multiple milestones', () => {
        store.dispatch(addStreakMilestone({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          days: 3,
          xpAwarded: 50
        }));

        store.dispatch(addStreakMilestone({
          userId: 'test-user-001',
          type: 'DAILY_PREP',
          days: 7,
          xpAwarded: 100
        }));

        const state = store.getState().mealStats;
        const milestones = state.streaks['test-user-001']['DAILY_PREP'].milestones;
        expect(milestones.length).toBe(2);
      });
    });

    describe('updateStreakMultiplier', () => {
      beforeEach(() => {
        store.dispatch(initializeStreak({
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING'
        }));
      });

      it('should update bonusMultiplier', () => {
        store.dispatch(updateStreakMultiplier({
          userId: 'test-user-001',
          type: 'COOKING',
          multiplier: 2.5
        }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['COOKING'].bonusMultiplier).toBe(2.5);
      });

      it('should handle decimal multipliers', () => {
        store.dispatch(updateStreakMultiplier({
          userId: 'test-user-001',
          type: 'COOKING',
          multiplier: 1.75
        }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']['COOKING'].bonusMultiplier).toBe(1.75);
      });
    });
  });

  describe('Competition Management', () => {
    const mockCompetition: FamilyCompetition = {
      id: 'comp-001',
      familyId: 'family-001',
      type: 'MOST_MEALS_COOKED',
      name: 'Cooking Challenge',
      description: 'Who can cook the most meals this week?',
      status: 'active',
      startDate: '2025-01-01T00:00:00.000Z',
      endDate: '2025-01-07T23:59:59.000Z',
      duration: 7,
      participants: [],
      createdBy: 'user-001',
      metric: 'mealsCooked',
      minParticipants: 2,
      maxParticipants: 10,
      isPublic: true,
      rewards: [],
      leaderboard: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    describe('createCompetition', () => {
      it('should add competition to competitions array', () => {
        store.dispatch(createCompetition(mockCompetition));

        const state = store.getState().mealStats;
        expect(state.competitions.length).toBe(1);
        expect(state.competitions[0].id).toBe('comp-001');
      });

      it('should add active competition to activeCompetitions', () => {
        store.dispatch(createCompetition(mockCompetition));

        const state = store.getState().mealStats;
        expect(state.activeCompetitions.length).toBe(1);
        expect(state.activeCompetitions[0].status).toBe('active');
      });

      it('should not add inactive competition to activeCompetitions', () => {
        const inactiveCompetition = { ...mockCompetition, status: 'completed' as const };
        store.dispatch(createCompetition(inactiveCompetition));

        const state = store.getState().mealStats;
        expect(state.competitions.length).toBe(1);
        expect(state.activeCompetitions.length).toBe(0);
      });
    });

    describe('updateCompetition', () => {
      beforeEach(() => {
        store.dispatch(createCompetition(mockCompetition));
      });

      it('should update existing competition', () => {
        const updatedCompetition = {
          ...mockCompetition,
          name: 'Updated Challenge'
        };

        store.dispatch(updateCompetition(updatedCompetition));

        const state = store.getState().mealStats;
        expect(state.competitions[0].name).toBe('Updated Challenge');
      });

      it('should remove from activeCompetitions when status changes to completed', () => {
        const completedCompetition = {
          ...mockCompetition,
          status: 'completed' as const
        };

        store.dispatch(updateCompetition(completedCompetition));

        const state = store.getState().mealStats;
        expect(state.competitions[0].status).toBe('completed');
        expect(state.activeCompetitions.length).toBe(0);
      });

      it('should add to activeCompetitions when status changes to active', () => {
        const upcomingCompetition = {
          ...mockCompetition,
          id: 'comp-002',
          status: 'upcoming' as const
        };

        store.dispatch(createCompetition(upcomingCompetition));
        expect(store.getState().mealStats.activeCompetitions.length).toBe(1); // Only first one

        const activatedCompetition = {
          ...upcomingCompetition,
          status: 'active' as const
        };

        store.dispatch(updateCompetition(activatedCompetition));

        const state = store.getState().mealStats;
        expect(state.activeCompetitions.length).toBe(2);
      });
    });

    describe('deleteCompetition', () => {
      beforeEach(() => {
        store.dispatch(createCompetition(mockCompetition));
        store.dispatch(createCompetition({
          ...mockCompetition,
          id: 'comp-002',
          name: 'Another Challenge'
        }));
      });

      it('should remove competition from competitions array', () => {
        store.dispatch(deleteCompetition('comp-001'));

        const state = store.getState().mealStats;
        expect(state.competitions.length).toBe(1);
        expect(state.competitions[0].id).toBe('comp-002');
      });

      it('should remove competition from activeCompetitions', () => {
        store.dispatch(deleteCompetition('comp-001'));

        const state = store.getState().mealStats;
        expect(state.activeCompetitions.length).toBe(1);
        expect(state.activeCompetitions[0].id).toBe('comp-002');
      });
    });

    describe('updateCompetitionLeaderboard', () => {
      beforeEach(() => {
        store.dispatch(createCompetition(mockCompetition));
      });

      it('should update leaderboard in competitions', () => {
        const leaderboard = [
          {
            userId: 'user-001',
            userName: 'Alice',
            rank: 1,
            score: 100,
            lastUpdated: new Date().toISOString(),
          },
        ];

        store.dispatch(updateCompetitionLeaderboard({
          competitionId: 'comp-001',
          leaderboard,
        }));

        const state = store.getState().mealStats;
        expect(state.competitions[0].leaderboard).toEqual(leaderboard);
      });

      it('should update leaderboard in activeCompetitions', () => {
        const leaderboard = [
          {
            userId: 'user-002',
            userName: 'Bob',
            rank: 1,
            score: 50,
            lastUpdated: new Date().toISOString(),
          },
        ];

        store.dispatch(updateCompetitionLeaderboard({
          competitionId: 'comp-001',
          leaderboard,
        }));

        const state = store.getState().mealStats;
        expect(state.activeCompetitions[0].leaderboard).toEqual(leaderboard);
      });
    });
  });

  describe('Async Thunks', () => {
    const mockStats: MealStats = {
      userId: 'test-user-001',
      familyId: 'test-family-001',
      recipesCreated: 5,
      mealsCooked: 10,
      favoriteRecipes: 3,
      fiveStarRecipes: 1,
      uniqueCuisines: 4,
      mealPlansCreated: 2,
      consecutivePlanningDays: 5,
      advancePlanningDays: 3,
      weeklyPlansCompleted: 1,
      shoppingListsCompleted: 2,
      pantryItemsCount: 15,
      pantryMaintenanceDays: 7,
      healthyMealsCompleted: 6,
      zeroWasteWeeks: 1,
      budgetStreakWeeks: 2,
      recipesShared: 1,
      recipesReviewed: 3,
      currentDailyStreak: 5,
      longestDailyStreak: 10,
      currentWeeklyStreak: 2,
      longestWeeklyStreak: 4,
      currentCookingStreak: 3,
      longestCookingStreak: 7,
      lastActivityDate: new Date().toISOString(),
      lastMealCookedDate: new Date().toISOString(),
      lastPlanningDate: new Date().toISOString(),
      totalXPFromMeals: 500,
      mealAchievementsUnlocked: 3,
      updatedAt: new Date().toISOString(),
    };

    describe('loadMealStats', () => {
      it('should set loading state while fetching', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockStats));

        const promise = store.dispatch(loadMealStats('test-user-001'));

        let state = store.getState().mealStats;
        expect(state.loading.stats).toBe(true);

        await promise;
      });

      it('should load stats successfully', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockStats));

        await store.dispatch(loadMealStats('test-user-001'));

        const state = store.getState().mealStats;
        expect(state.loading.stats).toBe(false);
        expect(state.stats['test-user-001']).toEqual(mockStats);
        expect(state.error).toBeNull();
      });

      it('should handle null data', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

        await store.dispatch(loadMealStats('test-user-001'));

        const state = store.getState().mealStats;
        expect(state.loading.stats).toBe(false);
        expect(state.stats['test-user-001']).toBeUndefined();
      });

      it('should handle errors', async () => {
        (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));

        await store.dispatch(loadMealStats('test-user-001'));

        const state = store.getState().mealStats;
        expect(state.loading.stats).toBe(false);
        expect(state.error).toBe('Storage error');
      });
    });

    describe('saveMealStats', () => {
      it('should save stats to AsyncStorage', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveMealStats({
          userId: 'test-user-001',
          stats: mockStats
        }));

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'meal_stats_test-user-001',
          JSON.stringify(mockStats)
        );
      });

      it('should update state with saved stats', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveMealStats({
          userId: 'test-user-001',
          stats: mockStats
        }));

        const state = store.getState().mealStats;
        expect(state.stats['test-user-001']).toEqual(mockStats);
      });
    });

    describe('loadMealStreaks', () => {
      const mockStreaks = {
        DAILY_PREP: {
          id: 'streak-001',
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'DAILY_PREP' as StreakTypeKey,
          currentStreak: 5,
          longestStreak: 10,
          lastActivityDate: new Date().toISOString(),
          streakStartDate: new Date().toISOString(),
          bonusMultiplier: 1.5,
          freezesAvailable: 1,
          freezesUsed: 0,
          milestones: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      };

      it('should set loading state while fetching', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockStreaks));

        const promise = store.dispatch(loadMealStreaks('test-user-001'));

        let state = store.getState().mealStats;
        expect(state.loading.streaks).toBe(true);

        await promise;
      });

      it('should load streaks successfully', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockStreaks));

        await store.dispatch(loadMealStreaks('test-user-001'));

        const state = store.getState().mealStats;
        expect(state.loading.streaks).toBe(false);
        expect(state.streaks['test-user-001']).toEqual(mockStreaks);
      });

      it('should handle errors', async () => {
        (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));

        await store.dispatch(loadMealStreaks('test-user-001'));

        const state = store.getState().mealStats;
        expect(state.loading.streaks).toBe(false);
        expect(state.error).toBe('Storage error');
      });
    });

    describe('saveMealStreaks', () => {
      const mockStreaks = {
        COOKING: {
          id: 'streak-002',
          userId: 'test-user-001',
          familyId: 'test-family-001',
          type: 'COOKING' as StreakTypeKey,
          currentStreak: 3,
          longestStreak: 7,
          lastActivityDate: new Date().toISOString(),
          streakStartDate: new Date().toISOString(),
          bonusMultiplier: 1,
          freezesAvailable: 1,
          freezesUsed: 0,
          milestones: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      };

      it('should save streaks to AsyncStorage', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveMealStreaks({
          userId: 'test-user-001',
          streaks: mockStreaks
        }));

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'meal_streaks_test-user-001',
          JSON.stringify(mockStreaks)
        );
      });

      it('should update state with saved streaks', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveMealStreaks({
          userId: 'test-user-001',
          streaks: mockStreaks
        }));

        const state = store.getState().mealStats;
        expect(state.streaks['test-user-001']).toEqual(mockStreaks);
      });
    });

    describe('loadCompetitions', () => {
      const mockCompetitions: FamilyCompetition[] = [
        {
          id: 'comp-001',
          familyId: 'family-001',
          type: 'MOST_MEALS_COOKED',
          name: 'Cooking Challenge',
          description: 'Test competition',
          status: 'active',
          startDate: '2025-01-01T00:00:00.000Z',
          endDate: '2025-01-07T23:59:59.000Z',
          duration: 7,
          participants: [],
          createdBy: 'user-001',
          metric: 'mealsCooked',
          minParticipants: 2,
          maxParticipants: 10,
          isPublic: true,
          rewards: [],
          leaderboard: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      it('should set loading state while fetching', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockCompetitions));

        const promise = store.dispatch(loadCompetitions('family-001'));

        let state = store.getState().mealStats;
        expect(state.loading.competitions).toBe(true);

        await promise;
      });

      it('should load competitions successfully', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockCompetitions));

        await store.dispatch(loadCompetitions('family-001'));

        const state = store.getState().mealStats;
        expect(state.loading.competitions).toBe(false);
        expect(state.competitions).toEqual(mockCompetitions);
        expect(state.activeCompetitions.length).toBe(1);
      });

      it('should filter active competitions', async () => {
        const mixedCompetitions = [
          ...mockCompetitions,
          { ...mockCompetitions[0], id: 'comp-002', status: 'completed' as const },
        ];

        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mixedCompetitions));

        await store.dispatch(loadCompetitions('family-001'));

        const state = store.getState().mealStats;
        expect(state.competitions.length).toBe(2);
        expect(state.activeCompetitions.length).toBe(1);
        expect(state.activeCompetitions[0].status).toBe('active');
      });

      it('should handle errors', async () => {
        (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));

        await store.dispatch(loadCompetitions('family-001'));

        const state = store.getState().mealStats;
        expect(state.loading.competitions).toBe(false);
        expect(state.error).toBe('Storage error');
      });
    });

    describe('saveCompetitions', () => {
      const mockCompetitions: FamilyCompetition[] = [
        {
          id: 'comp-001',
          familyId: 'family-001',
          type: 'MOST_MEALS_COOKED',
          name: 'Cooking Challenge',
          description: 'Test competition',
          status: 'active',
          startDate: '2025-01-01T00:00:00.000Z',
          endDate: '2025-01-07T23:59:59.000Z',
          duration: 7,
          participants: [],
          createdBy: 'user-001',
          metric: 'mealsCooked',
          minParticipants: 2,
          maxParticipants: 10,
          isPublic: true,
          rewards: [],
          leaderboard: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      it('should save competitions to AsyncStorage', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveCompetitions({
          familyId: 'family-001',
          competitions: mockCompetitions
        }));

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'meal_competitions_family-001',
          JSON.stringify(mockCompetitions)
        );
      });

      it('should update state with saved competitions', async () => {
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

        await store.dispatch(saveCompetitions({
          familyId: 'family-001',
          competitions: mockCompetitions
        }));

        const state = store.getState().mealStats;
        expect(state.competitions).toEqual(mockCompetitions);
        expect(state.activeCompetitions.length).toBe(1);
      });
    });
  });

  describe('clearError', () => {
    it('should clear error state', async () => {
      // Trigger an error
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Test error'));
      await store.dispatch(loadMealStats('test-user-001'));

      let state = store.getState().mealStats;
      expect(state.error).not.toBeNull();

      // Clear error
      store.dispatch(clearError());

      state = store.getState().mealStats;
      expect(state.error).toBeNull();
    });
  });
});
