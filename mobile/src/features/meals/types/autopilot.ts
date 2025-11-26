/**
 * Meal Auto-Pilot Types
 *
 * Type definitions for automatic meal planning and scheduling.
 */

import { Recipe, PlannedMeal, MealRotationPreset } from './meals';

export type AutopilotSchedule = 'daily' | 'weekly' | 'biweekly' | 'monthly';
export type AutopilotStatus = 'active' | 'paused' | 'disabled';
export type GenerationStrategy = 'balanced' | 'budget' | 'quick' | 'healthy' | 'variety';

export interface MealAutopilotSettings {
  id: string;
  familyId: string;
  isEnabled: boolean;
  status: AutopilotStatus;
  // Scheduling
  schedule: AutopilotSchedule;
  generateOnDay: number; // 0-6 for day of week
  generateAtTime: string; // HH:mm format
  planAheadDays: number; // How many days ahead to plan
  // Meal Types
  planBreakfast: boolean;
  planLunch: boolean;
  planDinner: boolean;
  planSnacks: boolean;
  // Generation Settings
  generationStrategy: GenerationStrategy;
  useRotationPresets: boolean;
  favoriteRecipeBias: number; // 0-100, how much to favor favorites
  newRecipeFrequency: number; // 0-100, how often to include new recipes
  // Budget
  weeklyBudget?: number;
  respectBudget: boolean;
  // Leftovers
  planLeftovers: boolean;
  leftoverDays: number[]; // Days to plan leftovers (0-6)
  // Notifications
  notifyOnGeneration: boolean;
  notifyForApproval: boolean;
  reminderTime: string; // HH:mm for daily reminder
  // Approval
  requireApproval: boolean;
  autoApproveAfterHours: number; // Auto-approve if no response after X hours
  // History
  lastGeneratedAt?: string;
  nextGenerationAt?: string;
  generationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AutopilotPreferences {
  familyId: string;
  // Meal Complexity
  maxPrepTimeWeekday: number; // minutes
  maxPrepTimeWeekend: number; // minutes
  allowComplexRecipesOnWeekends: boolean;
  // Variety
  cuisineRotation: boolean;
  avoidRepeatsWithinDays: number;
  includeNewRecipes: boolean;
  newRecipeMaxPerWeek: number;
  // Seasonal
  preferSeasonalIngredients: boolean;
  currentSeason: 'spring' | 'summer' | 'fall' | 'winter';
  // Health Goals
  calorieTarget?: number;
  proteinTarget?: number;
  balanceNutrients: boolean;
  // Special Days
  specialDays: SpecialDayConfig[];
}

export interface SpecialDayConfig {
  id: string;
  name: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  isRecurring: boolean;
  mealConfig: {
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    recipeId?: string;
    customMeal?: string;
    skipGeneration?: boolean;
  }[];
}

export interface GeneratedMealPlan {
  id: string;
  familyId: string;
  generatedAt: string;
  startDate: string;
  endDate: string;
  status: 'pending_approval' | 'approved' | 'rejected' | 'modified';
  meals: GeneratedMeal[];
  estimatedCost: number;
  nutritionSummary: WeeklyNutritionSummary;
  shoppingList: GeneratedShoppingItem[];
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface GeneratedMeal extends Omit<PlannedMeal, 'id' | 'isCompleted'> {
  id: string;
  generationReason: string;
  alternativeRecipes?: Recipe[];
  confidence: number; // 0-100, how confident the system is in this choice
  canSwap: boolean;
  swapSuggestions?: Recipe[];
}

export interface GeneratedShoppingItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: string;
  estimatedPrice?: number;
  recipes: string[]; // Recipe IDs that need this
  alreadyHave: boolean;
  notes?: string;
}

export interface WeeklyNutritionSummary {
  avgCaloriesPerDay: number;
  avgProteinPerDay: number;
  avgCarbsPerDay: number;
  avgFatPerDay: number;
  avgFiberPerDay: number;
  meetsCalorieGoal: boolean;
  meetsProteinGoal: boolean;
  nutritionScore: number; // 0-100
}

export interface AutopilotActivity {
  id: string;
  familyId: string;
  type: 'generation' | 'approval' | 'rejection' | 'modification' | 'swap' | 'settings_change';
  timestamp: string;
  details: {
    mealPlanId?: string;
    mealId?: string;
    oldValue?: any;
    newValue?: any;
    reason?: string;
    userId?: string;
  };
}

export interface AutopilotStats {
  familyId: string;
  period: 'week' | 'month' | 'all_time';
  totalPlansGenerated: number;
  plansApproved: number;
  plansModified: number;
  plansRejected: number;
  mealsSwapped: number;
  averageApprovalTime: number; // hours
  mostUsedRecipes: { recipeId: string; count: number }[];
  cuisineDistribution: { cuisine: string; percentage: number }[];
  budgetAccuracy: number; // how close actual cost was to estimate
  timeSavedEstimate: number; // minutes saved by autopilot
}

// Request/Response types
export interface UpdateAutopilotSettingsRequest {
  isEnabled?: boolean;
  status?: AutopilotStatus;
  schedule?: AutopilotSchedule;
  generateOnDay?: number;
  generateAtTime?: string;
  planAheadDays?: number;
  planBreakfast?: boolean;
  planLunch?: boolean;
  planDinner?: boolean;
  planSnacks?: boolean;
  generationStrategy?: GenerationStrategy;
  useRotationPresets?: boolean;
  favoriteRecipeBias?: number;
  newRecipeFrequency?: number;
  weeklyBudget?: number;
  respectBudget?: boolean;
  planLeftovers?: boolean;
  leftoverDays?: number[];
  notifyOnGeneration?: boolean;
  notifyForApproval?: boolean;
  reminderTime?: string;
  requireApproval?: boolean;
  autoApproveAfterHours?: number;
}

export interface GenerateMealPlanRequest {
  familyId: string;
  startDate: string;
  endDate: string;
  strategy?: GenerationStrategy;
  excludeRecipes?: string[];
  includeRecipes?: string[];
  budget?: number;
  skipMealTypes?: ('breakfast' | 'lunch' | 'dinner' | 'snack')[];
}

export interface ApproveMealPlanRequest {
  planId: string;
  modifications?: {
    mealId: string;
    newRecipeId?: string;
    customMeal?: string;
    skip?: boolean;
  }[];
}

export interface SwapMealRequest {
  planId: string;
  mealId: string;
  newRecipeId?: string;
  customMeal?: string;
  reason?: string;
}

// Generation strategy presets
export const GENERATION_STRATEGIES: Record<GenerationStrategy, {
  name: string;
  description: string;
  icon: string;
  settings: Partial<AutopilotPreferences>;
}> = {
  balanced: {
    name: 'Balanced',
    description: 'A mix of nutrition, variety, and convenience',
    icon: 'scale',
    settings: {
      balanceNutrients: true,
      cuisineRotation: true,
      avoidRepeatsWithinDays: 5,
    },
  },
  budget: {
    name: 'Budget-Friendly',
    description: 'Focus on affordable ingredients and batch cooking',
    icon: 'wallet',
    settings: {
      balanceNutrients: false,
      avoidRepeatsWithinDays: 3,
      includeNewRecipes: false,
    },
  },
  quick: {
    name: 'Quick & Easy',
    description: 'Meals under 30 minutes with minimal prep',
    icon: 'flash',
    settings: {
      maxPrepTimeWeekday: 20,
      maxPrepTimeWeekend: 30,
      allowComplexRecipesOnWeekends: false,
    },
  },
  healthy: {
    name: 'Health-Focused',
    description: 'Emphasize nutrition and whole foods',
    icon: 'heart',
    settings: {
      balanceNutrients: true,
      preferSeasonalIngredients: true,
    },
  },
  variety: {
    name: 'Maximum Variety',
    description: 'Different cuisines and recipes every day',
    icon: 'globe',
    settings: {
      cuisineRotation: true,
      avoidRepeatsWithinDays: 14,
      includeNewRecipes: true,
      newRecipeMaxPerWeek: 4,
    },
  },
};
