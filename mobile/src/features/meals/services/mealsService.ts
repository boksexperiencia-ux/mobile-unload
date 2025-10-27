import { MealsApi } from './mealsApi';
import {
  Recipe,
  MealPlan,
  PantryItem,
  MealSuggestion,
  FamilyMealPreferences,
  RecipeFilters,
  CreateRecipeRequest,
  CreateMealPlanRequest,
  CreatePantryItemRequest,
  UpdateShoppingListItemRequest,
  ShoppingListItem,
} from '../types/meals';

export class MealsService {
  // Recipe Management
  static async getRecipes(filters?: RecipeFilters): Promise<Recipe[]> {
    try {
      return await MealsApi.getRecipes(filters);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      throw new Error('Failed to fetch recipes');
    }
  }

  static async getRecipe(id: string): Promise<Recipe> {
    try {
      return await MealsApi.getRecipe(id);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      throw new Error('Failed to fetch recipe');
    }
  }

  static async createRecipe(recipe: CreateRecipeRequest): Promise<Recipe> {
    try {
      return await MealsApi.createRecipe(recipe);
    } catch (error) {
      console.error('Error creating recipe:', error);
      throw new Error('Failed to create recipe');
    }
  }

  static async updateRecipe(id: string, updates: Partial<Recipe>): Promise<Recipe> {
    try {
      return await MealsApi.updateRecipe(id, updates);
    } catch (error) {
      console.error('Error updating recipe:', error);
      throw new Error('Failed to update recipe');
    }
  }

  static async deleteRecipe(id: string): Promise<void> {
    try {
      await MealsApi.deleteRecipe(id);
    } catch (error) {
      console.error('Error deleting recipe:', error);
      throw new Error('Failed to delete recipe');
    }
  }

  static async toggleRecipeFavorite(id: string): Promise<Recipe> {
    try {
      return await MealsApi.toggleRecipeFavorite(id);
    } catch (error) {
      console.error('Error toggling recipe favorite:', error);
      throw new Error('Failed to update recipe favorite status');
    }
  }

  static async getFavoriteRecipes(): Promise<Recipe[]> {
    try {
      return await MealsApi.getFavoriteRecipes();
    } catch (error) {
      console.error('Error fetching favorite recipes:', error);
      throw new Error('Failed to fetch favorite recipes');
    }
  }

  static async searchRecipes(query: string, filters?: RecipeFilters): Promise<Recipe[]> {
    try {
      return await MealsApi.searchRecipes(query, filters);
    } catch (error) {
      console.error('Error searching recipes:', error);
      throw new Error('Failed to search recipes');
    }
  }

  // Meal Planning
  static async getMealPlans(familyId: string): Promise<MealPlan[]> {
    try {
      return await MealsApi.getMealPlans(familyId);
    } catch (error) {
      console.error('Error fetching meal plans:', error);
      throw new Error('Failed to fetch meal plans');
    }
  }

  static async getMealPlan(id: string): Promise<MealPlan> {
    try {
      return await MealsApi.getMealPlan(id);
    } catch (error) {
      console.error('Error fetching meal plan:', error);
      throw new Error('Failed to fetch meal plan');
    }
  }

  static async createMealPlan(mealPlan: CreateMealPlanRequest): Promise<MealPlan> {
    try {
      return await MealsApi.createMealPlan(mealPlan);
    } catch (error) {
      console.error('Error creating meal plan:', error);
      throw new Error('Failed to create meal plan');
    }
  }

  static async updateMealPlan(id: string, updates: Partial<MealPlan>): Promise<MealPlan> {
    try {
      return await MealsApi.updateMealPlan(id, updates);
    } catch (error) {
      console.error('Error updating meal plan:', error);
      throw new Error('Failed to update meal plan');
    }
  }

  static async deleteMealPlan(id: string): Promise<void> {
    try {
      await MealsApi.deleteMealPlan(id);
    } catch (error) {
      console.error('Error deleting meal plan:', error);
      throw new Error('Failed to delete meal plan');
    }
  }

