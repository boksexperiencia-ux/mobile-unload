export interface Recipe {
  id: string;
  title: string;
  name?: string; // Alias for title
  description: string;
  imageUrl?: string;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  totalTime?: number; // in minutes (prepTime + cookTime)
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  cuisine: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack'; // Meal type for filtering
  dietaryTags?: string[]; // e.g., ['vegetarian', 'gluten-free', 'low-carb']
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  nutrition: NutritionInfo;
  tags: string[];
  rating: number;
  reviewCount: number;
  isFavorite: boolean;
  createdBy: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

export interface RecipeIngredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  notes?: string;
  isOptional: boolean;
}

export interface RecipeInstruction {
  id: string;
  stepNumber: number;
  instruction: string;
  duration?: number; // in minutes
  temperature?: number; // in fahrenheit
}

export interface NutritionInfo {
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  fiber: number; // in grams
  sugar: number; // in grams
  sodium: number; // in mg
}

export interface MealPlan {
  id: string;
  familyId: string;
  title: string;
  startDate: string; // ISO 8601 date string
  endDate: string; // ISO 8601 date string
  meals: PlannedMeal[];
  shoppingList: ShoppingListItem[];
  isActive: boolean;
  createdBy: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

export interface PlannedMeal {
  id: string;
  date: string; // ISO 8601 date string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeId?: string;
  recipe?: Recipe;
  customMeal?: string;
  servings: number;
  notes?: string;
  isCompleted: boolean;
  isFavorite?: boolean; // Whether this meal is favorited
  rotationPresetId?: string; // Reference to rotation preset if applied
}

export interface ShoppingListItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: string;
  isPurchased: boolean;
  price?: number;
  store?: string;
  notes?: string;
  recipeIds: string[]; // Which recipes need this ingredient
}

