import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, {
  fetchRecipes,
  fetchRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleRecipeFavorite,
  fetchFavoriteRecipes,
  searchRecipes,
  fetchMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  setSearchQuery,
  setRecipeFilters,
  clearRecipeFilters,
  setCurrentMealPlan,
} from '../../store/mealsSlice';
import { Recipe, MealPlan } from '../../types/meals';

describe('mealsSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: { meals: mealsReducer },
    });
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().meals;

      expect(state.recipes).toEqual([]);
      expect(state.favoriteRecipes).toEqual([]);
      expect(state.mealPlans).toEqual([]);
      expect(state.currentMealPlan).toBeNull();
      expect(state.shoppingList).toEqual([]);
      expect(state.pantryItems).toEqual([]);
      expect(state.error).toBeNull();
      expect(state.searchQuery).toBe('');
      expect(state.recipeFilters).toEqual({});
      expect(state.loading.recipes).toBe(false);
    });
  });

  describe('fetchRecipes', () => {
    it('should set loading state while fetching', () => {
      store.dispatch(fetchRecipes.pending('requestId', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should populate recipes on success', () => {
      const mockRecipes: Recipe[] = [
        {
          id: '1',
          userId: 'user-001',
          name: 'Pasta Carbonara',
          description: 'Classic Italian pasta',
          cuisine: 'Italian',
          category: 'Main Course',
          difficulty: 'medium',
          prepTime: 15,
          cookTime: 20,
          totalTime: 35,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 600,
            protein: 25,
            carbs: 70,
            fat: 20,
            fiber: 3,
            sugar: 4,
            sodium: 800,
          },
          tags: ['pasta', 'italian'],
          imageUrl: '',
          isFavorite: false,
          rating: 4.5,
          reviews: 10,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: 'user-001',
          name: 'Chicken Tacos',
          description: 'Mexican street tacos',
          cuisine: 'Mexican',
          category: 'Main Course',
          difficulty: 'easy',
          prepTime: 10,
          cookTime: 15,
          totalTime: 25,
          servings: 4,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 400,
            protein: 30,
            carbs: 35,
            fat: 15,
            fiber: 5,
            sugar: 3,
            sodium: 600,
          },
          tags: ['mexican', 'tacos'],
          imageUrl: '',
          isFavorite: false,
          rating: 4.8,
          reviews: 25,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      store.dispatch(fetchRecipes.fulfilled(mockRecipes, 'requestId', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(false);
      expect(state.recipes).toEqual(mockRecipes);
      expect(state.recipes).toHaveLength(2);
      expect(state.error).toBeNull();
    });

    it('should handle fetch error', () => {
      const error = new Error('Network error');
      store.dispatch(fetchRecipes.rejected(error, 'requestId', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(false);
      expect(state.error).toBe('Failed to fetch recipes');
      expect(state.recipes).toEqual([]);
    });
  });

  describe('createRecipe', () => {
    it('should add new recipe to state', () => {
      const newRecipe: Recipe = {
        id: '3',
        userId: 'user-001',
        name: 'Caesar Salad',
        description: 'Fresh Caesar salad',
        cuisine: 'American',
        category: 'Salad',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 0,
        totalTime: 10,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 250,
          protein: 8,
          carbs: 15,
          fat: 18,
          fiber: 3,
          sugar: 2,
          sodium: 400,
        },
        tags: ['salad', 'healthy'],
        imageUrl: '',
        isFavorite: false,
        rating: 0,
        reviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createRecipe.fulfilled(newRecipe, 'requestId', {} as any));
      const state = store.getState().meals;

      expect(state.recipes).toHaveLength(1);
      expect(state.recipes[0]).toEqual(newRecipe);
    });
  });

  describe('updateRecipe', () => {
    it('should update existing recipe', () => {
      const initialRecipe: Recipe = {
        id: '1',
        userId: 'user-001',
        name: 'Original Name',
        description: 'Original description',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'medium',
        prepTime: 15,
        cookTime: 20,
        totalTime: 35,
        servings: 4,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 600,
          protein: 25,
          carbs: 70,
          fat: 20,
          fiber: 3,
          sugar: 4,
          sodium: 800,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 4.5,
        reviews: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createRecipe.fulfilled(initialRecipe, 'requestId', {} as any));

      const updatedRecipe: Recipe = {
        ...initialRecipe,
        name: 'Updated Name',
        description: 'Updated description',
      };

      store.dispatch(updateRecipe.fulfilled(updatedRecipe, 'requestId', { id: '1', updates: {} }));
      const state = store.getState().meals;

      expect(state.recipes).toHaveLength(1);
      expect(state.recipes[0].name).toBe('Updated Name');
      expect(state.recipes[0].description).toBe('Updated description');
    });

    it('should not modify state if recipe not found', () => {
      const updatedRecipe: Recipe = {
        id: '999',
        userId: 'user-001',
        name: 'Non-existent',
        description: 'This should not be added',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 10,
        totalTime: 20,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 15,
          carbs: 35,
          fat: 10,
          fiber: 2,
          sugar: 3,
          sodium: 500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 0,
        reviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(updateRecipe.fulfilled(updatedRecipe, 'requestId', { id: '999', updates: {} }));
      const state = store.getState().meals;

      expect(state.recipes).toHaveLength(0);
    });
  });

  describe('deleteRecipe', () => {
    it('should remove recipe from state', () => {
      const recipe: Recipe = {
        id: '1',
        userId: 'user-001',
        name: 'To Delete',
        description: 'This will be deleted',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 10,
        totalTime: 20,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 15,
          carbs: 35,
          fat: 10,
          fiber: 2,
          sugar: 3,
          sodium: 500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 0,
        reviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createRecipe.fulfilled(recipe, 'requestId', {} as any));
      expect(store.getState().meals.recipes).toHaveLength(1);

      store.dispatch(deleteRecipe.fulfilled('1', 'requestId', '1'));
      const state = store.getState().meals;

      expect(state.recipes).toHaveLength(0);
    });

    it('should remove recipe from favorites when deleted', () => {
      const recipe: Recipe = {
        id: '1',
        userId: 'user-001',
        name: 'Favorite Recipe',
        description: 'This is a favorite',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 10,
        totalTime: 20,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 15,
          carbs: 35,
          fat: 10,
          fiber: 2,
          sugar: 3,
          sodium: 500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: true,
        rating: 5,
        reviews: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createRecipe.fulfilled(recipe, 'requestId', {} as any));
      store.dispatch(toggleRecipeFavorite.fulfilled(recipe, 'requestId', '1'));

      store.dispatch(deleteRecipe.fulfilled('1', 'requestId', '1'));
      const state = store.getState().meals;

      expect(state.recipes).toHaveLength(0);
      expect(state.favoriteRecipes).toHaveLength(0);
    });
  });

  describe('toggleRecipeFavorite', () => {
    it('should add recipe to favorites when favorited', () => {
      const recipe: Recipe = {
        id: '1',
        userId: 'user-001',
        name: 'Recipe',
        description: 'Description',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 10,
        totalTime: 20,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 15,
          carbs: 35,
          fat: 10,
          fiber: 2,
          sugar: 3,
          sodium: 500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: false,
        rating: 0,
        reviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const favoritedRecipe: Recipe = { ...recipe, isFavorite: true };

      store.dispatch(createRecipe.fulfilled(recipe, 'requestId', {} as any));
      store.dispatch(toggleRecipeFavorite.fulfilled(favoritedRecipe, 'requestId', '1'));

      const state = store.getState().meals;

      expect(state.recipes[0].isFavorite).toBe(true);
      expect(state.favoriteRecipes).toHaveLength(1);
      expect(state.favoriteRecipes[0].id).toBe('1');
    });

    it('should remove recipe from favorites when unfavorited', () => {
      const recipe: Recipe = {
        id: '1',
        userId: 'user-001',
        name: 'Recipe',
        description: 'Description',
        cuisine: 'Italian',
        category: 'Main Course',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 10,
        totalTime: 20,
        servings: 2,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 300,
          protein: 15,
          carbs: 35,
          fat: 10,
          fiber: 2,
          sugar: 3,
          sodium: 500,
        },
        tags: [],
        imageUrl: '',
        isFavorite: true,
        rating: 0,
        reviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const unfavoritedRecipe: Recipe = { ...recipe, isFavorite: false };

      store.dispatch(createRecipe.fulfilled(recipe, 'requestId', {} as any));
      store.dispatch(toggleRecipeFavorite.fulfilled(recipe, 'requestId', '1'));
      store.dispatch(toggleRecipeFavorite.fulfilled(unfavoritedRecipe, 'requestId', '1'));

      const state = store.getState().meals;

      expect(state.recipes[0].isFavorite).toBe(false);
      expect(state.favoriteRecipes).toHaveLength(0);
    });
  });

  describe('searchRecipes', () => {
    it('should replace recipes with search results', () => {
      const searchResults: Recipe[] = [
        {
          id: '1',
          userId: 'user-001',
          name: 'Pasta',
          description: 'Pasta dish',
          cuisine: 'Italian',
          category: 'Main Course',
          difficulty: 'easy',
          prepTime: 10,
          cookTime: 10,
          totalTime: 20,
          servings: 2,
          ingredients: [],
          instructions: [],
          nutrition: {
            calories: 300,
            protein: 15,
            carbs: 35,
            fat: 10,
            fiber: 2,
            sugar: 3,
            sodium: 500,
          },
          tags: [],
          imageUrl: '',
          isFavorite: false,
          rating: 0,
          reviews: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      store.dispatch(
        searchRecipes.fulfilled(searchResults, 'requestId', { query: 'pasta' })
      );

      const state = store.getState().meals;

      expect(state.recipes).toEqual(searchResults);
      expect(state.recipes).toHaveLength(1);
    });
  });

  describe('synchronous actions', () => {
    it('should set search query', () => {
      store.dispatch(setSearchQuery('pasta'));
      const state = store.getState().meals;

      expect(state.searchQuery).toBe('pasta');
    });

    it('should set recipe filters', () => {
      const filters = {
        cuisine: 'Italian',
        difficulty: 'easy' as const,
        maxPrepTime: 30,
      };

      store.dispatch(setRecipeFilters(filters));
      const state = store.getState().meals;

      expect(state.recipeFilters).toEqual(filters);
    });

    it('should clear recipe filters', () => {
      store.dispatch(setRecipeFilters({ cuisine: 'Italian' }));
      store.dispatch(clearRecipeFilters());
      const state = store.getState().meals;

      expect(state.recipeFilters).toEqual({});
    });

    it('should set current meal plan', () => {
      const mealPlan: MealPlan = {
        id: '1',
        userId: 'user-001',
        familyId: 'family-001',
        name: 'Weekly Plan',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
        meals: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(setCurrentMealPlan(mealPlan));
      const state = store.getState().meals;

      expect(state.currentMealPlan).toEqual(mealPlan);
    });
  });

  describe('meal plans', () => {
    it('should set loading state while fetching meal plans', () => {
      store.dispatch(fetchMealPlans.pending('requestId', 'family-001'));
      const state = store.getState().meals;

      expect(state.loading.mealPlans).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should populate meal plans on success', () => {
      const mockMealPlans: MealPlan[] = [
        {
          id: '1',
          userId: 'user-001',
          familyId: 'family-001',
          name: 'Weekly Plan',
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
          meals: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      store.dispatch(fetchMealPlans.fulfilled(mockMealPlans, 'requestId', 'family-001'));
      const state = store.getState().meals;

      expect(state.loading.mealPlans).toBe(false);
      expect(state.mealPlans).toEqual(mockMealPlans);
      expect(state.error).toBeNull();
    });

    it('should create new meal plan', () => {
      const newMealPlan: MealPlan = {
        id: '2',
        userId: 'user-001',
        familyId: 'family-001',
        name: 'New Plan',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
        meals: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createMealPlan.fulfilled(newMealPlan, 'requestId', {} as any));
      const state = store.getState().meals;

      expect(state.mealPlans).toHaveLength(1);
      expect(state.currentMealPlan).toEqual(newMealPlan);
    });

    it('should update existing meal plan', () => {
      const initialPlan: MealPlan = {
        id: '1',
        userId: 'user-001',
        familyId: 'family-001',
        name: 'Original',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
        meals: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedPlan: MealPlan = {
        ...initialPlan,
        name: 'Updated',
      };

      store.dispatch(createMealPlan.fulfilled(initialPlan, 'requestId', {} as any));
      store.dispatch(updateMealPlan.fulfilled(updatedPlan, 'requestId', { id: '1', updates: {} }));

      const state = store.getState().meals;

      expect(state.mealPlans[0].name).toBe('Updated');
      expect(state.currentMealPlan?.name).toBe('Updated');
    });

    it('should delete meal plan', () => {
      const mealPlan: MealPlan = {
        id: '1',
        userId: 'user-001',
        familyId: 'family-001',
        name: 'To Delete',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
        meals: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.dispatch(createMealPlan.fulfilled(mealPlan, 'requestId', {} as any));
      store.dispatch(deleteMealPlan.fulfilled('1', 'requestId', '1'));

      const state = store.getState().meals;

      expect(state.mealPlans).toHaveLength(0);
      expect(state.currentMealPlan).toBeNull();
    });
  });
});
