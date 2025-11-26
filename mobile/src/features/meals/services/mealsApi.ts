import {
  Recipe,
  MealPlan,
  PlannedMeal,
  PantryItem,
  ShoppingListItem,
  MealSuggestion,
  FamilyMealPreferences,
  RecipeFilters,
  CreateRecipeRequest,
  CreateMealPlanRequest,
  CreatePantryItemRequest,
  UpdateShoppingListItemRequest
} from '../types/meals';
import { MOCK_MEALS_DATA } from './mockMealsData';
import { logger } from '@/utils/logger';
import { env } from '@/config/env';

// Helper to simulate API delay
const simulateDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

export class MealsApi {
  private static baseUrl = env.API_BASE_URL;

  // In-memory storage for mock data that can be modified
  private static mockRecipes: Recipe[] = [...MOCK_MEALS_DATA.recipes];
  private static mockMealPlans: MealPlan[] = [...MOCK_MEALS_DATA.mealPlans];
  private static mockPantryItems: PantryItem[] = [...MOCK_MEALS_DATA.pantryItems];
  private static mockShoppingLists: Map<string, ShoppingListItem[]> = new Map();
  private static mockFamilyPreferences: FamilyMealPreferences = MOCK_MEALS_DATA.familyPreferences;

  // Recipe Management
  static async getRecipes(filters?: RecipeFilters): Promise<Recipe[]> {
    try {
      await simulateDelay(300);

      let filteredRecipes = [...this.mockRecipes];

      if (filters) {
        if (filters.cuisine && filters.cuisine.length > 0) {
          filteredRecipes = filteredRecipes.filter(r =>
            filters.cuisine!.some(c => r.cuisine.toLowerCase().includes(c.toLowerCase()))
          );
        }
        if (filters.category && filters.category.length > 0) {
          filteredRecipes = filteredRecipes.filter(r =>
            filters.category!.includes(r.category)
          );
        }
        if (filters.difficulty && filters.difficulty.length > 0) {
          filteredRecipes = filteredRecipes.filter(r =>
            filters.difficulty!.includes(r.difficulty)
          );
        }
        if (filters.maxPrepTime) {
          filteredRecipes = filteredRecipes.filter(r => r.prepTime <= filters.maxPrepTime!);
        }
        if (filters.maxCookTime) {
          filteredRecipes = filteredRecipes.filter(r => r.cookTime <= filters.maxCookTime!);
        }
        if (filters.maxCalories) {
          filteredRecipes = filteredRecipes.filter(r => r.nutrition.calories <= filters.maxCalories!);
        }
        if (filters.rating) {
          filteredRecipes = filteredRecipes.filter(r => r.rating >= filters.rating!);
        }
        if (filters.tags && filters.tags.length > 0) {
          filteredRecipes = filteredRecipes.filter(r =>
            filters.tags!.some(tag => r.tags.includes(tag))
          );
        }
      }

      return filteredRecipes;
    } catch (error) {
      logger.error('Error fetching recipes', error);
      return [];
    }
  }

  static async getRecipe(id: string): Promise<Recipe> {
    try {
      await simulateDelay(200);
      const recipe = this.mockRecipes.find(r => r.id === id);
      if (!recipe) {
        throw new Error('Recipe not found');
      }
      return recipe;
    } catch (error) {
      logger.error('Error fetching recipe:', error);
      throw error;
    }
  }