export interface PantryItem {
  id: string;
  familyId: string;
  name: string;
  category: string;
  amount: number;
  unit: string;
  expirationDate?: string; // ISO 8601 date string
  purchaseDate: string; // ISO 8601 date string
  location: string; // pantry, fridge, freezer
  isLowStock: boolean;
  minimumAmount: number;
  barcode?: string;
  price?: number;
  store?: string;
  notes?: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

export interface MealSuggestion {
  id: string;
  recipe: Recipe;
  reason: string;
  score: number;
  availableIngredients: string[];
  missingIngredients: string[];
  estimatedCost: number;
}

export interface DietaryRestriction {
  id: string;
  name: string;
  type: 'allergy' | 'intolerance' | 'preference' | 'medical';
  severity: 'mild' | 'moderate' | 'severe';
  description?: string;
}

export interface FamilyMealPreferences {
  id: string;
  familyId: string;
  // Dietary Preferences
  dietaryPreferences: ('omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'flexitarian' | 'keto' | 'paleo')[];
  dietaryRestrictions: DietaryRestriction[];
  dislikedIngredients: string[];
  // Household Settings
  householdSize: number; // number of people
  defaultServings: number; // default servings for recipes
  // Meal Planning Settings
  preferredCuisines: string[];
  mealPlanningGoals: string[];
  defaultPlanDuration: number; // days (e.g., 7 for weekly)
  // Budget Settings
  budgetPerWeek?: number;
  budgetAlertThreshold?: number; // percentage (e.g., 90 for 90%)
  // Cooking Preferences
  cookingSkillLevel: 'beginner' | 'intermediate' | 'advanced';
  availableCookingTime: number; // average minutes per day
  maxPrepTime?: number; // maximum prep time preference in minutes
  // Kitchen Info
  kitchenEquipment: string[];
  updatedAt: string; // ISO 8601 date string
}

export interface RecipeFilters {
  cuisine?: string[];
  category?: string[];
  difficulty?: string[];
  maxPrepTime?: number;
  maxCookTime?: number;
  maxCalories?: number;
  dietaryRestrictions?: string[];
  availableIngredients?: string[];
  rating?: number;
  tags?: string[];
}

export interface CreateRecipeRequest {
  title: string;
  description: string;
  imageUrl?: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: Recipe['difficulty'];
  cuisine: string;
  category: Recipe['category'];
  ingredients: Omit<RecipeIngredient, 'id'>[];
  instructions: Omit<RecipeInstruction, 'id'>[];
  nutrition: NutritionInfo;
  tags: string[];
}

export interface CreateMealPlanRequest {
  familyId: string;
  title: string;
  startDate: string; // ISO 8601 date string
  endDate: string; // ISO 8601 date string
  meals: Omit<PlannedMeal, 'id'>[];
}

export interface CreatePantryItemRequest {
  familyId: string;
  name: string;
  category: string;
  amount: number;
  unit: string;
  expirationDate?: string; // ISO 8601 date string
  location: string;
  minimumAmount: number;
  barcode?: string;
  price?: number;
  store?: string;
  notes?: string;
}

export interface UpdateShoppingListItemRequest {
  id: string;
  isPurchased?: boolean;
  price?: number;
  store?: string;
  notes?: string;
}

// Meal Rotation Preset Types
export interface MealRotationPreset {
  id: string;
  name: string;
  description: string;
  familyId: string;
  isShared: boolean; // Available to all families as a template
  rotationType: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  rotationDays: MealRotationDay[];
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  rating?: number;
}

export interface MealRotationDay {
  dayOfWeek?: number; // 0-6 (Sunday-Saturday) for weekly/biweekly
  dayOfMonth?: number; // 1-31 for monthly
  dayIndex?: number; // For custom rotation (day 1, day 2, etc.)
  meals: MealRotationMeal[];
}

export interface MealRotationMeal {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeId?: string;
  customMeal?: string;
  alternativeRecipeIds?: string[]; // Backup options
  servings: number;
  notes?: string;
}

export interface MealRotationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'family' | 'budget' | 'healthy' | 'quick' | 'vegetarian' | 'kids';
  presets: MealRotationPreset[];
  isDefault: boolean;
  popularity: number;
}

// Default rotation templates
export const DEFAULT_ROTATION_PRESETS: Partial<MealRotationPreset>[] = [
  {
    name: 'Taco Tuesday',
    description: 'Weekly taco night every Tuesday',
    rotationType: 'weekly',
    rotationDays: [
      {
        dayOfWeek: 2, // Tuesday
        meals: [
          {
            mealType: 'dinner',
            customMeal: 'Taco Night - Choice of beef, chicken, or veggie tacos',
            servings: 4,
            notes: 'Set up taco bar with all toppings',
          }
        ]
      }
    ],
    tags: ['mexican', 'family-favorite', 'interactive'],
  },
  {
    name: 'Pizza Friday',
    description: 'Family pizza night every Friday',
    rotationType: 'weekly',
    rotationDays: [
      {
        dayOfWeek: 5, // Friday
        meals: [
          {
            mealType: 'dinner',
            customMeal: 'Pizza Night - Homemade or takeout',
            servings: 4,
            notes: 'Alternate between homemade and ordering out',
          }
        ]
      }
    ],
    tags: ['italian', 'family-night', 'easy'],
  },
  {
    name: 'Meatless Monday',
    description: 'Vegetarian meals every Monday',
    rotationType: 'weekly',
    rotationDays: [
      {
        dayOfWeek: 1, // Monday
        meals: [
          {
            mealType: 'dinner',
            customMeal: 'Vegetarian Dinner',
            alternativeRecipeIds: [], // Would be populated with veggie recipe IDs
            servings: 4,
            notes: 'Rotate through different vegetarian recipes',
          }
        ]
      }
    ],
    tags: ['vegetarian', 'healthy', 'sustainable'],
  },
  {
    name: 'Sunday Brunch',
    description: 'Special family brunch every Sunday',
    rotationType: 'weekly',
    rotationDays: [
      {
        dayOfWeek: 0, // Sunday
        meals: [
          {
            mealType: 'breakfast',
            customMeal: 'Sunday Brunch Spread',
            servings: 4,
            notes: 'Pancakes, eggs, bacon, fruit salad',
          }
        ]
      }
    ],
    tags: ['brunch', 'weekend', 'family-time'],
  },
  {
    name: 'Soup & Salad Wednesday',
    description: 'Light and healthy midweek meal',
    rotationType: 'weekly',
    rotationDays: [
      {
        dayOfWeek: 3, // Wednesday
        meals: [
          {
            mealType: 'dinner',
            customMeal: 'Soup and Salad Combo',
            servings: 4,
            notes: 'Seasonal soup with fresh salad',
          }
        ]
      }
    ],
    tags: ['healthy', 'light', 'seasonal'],
  },
];

export interface CreateMealRotationPresetRequest {
  name: string;
  description: string;
  familyId: string;
  rotationType: MealRotationPreset['rotationType'];
  rotationDays: MealRotationDay[];
  tags?: string[];
}

export interface ApplyMealRotationRequest {
  presetId: string;
  mealPlanId: string;
  startDate: string;
  endDate: string;
  skipDates?: string[]; // Dates to skip in the rotation
  adjustForHolidays?: boolean;
}