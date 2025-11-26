import { MealPlan, Recipe } from '../types/meals';

export interface SwapSuggestion {
  recipe: Recipe;
  matchScore: number;
  matchReasons: string[];
  swapReason?: 'variety' | 'ingredients' | 'repeated' | 'preference';
}

export interface SwapCriteria {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  currentRecipeId: string;
  prepTimeRange: { min: number; max: number };
  difficulty: 'easy' | 'medium' | 'hard';
  dietaryRestrictions: string[];
  currentWeekRecipes: string[];
  maxSuggestions?: number;
}

class MealSwapService {
  /**
   * Calculate match score between a recipe and swap criteria
   */
  private calculateMatchScore(
    recipe: Recipe,
    criteria: SwapCriteria
  ): number {
    let score = 0;
    const maxScore = 100;

    // Meal type match (required)
    if (recipe.mealType !== criteria.mealType) return 0;

    // Already in current week (disqualify)
    if (criteria.currentWeekRecipes.includes(recipe.id)) return 0;

    // Same recipe (disqualify)
    if (recipe.id === criteria.currentRecipeId) return 0;

    // Prep time similarity (30 points)
    const prepTimeDiff = Math.abs(
      recipe.prepTime - (criteria.prepTimeRange.min + criteria.prepTimeRange.max) / 2
    );
    if (recipe.prepTime >= criteria.prepTimeRange.min &&
        recipe.prepTime <= criteria.prepTimeRange.max) {
      score += 30;
    } else if (prepTimeDiff <= 15) {
      score += 20;
    } else if (prepTimeDiff <= 30) {
      score += 10;
    }

    // Difficulty match (20 points)
    if (recipe.difficulty === criteria.difficulty) {
      score += 20;
    } else if (
      (recipe.difficulty === 'medium' && criteria.difficulty === 'easy') ||
      (recipe.difficulty === 'medium' && criteria.difficulty === 'hard')
    ) {
      score += 10;
    }

    // Dietary restrictions match (20 points)
    const meetsAllRestrictions = criteria.dietaryRestrictions.every(
      restriction => recipe.dietaryTags?.includes(restriction)
    );
    if (meetsAllRestrictions) {
      score += 20;
    }

    // Nutritional balance (15 points)
    if (recipe.nutrition) {
      const balancedCalories =
        recipe.nutrition.calories >= 200 &&
        recipe.nutrition.calories <= 800;
      if (balancedCalories) score += 8;

      const hasProtein = recipe.nutrition.protein >= 10;
      if (hasProtein) score += 7;
    }

    // Variety bonus (15 points)
    // Prefer recipes with different cuisines or main ingredients
    if (recipe.cuisine && !this.isSimilarCuisine(recipe, criteria)) {
      score += 10;
    }
    if (recipe.tags?.includes('new') || recipe.tags?.includes('trending')) {
      score += 5;
    }

    return Math.round((score / maxScore) * 100);
  }

  /**
   * Check if cuisine is similar to current week's recipes
   */
  private isSimilarCuisine(recipe: Recipe, criteria: SwapCriteria): boolean {
    // This would check against current week's cuisine distribution
    // For now, return false to encourage variety
    return false;
  }

  /**
   * Generate match reasons for user understanding
   */
  private generateMatchReasons(
    recipe: Recipe,
    criteria: SwapCriteria,
    matchScore: number
  ): string[] {
    const reasons: string[] = [];

    if (recipe.prepTime >= criteria.prepTimeRange.min &&
        recipe.prepTime <= criteria.prepTimeRange.max) {
      reasons.push(`Similar prep time (${recipe.prepTime} min)`);
    }

    if (recipe.difficulty === criteria.difficulty) {
      reasons.push(`Same difficulty level`);
    }

    const meetsRestrictions = criteria.dietaryRestrictions.every(
      restriction => recipe.dietaryTags?.includes(restriction)
    );
    if (meetsRestrictions && criteria.dietaryRestrictions.length > 0) {
      reasons.push('Meets dietary preferences');
    }

    if (recipe.rating && recipe.rating >= 4.5) {
      reasons.push('Highly rated recipe');
    }

    if (recipe.tags?.includes('quick')) {
      reasons.push('Quick to prepare');
    }

    if (recipe.tags?.includes('budget-friendly')) {
      reasons.push('Budget friendly');
    }

    if (matchScore >= 80) {
      reasons.push('Excellent match');
    } else if (matchScore >= 60) {
      reasons.push('Good alternative');
    }

    return reasons;
  }

