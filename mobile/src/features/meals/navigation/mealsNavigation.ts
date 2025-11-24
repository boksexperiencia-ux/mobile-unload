import { router } from '@/utils/navigation';
import { Recipe, MealPlan, PantryItem } from '../types/meals';
import { logger } from '@/utils/logger';

/**
 * Navigation helpers for the meals feature
 * Provides type-safe navigation methods with parameter validation
 */

/**
 * Navigate to recipe detail screen
 */
export const navigateToRecipeDetail = (recipeId: string) => {
  router.push({
    pathname: '/recipe-detail',
    params: { id: recipeId },
  });
};

/**
 * Navigate to recipe finder screen
 */
export const navigateToRecipeFinder = (filters?: {
  cuisine?: string;
  category?: string;
  difficulty?: string;
}) => {
  router.push({
    pathname: '/recipe-finder',
    params: filters,
  });
};

/**
 * Navigate to meal planner screen
 */
export const navigateToMealPlanner = (params?: {
  date?: string;
  mealType?: string;
}) => {
  router.push({
    pathname: '/meal-planner',
    params,
  });
};

/**
 * Navigate to meal plan detail screen
 */
export const navigateToMealPlanDetail = (mealPlanId: string) => {
  router.push({
    pathname: '/meal-plan-detail',
    params: { id: mealPlanId },
  });
};

/**
 * Navigate to grocery list screen
 */
export const navigateToGroceryList = (mealPlanId?: string) => {
  router.push({
    pathname: '/grocery-list',
    params: mealPlanId ? { mealPlanId } : undefined,
  });
};

/**
 * Navigate to pantry management screen
 */
export const navigateToPantry = (filter?: 'all' | 'low-stock' | 'expiring') => {
  router.push({
    pathname: '/pantry',
    params: filter ? { filter } : undefined,
  });
};

/**
 * Navigate to pantry item detail
 */
export const navigateToPantryItemDetail = (itemId: string) => {
  router.push({
    pathname: '/pantry-item-detail',
    params: { id: itemId },
  });
};

/**
 * Navigate to create recipe screen
 */
export const navigateToCreateRecipe = () => {
  router.push('/create-recipe');
};

/**
 * Navigate to edit recipe screen
 */
export const navigateToEditRecipe = (recipeId: string) => {
  router.push({
    pathname: '/edit-recipe',
    params: { id: recipeId },
  });
};

/**
 * Navigate to create meal plan screen
 */
export const navigateToCreateMealPlan = (startDate?: string, endDate?: string) => {
  router.push({
    pathname: '/create-meal-plan',
    params: { startDate, endDate },
  });
};

/**
 * Navigate to meal suggestions screen
 */
export const navigateToMealSuggestions = (mealType?: string) => {
  router.push({
    pathname: '/meal-suggestions',
    params: mealType ? { mealType } : undefined,
  });
};

/**
 * Navigate to nutrition analysis screen
 */
export const navigateToNutritionAnalysis = (params?: {
  startDate?: string;
  endDate?: string;
}) => {
  router.push({
    pathname: '/nutrition-analysis',
    params,
  });
};

/**
 * Navigate to favorites screen
 */
export const navigateToFavorites = () => {
  router.push('/favorites');
};

/**
 * Navigate back
 */
export const navigateBack = () => {
  router.back();
};

/**
 * Navigate to home/dashboard
 */
export const navigateToHome = () => {
  router.replace('/');
};

/**
 * Deep link handlers for meals feature
 * Supports URL schemes like: nestquest://meals/recipe/123
 */

export interface DeepLinkConfig {
  scheme: 'nestquest';
  host: 'meals';
  paths: {
    recipe: string;
    'meal-plan': string;
    'grocery-list': string;
    pantry: string;
    'create-recipe': string;
    'create-meal-plan': string;
    favorites: string;
  };
}

/**
 * Parse deep link URL and navigate to appropriate screen
 */