  static async createRecipe(recipe: CreateRecipeRequest): Promise<Recipe> {
    try {
      await simulateDelay(400);

      const newRecipe: Recipe = {
        id: `recipe-${Date.now()}`,
        ...recipe,
        ingredients: recipe.ingredients.map((ing, idx) => ({
          ...ing,
          id: `ing-${Date.now()}-${idx}`,
        })),
        instructions: recipe.instructions.map((inst, idx) => ({
          ...inst,
          id: `inst-${Date.now()}-${idx}`,
        })),
        rating: 0,
        reviewCount: 0,
        isFavorite: false,
        createdBy: 'current-user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.mockRecipes.push(newRecipe);
      return newRecipe;
    } catch (error) {
      logger.error('Error creating recipe:', error);
      throw error;
    }
  }

  static async updateRecipe(recipeId: string, updates: Partial<Recipe>): Promise<Recipe> {
    try {
      await simulateDelay(400);

      const index = this.mockRecipes.findIndex(r => r.id === recipeId);
      if (index === -1) {
        throw new Error('Recipe not found');
      }

      const updatedRecipe: Recipe = {
        ...this.mockRecipes[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      this.mockRecipes[index] = updatedRecipe;
      return updatedRecipe;
    } catch (error) {
      logger.error('Error updating recipe:', error);
      throw error;
    }
  }

  static async deleteRecipe(recipeId: string): Promise<void> {
    try {
      await simulateDelay(300);

      const index = this.mockRecipes.findIndex(r => r.id === recipeId);
      if (index === -1) {
        throw new Error('Recipe not found');
      }

      this.mockRecipes.splice(index, 1);
    } catch (error) {
      logger.error('Error deleting recipe:', error);
      throw error;
    }
  }

  static async toggleRecipeFavorite(id: string): Promise<Recipe> {
    try {
      await simulateDelay(200);

      const recipe = this.mockRecipes.find(r => r.id === id);
      if (!recipe) {
        throw new Error('Recipe not found');
      }

      recipe.isFavorite = !recipe.isFavorite;
      recipe.updatedAt = new Date().toISOString();
      return recipe;
    } catch (error) {
      logger.error('Error toggling favorite:', error);
      throw error;
    }
  }

  static async getFavoriteRecipes(): Promise<Recipe[]> {
    try {
      await simulateDelay(300);
      return this.mockRecipes.filter(r => r.isFavorite);
    } catch (error) {
      logger.error('Error fetching favorites:', error);
      return [];
    }
  }

  static async searchRecipes(query: string, filters?: RecipeFilters): Promise<Recipe[]> {
    try {
      await simulateDelay(400);

      const lowerQuery = query.toLowerCase();
      let results = this.mockRecipes.filter(r =>
        r.title.toLowerCase().includes(lowerQuery) ||
        r.description.toLowerCase().includes(lowerQuery) ||
        r.cuisine.toLowerCase().includes(lowerQuery) ||
        r.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      );

      // Apply additional filters
      if (filters) {
        const allRecipes = results;
        results = await this.getRecipes(filters);
        results = results.filter(r => allRecipes.some(a => a.id === r.id));
      }

      return results;
    } catch (error) {
      logger.error('Error searching recipes:', error);
      return [];
    }
  }

  // Meal Planning
  static async getMealPlans(familyId: string): Promise<MealPlan[]> {
    try {
      await simulateDelay(400);
      return this.mockMealPlans.filter(mp => mp.familyId === familyId);
    } catch (error) {
      logger.error('Error fetching meal plans:', error);
      return [];
    }
  }

  static async getMealPlan(id: string): Promise<MealPlan> {
    try {
      await simulateDelay(300);
      const mealPlan = this.mockMealPlans.find(mp => mp.id === id);
      if (!mealPlan) {
        throw new Error('Meal plan not found');
      }
      return mealPlan;
    } catch (error) {
      logger.error('Error fetching meal plan:', error);
      throw error;
    }
  }

  static async createMealPlan(mealPlan: CreateMealPlanRequest): Promise<MealPlan> {
    try {
      await simulateDelay(500);

      const newMealPlan: MealPlan = {
        id: `meal-plan-${Date.now()}`,
        ...mealPlan,
        meals: mealPlan.meals.map((meal, idx) => ({
          ...meal,
          id: `meal-${Date.now()}-${idx}`,
        })),
        shoppingList: [],
        isActive: true,
        createdBy: 'current-user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.mockMealPlans.push(newMealPlan);
      return newMealPlan;
    } catch (error) {
      logger.error('Error creating meal plan:', error);
      throw error;
    }
  }

  static async updateMealPlan(id: string, updates: Partial<MealPlan>): Promise<MealPlan> {
    try {
      await simulateDelay(400);

      const index = this.mockMealPlans.findIndex(mp => mp.id === id);
      if (index === -1) {
        throw new Error('Meal plan not found');
      }

      const updatedPlan: MealPlan = {
        ...this.mockMealPlans[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      this.mockMealPlans[index] = updatedPlan;
      return updatedPlan;
    } catch (error) {
      logger.error('Error updating meal plan:', error);
      throw error;
    }
  }

  static async deleteMealPlan(id: string): Promise<void> {
    try {
      await simulateDelay(300);

      const index = this.mockMealPlans.findIndex(mp => mp.id === id);
      if (index === -1) {
        throw new Error('Meal plan not found');
      }

      this.mockMealPlans.splice(index, 1);
    } catch (error) {
      logger.error('Error deleting meal plan:', error);
      throw error;
    }
  }

  static async markMealCompleted(mealId: string): Promise<void> {
    try {
      await simulateDelay(200);

      // Find the meal plan containing this meal
      for (const plan of this.mockMealPlans) {
        const meal = plan.meals.find(m => m.id === mealId);
        if (meal) {
          meal.isCompleted = true;
          plan.updatedAt = new Date().toISOString();
          return;
        }
      }

      throw new Error('Meal not found');
    } catch (error) {
      logger.error('Error marking meal completed:', error);
      throw error;
    }
  }

  static async generateMealPlan(familyId: string, startDate: Date, endDate: Date): Promise<MealPlan> {
    try {
      await simulateDelay(1000); // Longer delay to simulate AI generation

      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const meals: PlannedMeal[] = [];

      for (let day = 0; day <= days; day++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(currentDate.getDate() + day);

        // Generate breakfast, lunch, dinner for each day
        const breakfastRecipes = this.mockRecipes.filter(r => r.category === 'breakfast');
        const lunchRecipes = this.mockRecipes.filter(r => r.category === 'lunch');
        const dinnerRecipes = this.mockRecipes.filter(r => r.category === 'dinner');

        meals.push({
          id: `gen-meal-${day}-breakfast`,
          date: currentDate.toISOString(),
          mealType: 'breakfast',
          recipeId: breakfastRecipes[Math.floor(Math.random() * breakfastRecipes.length)]?.id,
          servings: 4,
          isCompleted: false,
        });

        meals.push({
          id: `gen-meal-${day}-lunch`,
          date: currentDate.toISOString(),
          mealType: 'lunch',
          recipeId: lunchRecipes[Math.floor(Math.random() * lunchRecipes.length)]?.id,
          servings: 4,
          isCompleted: false,
        });

        meals.push({
          id: `gen-meal-${day}-dinner`,
          date: currentDate.toISOString(),
          mealType: 'dinner',
          recipeId: dinnerRecipes[Math.floor(Math.random() * dinnerRecipes.length)]?.id,
          servings: 4,
          isCompleted: false,
        });
      }

      const newMealPlan: MealPlan = {
        id: `meal-plan-gen-${Date.now()}`,
        familyId,
        title: `Generated Plan - ${startDate.toLocaleDateString()}`,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        meals,
        shoppingList: [],
        isActive: true,
        createdBy: 'AI',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.mockMealPlans.push(newMealPlan);
      return newMealPlan;
    } catch (error) {
      logger.error('Error generating meal plan:', error);
      throw error;
    }
  }

  // Shopping List
  static async getShoppingList(mealPlanId: string): Promise<ShoppingListItem[]> {
    try {
      await simulateDelay(300);

      // Get or create shopping list for this meal plan
      if (!this.mockShoppingLists.has(mealPlanId)) {
        // Generate shopping list from meal plan
        const mealPlan = this.mockMealPlans.find(mp => mp.id === mealPlanId);
        if (mealPlan) {
          this.mockShoppingLists.set(mealPlanId, mealPlan.shoppingList || []);
        } else {
          this.mockShoppingLists.set(mealPlanId, []);
        }
      }

      return this.mockShoppingLists.get(mealPlanId) || [];
    } catch (error) {
      logger.error('Error fetching shopping list:', error);
      return [];
    }
  }

  static async updateShoppingListItem(update: UpdateShoppingListItemRequest): Promise<ShoppingListItem> {
    try {
      await simulateDelay(200);

      // Find the item in all shopping lists
      for (const [mealPlanId, items] of this.mockShoppingLists.entries()) {
        const item = items.find(i => i.id === update.id);
        if (item) {
          if (update.isPurchased !== undefined) item.isPurchased = update.isPurchased;
          if (update.price !== undefined) item.price = update.price;
          if (update.store !== undefined) item.store = update.store;
          if (update.notes !== undefined) item.notes = update.notes;
          return item;
        }
      }

      throw new Error('Shopping list item not found');
    } catch (error) {
      logger.error('Error updating shopping list item:', error);
      throw error;
    }
  }

  static async addToShoppingList(mealPlanId: string, items: Omit<ShoppingListItem, 'id'>[]): Promise<ShoppingListItem[]> {
    try {
      await simulateDelay(300);

      const existingList = this.mockShoppingLists.get(mealPlanId) || [];
      const newItems = items.map((item, idx) => ({
        ...item,
        id: `shop-${Date.now()}-${idx}`,
      }));

      const updatedList = [...existingList, ...newItems];
      this.mockShoppingLists.set(mealPlanId, updatedList);

      return newItems;
    } catch (error) {
      logger.error('Error adding to shopping list:', error);
      return [];
    }
  }

  static async removeFromShoppingList(itemId: string): Promise<void> {
    try {
      await simulateDelay(200);

      for (const [mealPlanId, items] of this.mockShoppingLists.entries()) {
        const index = items.findIndex(i => i.id === itemId);
        if (index !== -1) {
          items.splice(index, 1);
          this.mockShoppingLists.set(mealPlanId, items);
          return;
        }
      }

      throw new Error('Shopping list item not found');
    } catch (error) {
      logger.error('Error removing from shopping list:', error);
      throw error;
    }
  }

  // Pantry Management
  static async getPantryItems(familyId: string): Promise<PantryItem[]> {
    try {
      await simulateDelay(300);
      return this.mockPantryItems.filter(item => item.familyId === familyId);
    } catch (error) {
      logger.error('Error fetching pantry items:', error);
      return [];
    }
  }

  static async createPantryItem(item: CreatePantryItemRequest): Promise<PantryItem> {
    try {
      await simulateDelay(400);

      const newItem: PantryItem = {
        id: `pantry-${Date.now()}`,
        ...item,
        purchaseDate: new Date().toISOString(),
        isLowStock: item.amount < item.minimumAmount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.mockPantryItems.push(newItem);
      return newItem;
    } catch (error) {
      logger.error('Error creating pantry item:', error);
      throw error;
    }
  }

  static async updatePantryItem(id: string, updates: Partial<PantryItem>): Promise<PantryItem> {
    try {
      await simulateDelay(300);

      const index = this.mockPantryItems.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error('Pantry item not found');
      }

      const updatedItem: PantryItem = {
        ...this.mockPantryItems[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      // Update low stock status if amount changed
      if (updates.amount !== undefined) {
        updatedItem.isLowStock = updatedItem.amount < updatedItem.minimumAmount;
      }

      this.mockPantryItems[index] = updatedItem;
      return updatedItem;
    } catch (error) {
      logger.error('Error updating pantry item:', error);
      throw error;
    }
  }

  static async deletePantryItem(id: string): Promise<void> {
    try {
      await simulateDelay(200);

      const index = this.mockPantryItems.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error('Pantry item not found');
      }

      this.mockPantryItems.splice(index, 1);
    } catch (error) {
      logger.error('Error deleting pantry item:', error);
      throw error;
    }
  }

  static async getLowStockItems(familyId: string): Promise<PantryItem[]> {
    try {
      await simulateDelay(200);
      return this.mockPantryItems.filter(
        item => item.familyId === familyId && item.isLowStock
      );
    } catch (error) {
      logger.error('Error fetching low stock items:', error);
      return [];
    }
  }

  static async getExpiringItems(familyId: string, days: number): Promise<PantryItem[]> {
    try {
      await simulateDelay(200);

      const now = new Date();
      const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

      return this.mockPantryItems.filter(item => {
        if (item.familyId !== familyId || !item.expirationDate) return false;
        const expDate = new Date(item.expirationDate);
        return expDate > now && expDate <= futureDate;
      });
    } catch (error) {
      logger.error('Error fetching expiring items:', error);
      return [];
    }
  }

  // Meal Suggestions
  static async getMealSuggestions(familyId: string, mealType?: string): Promise<MealSuggestion[]> {
    try {
      await simulateDelay(600);

      let suggestions = [...MOCK_MEALS_DATA.mealSuggestions];

      if (mealType) {
        suggestions = suggestions.filter(s =>
          s.recipe.category === mealType
        );
      }

      return suggestions;
    } catch (error) {
      logger.error('Error fetching meal suggestions:', error);
      return [];
    }
  }

  static async getSuggestionsBasedOnPantry(familyId: string): Promise<MealSuggestion[]> {
    try {
      await simulateDelay(800);

      const pantryItems = this.mockPantryItems.filter(item => item.familyId === familyId);
      const pantryIngredients = pantryItems.map(item => item.name.toLowerCase());

      // Find recipes with ingredients we have
      const suggestions: MealSuggestion[] = this.mockRecipes
        .slice(0, 10)
        .map(recipe => {
          const availableIngredients = recipe.ingredients
            .filter(ing => pantryIngredients.includes(ing.name.toLowerCase()))
            .map(ing => ing.name);

          const missingIngredients = recipe.ingredients
            .filter(ing => !pantryIngredients.includes(ing.name.toLowerCase()))
            .map(ing => ing.name);

          const score = availableIngredients.length / recipe.ingredients.length;

          return {
            id: `sug-pantry-${recipe.id}`,
            recipe,
            reason: `You have ${availableIngredients.length}/${recipe.ingredients.length} ingredients`,
            score,
            availableIngredients,
            missingIngredients,
            estimatedCost: missingIngredients.length * 3.5, // Rough estimate
          };
        })
        .sort((a, b) => b.score - a.score);

      return suggestions;
    } catch (error) {
      logger.error('Error fetching pantry-based suggestions:', error);
      return [];
    }
  }

  // Family Preferences
  static async getFamilyMealPreferences(familyId: string): Promise<FamilyMealPreferences> {
    try {
      await simulateDelay(300);

      if (this.mockFamilyPreferences.familyId === familyId) {
        return this.mockFamilyPreferences;
      }

      throw new Error('Family preferences not found');
    } catch (error) {
      logger.error('Error fetching family meal preferences:', error);
      throw error;
    }
  }

  static async updateFamilyMealPreferences(familyId: string, preferences: Partial<FamilyMealPreferences>): Promise<FamilyMealPreferences> {
    try {
      await simulateDelay(400);

      if (this.mockFamilyPreferences.familyId !== familyId) {
        throw new Error('Family preferences not found');
      }

      this.mockFamilyPreferences = {
        ...this.mockFamilyPreferences,
        ...preferences,
        updatedAt: new Date().toISOString(),
      };

      return this.mockFamilyPreferences;
    } catch (error) {
      logger.error('Error updating family meal preferences:', error);
      throw error;
    }
  }

  // Analytics
  static async getNutritionAnalysis(familyId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      await simulateDelay(700);

      const mealPlans = this.mockMealPlans.filter(mp =>
        mp.familyId === familyId &&
        new Date(mp.startDate) >= startDate &&
        new Date(mp.endDate) <= endDate
      );

      const completedMeals = mealPlans.flatMap(mp =>
        mp.meals.filter(m => m.isCompleted && m.recipe)
      );

      const totalNutrition = completedMeals.reduce(
        (acc, meal) => {
          if (meal.recipe) {
            acc.calories += meal.recipe.nutrition.calories;
            acc.protein += meal.recipe.nutrition.protein;
            acc.carbs += meal.recipe.nutrition.carbs;
            acc.fat += meal.recipe.nutrition.fat;
            acc.fiber += meal.recipe.nutrition.fiber;
            acc.sugar += meal.recipe.nutrition.sugar;
            acc.sodium += meal.recipe.nutrition.sodium;
          }
          return acc;
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 }
      );

      const mealCount = completedMeals.length;
      const averageNutrition = {
        calories: Math.round(totalNutrition.calories / mealCount) || 0,
        protein: Math.round(totalNutrition.protein / mealCount) || 0,
        carbs: Math.round(totalNutrition.carbs / mealCount) || 0,
        fat: Math.round(totalNutrition.fat / mealCount) || 0,
        fiber: Math.round(totalNutrition.fiber / mealCount) || 0,
        sugar: Math.round(totalNutrition.sugar / mealCount) || 0,
        sodium: Math.round(totalNutrition.sodium / mealCount) || 0,
      };

      return {
        totalNutrition,
        averageNutrition,
        mealCount,
        period: { startDate, endDate },
      };
    } catch (error) {
      logger.error('Error fetching nutrition analysis:', error);
      return {};
    }
  }

  static async getMealPlanningStats(familyId: string, period: 'week' | 'month' | 'year'): Promise<any> {
    try {
      await simulateDelay(500);

      const now = new Date();
      let startDate: Date;

      switch (period) {
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case 'year':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
      }

      const mealPlans = this.mockMealPlans.filter(mp =>
        mp.familyId === familyId &&
        new Date(mp.startDate) >= startDate
      );

      const totalMeals = mealPlans.reduce((sum, mp) => sum + mp.meals.length, 0);
      const completedMeals = mealPlans.reduce(
        (sum, mp) => sum + mp.meals.filter(m => m.isCompleted).length,
        0
      );

      return {
        period,
        mealPlansCreated: mealPlans.length,
        totalMealsPlanned: totalMeals,
        mealsCompleted: completedMeals,
        completionRate: totalMeals > 0 ? (completedMeals / totalMeals) * 100 : 0,
      };
    } catch (error) {
      logger.error('Error fetching meal planning stats:', error);
      return {};
    }
  }

  // Recipe Import
  static async importRecipeFromUrl(url: string): Promise<Recipe> {
    try {
      await simulateDelay(1500);

      // Mock implementation - intelligently parse URL to generate realistic recipe
      const hostname = url.toLowerCase();

      // Determine recipe type based on URL patterns
      const recipeData = {
        title: 'Imported Recipe',
        cuisine: 'International',
        category: 'dinner' as any,
        difficulty: 'medium' as any,
        prepTime: 20,
        cookTime: 30,
        servings: 4,
      };

      // Smart parsing based on URL patterns
      if (hostname.includes('allrecipes') || hostname.includes('recipe')) {
        recipeData.title = 'Homestyle Chicken and Rice';
        recipeData.cuisine = 'American';
        recipeData.category = 'dinner';
        recipeData.difficulty = 'easy';
        recipeData.prepTime = 15;
        recipeData.cookTime = 35;
      } else if (hostname.includes('foodnetwork') || hostname.includes('cooking')) {
        recipeData.title = 'Gourmet Pasta Primavera';
        recipeData.cuisine = 'Italian';
        recipeData.category = 'dinner';
        recipeData.difficulty = 'medium';
        recipeData.prepTime = 20;
        recipeData.cookTime = 25;
      } else if (hostname.includes('tasty') || hostname.includes('buzzfeed')) {
        recipeData.title = 'Quick Sheet Pan Chicken Fajitas';
        recipeData.cuisine = 'Mexican';
        recipeData.category = 'dinner';
        recipeData.difficulty = 'easy';
        recipeData.prepTime = 10;
        recipeData.cookTime = 20;
      } else if (hostname.includes('pinterest')) {
        recipeData.title = 'Viral TikTok Baked Feta Pasta';
        recipeData.cuisine = 'Italian';
        recipeData.category = 'dinner';
        recipeData.difficulty = 'easy';
        recipeData.prepTime = 10;
        recipeData.cookTime = 30;
      } else if (hostname.includes('youtube')) {
        recipeData.title = 'Chef\'s Special Stir-Fry';
        recipeData.cuisine = 'Asian';
        recipeData.category = 'dinner';
        recipeData.difficulty = 'medium';
        recipeData.prepTime = 15;
        recipeData.cookTime = 15;
      }

      // Generate realistic ingredients based on category
      const ingredients = this.generateRealisticIngredients(recipeData.category);
      const instructions = this.generateRealisticInstructions(recipeData.category);

      const importedRecipe: Recipe = {
        id: `recipe-import-${Date.now()}`,
        title: recipeData.title,
        description: `Imported from ${new URL(url).hostname}. This recipe has been automatically imported and may need adjustments.`,
        imageUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}`,
        prepTime: recipeData.prepTime,
        cookTime: recipeData.cookTime,
        servings: recipeData.servings,
        difficulty: recipeData.difficulty,
        cuisine: recipeData.cuisine,
        category: recipeData.category,
        ingredients,
        instructions,
        nutrition: {
          calories: 350 + Math.floor(Math.random() * 300),
          protein: 20 + Math.floor(Math.random() * 20),
          carbs: 30 + Math.floor(Math.random() * 30),
          fat: 10 + Math.floor(Math.random() * 20),
          fiber: 4 + Math.floor(Math.random() * 6),
          sugar: 5 + Math.floor(Math.random() * 10),
          sodium: 400 + Math.floor(Math.random() * 600)
        },
        tags: ['imported', recipeData.cuisine.toLowerCase(), recipeData.category],
        rating: 4.0 + Math.random(),
        reviewCount: Math.floor(Math.random() * 50) + 10,
        isFavorite: false,
        createdBy: 'import',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.mockRecipes.push(importedRecipe);
      return importedRecipe;
    } catch (error) {
      logger.error('Error importing recipe from URL:', error);
      throw error;
    }
  }

  private static generateRealisticIngredients(category: string) {
    const baseIngredients = [
      { id: `ing-${Date.now()}-1`, name: 'Olive oil', amount: 2, unit: 'tbsp', isOptional: false },
      { id: `ing-${Date.now()}-2`, name: 'Salt and pepper', amount: 1, unit: 'to taste', isOptional: false },
      { id: `ing-${Date.now()}-3`, name: 'Garlic', amount: 3, unit: 'cloves', isOptional: false },
    ];

    const categorySpecific: any = {
      breakfast: [
        { id: `ing-${Date.now()}-4`, name: 'Eggs', amount: 4, unit: 'whole', isOptional: false },
        { id: `ing-${Date.now()}-5`, name: 'Milk', amount: 0.5, unit: 'cup', isOptional: false },
        { id: `ing-${Date.now()}-6`, name: 'Bread', amount: 4, unit: 'slices', isOptional: false },
      ],
      lunch: [
        { id: `ing-${Date.now()}-4`, name: 'Lettuce', amount: 2, unit: 'cups', isOptional: false },
        { id: `ing-${Date.now()}-5`, name: 'Tomatoes', amount: 2, unit: 'whole', isOptional: false },
        { id: `ing-${Date.now()}-6`, name: 'Chicken breast', amount: 1, unit: 'lb', isOptional: false },
      ],
      dinner: [
        { id: `ing-${Date.now()}-4`, name: 'Main protein', amount: 1.5, unit: 'lb', isOptional: false },
        { id: `ing-${Date.now()}-5`, name: 'Mixed vegetables', amount: 2, unit: 'cups', isOptional: false },
        { id: `ing-${Date.now()}-6`, name: 'Rice or pasta', amount: 2, unit: 'cups', isOptional: false },
      ],
    };

    return [...baseIngredients, ...(categorySpecific[category] || categorySpecific.dinner)];
  }

  private static generateRealisticInstructions(category: string) {
    return [
      { id: `inst-${Date.now()}-1`, stepNumber: 1, instruction: 'Prepare all ingredients and gather equipment' },
      { id: `inst-${Date.now()}-2`, stepNumber: 2, instruction: 'Heat oil in a large pan over medium-high heat' },
      { id: `inst-${Date.now()}-3`, stepNumber: 3, instruction: 'Cook main ingredients according to recipe specifications' },
      { id: `inst-${Date.now()}-4`, stepNumber: 4, instruction: 'Season to taste and adjust cooking as needed' },
      { id: `inst-${Date.now()}-5`, stepNumber: 5, instruction: 'Serve hot and enjoy!' },
    ];
  }
}