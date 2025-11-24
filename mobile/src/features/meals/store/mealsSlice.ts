import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { MealsService } from '../services/mealsService';
import {
  Recipe,
  MealPlan,
  PlannedMeal,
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

interface MealsState {
  recipes: Recipe[];
  favoriteRecipes: Recipe[];
  mealPlans: MealPlan[];
  currentMealPlan: MealPlan | null;
  shoppingList: ShoppingListItem[];
  pantryItems: PantryItem[];
  lowStockItems: PantryItem[];
  expiringItems: PantryItem[];
  mealSuggestions: MealSuggestion[];
  familyPreferences: FamilyMealPreferences | null;
  nutritionAnalysis: any;
  mealPlanningStats: any;
  loading: {
    recipes: boolean;
    mealPlans: boolean;
    shoppingList: boolean;
    pantry: boolean;
    suggestions: boolean;
    preferences: boolean;
    analytics: boolean;
  };
  error: string | null;
  searchQuery: string;
  recipeFilters: RecipeFilters;
}

const initialState: MealsState = {
  recipes: [],
  favoriteRecipes: [],
  mealPlans: [],
  currentMealPlan: null,
  shoppingList: [],
  pantryItems: [],
  lowStockItems: [],
  expiringItems: [],
  mealSuggestions: [],
  familyPreferences: null,
  nutritionAnalysis: null,
  mealPlanningStats: null,
  loading: {
    recipes: false,
    mealPlans: false,
    shoppingList: false,
    pantry: false,
    suggestions: false,
    preferences: false,
    analytics: false,
  },
  error: null,
  searchQuery: '',
  recipeFilters: {},
};

// Recipe Thunks
export const fetchRecipes = createAsyncThunk(
  'meals/fetchRecipes',
  async (filters?: RecipeFilters) => {
    return await MealsService.getRecipes(filters);
  }
);

export const fetchRecipe = createAsyncThunk(
  'meals/fetchRecipe',
  async (id: string) => {
    return await MealsService.getRecipe(id);
  }
);

export const createRecipe = createAsyncThunk(
  'meals/createRecipe',
  async (recipe: CreateRecipeRequest) => {
    return await MealsService.createRecipe(recipe);
  }
);

export const updateRecipe = createAsyncThunk(
  'meals/updateRecipe',
  async ({ id, updates }: { id: string; updates: Partial<Recipe> }) => {
    return await MealsService.updateRecipe(id, updates);
  }
);

export const deleteRecipe = createAsyncThunk(
  'meals/deleteRecipe',
  async (id: string) => {
    await MealsService.deleteRecipe(id);
    return id;
  }
);

export const toggleRecipeFavorite = createAsyncThunk(
  'meals/toggleRecipeFavorite',
  async (id: string) => {
    return await MealsService.toggleRecipeFavorite(id);
  }
);

export const fetchFavoriteRecipes = createAsyncThunk(
  'meals/fetchFavoriteRecipes',
  async () => {
    return await MealsService.getFavoriteRecipes();
  }
);

export const searchRecipes = createAsyncThunk(
  'meals/searchRecipes',
  async ({ query, filters }: { query: string; filters?: RecipeFilters }) => {
    return await MealsService.searchRecipes(query, filters);
  }
);

// Meal Plan Thunks
export const fetchMealPlans = createAsyncThunk(
  'meals/fetchMealPlans',
  async (familyId: string) => {
    return await MealsService.getMealPlans(familyId);
  }
);

export const fetchMealPlan = createAsyncThunk(
  'meals/fetchMealPlan',
  async (id: string) => {
    return await MealsService.getMealPlan(id);
  }
);

export const createMealPlan = createAsyncThunk(
  'meals/createMealPlan',
  async (mealPlan: CreateMealPlanRequest) => {
    return await MealsService.createMealPlan(mealPlan);
  }
);

export const updateMealPlan = createAsyncThunk(
  'meals/updateMealPlan',
  async ({ id, updates }: { id: string; updates: Partial<MealPlan> }) => {
    return await MealsService.updateMealPlan(id, updates);
  }
);

export const deleteMealPlan = createAsyncThunk(
  'meals/deleteMealPlan',
  async (id: string) => {
    await MealsService.deleteMealPlan(id);
    return id;
  }
);

export const generateMealPlan = createAsyncThunk(
  'meals/generateMealPlan',
  async ({ familyId, startDate, endDate }: { familyId: string; startDate: Date; endDate: Date }) => {
    return await MealsService.generateMealPlan(familyId, startDate, endDate);
  }
);

export const markMealCompleted = createAsyncThunk(
  'meals/markMealCompleted',
  async (mealId: string) => {
    await MealsService.markMealCompleted(mealId);
    return mealId;
  }
);

// Shopping List Thunks
export const fetchShoppingList = createAsyncThunk(
  'meals/fetchShoppingList',
  async (mealPlanId: string) => {
    return await MealsService.getShoppingList(mealPlanId);
  }
);

export const updateShoppingListItem = createAsyncThunk(
  'meals/updateShoppingListItem',
  async (update: UpdateShoppingListItemRequest) => {
    return await MealsService.updateShoppingListItem(update);
  }
);

export const addToShoppingList = createAsyncThunk(
  'meals/addToShoppingList',
  async ({ mealPlanId, items }: { mealPlanId: string; items: Omit<ShoppingListItem, 'id'>[] }) => {
    return await MealsService.addToShoppingList(mealPlanId, items);
  }
);

export const removeFromShoppingList = createAsyncThunk(
  'meals/removeFromShoppingList',
  async (itemId: string) => {
    await MealsService.removeFromShoppingList(itemId);
    return itemId;
  }
);

// Pantry Thunks
export const fetchPantryItems = createAsyncThunk(
  'meals/fetchPantryItems',
  async (familyId: string) => {
    return await MealsService.getPantryItems(familyId);
  }
);

export const createPantryItem = createAsyncThunk(
  'meals/createPantryItem',
  async (item: CreatePantryItemRequest) => {
    return await MealsService.createPantryItem(item);
  }
);

export const updatePantryItem = createAsyncThunk(
  'meals/updatePantryItem',
  async ({ id, updates }: { id: string; updates: Partial<PantryItem> }) => {
    return await MealsService.updatePantryItem(id, updates);
  }
);

export const deletePantryItem = createAsyncThunk(
  'meals/deletePantryItem',
  async (id: string) => {
    await MealsService.deletePantryItem(id);
    return id;
  }
);

export const fetchLowStockItems = createAsyncThunk(
  'meals/fetchLowStockItems',
  async (familyId: string) => {
    return await MealsService.getLowStockItems(familyId);
  }
);

export const fetchExpiringItems = createAsyncThunk(
  'meals/fetchExpiringItems',
  async ({ familyId, days }: { familyId: string; days?: number }) => {
    return await MealsService.getExpiringItems(familyId, days);
  }
);

// Suggestions Thunks
export const fetchMealSuggestions = createAsyncThunk(
  'meals/fetchMealSuggestions',
  async ({ familyId, mealType }: { familyId: string; mealType?: string }) => {
    return await MealsService.getMealSuggestions(familyId, mealType);
  }
);

export const fetchPantryBasedSuggestions = createAsyncThunk(
  'meals/fetchPantryBasedSuggestions',
  async (familyId: string) => {
    return await MealsService.getSuggestionsBasedOnPantry(familyId);
  }
);

// Preferences Thunks
export const fetchFamilyMealPreferences = createAsyncThunk(
  'meals/fetchFamilyMealPreferences',
  async (familyId: string) => {
    return await MealsService.getFamilyMealPreferences(familyId);
  }
);

export const updateFamilyMealPreferences = createAsyncThunk(
  'meals/updateFamilyMealPreferences',
  async ({ familyId, preferences }: { familyId: string; preferences: Partial<FamilyMealPreferences> }) => {
    return await MealsService.updateFamilyMealPreferences(familyId, preferences);
  }
);

// Analytics Thunks
export const fetchNutritionAnalysis = createAsyncThunk(
  'meals/fetchNutritionAnalysis',
  async ({ familyId, startDate, endDate }: { familyId: string; startDate: Date; endDate: Date }) => {
    return await MealsService.getNutritionAnalysis(familyId, startDate, endDate);
  }
);

export const fetchMealPlanningStats = createAsyncThunk(
  'meals/fetchMealPlanningStats',
  async ({ familyId, period }: { familyId: string; period: 'week' | 'month' | 'year' }) => {
    return await MealsService.getMealPlanningStats(familyId, period);
  }
);

// Import Thunks
export const importRecipeFromUrl = createAsyncThunk(
  'meals/importRecipeFromUrl',
  async (url: string) => {
    return await MealsService.importRecipeFromUrl(url);
  }
);

const mealsSlice = createSlice({
  name: 'meals',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setRecipeFilters: (state, action: PayloadAction<RecipeFilters>) => {
      state.recipeFilters = action.payload;
    },
    clearRecipeFilters: (state) => {
      state.recipeFilters = {};
    },
    setCurrentMealPlan: (state, action: PayloadAction<MealPlan | null>) => {
      state.currentMealPlan = action.payload;
    },
    // New meal management actions
    addMealToPlan: (state, action: PayloadAction<{ mealPlanId: string; meal: PlannedMeal }>) => {
      const { mealPlanId, meal } = action.payload;
      const planIndex = state.mealPlans.findIndex(plan => plan.id === mealPlanId);

      if (planIndex !== -1) {
        state.mealPlans[planIndex].meals.push(meal);
      }

      if (state.currentMealPlan?.id === mealPlanId) {
        state.currentMealPlan.meals.push(meal);
      }
    },
    removeMealFromPlan: (state, action: PayloadAction<{ mealPlanId: string; mealId: string }>) => {
      const { mealPlanId, mealId } = action.payload;
      const planIndex = state.mealPlans.findIndex(plan => plan.id === mealPlanId);

      if (planIndex !== -1) {
        state.mealPlans[planIndex].meals = state.mealPlans[planIndex].meals.filter(
          meal => meal.id !== mealId
        );
      }

      if (state.currentMealPlan?.id === mealPlanId) {
        state.currentMealPlan.meals = state.currentMealPlan.meals.filter(
          meal => meal.id !== mealId
        );
      }
    },
    updateMealInPlan: (state, action: PayloadAction<{ mealPlanId: string; mealId: string; updates: Partial<PlannedMeal> }>) => {
      const { mealPlanId, mealId, updates } = action.payload;
      const planIndex = state.mealPlans.findIndex(plan => plan.id === mealPlanId);

      if (planIndex !== -1) {
        const mealIndex = state.mealPlans[planIndex].meals.findIndex(meal => meal.id === mealId);
        if (mealIndex !== -1) {
          state.mealPlans[planIndex].meals[mealIndex] = {
            ...state.mealPlans[planIndex].meals[mealIndex],
            ...updates,
          };
        }
      }

      if (state.currentMealPlan?.id === mealPlanId) {
        const mealIndex = state.currentMealPlan.meals.findIndex(meal => meal.id === mealId);
        if (mealIndex !== -1) {
          state.currentMealPlan.meals[mealIndex] = {
            ...state.currentMealPlan.meals[mealIndex],
            ...updates,
          };
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Recipes
    builder
      .addCase(fetchRecipes.pending, (state) => {
        state.loading.recipes = true;
        state.error = null;
      })
      .addCase(fetchRecipes.fulfilled, (state, action) => {
        state.loading.recipes = false;
        state.recipes = action.payload;
      })
      .addCase(fetchRecipes.rejected, (state, action) => {
        state.loading.recipes = false;
        state.error = action.error.message || 'Failed to fetch recipes';
      })
      .addCase(createRecipe.fulfilled, (state, action) => {
        state.recipes.push(action.payload);
      })
      .addCase(updateRecipe.fulfilled, (state, action) => {
        const index = state.recipes.findIndex(recipe => recipe.id === action.payload.id);
        if (index !== -1) {
          state.recipes[index] = action.payload;
        }
      })
      .addCase(deleteRecipe.fulfilled, (state, action) => {
        state.recipes = state.recipes.filter(recipe => recipe.id !== action.payload);
        state.favoriteRecipes = state.favoriteRecipes.filter(recipe => recipe.id !== action.payload);
      })
      .addCase(toggleRecipeFavorite.fulfilled, (state, action) => {
        const recipe = action.payload;
        const recipeIndex = state.recipes.findIndex(r => r.id === recipe.id);
        if (recipeIndex !== -1) {
          state.recipes[recipeIndex] = recipe;
        }
        
        if (recipe.isFavorite) {
          const favoriteIndex = state.favoriteRecipes.findIndex(r => r.id === recipe.id);
          if (favoriteIndex === -1) {
            state.favoriteRecipes.push(recipe);
          }
        } else {
          state.favoriteRecipes = state.favoriteRecipes.filter(r => r.id !== recipe.id);
        }
      })
      .addCase(fetchFavoriteRecipes.fulfilled, (state, action) => {
        state.favoriteRecipes = action.payload;
      })
      .addCase(searchRecipes.fulfilled, (state, action) => {
        state.recipes = action.payload;
      });

    // Meal Plans
    builder
      .addCase(fetchMealPlans.pending, (state) => {
        state.loading.mealPlans = true;
        state.error = null;
      })
      .addCase(fetchMealPlans.fulfilled, (state, action) => {
        state.loading.mealPlans = false;
        state.mealPlans = action.payload;
      })
      .addCase(fetchMealPlans.rejected, (state, action) => {
        state.loading.mealPlans = false;
        state.error = action.error.message || 'Failed to fetch meal plans';
      })
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        state.currentMealPlan = action.payload;
      })
      .addCase(createMealPlan.fulfilled, (state, action) => {
        state.mealPlans.push(action.payload);
        state.currentMealPlan = action.payload;
      })
      .addCase(updateMealPlan.fulfilled, (state, action) => {
        const index = state.mealPlans.findIndex(plan => plan.id === action.payload.id);
        if (index !== -1) {
          state.mealPlans[index] = action.payload;
        }
        if (state.currentMealPlan?.id === action.payload.id) {
          state.currentMealPlan = action.payload;
        }
      })
      .addCase(deleteMealPlan.fulfilled, (state, action) => {
        state.mealPlans = state.mealPlans.filter(plan => plan.id !== action.payload);
        if (state.currentMealPlan?.id === action.payload) {
          state.currentMealPlan = null;
        }
      })
      .addCase(generateMealPlan.fulfilled, (state, action) => {
        state.mealPlans.push(action.payload);
        state.currentMealPlan = action.payload;
      });

    // Shopping List
    builder
      .addCase(fetchShoppingList.pending, (state) => {
        state.loading.shoppingList = true;
        state.error = null;
      })
      .addCase(fetchShoppingList.fulfilled, (state, action) => {
        state.loading.shoppingList = false;
        state.shoppingList = action.payload;
      })
      .addCase(fetchShoppingList.rejected, (state, action) => {
        state.loading.shoppingList = false;
        state.error = action.error.message || 'Failed to fetch shopping list';
      })
      .addCase(updateShoppingListItem.fulfilled, (state, action) => {
        const index = state.shoppingList.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.shoppingList[index] = action.payload;
        }
      })
      .addCase(addToShoppingList.fulfilled, (state, action) => {
        state.shoppingList.push(...action.payload);
      })
      .addCase(removeFromShoppingList.fulfilled, (state, action) => {
        state.shoppingList = state.shoppingList.filter(item => item.id !== action.payload);
      });

    // Pantry
    builder
      .addCase(fetchPantryItems.pending, (state) => {
        state.loading.pantry = true;
        state.error = null;
      })
      .addCase(fetchPantryItems.fulfilled, (state, action) => {
        state.loading.pantry = false;
        state.pantryItems = action.payload;
      })
      .addCase(fetchPantryItems.rejected, (state, action) => {
        state.loading.pantry = false;
        state.error = action.error.message || 'Failed to fetch pantry items';
      })
      .addCase(createPantryItem.fulfilled, (state, action) => {
        state.pantryItems.push(action.payload);
      })
      .addCase(updatePantryItem.fulfilled, (state, action) => {
        const index = state.pantryItems.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.pantryItems[index] = action.payload;
        }
      })
      .addCase(deletePantryItem.fulfilled, (state, action) => {
        state.pantryItems = state.pantryItems.filter(item => item.id !== action.payload);
      })
      .addCase(fetchLowStockItems.fulfilled, (state, action) => {
        state.lowStockItems = action.payload;
      })
      .addCase(fetchExpiringItems.fulfilled, (state, action) => {
        state.expiringItems = action.payload;
      });

    // Suggestions
    builder
      .addCase(fetchMealSuggestions.pending, (state) => {
        state.loading.suggestions = true;
        state.error = null;
      })
      .addCase(fetchMealSuggestions.fulfilled, (state, action) => {
        state.loading.suggestions = false;
        state.mealSuggestions = action.payload;
      })
      .addCase(fetchMealSuggestions.rejected, (state, action) => {
        state.loading.suggestions = false;
        state.error = action.error.message || 'Failed to fetch meal suggestions';
      })
      .addCase(fetchPantryBasedSuggestions.fulfilled, (state, action) => {
        state.mealSuggestions = action.payload;
      });

    // Preferences
    builder
      .addCase(fetchFamilyMealPreferences.pending, (state) => {
        state.loading.preferences = true;
        state.error = null;
      })
      .addCase(fetchFamilyMealPreferences.fulfilled, (state, action) => {
        state.loading.preferences = false;
        state.familyPreferences = action.payload;
      })
      .addCase(fetchFamilyMealPreferences.rejected, (state, action) => {
        state.loading.preferences = false;
        state.error = action.error.message || 'Failed to fetch family meal preferences';
      })
      .addCase(updateFamilyMealPreferences.fulfilled, (state, action) => {
        state.familyPreferences = action.payload;
      });

    // Analytics
    builder
      .addCase(fetchNutritionAnalysis.pending, (state) => {
        state.loading.analytics = true;
        state.error = null;
      })
      .addCase(fetchNutritionAnalysis.fulfilled, (state, action) => {
        state.loading.analytics = false;
        state.nutritionAnalysis = action.payload;
      })
      .addCase(fetchNutritionAnalysis.rejected, (state, action) => {
        state.loading.analytics = false;
        state.error = action.error.message || 'Failed to fetch nutrition analysis';
      })
      .addCase(fetchMealPlanningStats.fulfilled, (state, action) => {
        state.mealPlanningStats = action.payload;
      });

    // Import
    builder
      .addCase(importRecipeFromUrl.fulfilled, (state, action) => {
        state.recipes.push(action.payload);
      });
  },
});

export const {
  clearError,
  setError,
  setSearchQuery,
  setRecipeFilters,
  clearRecipeFilters,
  setCurrentMealPlan,
  addMealToPlan,
  removeMealFromPlan,
  updateMealInPlan,
} = mealsSlice.actions;

export default mealsSlice.reducer;