export const handleMealsDeepLink = (url: string): boolean => {
  try {
    // Parse URL: nestquest://meals/recipe/123
    const urlPattern = /^nestquest:\/\/meals\/(.+?)(?:\/(.+))?$/;
    const match = url.match(urlPattern);

    if (!match) {
      logger.warn('Invalid meals deep link format', { url });
      return false;
    }

    const [, path, id] = match;

    switch (path) {
      case 'recipe':
        if (id) {
          navigateToRecipeDetail(id);
          return true;
        }
        navigateToRecipeFinder();
        return true;

      case 'meal-plan':
        if (id) {
          navigateToMealPlanDetail(id);
          return true;
        }
        navigateToMealPlanner();
        return true;

      case 'grocery-list':
        navigateToGroceryList(id);
        return true;

      case 'pantry':
        if (id && ['all', 'low-stock', 'expiring'].includes(id)) {
          navigateToPantry(id as 'all' | 'low-stock' | 'expiring');
          return true;
        }
        navigateToPantry();
        return true;

      case 'create-recipe':
        navigateToCreateRecipe();
        return true;

      case 'create-meal-plan':
        navigateToCreateMealPlan();
        return true;

      case 'favorites':
        navigateToFavorites();
        return true;

      default:
        logger.warn('Unknown meals deep link path', { path });
        return false;
    }
  } catch (error) {
    logger.error('Error handling meals deep link', error);
    return false;
  }
};

/**
 * Generate deep link URL for a recipe
 */
export const getRecipeDeepLink = (recipeId: string): string => {
  return `nestquest://meals/recipe/${recipeId}`;
};

/**
 * Generate deep link URL for a meal plan
 */
export const getMealPlanDeepLink = (mealPlanId: string): string => {
  return `nestquest://meals/meal-plan/${mealPlanId}`;
};

/**
 * Generate deep link URL for grocery list
 */
export const getGroceryListDeepLink = (mealPlanId?: string): string => {
  return mealPlanId
    ? `nestquest://meals/grocery-list/${mealPlanId}`
    : 'nestquest://meals/grocery-list';
};

/**
 * Generate deep link URL for pantry
 */
export const getPantryDeepLink = (filter?: 'all' | 'low-stock' | 'expiring'): string => {
  return filter ? `nestquest://meals/pantry/${filter}` : 'nestquest://meals/pantry';
};

/**
 * Share recipe via deep link
 */
export const shareRecipe = async (recipe: Recipe): Promise<void> => {
  const deepLink = getRecipeDeepLink(recipe.id);
  const message = `Check out this recipe: ${recipe.title}\n${deepLink}`;

  // Integration with share API would go here
  logger.debug('Share recipe', { recipeId: recipe.id, message });
};

/**
 * Share meal plan via deep link
 */
export const shareMealPlan = async (mealPlan: MealPlan): Promise<void> => {
  const deepLink = getMealPlanDeepLink(mealPlan.id);
  const message = `Check out this meal plan: ${mealPlan.title}\n${deepLink}`;

  // Integration with share API would go here
  logger.debug('Share meal plan', { mealPlanId: mealPlan.id, message });
};

/**
 * Navigation types for type safety
 */
export type MealsNavigationPaths =
  | '/recipe-finder'
  | '/recipe-detail'
  | '/meal-planner'
  | '/meal-plan-detail'
  | '/grocery-list'
  | '/pantry'
  | '/pantry-item-detail'
  | '/create-recipe'
  | '/edit-recipe'
  | '/create-meal-plan'
  | '/meal-suggestions'
  | '/nutrition-analysis'
  | '/favorites';

export interface MealsNavigationParams {
  '/recipe-detail': { id: string };
  '/recipe-finder': {
    cuisine?: string;
    category?: string;
    difficulty?: string;
  };
  '/meal-planner': {
    date?: string;
    mealType?: string;
  };
  '/meal-plan-detail': { id: string };
  '/grocery-list': { mealPlanId?: string };
  '/pantry': { filter?: 'all' | 'low-stock' | 'expiring' };
  '/pantry-item-detail': { id: string };
  '/edit-recipe': { id: string };
  '/create-meal-plan': {
    startDate?: string;
    endDate?: string;
  };
  '/meal-suggestions': { mealType?: string };
  '/nutrition-analysis': {
    startDate?: string;
    endDate?: string;
  };
}
