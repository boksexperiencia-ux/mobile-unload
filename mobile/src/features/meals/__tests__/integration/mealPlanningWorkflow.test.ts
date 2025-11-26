/**
 * Meal Planning Workflow Integration Test
 * Tests the complete workflow of creating and managing meal plans
 */

import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, {
  addPlannedMeal,
  updatePlannedMeal,
  removePlannedMeal,
  fetchMealPlans,
} from '../../store/mealsSlice';
import mealStatsReducer, {
  incrementStat,
  initializeUserStats,
} from '../../store/mealStatsSlice';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import authReducer from '@/features/auth/store/authSlice';
import { PlannedMeal } from '../../types/meals';

describe('Meal Planning Workflow Integration', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        meals: mealsReducer,
        mealStats: mealStatsReducer,
        gamification: gamificationReducer,
        auth: authReducer,
      },
      preloadedState: {
        auth: {
          user: {
            id: 'test-user-001',
            name: 'Test User',
            email: 'test@example.com',
            familyId: 'test-family-001',
          },
          token: 'test-token',
          isAuthenticated: true,
          loading: false,
          error: null,
        },
      },
    });
  });

  describe('Complete Meal Planning Flow', () => {
    it('should add a meal to the plan and update stats', async () => {
      const newMeal: PlannedMeal = {
        id: 'meal-1',
        recipeId: 'recipe-1',
        recipeName: 'Chicken Alfredo',
        date: new Date('2025-11-20').toISOString(),
        mealType: 'dinner',
        servings: 4,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      // Add meal to plan
      store.dispatch(addPlannedMeal(newMeal));

      // Increment stats
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' }));

      const state = store.getState();

      // Verify meal was added
      expect(state.meals.plannedMeals).toContainEqual(newMeal);

      // Verify stats were updated
      expect(state.mealStats.stats['test-user-001'].mealPlansCreated).toBe(1);
    });

    it('should update an existing meal plan', () => {
      const meal: PlannedMeal = {
        id: 'meal-1',
        recipeId: 'recipe-1',
        recipeName: 'Chicken Alfredo',
        date: new Date('2025-11-20').toISOString(),
        mealType: 'dinner',
        servings: 4,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Add meal
      store.dispatch(addPlannedMeal(meal));

      // Update meal
      store.dispatch(updatePlannedMeal({
        id: meal.id,
        updates: {
          servings: 6,
          status: 'completed' as const,
        }
      }));

      const state = store.getState();
      const foundMeal = state.meals.plannedMeals.find((m) => m.id === 'meal-1');

      expect(foundMeal?.servings).toBe(6);
      expect(foundMeal?.status).toBe('completed');
    });

    it('should remove a meal from the plan', () => {
      const meal: PlannedMeal = {
        id: 'meal-1',
        recipeId: 'recipe-1',
        recipeName: 'Chicken Alfredo',
        date: new Date('2025-11-20').toISOString(),
        mealType: 'dinner',
        servings: 4,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Add meal
      store.dispatch(addPlannedMeal(meal));

      // Remove meal
      store.dispatch(removePlannedMeal('meal-1'));

      const state = store.getState();

      expect(state.meals.plannedMeals).not.toContainEqual(meal);
    });

    it('should complete a weekly meal plan and update stats', () => {
      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      const weekStart = new Date('2025-11-17'); // Monday
      const meals: PlannedMeal[] = [];

      // Add 7 days of meals
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);

        meals.push({
          id: `meal-${i + 1}`,
          recipeId: `recipe-${i + 1}`,
          recipeName: `Meal ${i + 1}`,
          date: date.toISOString(),
          mealType: 'dinner',
          servings: 4,
          status: 'planned',
          familyId: 'test-family-001',
          createdBy: 'test-user-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      // Add all meals
      meals.forEach((meal) => {
        store.dispatch(addPlannedMeal(meal));
        store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' }));
      });

      // Mark all as completed
      meals.forEach((meal) => {
        store.dispatch(
          updatePlannedMeal({
            id: meal.id,
            updates: { status: 'completed' }
          })
        );
      });

      // Increment weekly plan completed
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'weeklyPlansCompleted' }));

      const state = store.getState();

      // Verify all meals are completed
      const completedMeals = state.meals.plannedMeals.filter(
        (m) => m.status === 'completed'
      );
      expect(completedMeals).toHaveLength(7);

      // Verify stats
      expect(state.mealStats.stats['test-user-001'].mealPlansCreated).toBe(7);
      expect(
        state.mealStats.stats['test-user-001'].weeklyPlansCompleted
      ).toBe(1);
    });

    it('should handle meal planning for multiple family members', () => {
      // Initialize stats for both users
      store.dispatch(initializeUserStats({ userId: 'user-001', familyId: 'test-family-001' }));
      store.dispatch(initializeUserStats({ userId: 'user-002', familyId: 'test-family-001' }));

      const user1Meal: PlannedMeal = {
        id: 'meal-1',
        recipeId: 'recipe-1',
        recipeName: 'Breakfast',
        date: new Date('2025-11-20').toISOString(),
        mealType: 'breakfast',
        servings: 2,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const user2Meal: PlannedMeal = {
        id: 'meal-2',
        recipeId: 'recipe-2',
        recipeName: 'Lunch',
        date: new Date('2025-11-20').toISOString(),
        mealType: 'lunch',
        servings: 2,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'user-002',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(addPlannedMeal(user1Meal));
      store.dispatch(addPlannedMeal(user2Meal));

      store.dispatch(incrementStat({ userId: 'user-001', stat: 'mealPlansCreated' }));
      store.dispatch(incrementStat({ userId: 'user-002', stat: 'mealPlansCreated' }));

      const state = store.getState();

      expect(state.meals.plannedMeals).toHaveLength(2);
      expect(state.mealStats.stats['user-001'].mealPlansCreated).toBe(1);
      expect(state.mealStats.stats['user-002'].mealPlansCreated).toBe(1);
    });

    it('should filter meals by date range', () => {
      const today = new Date('2025-11-20');
      const tomorrow = new Date('2025-11-21');
      const nextWeek = new Date('2025-11-27');

      const meals: PlannedMeal[] = [
        {
          id: 'meal-today',
          recipeId: 'recipe-1',
          recipeName: 'Today Meal',
          date: today.toISOString(),
          mealType: 'dinner',
          servings: 4,
          status: 'planned',
          familyId: 'test-family-001',
          createdBy: 'test-user-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'meal-tomorrow',
          recipeId: 'recipe-2',
          recipeName: 'Tomorrow Meal',
          date: tomorrow.toISOString(),
          mealType: 'dinner',
          servings: 4,
          status: 'planned',
          familyId: 'test-family-001',
          createdBy: 'test-user-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'meal-next-week',
          recipeId: 'recipe-3',
          recipeName: 'Next Week Meal',
          date: nextWeek.toISOString(),
          mealType: 'dinner',
          servings: 4,
          status: 'planned',
          familyId: 'test-family-001',
          createdBy: 'test-user-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      meals.forEach((meal) => store.dispatch(addPlannedMeal(meal)));

      const state = store.getState();

      // Filter meals for this week
      const thisWeekMeals = state.meals.plannedMeals.filter((meal) => {
        const mealDate = new Date(meal.date);
        const weekEnd = new Date(today);
        weekEnd.setDate(weekEnd.getDate() + 7);
        return mealDate >= today && mealDate < weekEnd;
      });

      expect(thisWeekMeals).toHaveLength(2);
      expect(thisWeekMeals.find((m) => m.id === 'meal-next-week')).toBeUndefined();
    });
  });
});