  static async markMealCompleted(mealId: string): Promise<void> {
    try {
      await MealsApi.markMealCompleted(mealId);
    } catch (error) {
      console.error('Error marking meal as completed:', error);
      throw new Error('Failed to mark meal as completed');
    }
  }

  static async generateMealPlan(familyId: string, startDate: Date, endDate: Date): Promise<MealPlan> {
    try {
      return await MealsApi.generateMealPlan(familyId, startDate, endDate);
    } catch (error) {
      console.error('Error generating meal plan:', error);
      throw new Error('Failed to generate meal plan');
    }
  }

  // Shopping List Management
  static async getShoppingList(mealPlanId: string): Promise<ShoppingListItem[]> {
    try {
      return await MealsApi.getShoppingList(mealPlanId);
    } catch (error) {
      console.error('Error fetching shopping list:', error);
      throw new Error('Failed to fetch shopping list');
    }
  }

  static async updateShoppingListItem(update: UpdateShoppingListItemRequest): Promise<ShoppingListItem> {
    try {
      return await MealsApi.updateShoppingListItem(update);
    } catch (error) {
      console.error('Error updating shopping list item:', error);
      throw new Error('Failed to update shopping list item');
    }
  }

  static async addToShoppingList(mealPlanId: string, items: Omit<ShoppingListItem, 'id'>[]): Promise<ShoppingListItem[]> {
    try {
      return await MealsApi.addToShoppingList(mealPlanId, items);
    } catch (error) {
      console.error('Error adding to shopping list:', error);
      throw new Error('Failed to add items to shopping list');
    }
  }

  static async removeFromShoppingList(itemId: string): Promise<void> {
    try {
      await MealsApi.removeFromShoppingList(itemId);
    } catch (error) {
      console.error('Error removing from shopping list:', error);
      throw new Error('Failed to remove item from shopping list');
    }
  }

  // Pantry Management
  static async getPantryItems(familyId: string): Promise<PantryItem[]> {
    try {
      return await MealsApi.getPantryItems(familyId);
    } catch (error) {
      console.error('Error fetching pantry items:', error);
      throw new Error('Failed to fetch pantry items');
    }
  }

  static async createPantryItem(item: CreatePantryItemRequest): Promise<PantryItem> {
    try {
      return await MealsApi.createPantryItem(item);
    } catch (error) {
      console.error('Error creating pantry item:', error);
      throw new Error('Failed to create pantry item');
    }
  }

  static async updatePantryItem(id: string, updates: Partial<PantryItem>): Promise<PantryItem> {
    try {
      return await MealsApi.updatePantryItem(id, updates);
    } catch (error) {
      console.error('Error updating pantry item:', error);
      throw new Error('Failed to update pantry item');
    }
  }

  static async deletePantryItem(id: string): Promise<void> {
    try {
      await MealsApi.deletePantryItem(id);
    } catch (error) {
      console.error('Error deleting pantry item:', error);
      throw new Error('Failed to delete pantry item');
    }
  }

  static async getLowStockItems(familyId: string): Promise<PantryItem[]> {
    try {
      return await MealsApi.getLowStockItems(familyId);
    } catch (error) {
      console.error('Error fetching low stock items:', error);
      throw new Error('Failed to fetch low stock items');
    }
  }

  static async getExpiringItems(familyId: string, days: number = 7): Promise<PantryItem[]> {
    try {
      return await MealsApi.getExpiringItems(familyId, days);
    } catch (error) {
      console.error('Error fetching expiring items:', error);
      throw new Error('Failed to fetch expiring items');
    }
  }

  // Meal Suggestions
  static async getMealSuggestions(familyId: string, mealType?: string): Promise<MealSuggestion[]> {
    try {
      return await MealsApi.getMealSuggestions(familyId, mealType);
    } catch (error) {
      console.error('Error fetching meal suggestions:', error);
      throw new Error('Failed to fetch meal suggestions');
    }
  }

  static async getSuggestionsBasedOnPantry(familyId: string): Promise<MealSuggestion[]> {
    try {
      return await MealsApi.getSuggestionsBasedOnPantry(familyId);
    } catch (error) {
      console.error('Error fetching pantry-based suggestions:', error);
      throw new Error('Failed to fetch pantry-based suggestions');
    }
  }

