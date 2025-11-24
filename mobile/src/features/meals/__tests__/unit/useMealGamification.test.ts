import { renderHook, act, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { NativeBaseProvider } from 'native-base';
import React from 'react';
import { useMealGamification } from '../../hooks/useMealGamification';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import authReducer from '@/features/auth/store/authSlice';

// Mock expo-sqlite
jest.mock('expo-sqlite', () => ({
  openDatabase: jest.fn(() => ({
    transaction: jest.fn(),
  })),
}));

// Mock Haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock @/store hooks
jest.mock('@/store', () => ({
  ...jest.requireActual('@/store/hooks'),
}));

// Mock Toast and NativeBase
const mockToastShow = jest.fn();
jest.mock('native-base', () => ({
  useToast: () => ({
    show: mockToastShow,
  }),
  NativeBaseProvider: ({ children }: any) => children,
}));

describe('useMealGamification', () => {
  let store: ReturnType<typeof configureStore>;
  let wrapper: React.FC<{ children: React.ReactNode }>;

  beforeEach(() => {
    // Initialize store with gamification and auth slices
    store = configureStore({
      reducer: {
        gamification: gamificationReducer,
        auth: authReducer,
      },
      preloadedState: {
        auth: {
          user: { id: 'test-user-001', name: 'Test User', familyId: 'test-family-001' },
          token: 'test-token',
          isAuthenticated: true,
          loading: false,
          error: null,
        },
        gamification: {
          userStats: {
            'test-user-001': {
              userId: 'test-user-001',
              totalXP: 0,
              level: 1,
              tickets: 0,
              achievements: [],
              badges: [],
              rewards: [],
              updatedAt: new Date().toISOString(),
            },
          },
          leaderboard: [],
          rewards: [],
          purchases: [],
          streaks: {},
          xpHistory: {},
          isLoading: false,
          error: null,
        },
      },
    });

    // Create wrapper with all necessary providers
    wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(Provider, { store }, children);

    jest.clearAllMocks();
  });

  describe('awardXP', () => {
    it('should award XP for RECIPE_CREATED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_CREATED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(50);
    });

    it('should award XP for MEAL_PLANNED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('MEAL_PLANNED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(30);
    });

    it('should award XP for RECIPE_COOKED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_COOKED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(40);
    });

    it('should award XP for GROCERY_LIST_GENERATED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('GROCERY_LIST_GENERATED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(20);
    });

    it('should award XP for PANTRY_ITEM_ADDED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('PANTRY_ITEM_ADDED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(10);
    });

    it('should award XP for RECIPE_FAVORITED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_FAVORITED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(5);
    });

    it('should award XP for MEAL_SHARED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('MEAL_SHARED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(25);
    });

    it('should award XP for WEEKLY_PLAN_COMPLETED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('WEEKLY_PLAN_COMPLETED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(100);
    });

    it('should award XP for RECIPE_REVIEWED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_REVIEWED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(15);
    });

    it('should award XP for PANTRY_UPDATED event', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('PANTRY_UPDATED');
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(10);
    });

    it('should award custom XP amount when provided', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_CREATED', 100);
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(100);
    });

    it('should show toast notification when awarding XP', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_CREATED');
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: '+50 XP',
          description: 'Created a new recipe',
          status: 'success',
          duration: 2000,
          placement: 'top',
        })
      );
    });

    it('should accumulate XP from multiple events', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardXP('RECIPE_CREATED'); // 50
        result.current.awardXP('MEAL_PLANNED'); // 30
        result.current.awardXP('PANTRY_ITEM_ADDED'); // 10
      });

      const state = store.getState().gamification;
      expect(state.userStats['test-user-001'].totalXP).toBe(90);
    });
  });

  describe('awardStreakBonus', () => {
    it('should award bonus XP for 3-day streak', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardStreakBonus(3);
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringContaining('Achieved!'),
          description: expect.stringContaining('Streak bonus'),
        })
      );
    });

    it('should award bonus XP for 7-day streak', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardStreakBonus(7);
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringContaining('Achieved!'),
        })
      );
    });

    it('should not award bonus for non-milestone streak', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardStreakBonus(5); // Not a milestone
      });

      // Toast should not be shown for non-milestone
      expect(mockToastShow).not.toHaveBeenCalled();
    });

    it('should show longer toast for milestone achievements', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardStreakBonus(30);
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          duration: 3000,
        })
      );
    });
  });

  describe('checkHealthyMeal', () => {
    it('should return true for healthy meal', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const healthyRecipe = {
        id: '1',
        userId: 'test-user-001',
        name: 'Healthy Salad',
        description: 'Nutritious salad',
        cuisine: 'American',
        category: 'Salad',
        difficulty: 'easy' as const,
        prepTime: 10,
        cookTime: 0,
        totalTime: 10,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 20,
          carbs: 30,
          fat: 10,
          fiber: 8,
          sugar: 5,
          sodium: 400,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 4.5,
        reviews: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const isHealthy = result.current.checkHealthyMeal(healthyRecipe);
      expect(isHealthy).toBe(true);
    });

    it('should return false for high-calorie meal', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const highCalorieMeal = {
        id: '2',
        userId: 'test-user-001',
        name: 'High Calorie Meal',
        description: 'Not healthy',
        cuisine: 'American',
        category: 'Main',
        difficulty: 'easy' as const,
        prepTime: 10,
        cookTime: 20,
        totalTime: 30,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 1200,
          protein: 20,
          carbs: 150,
          fat: 60,
          fiber: 2,
          sugar: 50,
          sodium: 2000,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 3.5,
        reviews: 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const isHealthy = result.current.checkHealthyMeal(highCalorieMeal);
      expect(isHealthy).toBe(false);
    });

    it('should return false for low-protein meal', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const lowProteinMeal = {
        id: '3',
        userId: 'test-user-001',
        name: 'Low Protein Meal',
        description: 'Lacks protein',
        cuisine: 'American',
        category: 'Snack',
        difficulty: 'easy' as const,
        prepTime: 5,
        cookTime: 0,
        totalTime: 5,
        servings: 1,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 400,
          protein: 5,
          carbs: 80,
          fat: 5,
          fiber: 10,
          sugar: 20,
          sodium: 200,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 4.0,
        reviews: 8,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const isHealthy = result.current.checkHealthyMeal(lowProteinMeal);
      expect(isHealthy).toBe(false);
    });

    it('should return false for high-sodium meal', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const highSodiumMeal = {
        id: '4',
        userId: 'test-user-001',
        name: 'High Sodium Meal',
        description: 'Too salty',
        cuisine: 'Chinese',
        category: 'Main',
        difficulty: 'medium' as const,
        prepTime: 15,
        cookTime: 20,
        totalTime: 35,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 500,
          protein: 25,
          carbs: 60,
          fat: 15,
          fiber: 5,
          sugar: 10,
          sodium: 2500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 4.2,
        reviews: 15,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const isHealthy = result.current.checkHealthyMeal(highSodiumMeal);
      expect(isHealthy).toBe(false);
    });
  });

  describe('checkBudgetMeal', () => {
    it('should return true for meal within budget', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const isBudgetFriendly = result.current.checkBudgetMeal(3.50);
      expect(isBudgetFriendly).toBe(true);
    });

    it('should return false for expensive meal', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const isBudgetFriendly = result.current.checkBudgetMeal(10.00);
      expect(isBudgetFriendly).toBe(false);
    });

    it('should handle edge case at exact threshold', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const isBudgetFriendly = result.current.checkBudgetMeal(5.00);
      expect(isBudgetFriendly).toBe(true);
    });
  });

  describe('checkAchievements', () => {
    it('should unlock FIRST_RECIPE achievement', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const stats = {
        recipesCreated: 1,
        totalRecipes: 1,
        mealPlansCreated: 0,
        mealCompletionStreak: 0,
        pantryMaintenanceDays: 0,
        healthyMealsPlanned: 0,
        budgetStreakWeeks: 0,
        shoppingListsCompleted: 0,
      };

      act(() => {
        result.current.checkAchievements(stats);
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Achievement Unlocked!',
          description: expect.stringContaining('First Recipe'),
        })
      );
    });

    it('should not unlock achievement twice', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const stats = {
        recipesCreated: 5,
        totalRecipes: 5,
        mealPlansCreated: 0,
        mealCompletionStreak: 0,
        pantryMaintenanceDays: 0,
        healthyMealsPlanned: 0,
        budgetStreakWeeks: 0,
        shoppingListsCompleted: 0,
      };

      // Unlock first time
      act(() => {
        result.current.checkAchievements(stats);
      });

      mockToastShow.mockClear();

      // Try to unlock again
      act(() => {
        result.current.checkAchievements(stats);
      });

      // Should not show achievement toast again
      expect(mockToastShow).not.toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Achievement Unlocked!',
        })
      );
    });

    it('should award XP when unlocking achievement', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const stats = {
        recipesCreated: 1,
        totalRecipes: 1,
        mealPlansCreated: 0,
        mealCompletionStreak: 0,
        pantryMaintenanceDays: 0,
        healthyMealsPlanned: 0,
        budgetStreakWeeks: 0,
        shoppingListsCompleted: 0,
      };

      const xpBefore = store.getState().gamification.userStats['test-user-001'].totalXP;

      act(() => {
        result.current.checkAchievements(stats);
      });

      const xpAfter = store.getState().gamification.userStats['test-user-001'].totalXP;
      expect(xpAfter).toBeGreaterThan(xpBefore);
    });

    it('should show toast for achievement unlock', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const stats = {
        recipesCreated: 10,
        totalRecipes: 10,
        mealPlansCreated: 0,
        mealCompletionStreak: 0,
        pantryMaintenanceDays: 0,
        healthyMealsPlanned: 0,
        budgetStreakWeeks: 0,
        shoppingListsCompleted: 0,
      };

      act(() => {
        result.current.checkAchievements(stats);
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Achievement Unlocked!',
          duration: 4000,
          status: 'success',
        })
      );
    });
  });

  describe('awardBadge', () => {
    it('should award badge when not already earned', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardBadge('BREAKFAST_CHAMPION');
      });

      expect(mockToastShow).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Badge Earned!',
          status: 'info',
        })
      );
    });

    it('should not award badge twice', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      act(() => {
        result.current.awardBadge('BREAKFAST_CHAMPION');
      });

      mockToastShow.mockClear();

      act(() => {
        result.current.awardBadge('BREAKFAST_CHAMPION');
      });

      expect(mockToastShow).not.toHaveBeenCalled();
    });
  });

  describe('Event Handlers', () => {
    describe('onMealCompleted', () => {
      it('should award XP for meal completion', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onMealCompleted();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBeGreaterThan(0);
      });

      it('should award streak bonus when provided', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onMealCompleted(7);
        });

        expect(mockToastShow).toHaveBeenCalled();
      });
    });

    describe('onRecipeCreated', () => {
      it('should award XP for recipe creation', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        const recipe = {
          id: '1',
          userId: 'test-user-001',
          name: 'Test Recipe',
          description: 'Test',
          cuisine: 'American',
          category: 'Main',
          difficulty: 'easy' as const,
          prepTime: 10,
          cookTime: 20,
          totalTime: 30,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 400,
            protein: 20,
            carbs: 50,
            fat: 10,
            fiber: 5,
            sugar: 5,
            sodium: 500,
          },
          tags: [],
          imageUrl: '',
          isFavorite: false,
          rating: 4.0,
          reviews: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        act(() => {
          result.current.onRecipeCreated(recipe);
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(75); // 50 base + 25 healthy bonus
      });

      it('should award bonus XP for healthy recipe', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        const healthyRecipe = {
          id: '1',
          userId: 'test-user-001',
          name: 'Healthy Recipe',
          description: 'Nutritious',
          cuisine: 'Mediterranean',
          category: 'Main',
          difficulty: 'easy' as const,
          prepTime: 10,
          cookTime: 20,
          totalTime: 30,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 350,
            protein: 25,
            carbs: 40,
            fat: 10,
            fiber: 8,
            sugar: 3,
            sodium: 400,
          },
          tags: [],
          imageUrl: '',
          isFavorite: false,
          rating: 5.0,
          reviews: 20,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        act(() => {
          result.current.onRecipeCreated(healthyRecipe);
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBeGreaterThan(50);
      });

      it('should award bonus XP for budget-friendly recipe', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        const recipe = {
          id: '1',
          userId: 'test-user-001',
          name: 'Budget Recipe',
          description: 'Affordable',
          cuisine: 'American',
          category: 'Main',
          difficulty: 'easy' as const,
          prepTime: 10,
          cookTime: 20,
          totalTime: 30,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 400,
            protein: 20,
            carbs: 50,
            fat: 10,
            fiber: 5,
            sugar: 5,
            sodium: 500,
          },
          tags: [],
          imageUrl: '',
          isFavorite: false,
          rating: 4.0,
          reviews: 10,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        act(() => {
          result.current.onRecipeCreated(recipe, 3.00);
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBeGreaterThan(50);
      });
    });

    describe('onMealPlanCreated', () => {
      it('should award XP for meal plan creation', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onMealPlanCreated();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(30);
      });
    });

    describe('onWeeklyPlanCompleted', () => {
      it('should award XP for weekly plan completion', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onWeeklyPlanCompleted();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(100);
      });
    });

    describe('onShoppingListGenerated', () => {
      it('should award XP for shopping list generation', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onShoppingListGenerated();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(20);
      });
    });

    describe('onPantryItemAdded', () => {
      it('should award XP for pantry item addition', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onPantryItemAdded();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(10);
      });
    });

    describe('onPantryUpdated', () => {
      it('should award XP for pantry update', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onPantryUpdated();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(10);
      });
    });

    describe('onRecipeShared', () => {
      it('should award XP for recipe sharing', () => {
        const { result } = renderHook(() => useMealGamification(), { wrapper });

        act(() => {
          result.current.onRecipeShared();
        });

        const state = store.getState().gamification;
        expect(state.userStats['test-user-001'].totalXP).toBe(25);
      });
    });
  });

  describe('userStats', () => {
    it('should provide current user stats', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      expect(result.current.userStats).toBeDefined();
      expect(result.current.userStats?.userId).toBe('test-user-001');
    });

    it('should update user stats when XP is awarded', () => {
      const { result } = renderHook(() => useMealGamification(), { wrapper });

      const statsBefore = result.current.userStats;

      act(() => {
        result.current.awardXP('RECIPE_CREATED');
      });

      const statsAfter = result.current.userStats;
      expect(statsAfter?.totalXP).toBeGreaterThan(statsBefore?.totalXP || 0);
    });
  });
});