  /**
   * Get swap suggestions for a meal
   */
  async getSwapSuggestions(
    criteria: SwapCriteria,
    availableRecipes: Recipe[]
  ): Promise<SwapSuggestion[]> {
    const maxSuggestions = criteria.maxSuggestions || 5;
    const suggestions: SwapSuggestion[] = [];

    // Calculate scores for all eligible recipes
    for (const recipe of availableRecipes) {
      const matchScore = this.calculateMatchScore(recipe, criteria);

      if (matchScore > 0) {
        const matchReasons = this.generateMatchReasons(recipe, criteria, matchScore);

        suggestions.push({
          recipe,
          matchScore,
          matchReasons,
          swapReason: this.determineSwapReason(criteria),
        });
      }
    }

    // Sort by match score and return top suggestions
    return suggestions
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, maxSuggestions);
  }

  /**
   * Determine the primary reason for swapping
   */
  private determineSwapReason(
    criteria: SwapCriteria
  ): 'variety' | 'ingredients' | 'repeated' | 'preference' {
    // This would be determined based on user interaction or patterns
    // For now, return a default
    return 'variety';
  }

  /**
   * Get smart alternatives based on user patterns
   */
  async getSmartAlternatives(
    currentMeal: Recipe,
    userPreferences: any,
    recentSwaps: any[]
  ): Promise<SwapSuggestion[]> {
    // Analyze user swap patterns
    const swapPatterns = this.analyzeSwapPatterns(recentSwaps);

    // Get base criteria
    const criteria: SwapCriteria = {
      mealType: currentMeal.mealType as any,
      currentRecipeId: currentMeal.id,
      prepTimeRange: {
        min: Math.max(currentMeal.prepTime - 15, 5),
        max: currentMeal.prepTime + 15,
      },
      difficulty: currentMeal.difficulty,
      dietaryRestrictions: userPreferences.dietaryRestrictions || [],
      currentWeekRecipes: [], // Would be populated from current plan
    };

    // Adjust criteria based on patterns
    if (swapPatterns.prefersQuicker) {
      criteria.prepTimeRange.max = Math.min(criteria.prepTimeRange.max, 30);
    }

    // Mock available recipes (would come from API/database)
    const availableRecipes = await this.fetchAvailableRecipes(criteria);

    return this.getSwapSuggestions(criteria, availableRecipes);
  }

  /**
   * Analyze user swap patterns for better suggestions
   */
  private analyzeSwapPatterns(recentSwaps: any[]): any {
    // Analyze patterns from recent swaps
    return {
      prefersQuicker: false,
      preferredCuisines: [],
      avoidedIngredients: [],
      // ... other patterns
    };
  }

  /**
   * Fetch available recipes from database/API
   */
  private async fetchAvailableRecipes(
    criteria: SwapCriteria
  ): Promise<Recipe[]> {
    // Mock implementation - would fetch from actual API
    return ([
      {
        id: 'alt-1',
        name: 'Quick Veggie Stir Fry',
        mealType: 'dinner',
        prepTime: 25,
        cookTime: 15,
        difficulty: 'easy',
        servings: 4,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 350,
          protein: 15,
          carbs: 45,
          fats: 12,
          fiber: 8,
        },
        dietaryTags: ['vegetarian', 'dairy-free'],
        cuisine: 'Asian',
        imageUrl: 'https://example.com/stirfry.jpg',
        rating: 4.6,
        tags: ['quick', 'healthy', 'vegetarian'],
      },
      {
        id: 'alt-2',
        name: 'Mediterranean Quinoa Bowl',
        mealType: 'dinner',
        prepTime: 20,
        cookTime: 20,
        difficulty: 'easy',
        servings: 4,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 420,
          protein: 18,
          carbs: 52,
          fats: 16,
          fiber: 10,
        },
        dietaryTags: ['vegetarian', 'gluten-free'],
        cuisine: 'Mediterranean',
        imageUrl: 'https://example.com/quinoa.jpg',
        rating: 4.7,
        tags: ['healthy', 'filling', 'gluten-free'],
      },
      {
        id: 'alt-3',
        name: 'Teriyaki Chicken',
        mealType: 'dinner',
        prepTime: 15,
        cookTime: 25,
        difficulty: 'medium',
        servings: 4,
        ingredients: [],
        instructions: [],
        nutrition: {
          calories: 480,
          protein: 35,
          carbs: 38,
          fats: 18,
          fiber: 3,
        },
        dietaryTags: ['dairy-free'],
        cuisine: 'Japanese',
        imageUrl: 'https://example.com/teriyaki.jpg',
        rating: 4.8,
        tags: ['protein-rich', 'flavorful'],
      },
    ] as unknown as Recipe[]);
  }

  /**
   * Track swap for learning user preferences
   */
  async trackSwap(
    originalRecipeId: string,
    swappedRecipeId: string,
    swapReason: string
  ): Promise<void> {
    // Save swap data for pattern analysis
    const swapData = {
      originalRecipeId,
      swappedRecipeId,
      swapReason,
      timestamp: new Date().toISOString(),
    };

    // Would save to storage/database
    console.log('Tracking swap:', swapData);
  }

  /**
   * Update shopping list after swap
   */
  async updateShoppingListAfterSwap(
    oldRecipe: Recipe,
    newRecipe: Recipe,
    shoppingList: any
  ): Promise<any> {
    // Remove old recipe ingredients
    const updatedList = { ...shoppingList };

    // Remove old ingredients
    oldRecipe.ingredients.forEach(ingredient => {
      // Logic to remove/reduce quantities
    });

    // Add new ingredients
    newRecipe.ingredients.forEach(ingredient => {
      // Logic to add/increase quantities
    });

    return updatedList;
  }
}

export const mealSwapService = new MealSwapService();
export default mealSwapService;