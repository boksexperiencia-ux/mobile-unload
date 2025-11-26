/**
 * Migration v002: Add Meal Preferences
 *
 * Adds meal planning preferences and dietary restrictions
 * to the user profile.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Migration } from './migrationManager';

const KEYS = {
  FAMILY_DATA: '@nestquest:family_data',
  MEAL_PREFERENCES: '@nestquest:meal_preferences',
};

export const migration002: Migration = {
  version: 2,
  name: 'add_meal_preferences',
  description: 'Add meal planning preferences and dietary restrictions',

  up: async () => {
    // Check for existing family data
    const familyDataStr = await AsyncStorage.getItem(KEYS.FAMILY_DATA);

    if (familyDataStr) {
      const familyData = JSON.parse(familyDataStr);

      // Add meal preferences to each family member
      if (familyData.members) {
        familyData.members = familyData.members.map((member: any) => ({
          ...member,
          mealPreferences: member.mealPreferences || {
            dietaryRestrictions: [],
            allergies: [],
            dislikedFoods: [],
            favoriteCuisines: [],
            cookingSkillLevel: 'intermediate',
          },
        }));
      }

      await AsyncStorage.setItem(KEYS.FAMILY_DATA, JSON.stringify(familyData));
    }

    // Initialize meal preferences at family level
    const existingMealPrefs = await AsyncStorage.getItem(KEYS.MEAL_PREFERENCES);
    if (!existingMealPrefs) {
      const defaultMealPreferences = {
        householdSize: 4,
        defaultServings: 4,
        weeklyBudget: null,
        preferredCuisines: [],
        cookingTimePreference: 'moderate', // quick, moderate, elaborate
        mealPlanningEnabled: true,
        autopilotEnabled: false,
        groceryListAutoGenerate: true,
        pantryTrackingEnabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 2,
      };
      await AsyncStorage.setItem(KEYS.MEAL_PREFERENCES, JSON.stringify(defaultMealPreferences));
    }

    console.log('Migration v002: Meal preferences added');
  },

  down: async () => {
    // Rollback: Remove meal preferences
    await AsyncStorage.removeItem(KEYS.MEAL_PREFERENCES);

    // Remove meal preferences from family members
    const familyDataStr = await AsyncStorage.getItem(KEYS.FAMILY_DATA);
    if (familyDataStr) {
      const familyData = JSON.parse(familyDataStr);
      if (familyData.members) {
        familyData.members = familyData.members.map((member: any) => {
          const { mealPreferences, ...rest } = member;
          return rest;
        });
      }
      await AsyncStorage.setItem(KEYS.FAMILY_DATA, JSON.stringify(familyData));
    }

    console.log('Migration v002: Rolled back meal preferences');
  },
};

export default migration002;
