/**
 * Mock Data Integration Tests
 * Verifies that all screens can properly connect to the mock API
 */

import { MealsApi } from '../services/mealsApi';
import { MOCK_MEALS_DATA } from '../services/mockMealsData';

describe('Meals Mock Data Integration', () => {
  describe('Recipes API', () => {
    it('should fetch all recipes', async () => {
      const recipes = await MealsApi.getRecipes();
      expect(recipes).toBeDefined();
      expect(Array.isArray(recipes)).toBe(true);
      expect(recipes.length).toBeGreaterThan(0);
    });

    it('should fetch a single recipe by ID', async () => {
      const recipe = await MealsApi.getRecipe('recipe-001');
      expect(recipe).toBeDefined();
      expect(recipe.id).toBe('recipe-001');
      expect(recipe.title).toBe('Classic Pancakes');
    });

    it('should filter recipes by cuisine', async () => {
      const recipes = await MealsApi.getRecipes({ cuisine: ['Italian'] });
      expect(recipes).toBeDefined();
      expect(recipes.length).toBeGreaterThan(0);
      recipes.forEach((recipe) => {
        expect(recipe.cuisine).toContain('Italian');
      });
    });

    it('should filter recipes by category', async () => {
      const recipes = await MealsApi.getRecipes({ category: ['breakfast'] });
      expect(recipes).toBeDefined();
      expect(recipes.length).toBeGreaterThan(0);
      recipes.forEach((recipe) => {
        expect(recipe.category).toBe('breakfast');
      });
    });

    it('should toggle recipe favorite status', async () => {
      const recipe = await MealsApi.toggleRecipeFavorite('recipe-001');
      expect(recipe).toBeDefined();
      expect(recipe.id).toBe('recipe-001');
      // Should toggle from original state
    });

    it('should search recipes by query', async () => {
      const recipes = await MealsApi.searchRecipes('pancake');
      expect(recipes).toBeDefined();
      expect(recipes.length).toBeGreaterThan(0);
    });
  });

  describe('Meal Plans API', () => {
    it('should fetch meal plans for a family', async () => {
      const mealPlans = await MealsApi.getMealPlans('family-001');
      expect(mealPlans).toBeDefined();
      expect(Array.isArray(mealPlans)).toBe(true);
      expect(mealPlans.length).toBeGreaterThan(0);
    });

    it('should fetch a single meal plan by ID', async () => {
      const mealPlan = await MealsApi.getMealPlan('meal-plan-1');
      expect(mealPlan).toBeDefined();
      expect(mealPlan.id).toBe('meal-plan-1');
      expect(mealPlan.familyId).toBe('family-001');
    });

    it('should create a new meal plan', async () => {
      const newPlan = {
        familyId: 'family-001',
        title: 'Test Meal Plan',
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        meals: [],
      };

      const created = await MealsApi.createMealPlan(newPlan);
      expect(created).toBeDefined();
      expect(created.title).toBe('Test Meal Plan');
      expect(created.familyId).toBe('family-001');
    });

    it('should mark a meal as completed', async () => {
      await expect(
        MealsApi.markMealCompleted('meal-1-0-breakfast')
      ).resolves.not.toThrow();
    });

    it('should generate a meal plan', async () => {
      const startDate = new Date();
      const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const generated = await MealsApi.generateMealPlan('family-001', startDate, endDate);
      expect(generated).toBeDefined();
      expect(generated.familyId).toBe('family-001');
      expect(generated.meals.length).toBeGreaterThan(0);
    });
  });

  describe('Shopping List API', () => {
    it('should fetch shopping list for a meal plan', async () => {
      const shoppingList = await MealsApi.getShoppingList('meal-plan-1');
      expect(shoppingList).toBeDefined();
      expect(Array.isArray(shoppingList)).toBe(true);
    });

    it('should add items to shopping list', async () => {
      const items = [
        {
          name: 'Test Item',
          amount: 1,
          unit: 'piece',
          category: 'Test',
          isPurchased: false,
          recipeIds: [],
        },
      ];

      const added = await MealsApi.addToShoppingList('meal-plan-1', items);
      expect(added).toBeDefined();
      expect(added.length).toBe(1);
      expect(added[0].name).toBe('Test Item');
    });

    it('should update shopping list item', async () => {
      const items = await MealsApi.getShoppingList('meal-plan-1');
      if (items.length > 0) {
        const updated = await MealsApi.updateShoppingListItem({
          id: items[0].id,
          isPurchased: true,
        });
        expect(updated).toBeDefined();
        expect(updated.isPurchased).toBe(true);
      }
    });
  });

  describe('Pantry API', () => {
    it('should fetch pantry items for a family', async () => {
      const items = await MealsApi.getPantryItems('family-001');
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);
    });

    it('should create a new pantry item', async () => {
      const newItem = {
        familyId: 'family-001',
        name: 'Test Pantry Item',
        category: 'Test',
        amount: 1,
        unit: 'piece',
        location: 'pantry',
        minimumAmount: 1,
      };

      const created = await MealsApi.createPantryItem(newItem);
      expect(created).toBeDefined();
      expect(created.name).toBe('Test Pantry Item');
      expect(created.familyId).toBe('family-001');
    });

    it('should fetch low stock items', async () => {
      const items = await MealsApi.getLowStockItems('family-001');
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
    });

    it('should fetch expiring items', async () => {
      const items = await MealsApi.getExpiringItems('family-001', 7);
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
    });
  });

  describe('Meal Suggestions API', () => {
    it('should fetch meal suggestions', async () => {
      const suggestions = await MealsApi.getMealSuggestions('family-001');
      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
    });

    it('should fetch pantry-based suggestions', async () => {
      const suggestions = await MealsApi.getSuggestionsBasedOnPantry('family-001');
      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);
    });
  });

  describe('Family Preferences API', () => {
    it('should fetch family meal preferences', async () => {
      const preferences = await MealsApi.getFamilyMealPreferences('family-001');
      expect(preferences).toBeDefined();
      expect(preferences.familyId).toBe('family-001');
      expect(preferences.dietaryRestrictions).toBeDefined();
    });

    it('should update family meal preferences', async () => {
      const updated = await MealsApi.updateFamilyMealPreferences('family-001', {
        budgetPerWeek: 250,
      });
      expect(updated).toBeDefined();
      expect(updated.budgetPerWeek).toBe(250);
    });
  });

  describe('Analytics API', () => {
    it('should fetch nutrition analysis', async () => {
      const startDate = new Date(2024, 0, 1);
      const endDate = new Date(2024, 11, 31);

      const analysis = await MealsApi.getNutritionAnalysis('family-001', startDate, endDate);
      expect(analysis).toBeDefined();
      expect(analysis.totalNutrition).toBeDefined();
      expect(analysis.averageNutrition).toBeDefined();
    });

    it('should fetch meal planning stats', async () => {
      const stats = await MealsApi.getMealPlanningStats('family-001', 'week');
      expect(stats).toBeDefined();
      expect(stats.period).toBe('week');
    });
  });

  describe('Recipe Import API', () => {
    it('should import recipe from URL', async () => {
      const imported = await MealsApi.importRecipeFromUrl('https://example.com/recipe');
      expect(imported).toBeDefined();
      expect(imported.title).toBe('Homestyle Chicken and Rice');
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid recipe ID gracefully', async () => {
      await expect(MealsApi.getRecipe('invalid-id')).rejects.toThrow();
    });

    it('should handle invalid meal plan ID gracefully', async () => {
      await expect(MealsApi.getMealPlan('invalid-id')).rejects.toThrow();
    });
  });

  describe('Mock Data Integrity', () => {
    it('should have valid recipe structure', () => {
      const recipe = MOCK_MEALS_DATA.recipes[0];
      expect(recipe.id).toBeDefined();
      expect(recipe.title).toBeDefined();
      expect(recipe.ingredients).toBeDefined();
      expect(recipe.instructions).toBeDefined();
      expect(recipe.nutrition).toBeDefined();
    });

    it('should have valid meal plan structure', () => {
      const mealPlan = MOCK_MEALS_DATA.mealPlans[0];
      expect(mealPlan.id).toBeDefined();
      expect(mealPlan.familyId).toBeDefined();
      expect(mealPlan.meals).toBeDefined();
      expect(Array.isArray(mealPlan.meals)).toBe(true);
    });

    it('should have valid pantry item structure', () => {
      const item = MOCK_MEALS_DATA.pantryItems[0];
      expect(item.id).toBeDefined();
      expect(item.familyId).toBeDefined();
      expect(item.name).toBeDefined();
      expect(item.category).toBeDefined();
    });

    it('should have valid family preferences structure', () => {
      const prefs = MOCK_MEALS_DATA.familyPreferences;
      expect(prefs.id).toBeDefined();
      expect(prefs.familyId).toBeDefined();
      expect(prefs.dietaryRestrictions).toBeDefined();
      expect(prefs.preferredCuisines).toBeDefined();
    });
  });
});
