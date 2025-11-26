/**
 * Recipe Discovery to Meal Plan Flow Integration Test
 * Tests the workflow from searching recipes to adding them to meal plans
 */

import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, {
  addRecipe,
  toggleFavoriteRecipe,
  addPlannedMeal,
  setSearchQuery,
  setFilters,
} from '../../store/mealsSlice';
import mealStatsReducer, {
  incrementStat,
  initializeUserStats,
} from '../../store/mealStatsSlice';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import authReducer from '@/features/auth/store/authSlice';
import { Recipe, PlannedMeal } from '../../types/meals';

describe('Recipe Discovery to Meal Plan Flow Integration', () => {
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

  const mockRecipe: Recipe = {
    id: 'recipe-1',
    name: 'Chicken Alfredo',
    description: 'Creamy chicken pasta',
    cuisine: 'Italian',
    difficulty: 'medium',
    prepTime: 15,
    cookTime: 25,
    totalTime: 40,
    servings: 4,
    ingredients: [
      { name: 'Chicken', amount: '500g', category: 'protein' },
      { name: 'Pasta', amount: '400g', category: 'grains' },
      { name: 'Cream', amount: '200ml', category: 'dairy' },
    ],
    instructions: [
      { step: 1, description: 'Cook pasta according to package directions' },
      { step: 2, description: 'Cook chicken in a pan' },
      { step: 3, description: 'Add cream and simmer' },
    ],
    nutrition: {
      calories: 550,
      protein: 35,
      carbs: 60,
      fat: 18,
      fiber: 3,
      sodium: 750,
    },
    imageUrl: 'https://example.com/recipe.jpg',
    tags: ['dinner', 'italian', 'pasta'],
    rating: 4.5,
    reviewCount: 120,
    isFavorite: false,
    createdBy: 'test-user-001',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  describe('Complete Recipe Discovery Flow', () => {
    it('should search for recipes and add to favorites', () => {
      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      // Set search query
      store.dispatch(setSearchQuery('pasta'));

      // Add recipe to store
      store.dispatch(addRecipe(mockRecipe));

      // Toggle favorite
      store.dispatch(toggleFavoriteRecipe('recipe-1'));

      // Increment stats
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'favoriteRecipes' }));

      const state = store.getState();

      // Verify search query
      expect(state.meals.searchQuery).toBe('pasta');

      // Verify recipe is favorited
      const recipe = state.meals.recipes.find((r) => r.id === 'recipe-1');
      expect(recipe?.isFavorite).toBe(true);

      // Verify stats
      expect(state.mealStats.stats['test-user-001'].favoriteRecipes).toBe(
        1
      );
    });

    it('should filter recipes by cuisine and difficulty', () => {
      const recipes: Recipe[] = [
        { ...mockRecipe, id: 'recipe-1', cuisine: 'Italian', difficulty: 'easy' },
        { ...mockRecipe, id: 'recipe-2', cuisine: 'Italian', difficulty: 'medium' },
        { ...mockRecipe, id: 'recipe-3', cuisine: 'Mexican', difficulty: 'easy' },
      ];

      // Add recipes
      recipes.forEach((recipe) => store.dispatch(addRecipe(recipe)));

      // Set filters
      store.dispatch(
        setFilters({
          cuisine: ['Italian'],
          difficulty: ['easy'],
        })
      );

      const state = store.getState();

      // Apply filters
      const filteredRecipes = state.meals.recipes.filter((recipe) => {
        const filters = state.meals.recipeFilters;
        const matchesCuisine =
          !filters.cuisine?.length || filters.cuisine.includes(recipe.cuisine);
        const matchesDifficulty =
          !filters.difficulty?.length ||
          filters.difficulty.includes(recipe.difficulty);
        return matchesCuisine && matchesDifficulty;
      });

      expect(filteredRecipes).toHaveLength(1);
      expect(filteredRecipes[0].id).toBe('recipe-1');
    });

    it('should add discovered recipe to meal plan', () => {
      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      // Add recipe
      store.dispatch(addRecipe(mockRecipe));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'recipesCreated' }));

      // Create meal plan from recipe
      const plannedMeal: PlannedMeal = {
        id: 'meal-1',
        recipeId: mockRecipe.id,
        recipeName: mockRecipe.name,
        date: new Date('2025-11-20').toISOString(),
        mealType: 'dinner',
        servings: mockRecipe.servings,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        nutrition: mockRecipe.nutrition,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(addPlannedMeal(plannedMeal));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' }));

      const state = store.getState();

      // Verify recipe exists
      expect(state.meals.recipes).toHaveLength(1);

      // Verify meal plan was created
      expect(state.meals.plannedMeals).toHaveLength(1);
      expect(state.meals.plannedMeals[0].recipeId).toBe('recipe-1');

      // Verify stats
      expect(state.mealStats.stats['test-user-001'].recipesCreated).toBe(1);
      expect(state.mealStats.stats['test-user-001'].mealPlansCreated).toBe(1);
    });

    it('should add multiple recipe instances to different dates', () => {
      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      // Add recipe
      store.dispatch(addRecipe(mockRecipe));

      // Create multiple meal plans from same recipe
      const dates = ['2025-11-20', '2025-11-22', '2025-11-24'];
      const meals: PlannedMeal[] = dates.map((date, index) => ({
        id: `meal-${index + 1}`,
        recipeId: mockRecipe.id,
        recipeName: mockRecipe.name,
        date: new Date(date).toISOString(),
        mealType: 'dinner',
        servings: mockRecipe.servings,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));

      meals.forEach((meal) => {
        store.dispatch(addPlannedMeal(meal));
        store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' }));
      });

      const state = store.getState();

      // Verify all meals were added
      expect(state.meals.plannedMeals).toHaveLength(3);

      // Verify all reference the same recipe
      const uniqueRecipeIds = new Set(
        state.meals.plannedMeals.map((m) => m.recipeId)
      );
      expect(uniqueRecipeIds.size).toBe(1);
      expect(uniqueRecipeIds.has('recipe-1')).toBe(true);
    });

    it('should handle favorite recipe workflow', () => {
      // Initialize stats first
      store.dispatch(initializeUserStats({ userId: 'test-user-001', familyId: 'test-family-001' }));

      // Add recipe
      store.dispatch(addRecipe(mockRecipe));

      // Search and favorite
      store.dispatch(setSearchQuery('chicken'));
      store.dispatch(toggleFavoriteRecipe('recipe-1'));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'favoriteRecipes' }));

      // Add favorited recipe to meal plan
      const plannedMeal: PlannedMeal = {
        id: 'meal-1',
        recipeId: 'recipe-1',
        recipeName: mockRecipe.name,
        date: new Date('2025-11-20').toISOString(),
        mealType: 'dinner',
        servings: 4,
        status: 'planned',
        familyId: 'test-family-001',
        createdBy: 'test-user-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(addPlannedMeal(plannedMeal));
      store.dispatch(incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' }));

      const state = store.getState();

      // Verify recipe is favorited
      const recipe = state.meals.recipes.find((r) => r.id === 'recipe-1');
      expect(recipe?.isFavorite).toBe(true);

      // Verify meal plan created from favorite
      expect(state.meals.plannedMeals[0].recipeId).toBe('recipe-1');

      // Verify stats
      expect(state.mealStats.stats['test-user-001'].favoriteRecipes).toBe(
        1
      );
      expect(state.mealStats.stats['test-user-001'].mealPlansCreated).toBe(1);
    });

    it('should filter by nutrition thresholds', () => {
      const healthyRecipe: Recipe = {
        ...mockRecipe,
        id: 'recipe-healthy',
        nutrition: {
          calories: 400,
          protein: 30,
          carbs: 45,
          fat: 10,
          fiber: 8,
          sodium: 500,
        },
      };

      const unhealthyRecipe: Recipe = {
        ...mockRecipe,
        id: 'recipe-unhealthy',
        nutrition: {
          calories: 900,
          protein: 20,
          carbs: 100,
          fat: 45,
          fiber: 2,
          sodium: 1500,
        },
      };

      store.dispatch(addRecipe(healthyRecipe));
      store.dispatch(addRecipe(unhealthyRecipe));

      const state = store.getState();

      // Filter for healthy recipes (calories < 600, protein > 20, sodium < 800)
      const healthyRecipes = state.meals.recipes.filter(
        (recipe) =>
          recipe.nutrition.calories < 600 &&
          recipe.nutrition.protein > 20 &&
          recipe.nutrition.sodium < 800
      );

      expect(healthyRecipes).toHaveLength(1);
      expect(healthyRecipes[0].id).toBe('recipe-healthy');
    });

    it('should search recipes by multiple tags', () => {
      const recipes: Recipe[] = [
        {
          ...mockRecipe,
          id: 'recipe-1',
          tags: ['dinner', 'italian', 'pasta'],
        },
        {
          ...mockRecipe,
          id: 'recipe-2',
          tags: ['dinner', 'mexican', 'tacos'],
        },
        {
          ...mockRecipe,
          id: 'recipe-3',
          tags: ['breakfast', 'american', 'pancakes'],
        },
      ];

      recipes.forEach((recipe) => store.dispatch(addRecipe(recipe)));

      const state = store.getState();

      // Search for dinner recipes
      const dinnerRecipes = state.meals.recipes.filter((recipe) =>
        recipe.tags.includes('dinner')
      );

      expect(dinnerRecipes).toHaveLength(2);

      // Search for italian pasta recipes
      const italianPastaRecipes = state.meals.recipes.filter(
        (recipe) =>
          recipe.tags.includes('italian') && recipe.tags.includes('pasta')
      );

      expect(italianPastaRecipes).toHaveLength(1);
      expect(italianPastaRecipes[0].id).toBe('recipe-1');
    });
  });
});