  // Family Preferences
  static async getFamilyMealPreferences(familyId: string): Promise<FamilyMealPreferences> {
    try {
      return await MealsApi.getFamilyMealPreferences(familyId);
    } catch (error) {
      console.error('Error fetching family meal preferences:', error);
      throw new Error('Failed to fetch family meal preferences');
    }
  }

  static async updateFamilyMealPreferences(familyId: string, preferences: Partial<FamilyMealPreferences>): Promise<FamilyMealPreferences> {
    try {
      return await MealsApi.updateFamilyMealPreferences(familyId, preferences);
    } catch (error) {
      console.error('Error updating family meal preferences:', error);
      throw new Error('Failed to update family meal preferences');
    }
  }

  // Analytics and Insights
  static async getNutritionAnalysis(familyId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      return await MealsApi.getNutritionAnalysis(familyId, startDate, endDate);
    } catch (error) {
      console.error('Error fetching nutrition analysis:', error);
      throw new Error('Failed to fetch nutrition analysis');
    }
  }

  static async getMealPlanningStats(familyId: string, period: 'week' | 'month' | 'year'): Promise<any> {
    try {
      return await MealsApi.getMealPlanningStats(familyId, period);
    } catch (error) {
      console.error('Error fetching meal planning stats:', error);
      throw new Error('Failed to fetch meal planning stats');
    }
  }

  // Recipe Import
  static async importRecipeFromUrl(url: string): Promise<Recipe> {
    try {
      return await MealsApi.importRecipeFromUrl(url);
    } catch (error) {
      console.error('Error importing recipe from URL:', error);
      throw new Error('Failed to import recipe from URL');
    }
  }

  // Utility Methods
  static calculateTotalCookTime(recipe: Recipe): number {
    return recipe.prepTime + recipe.cookTime;
  }

  static calculateRecipeScore(recipe: Recipe, preferences: FamilyMealPreferences): number {
    let score = recipe.rating * 20; // Base score from rating (0-100)

    // Adjust for preferred cuisines
    if (preferences.preferredCuisines.includes(recipe.cuisine)) {
      score += 10;
    }

    // Adjust for cooking skill level
    const skillMultiplier = {
      beginner: { easy: 1.2, medium: 0.8, hard: 0.5 },
      intermediate: { easy: 1.0, medium: 1.2, hard: 0.9 },
      advanced: { easy: 0.9, medium: 1.1, hard: 1.3 },
    };
    score *= skillMultiplier[preferences.cookingSkillLevel][recipe.difficulty];

    // Adjust for available cooking time
    const totalTime = this.calculateTotalCookTime(recipe);
    if (totalTime <= preferences.availableCookingTime) {
      score += 5;
    } else {
      score -= Math.min(20, (totalTime - preferences.availableCookingTime) / 10);
    }

    return Math.max(0, Math.min(100, score));
  }

  static filterRecipesByDietaryRestrictions(recipes: Recipe[], restrictions: string[]): Recipe[] {
    return recipes.filter(recipe => {
      return !restrictions.some(restriction => 
        recipe.tags.some(tag => 
          tag.toLowerCase().includes(restriction.toLowerCase())
        )
      );
    });
  }

  static groupShoppingListByCategory(items: ShoppingListItem[]): { [category: string]: ShoppingListItem[] } {
    return items.reduce((groups, item) => {
      const category = item.category || 'Other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
      return groups;
    }, {} as { [category: string]: ShoppingListItem[] });
  }

  static calculateShoppingListTotal(items: ShoppingListItem[]): number {
    return items.reduce((total, item) => {
      return total + (item.price || 0);
    }, 0);
  }

  static getExpiringItemsAlert(items: PantryItem[]): string {
    const expiringSoon = items.filter(item => {
      if (!item.expirationDate) return false;
      const daysUntilExpiry = Math.ceil(
        (new Date(item.expirationDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysUntilExpiry <= 3 && daysUntilExpiry >= 0;
    });

    if (expiringSoon.length === 0) return '';
    if (expiringSoon.length === 1) return `${expiringSoon[0].name} expires soon`;
    return `${expiringSoon.length} items expire soon`;
  }
}