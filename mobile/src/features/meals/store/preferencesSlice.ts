import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFERENCES_STORAGE_KEY = '@meal_preferences';

export interface MealPreferences {
  // Dietary Preferences
  dietaryRestrictions: {
    vegetarian: boolean;
    vegan: boolean;
    pescatarian: boolean;
    keto: boolean;
    paleo: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
    nutFree: boolean;
    lowCarb: boolean;
    halal: boolean;
    kosher: boolean;
  };

  // Allergies & Intolerances
  allergies: string[];

  // Household Settings
  householdSize: number;
  defaultServings: number;

  // Meal Planning Settings
  defaultPlanDuration: number; // days
  preferredCuisines: string[];
  excludedIngredients: string[];
  cookingSkillLevel: 'beginner' | 'intermediate' | 'advanced';
  maxPrepTime: number; // minutes

  // Budget Settings
  weeklyBudget: number;
  priceAlertThreshold: number;
  preferBudgetFriendly: boolean;

  // Meal Preferences
  mealTypes: {
    includeBreakfast: boolean;
    includeLunch: boolean;
    includeDinner: boolean;
    includeSnacks: boolean;
  };

  // Shopping Preferences
  preferredStores: string[];
  shoppingDay: number; // 0 = Sunday, 6 = Saturday

  // AI Generation Preferences
  varietyPreference: 'low' | 'medium' | 'high';
  leftoverOptimization: boolean;
  seasonalPreference: boolean;
  includeNewRecipes: boolean;
}

const initialState: MealPreferences = {
  dietaryRestrictions: {
    vegetarian: false,
    vegan: false,
    pescatarian: false,
    keto: false,
    paleo: false,
    glutenFree: false,
    dairyFree: false,
    nutFree: false,
    lowCarb: false,
    halal: false,
    kosher: false,
  },
  allergies: [],
  householdSize: 4,
  defaultServings: 4,
  defaultPlanDuration: 7,
  preferredCuisines: [],
  excludedIngredients: [],
  cookingSkillLevel: 'intermediate',
  maxPrepTime: 60,
  weeklyBudget: 200,
  priceAlertThreshold: 250,
  preferBudgetFriendly: false,
  mealTypes: {
    includeBreakfast: true,
    includeLunch: true,
    includeDinner: true,
    includeSnacks: false,
  },
  preferredStores: [],
  shoppingDay: 0,
  varietyPreference: 'medium',
  leftoverOptimization: true,
  seasonalPreference: true,
  includeNewRecipes: true,
};

