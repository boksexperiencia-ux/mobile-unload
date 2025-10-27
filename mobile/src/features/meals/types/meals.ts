export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  cuisine: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  nutrition: NutritionInfo;
  tags: string[];
  rating: number;
  reviewCount: number;
  isFavorite: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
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
  startDate: Date;
  endDate: Date;
  meals: PlannedMeal[];
  shoppingList: ShoppingListItem[];
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlannedMeal {
  id: string;
  date: Date;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeId?: string;
  recipe?: Recipe;
  customMeal?: string;
  servings: number;
  notes?: string;
  isCompleted: boolean;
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
  expirationDate?: Date;
  purchaseDate: Date;
  location: string; // pantry, fridge, freezer
  isLowStock: boolean;
  minimumAmount: number;
  barcode?: string;
  price?: number;
  store?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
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
  dietaryRestrictions: DietaryRestriction[];
  preferredCuisines: string[];
  dislikedIngredients: string[];
  mealPlanningGoals: string[];
  budgetPerWeek?: number;
  cookingSkillLevel: 'beginner' | 'intermediate' | 'advanced';
  availableCookingTime: number; // average minutes per day
  kitchenEquipment: string[];
  updatedAt: Date;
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
  startDate: Date;
  endDate: Date;
  meals: Omit<PlannedMeal, 'id'>[];
}

export interface CreatePantryItemRequest {
  familyId: string;
  name: string;
  category: string;
  amount: number;
  unit: string;
  expirationDate?: Date;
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