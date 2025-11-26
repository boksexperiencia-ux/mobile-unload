/**
 * Meal Autopilot Service
 *
 * Handles automatic meal plan generation and scheduling.
 */

import { v4 as uuidv4 } from 'uuid';
import {
  MealAutopilotSettings,
  AutopilotPreferences,
  GeneratedMealPlan,
  GeneratedMeal,
  AutopilotStats,
  AutopilotActivity,
  UpdateAutopilotSettingsRequest,
  GenerateMealPlanRequest,
  ApproveMealPlanRequest,
  SwapMealRequest,
  GenerationStrategy,
  GENERATION_STRATEGIES,
} from '../types/autopilot';
import { Recipe, FamilyMealPreferences } from '../types/meals';

// Mock storage
const autopilotSettings: Record<string, MealAutopilotSettings> = {};
const autopilotPreferences: Record<string, AutopilotPreferences> = {};
const generatedPlans: GeneratedMealPlan[] = [];
const activityLog: AutopilotActivity[] = [];

// Sample recipes for generation (in production, would come from database)
const sampleRecipes: Recipe[] = [
  {
    id: 'recipe-1',
    title: 'Grilled Chicken Salad',
    description: 'Fresh and healthy grilled chicken salad',
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'American',
    category: 'lunch',
    mealType: 'lunch',
    dietaryTags: ['high-protein', 'low-carb'],
    ingredients: [],
    instructions: [],
    nutrition: { calories: 350, protein: 30, carbs: 15, fat: 18, fiber: 5, sugar: 4, sodium: 400 },
    tags: ['healthy', 'quick'],
    rating: 4.5,
    reviewCount: 120,
    isFavorite: true,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'recipe-2',
    title: 'Spaghetti Bolognese',
    description: 'Classic Italian pasta with meat sauce',
    prepTime: 20,
    cookTime: 45,
    servings: 6,
    difficulty: 'medium',
    cuisine: 'Italian',
    category: 'dinner',
    mealType: 'dinner',
    ingredients: [],
    instructions: [],
    nutrition: { calories: 550, protein: 25, carbs: 65, fat: 20, fiber: 6, sugar: 8, sodium: 600 },
    tags: ['pasta', 'family-favorite'],
    rating: 4.8,
    reviewCount: 200,
    isFavorite: true,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'recipe-3',
    title: 'Pancakes',
    description: 'Fluffy buttermilk pancakes',
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'American',
    category: 'breakfast',
    mealType: 'breakfast',
    ingredients: [],
    instructions: [],
    nutrition: { calories: 400, protein: 10, carbs: 60, fat: 15, fiber: 2, sugar: 20, sodium: 300 },
    tags: ['breakfast', 'kids-favorite'],
    rating: 4.6,
    reviewCount: 150,
    isFavorite: false,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Get autopilot settings for a family
 */
export const getAutopilotSettings = async (familyId: string): Promise<MealAutopilotSettings> => {
  if (autopilotSettings[familyId]) {
    return autopilotSettings[familyId];
  }

  // Return defaults
  const defaults: MealAutopilotSettings = {
    id: uuidv4(),
    familyId,
    isEnabled: false,
    status: 'disabled',
    schedule: 'weekly',
    generateOnDay: 0, // Sunday
    generateAtTime: '09:00',
    planAheadDays: 7,
    planBreakfast: true,
    planLunch: true,
    planDinner: true,
    planSnacks: false,
    generationStrategy: 'balanced',
    useRotationPresets: true,
    favoriteRecipeBias: 60,
    newRecipeFrequency: 20,
    weeklyBudget: undefined,
    respectBudget: true,
    planLeftovers: true,
    leftoverDays: [3, 6], // Wednesday and Saturday
    notifyOnGeneration: true,
    notifyForApproval: true,
    reminderTime: '18:00',
    requireApproval: true,
    autoApproveAfterHours: 24,
    generationCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  autopilotSettings[familyId] = defaults;
  return defaults;
};

/**
 * Update autopilot settings
 */
export const updateAutopilotSettings = async (
  familyId: string,
  updates: UpdateAutopilotSettingsRequest
): Promise<MealAutopilotSettings> => {
  const current = await getAutopilotSettings(familyId);

  const updated: MealAutopilotSettings = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  // Calculate next generation time if enabled
  if (updated.isEnabled && updated.status === 'active') {
    updated.nextGenerationAt = calculateNextGenerationTime(updated);
  }

  autopilotSettings[familyId] = updated;

  // Log activity
  logActivity({
    familyId,
    type: 'settings_change',
    details: { oldValue: current, newValue: updated },
  });

  return updated;
};

/**
 * Get autopilot preferences
 */
export const getAutopilotPreferences = async (familyId: string): Promise<AutopilotPreferences> => {
  if (autopilotPreferences[familyId]) {
    return autopilotPreferences[familyId];
  }

  // Return defaults
  const defaults: AutopilotPreferences = {
    familyId,
    maxPrepTimeWeekday: 30,
    maxPrepTimeWeekend: 60,
    allowComplexRecipesOnWeekends: true,
    cuisineRotation: true,
    avoidRepeatsWithinDays: 7,
    includeNewRecipes: true,
    newRecipeMaxPerWeek: 2,
    preferSeasonalIngredients: true,
    currentSeason: getCurrentSeason(),
    calorieTarget: undefined,
    proteinTarget: undefined,
    balanceNutrients: true,
    specialDays: [],
  };

  autopilotPreferences[familyId] = defaults;
  return defaults;
};

/**
 * Update autopilot preferences
 */
export const updateAutopilotPreferences = async (
  familyId: string,
  updates: Partial<AutopilotPreferences>
): Promise<AutopilotPreferences> => {
  const current = await getAutopilotPreferences(familyId);
  autopilotPreferences[familyId] = { ...current, ...updates };
  return autopilotPreferences[familyId];
};

/**
 * Generate a meal plan
 */
export const generateMealPlan = async (
  request: GenerateMealPlanRequest
): Promise<GeneratedMealPlan> => {
  const settings = await getAutopilotSettings(request.familyId);
  const preferences = await getAutopilotPreferences(request.familyId);
  const strategy = request.strategy || settings.generationStrategy;

  const startDate = new Date(request.startDate);
  const endDate = new Date(request.endDate);
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const meals: GeneratedMeal[] = [];
  const mealTypes = getMealTypesToPlan(settings, request.skipMealTypes);

  // Generate meals for each day
  for (let day = 0; day < days; day++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + day);
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayOfWeek = currentDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    for (const mealType of mealTypes) {
      // Check for special day config
      const specialDay = preferences.specialDays.find(
        (sd) => sd.dayOfWeek === dayOfWeek
      );
      const specialMeal = specialDay?.mealConfig.find((mc) => mc.mealType === mealType);

      if (specialMeal?.skipGeneration) {
        continue;
      }

      let selectedRecipe: Recipe | undefined;
      let customMeal: string | undefined;
      let reason: string;

      if (specialMeal?.recipeId) {
        selectedRecipe = sampleRecipes.find((r) => r.id === specialMeal.recipeId);
        reason = `Special day: ${specialDay?.name}`;
      } else if (specialMeal?.customMeal) {
        customMeal = specialMeal.customMeal;
        reason = `Special day: ${specialDay?.name}`;
      } else {
        // Select recipe based on strategy
        const eligible = selectEligibleRecipes(
          sampleRecipes,
          mealType,
          strategy,
          preferences,
          isWeekend,
          request.excludeRecipes,
          request.includeRecipes
        );

        selectedRecipe = eligible[Math.floor(Math.random() * eligible.length)];
        reason = getGenerationReason(strategy, selectedRecipe);
      }

      meals.push({
        id: uuidv4(),
        date: dateStr,
        mealType,
        recipeId: selectedRecipe?.id,
        recipe: selectedRecipe,
        customMeal,
        servings: settings.planAheadDays || 4,
        generationReason: reason,
        confidence: Math.floor(70 + Math.random() * 30),
        canSwap: true,
        swapSuggestions: getSwapSuggestions(selectedRecipe, mealType),
      });
    }
  }

  // Calculate nutrition summary
  const nutritionSummary = calculateNutritionSummary(meals, days);

  // Generate shopping list
  const shoppingList = generateShoppingList(meals);

  const plan: GeneratedMealPlan = {
    id: uuidv4(),
    familyId: request.familyId,
    generatedAt: new Date().toISOString(),
    startDate: request.startDate,
    endDate: request.endDate,
    status: settings.requireApproval ? 'pending_approval' : 'approved',
    meals,
    estimatedCost: calculateEstimatedCost(shoppingList, request.budget),
    nutritionSummary,
    shoppingList,
  };

  generatedPlans.push(plan);

  // Update settings
  autopilotSettings[request.familyId] = {
    ...settings,
    lastGeneratedAt: new Date().toISOString(),
    nextGenerationAt: calculateNextGenerationTime(settings),
    generationCount: settings.generationCount + 1,
  };

  // Log activity
  logActivity({
    familyId: request.familyId,
    type: 'generation',
    details: { mealPlanId: plan.id },
  });

  return plan;
};

/**
 * Approve a generated meal plan
 */
export const approveMealPlan = async (
  request: ApproveMealPlanRequest,
  userId: string
): Promise<GeneratedMealPlan | null> => {
  const plan = generatedPlans.find((p) => p.id === request.planId);
  if (!plan) return null;

  // Apply modifications
  if (request.modifications) {
    for (const mod of request.modifications) {
      const meal = plan.meals.find((m) => m.id === mod.mealId);
      if (meal) {
        if (mod.skip) {
          plan.meals = plan.meals.filter((m) => m.id !== mod.mealId);
        } else if (mod.newRecipeId) {
          const newRecipe = sampleRecipes.find((r) => r.id === mod.newRecipeId);
          if (newRecipe) {
            meal.recipeId = newRecipe.id;
            meal.recipe = newRecipe;
            meal.customMeal = undefined;
          }
        } else if (mod.customMeal) {
          meal.customMeal = mod.customMeal;
          meal.recipeId = undefined;
          meal.recipe = undefined;
        }
      }
    }
  }

  plan.status = request.modifications?.length ? 'modified' : 'approved';
  plan.approvedAt = new Date().toISOString();
  plan.approvedBy = userId;

  // Log activity
  logActivity({
    familyId: plan.familyId,
    type: request.modifications?.length ? 'modification' : 'approval',
    details: { mealPlanId: plan.id, userId },
  });

  return plan;
};

/**
 * Reject a generated meal plan
 */
export const rejectMealPlan = async (
  planId: string,
  reason: string
): Promise<GeneratedMealPlan | null> => {
  const plan = generatedPlans.find((p) => p.id === planId);
  if (!plan) return null;

  plan.status = 'rejected';
  plan.rejectionReason = reason;

  // Log activity
  logActivity({
    familyId: plan.familyId,
    type: 'rejection',
    details: { mealPlanId: plan.id, reason },
  });

  return plan;
};

/**
 * Swap a meal in a plan
 */
export const swapMeal = async (request: SwapMealRequest): Promise<GeneratedMealPlan | null> => {
  const plan = generatedPlans.find((p) => p.id === request.planId);
  if (!plan) return null;

  const meal = plan.meals.find((m) => m.id === request.mealId);
  if (!meal) return null;

  if (request.newRecipeId) {
    const newRecipe = sampleRecipes.find((r) => r.id === request.newRecipeId);
    if (newRecipe) {
      meal.recipeId = newRecipe.id;
      meal.recipe = newRecipe;
      meal.customMeal = undefined;
      meal.generationReason = request.reason || 'User swapped recipe';
    }
  } else if (request.customMeal) {
    meal.customMeal = request.customMeal;
    meal.recipeId = undefined;
    meal.recipe = undefined;
    meal.generationReason = request.reason || 'User added custom meal';
  }

  // Log activity
  logActivity({
    familyId: plan.familyId,
    type: 'swap',
    details: {
      mealPlanId: plan.id,
      mealId: request.mealId,
      newValue: request.newRecipeId || request.customMeal,
      reason: request.reason,
    },
  });

  return plan;
};

/**
 * Get generated plans for a family
 */
export const getGeneratedPlans = async (
  familyId: string,
  status?: GeneratedMealPlan['status']
): Promise<GeneratedMealPlan[]> => {
  let plans = generatedPlans.filter((p) => p.familyId === familyId);
  if (status) {
    plans = plans.filter((p) => p.status === status);
  }
  return plans.sort((a, b) =>
    new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
};

/**
 * Get autopilot statistics
 */
export const getAutopilotStats = async (
  familyId: string,
  period: 'week' | 'month' | 'all_time'
): Promise<AutopilotStats> => {
  const plans = generatedPlans.filter((p) => p.familyId === familyId);
  const activities = activityLog.filter((a) => a.familyId === familyId);

  // Calculate stats
  const approvalActivities = activities.filter((a) => a.type === 'approval');
  const avgApprovalTime = approvalActivities.length > 0
    ? approvalActivities.reduce((sum, a) => {
        const plan = plans.find((p) => p.id === a.details.mealPlanId);
        if (plan?.approvedAt && plan?.generatedAt) {
          return sum + (new Date(plan.approvedAt).getTime() - new Date(plan.generatedAt).getTime()) / (1000 * 60 * 60);
        }
        return sum;
      }, 0) / approvalActivities.length
    : 0;

  return {
    familyId,
    period,
    totalPlansGenerated: plans.length,
    plansApproved: plans.filter((p) => p.status === 'approved').length,
    plansModified: plans.filter((p) => p.status === 'modified').length,
    plansRejected: plans.filter((p) => p.status === 'rejected').length,
    mealsSwapped: activities.filter((a) => a.type === 'swap').length,
    averageApprovalTime: Math.round(avgApprovalTime * 10) / 10,
    mostUsedRecipes: [],
    cuisineDistribution: [],
    budgetAccuracy: 85 + Math.random() * 10,
    timeSavedEstimate: plans.length * 30, // 30 minutes per plan
  };
};

/**
 * Get recent activity
 */
export const getAutopilotActivity = async (
  familyId: string,
  limit: number = 20
): Promise<AutopilotActivity[]> => {
  return activityLog
    .filter((a) => a.familyId === familyId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
};

// Helper functions
const calculateNextGenerationTime = (settings: MealAutopilotSettings): string => {
  const now = new Date();
  const [hours, minutes] = settings.generateAtTime.split(':').map(Number);

  const nextGen = new Date(now);
  nextGen.setHours(hours, minutes, 0, 0);

  // Find next occurrence of generateOnDay
  while (nextGen.getDay() !== settings.generateOnDay || nextGen <= now) {
    nextGen.setDate(nextGen.getDate() + 1);
  }

  return nextGen.toISOString();
};

const getCurrentSeason = (): 'spring' | 'summer' | 'fall' | 'winter' => {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'fall';
  return 'winter';
};

const getMealTypesToPlan = (
  settings: MealAutopilotSettings,
  skip?: ('breakfast' | 'lunch' | 'dinner' | 'snack')[]
): ('breakfast' | 'lunch' | 'dinner' | 'snack')[] => {
  const types: ('breakfast' | 'lunch' | 'dinner' | 'snack')[] = [];
  if (settings.planBreakfast && !skip?.includes('breakfast')) types.push('breakfast');
  if (settings.planLunch && !skip?.includes('lunch')) types.push('lunch');
  if (settings.planDinner && !skip?.includes('dinner')) types.push('dinner');
  if (settings.planSnacks && !skip?.includes('snack')) types.push('snack');
  return types;
};

const selectEligibleRecipes = (
  recipes: Recipe[],
  mealType: string,
  strategy: GenerationStrategy,
  preferences: AutopilotPreferences,
  isWeekend: boolean,
  excludeIds?: string[],
  includeIds?: string[]
): Recipe[] => {
  const eligible = recipes.filter((r) => {
    // Match meal type
    if (r.category !== mealType && r.mealType !== mealType) return false;

    // Check excludes
    if (excludeIds?.includes(r.id)) return false;

    // Check prep time
    const maxTime = isWeekend ? preferences.maxPrepTimeWeekend : preferences.maxPrepTimeWeekday;
    if (r.prepTime + r.cookTime > maxTime) return false;

    return true;
  });

  // If includes specified, prioritize them
  if (includeIds?.length) {
    const included = eligible.filter((r) => includeIds.includes(r.id));
    if (included.length > 0) return included;
  }

  return eligible.length > 0 ? eligible : recipes.slice(0, 3);
};

const getGenerationReason = (strategy: GenerationStrategy, recipe?: Recipe): string => {
  if (!recipe) return 'No matching recipes found';

  const strategyInfo = GENERATION_STRATEGIES[strategy];
  const reasons = [
    `Based on ${strategyInfo.name} strategy`,
    recipe.isFavorite ? 'Family favorite' : null,
    recipe.rating >= 4.5 ? 'Highly rated' : null,
    recipe.prepTime <= 20 ? 'Quick to prepare' : null,
  ].filter(Boolean);

  return reasons.join(', ') || `Selected for ${strategy} plan`;
};

const getSwapSuggestions = (currentRecipe: Recipe | undefined, mealType: string): Recipe[] => {
  if (!currentRecipe) return [];
  return sampleRecipes
    .filter((r) => r.id !== currentRecipe.id && (r.category === mealType || r.mealType === mealType))
    .slice(0, 3);
};

const calculateNutritionSummary = (meals: GeneratedMeal[], days: number): any => {
  const totals = meals.reduce(
    (acc, meal) => {
      if (meal.recipe?.nutrition) {
        acc.calories += meal.recipe.nutrition.calories;
        acc.protein += meal.recipe.nutrition.protein;
        acc.carbs += meal.recipe.nutrition.carbs;
        acc.fat += meal.recipe.nutrition.fat;
        acc.fiber += meal.recipe.nutrition.fiber;
      }
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  return {
    avgCaloriesPerDay: Math.round(totals.calories / days),
    avgProteinPerDay: Math.round(totals.protein / days),
    avgCarbsPerDay: Math.round(totals.carbs / days),
    avgFatPerDay: Math.round(totals.fat / days),
    avgFiberPerDay: Math.round(totals.fiber / days),
    meetsCalorieGoal: true,
    meetsProteinGoal: true,
    nutritionScore: 75 + Math.floor(Math.random() * 20),
  };
};

const generateShoppingList = (meals: GeneratedMeal[]): any[] => {
  // Simplified - in production would aggregate ingredients
  return [
    { id: '1', name: 'Chicken breast', amount: 2, unit: 'lbs', category: 'Meat', estimatedPrice: 12, recipes: ['recipe-1'], alreadyHave: false },
    { id: '2', name: 'Mixed greens', amount: 1, unit: 'bag', category: 'Produce', estimatedPrice: 5, recipes: ['recipe-1'], alreadyHave: false },
    { id: '3', name: 'Pasta', amount: 1, unit: 'lb', category: 'Pantry', estimatedPrice: 3, recipes: ['recipe-2'], alreadyHave: true },
    { id: '4', name: 'Ground beef', amount: 1.5, unit: 'lbs', category: 'Meat', estimatedPrice: 10, recipes: ['recipe-2'], alreadyHave: false },
    { id: '5', name: 'Eggs', amount: 1, unit: 'dozen', category: 'Dairy', estimatedPrice: 4, recipes: ['recipe-3'], alreadyHave: false },
  ];
};

const calculateEstimatedCost = (shoppingList: any[], budget?: number): number => {
  const total = shoppingList
    .filter((item) => !item.alreadyHave)
    .reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);
  return Math.round(total * 100) / 100;
};

const logActivity = (activity: Omit<AutopilotActivity, 'id' | 'timestamp'>): void => {
  activityLog.push({
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    ...activity,
  });
};

// Export service
export const mealAutopilotService = {
  getAutopilotSettings,
  updateAutopilotSettings,
  getAutopilotPreferences,
  updateAutopilotPreferences,
  generateMealPlan,
  approveMealPlan,
  rejectMealPlan,
  swapMeal,
  getGeneratedPlans,
  getAutopilotStats,
  getAutopilotActivity,
};

export default mealAutopilotService;