const preferencesSlice = createSlice({
  name: 'mealPreferences',
  initialState,
  reducers: {
    setDietaryRestriction: (
      state,
      action: PayloadAction<{ key: keyof typeof initialState.dietaryRestrictions; value: boolean }>
    ) => {
      state.dietaryRestrictions[action.payload.key] = action.payload.value;
    },

    toggleDietaryRestriction: (
      state,
      action: PayloadAction<keyof typeof initialState.dietaryRestrictions>
    ) => {
      state.dietaryRestrictions[action.payload] = !state.dietaryRestrictions[action.payload];
    },

    setAllergies: (state, action: PayloadAction<string[]>) => {
      state.allergies = action.payload;
    },

    addAllergy: (state, action: PayloadAction<string>) => {
      if (!state.allergies.includes(action.payload)) {
        state.allergies.push(action.payload);
      }
    },

    removeAllergy: (state, action: PayloadAction<string>) => {
      state.allergies = state.allergies.filter(a => a !== action.payload);
    },

    setHouseholdSize: (state, action: PayloadAction<number>) => {
      state.householdSize = action.payload;
    },

    setDefaultServings: (state, action: PayloadAction<number>) => {
      state.defaultServings = action.payload;
    },

    setDefaultPlanDuration: (state, action: PayloadAction<number>) => {
      state.defaultPlanDuration = action.payload;
    },

    setPreferredCuisines: (state, action: PayloadAction<string[]>) => {
      state.preferredCuisines = action.payload;
    },

    toggleCuisine: (state, action: PayloadAction<string>) => {
      const index = state.preferredCuisines.indexOf(action.payload);
      if (index === -1) {
        state.preferredCuisines.push(action.payload);
      } else {
        state.preferredCuisines.splice(index, 1);
      }
    },

    setExcludedIngredients: (state, action: PayloadAction<string[]>) => {
      state.excludedIngredients = action.payload;
    },

    setCookingSkillLevel: (
      state,
      action: PayloadAction<'beginner' | 'intermediate' | 'advanced'>
    ) => {
      state.cookingSkillLevel = action.payload;
    },

    setMaxPrepTime: (state, action: PayloadAction<number>) => {
      state.maxPrepTime = action.payload;
    },

    setWeeklyBudget: (state, action: PayloadAction<number>) => {
      state.weeklyBudget = action.payload;
    },

    setPriceAlertThreshold: (state, action: PayloadAction<number>) => {
      state.priceAlertThreshold = action.payload;
    },

    setPreferBudgetFriendly: (state, action: PayloadAction<boolean>) => {
      state.preferBudgetFriendly = action.payload;
    },

    setMealType: (
      state,
      action: PayloadAction<{ type: keyof typeof initialState.mealTypes; value: boolean }>
    ) => {
      state.mealTypes[action.payload.type] = action.payload.value;
    },

    setPreferredStores: (state, action: PayloadAction<string[]>) => {
      state.preferredStores = action.payload;
    },

    setShoppingDay: (state, action: PayloadAction<number>) => {
      state.shoppingDay = action.payload;
    },

    setVarietyPreference: (state, action: PayloadAction<'low' | 'medium' | 'high'>) => {
      state.varietyPreference = action.payload;
    },

    setLeftoverOptimization: (state, action: PayloadAction<boolean>) => {
      state.leftoverOptimization = action.payload;
    },

    setSeasonalPreference: (state, action: PayloadAction<boolean>) => {
      state.seasonalPreference = action.payload;
    },

    setIncludeNewRecipes: (state, action: PayloadAction<boolean>) => {
      state.includeNewRecipes = action.payload;
    },

    setAllPreferences: (state, action: PayloadAction<MealPreferences>) => {
      return action.payload;
    },

    resetPreferences: () => initialState,
  },
});

export const {
  setDietaryRestriction,
  toggleDietaryRestriction,
  setAllergies,
  addAllergy,
  removeAllergy,
  setHouseholdSize,
  setDefaultServings,
  setDefaultPlanDuration,
  setPreferredCuisines,
  toggleCuisine,
  setExcludedIngredients,
  setCookingSkillLevel,
  setMaxPrepTime,
  setWeeklyBudget,
  setPriceAlertThreshold,
  setPreferBudgetFriendly,
  setMealType,
  setPreferredStores,
  setShoppingDay,
  setVarietyPreference,
  setLeftoverOptimization,
  setSeasonalPreference,
  setIncludeNewRecipes,
  setAllPreferences,
  resetPreferences,
} = preferencesSlice.actions;

// Selectors
export const selectMealPreferences = (state: any) => state.mealPreferences;
export const selectDietaryRestrictions = (state: any) => state.mealPreferences.dietaryRestrictions;
export const selectAllergies = (state: any) => state.mealPreferences.allergies;
export const selectHouseholdSettings = (state: any) => ({
  householdSize: state.mealPreferences.householdSize,
  defaultServings: state.mealPreferences.defaultServings,
});
export const selectBudgetSettings = (state: any) => ({
  weeklyBudget: state.mealPreferences.weeklyBudget,
  priceAlertThreshold: state.mealPreferences.priceAlertThreshold,
  preferBudgetFriendly: state.mealPreferences.preferBudgetFriendly,
});

// Async actions for persistence
export const savePreferencesToStorage = async (preferences: MealPreferences) => {
  try {
    await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Failed to save meal preferences:', error);
  }
};

export const loadPreferencesFromStorage = async (): Promise<MealPreferences | null> => {
  try {
    const stored = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to load meal preferences:', error);
    return null;
  }
};

export default preferencesSlice.reducer;