import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, {
  fetchRotationPresets,
  createRotationPreset,
  updateRotationPreset,
  deleteRotationPreset,
  applyRotationPreset,
  duplicateRotationPreset,
  addRotationPreset,
  updateRotationPresetLocal,
  removeRotationPreset,
} from '../mealsSlice';
import {
  MealRotationPreset,
  CreateMealRotationPresetRequest,
  ApplyMealRotationRequest,
  MealRotationDay,
  MealRotationMeal,
  DEFAULT_ROTATION_PRESETS
} from '../../types/meals';

describe('mealsSlice - Rotation Presets', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        meals: mealsReducer,
      },
    });
  });

  describe('Initial State - Rotation Presets', () => {
    it('should have default rotation presets initialized', () => {
      const state = store.getState().meals;

      expect(state.rotationPresets).toBeDefined();
      expect(state.rotationPresets.length).toBeGreaterThan(0);

      // Check for specific default presets
      const presetNames = state.rotationPresets.map(p => p.name);
      expect(presetNames).toContain('Taco Tuesday');
      expect(presetNames).toContain('Pizza Friday');
      expect(presetNames).toContain('Meatless Monday');
      expect(presetNames).toContain('Sunday Brunch');
      expect(presetNames).toContain('Soup & Salad Wednesday');
    });

    it('should have all default presets properly configured', () => {
      const state = store.getState().meals;
      const tacoTuesday = state.rotationPresets.find(p => p.name === 'Taco Tuesday');

      expect(tacoTuesday).toBeDefined();
      expect(tacoTuesday?.rotationType).toBe('weekly');
      expect(tacoTuesday?.rotationDays).toHaveLength(1);
      expect(tacoTuesday?.rotationDays[0].dayOfWeek).toBe(2); // Tuesday
      expect(tacoTuesday?.tags).toContain('mexican');
      expect(tacoTuesday?.tags).toContain('family-favorite');
    });

    it('should verify all default templates exist', () => {
      const state = store.getState().meals;

      expect(DEFAULT_ROTATION_PRESETS.length).toBe(5);

      DEFAULT_ROTATION_PRESETS.forEach((defaultPreset) => {
        const foundPreset = state.rotationPresets.find(p => p.name === defaultPreset.name);
        expect(foundPreset).toBeDefined();
        expect(foundPreset?.description).toBe(defaultPreset.description);
        expect(foundPreset?.rotationType).toBe(defaultPreset.rotationType);
      });
    });
  });

  describe('Synchronous Actions - Rotation Presets', () => {
    it('should add a rotation preset', () => {
      const newPreset: MealRotationPreset = {
        id: 'custom-1',
        name: 'Custom Preset',
        description: 'A custom rotation preset',
        familyId: 'family1',
        isShared: false,
        rotationType: 'weekly',
        rotationDays: [
          {
            dayOfWeek: 4, // Thursday
            meals: [
              {
                mealType: 'dinner',
                customMeal: 'Pasta Night',
                servings: 4,
              }
            ]
          }
        ],
        tags: ['italian', 'pasta'],
        createdBy: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
      };

      const initialCount = store.getState().meals.rotationPresets.length;
      store.dispatch(addRotationPreset(newPreset));

      const state = store.getState().meals;
      expect(state.rotationPresets).toHaveLength(initialCount + 1);
      expect(state.rotationPresets).toContainEqual(newPreset);
    });

    it('should update a rotation preset', () => {
      const newPreset: MealRotationPreset = {
        id: 'preset-to-update',
        name: 'Original Name',
        description: 'Original description',
        familyId: 'family1',
        isShared: false,
        rotationType: 'weekly',
        rotationDays: [],
        tags: [],
        createdBy: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
      };

      store.dispatch(addRotationPreset(newPreset));

      const updates = {
        name: 'Updated Name',
        description: 'Updated description',
        tags: ['updated', 'tags'],
      };

      store.dispatch(updateRotationPresetLocal({ id: 'preset-to-update', updates }));

      const state = store.getState().meals;
      const updatedPreset = state.rotationPresets.find(p => p.id === 'preset-to-update');

      expect(updatedPreset?.name).toBe('Updated Name');
      expect(updatedPreset?.description).toBe('Updated description');
      expect(updatedPreset?.tags).toEqual(['updated', 'tags']);
      expect(updatedPreset?.familyId).toBe('family1'); // Unchanged
    });

    it('should remove a rotation preset', () => {
      const presetToRemove: MealRotationPreset = {
        id: 'preset-to-remove',
        name: 'To Remove',
        description: 'Will be removed',
        familyId: 'family1',
        isShared: false,
        rotationType: 'weekly',
        rotationDays: [],
        tags: [],
        createdBy: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
      };

      store.dispatch(addRotationPreset(presetToRemove));

      const beforeRemoval = store.getState().meals.rotationPresets.length;
      store.dispatch(removeRotationPreset('preset-to-remove'));

      const state = store.getState().meals;
      expect(state.rotationPresets).toHaveLength(beforeRemoval - 1);
      expect(state.rotationPresets.find(p => p.id === 'preset-to-remove')).toBeUndefined();
    });
  });

  describe('Async Actions - Create Rotation Preset', () => {
    it('should create a new rotation preset', async () => {
      const request: CreateMealRotationPresetRequest = {
        name: 'Thursday Grill Night',
        description: 'Weekly grilling on Thursday',
        familyId: 'family1',
        rotationType: 'weekly',
        rotationDays: [
          {
            dayOfWeek: 4,
            meals: [
              {
                mealType: 'dinner',
                customMeal: 'BBQ Grill Night',
                servings: 4,
                notes: 'Burgers, hot dogs, or chicken',
              }
            ]
          }
        ],
        tags: ['bbq', 'outdoor', 'summer'],
      };

      const result = await store.dispatch(createRotationPreset(request));

      expect(result.type).toBe('meals/createRotationPreset/fulfilled');

      const createdPreset = result.payload as MealRotationPreset;
      expect(createdPreset.id).toBeDefined();
      expect(createdPreset.name).toBe('Thursday Grill Night');
      expect(createdPreset.rotationType).toBe('weekly');
      expect(createdPreset.tags).toEqual(['bbq', 'outdoor', 'summer']);
      expect(createdPreset.createdAt).toBeDefined();
      expect(createdPreset.updatedAt).toBeDefined();
      expect(createdPreset.usageCount).toBe(0);

      const state = store.getState().meals;
      expect(state.rotationPresets).toContainEqual(createdPreset);
    });

    it('should create a biweekly rotation preset', async () => {
      const request: CreateMealRotationPresetRequest = {
        name: 'Biweekly Meal Prep',
        description: 'Two-week rotation plan',
        familyId: 'family1',
        rotationType: 'biweekly',
        rotationDays: [
          {
            dayOfWeek: 0, // Sunday week 1
            meals: [
              {
                mealType: 'dinner',
                customMeal: 'Roast Chicken',
                servings: 4,
              }
            ]
          },
          {
            dayOfWeek: 0, // Sunday week 2
            dayIndex: 7, // Second Sunday
            meals: [
              {
                mealType: 'dinner',
                customMeal: 'Pot Roast',
                servings: 4,
              }
            ]
          }
        ],
        tags: ['meal-prep', 'biweekly'],
      };

      const result = await store.dispatch(createRotationPreset(request));

      expect(result.type).toBe('meals/createRotationPreset/fulfilled');

      const createdPreset = result.payload as MealRotationPreset;
      expect(createdPreset.rotationType).toBe('biweekly');
      expect(createdPreset.rotationDays).toHaveLength(2);
    });

    it('should create a monthly rotation preset', async () => {
      const request: CreateMealRotationPresetRequest = {
        name: 'Monthly Special Dinner',
        description: 'Special dinner on the 15th of each month',
        familyId: 'family1',
        rotationType: 'monthly',
        rotationDays: [
          {
            dayOfMonth: 15,
            meals: [
              {
                mealType: 'dinner',
                customMeal: 'Special Monthly Feast',
                servings: 6,
                notes: 'Invite extended family',
              }
            ]
          }
        ],
        tags: ['special-occasion', 'monthly'],
      };

      const result = await store.dispatch(createRotationPreset(request));

      const createdPreset = result.payload as MealRotationPreset;
      expect(createdPreset.rotationType).toBe('monthly');
      expect(createdPreset.rotationDays[0].dayOfMonth).toBe(15);
    });
  });

  describe('Async Actions - Update Rotation Preset', () => {
    it('should update an existing rotation preset', async () => {
      // First create a preset
      const createRequest: CreateMealRotationPresetRequest = {
        name: 'Original Preset',
        description: 'Original description',
        familyId: 'family1',
        rotationType: 'weekly',
        rotationDays: [],
        tags: ['original'],
      };

      const createResult = await store.dispatch(createRotationPreset(createRequest));
      const createdPreset = createResult.payload as MealRotationPreset;

      // Wait 1ms to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 1));

      // Now update it
      const updates: Partial<MealRotationPreset> = {
        name: 'Updated Preset',
        description: 'Updated description',
        tags: ['updated', 'modified'],
        rotationDays: [
          {
            dayOfWeek: 1,
            meals: [
              {
                mealType: 'lunch',
                customMeal: 'Monday Lunch Special',
                servings: 2,
              }
            ]
          }
        ],
      };

      const updateResult = await store.dispatch(
        updateRotationPreset({ id: createdPreset.id, updates })
      );

      expect(updateResult.type).toBe('meals/updateRotationPreset/fulfilled');

      const state = store.getState().meals;
      const updatedPreset = state.rotationPresets.find(p => p.id === createdPreset.id);

      expect(updatedPreset?.name).toBe('Updated Preset');
      expect(updatedPreset?.description).toBe('Updated description');
      expect(updatedPreset?.tags).toEqual(['updated', 'modified']);
      expect(updatedPreset?.rotationDays).toHaveLength(1);
      expect(updatedPreset?.updatedAt).not.toBe(createdPreset.updatedAt);
    });
  });

  describe('Async Actions - Delete Rotation Preset', () => {
    it('should delete a rotation preset', async () => {
      // Create a preset to delete
      const createRequest: CreateMealRotationPresetRequest = {
        name: 'To Be Deleted',
        description: 'This will be deleted',
        familyId: 'family1',
        rotationType: 'weekly',
        rotationDays: [],
      };

      const createResult = await store.dispatch(createRotationPreset(createRequest));
      const createdPreset = createResult.payload as MealRotationPreset;

      const beforeDelete = store.getState().meals.rotationPresets.length;

      // Delete the preset
      const deleteResult = await store.dispatch(deleteRotationPreset(createdPreset.id));

      expect(deleteResult.type).toBe('meals/deleteRotationPreset/fulfilled');
      expect(deleteResult.payload).toBe(createdPreset.id);

      const state = store.getState().meals;
      expect(state.rotationPresets).toHaveLength(beforeDelete - 1);
      expect(state.rotationPresets.find(p => p.id === createdPreset.id)).toBeUndefined();
    });
  });

  describe('Async Actions - Apply Rotation Preset', () => {
    beforeEach(() => {
      // Ensure we have a meal plan to apply presets to
      const mockMealPlan = {
        id: 'test-meal-plan',
        familyId: 'family1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        meals: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // We need to set the current meal plan
      store.dispatch({
        type: 'meals/setCurrentMealPlan',
        payload: mockMealPlan,
      });
    });

    it('should apply a weekly rotation preset to meal plan', async () => {
      const tacoTuesdayPreset = store.getState().meals.rotationPresets.find(
        p => p.name === 'Taco Tuesday'
      );

      expect(tacoTuesdayPreset).toBeDefined();

      const applyRequest: ApplyMealRotationRequest = {
        presetId: tacoTuesdayPreset!.id,
        mealPlanId: 'test-meal-plan',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await store.dispatch(applyRotationPreset(applyRequest));

      expect(result.type).toBe('meals/applyRotationPreset/fulfilled');

      const state = store.getState().meals;

      // Check that meals were added for each Tuesday in January 2024
      // January 2024 has Tuesdays on: 2, 9, 16, 23, 30
      const tuesdayMeals = state.currentMealPlan?.meals.filter(meal => {
        const mealDate = new Date(meal.date);
        return mealDate.getDay() === 2; // Tuesday
      });

      expect(tuesdayMeals?.length).toBeGreaterThan(0);

      tuesdayMeals?.forEach(meal => {
        expect(meal.rotationPresetId).toBe(tacoTuesdayPreset!.id);
        expect(meal.customMeal || meal.recipeName).toContain('Taco');
      });

      // Verify usage count was incremented
      const updatedPreset = state.rotationPresets.find(p => p.id === tacoTuesdayPreset!.id);
      expect(updatedPreset?.usageCount).toBe((tacoTuesdayPreset?.usageCount || 0) + 1);
    });

    it('should apply multiple weekly presets to meal plan', async () => {
      const tacoTuesday = store.getState().meals.rotationPresets.find(
        p => p.name === 'Taco Tuesday'
      );
      const pizzaFriday = store.getState().meals.rotationPresets.find(
        p => p.name === 'Pizza Friday'
      );

      // Apply Taco Tuesday
      await store.dispatch(applyRotationPreset({
        presetId: tacoTuesday!.id,
        mealPlanId: 'test-meal-plan',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      }));

      // Apply Pizza Friday
      await store.dispatch(applyRotationPreset({
        presetId: pizzaFriday!.id,
        mealPlanId: 'test-meal-plan',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      }));

      const state = store.getState().meals;

      // Check for Tuesday meals
      const tuesdayMeals = state.currentMealPlan?.meals.filter(meal => {
        const mealDate = new Date(meal.date);
        return mealDate.getDay() === 2;
      });

      // Check for Friday meals
      const fridayMeals = state.currentMealPlan?.meals.filter(meal => {
        const mealDate = new Date(meal.date);
        return mealDate.getDay() === 5;
      });

      expect(tuesdayMeals?.length).toBeGreaterThan(0);
      expect(fridayMeals?.length).toBeGreaterThan(0);

      // Verify both presets were applied
      tuesdayMeals?.forEach(meal => {
        expect(meal.rotationPresetId).toBe(tacoTuesday!.id);
      });

      fridayMeals?.forEach(meal => {
        expect(meal.rotationPresetId).toBe(pizzaFriday!.id);
      });
    });

    it('should skip specified dates when applying rotation', async () => {
      const sundayBrunch = store.getState().meals.rotationPresets.find(
        p => p.name === 'Sunday Brunch'
      );

      const applyRequest: ApplyMealRotationRequest = {
        presetId: sundayBrunch!.id,
        mealPlanId: 'test-meal-plan',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        skipDates: ['2024-01-14'], // Skip second Sunday
      };

      await store.dispatch(applyRotationPreset(applyRequest));

      const state = store.getState().meals;

      // Check that January 14, 2024 (Sunday) was skipped
      const jan14Meals = state.currentMealPlan?.meals.filter(
        meal => meal.date.startsWith('2024-01-14')
      );

      expect(jan14Meals?.filter(m => m.rotationPresetId === sundayBrunch!.id)).toHaveLength(0);
    });
  });

  describe('Async Actions - Duplicate Rotation Preset', () => {
    it('should duplicate an existing rotation preset', async () => {
      const originalPreset = store.getState().meals.rotationPresets.find(
        p => p.name === 'Taco Tuesday'
      );

      expect(originalPreset).toBeDefined();

      const result = await store.dispatch(duplicateRotationPreset({
        presetId: originalPreset!.id,
        name: `${originalPreset!.name} (Copy)`
      }));

      expect(result.type).toBe('meals/duplicateRotationPreset/fulfilled');

      const duplicatedPreset = result.payload as MealRotationPreset;

      expect(duplicatedPreset.id).not.toBe(originalPreset!.id);
      expect(duplicatedPreset.name).toBe(`${originalPreset!.name} (Copy)`);
      expect(duplicatedPreset.description).toBe(originalPreset!.description);
      expect(duplicatedPreset.rotationType).toBe(originalPreset!.rotationType);
      expect(duplicatedPreset.rotationDays).toEqual(originalPreset!.rotationDays);
      expect(duplicatedPreset.tags).toEqual(originalPreset!.tags);
      expect(duplicatedPreset.usageCount).toBe(0); // Reset usage count

      const state = store.getState().meals;
      expect(state.rotationPresets).toContainEqual(duplicatedPreset);
    });

    it('should handle duplicating non-existent preset', async () => {
      const result = await store.dispatch(duplicateRotationPreset('non-existent-id'));

      expect(result.type).toBe('meals/duplicateRotationPreset/rejected');
      expect(result.error.message).toBe('Original preset not found');
    });
  });

  describe('Offline Functionality', () => {
    it('should persist rotation presets for offline access', () => {
      const newPreset: MealRotationPreset = {
        id: 'offline-preset',
        name: 'Offline Preset',
        description: 'Works offline',
        familyId: 'family1',
        isShared: false,
        rotationType: 'weekly',
        rotationDays: [],
        tags: ['offline'],
        createdBy: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
      };

      store.dispatch(addRotationPreset(newPreset));

      // Simulate Redux Persist - presets should be in persisted state
      const state = store.getState().meals;
      expect(state.rotationPresets).toContainEqual(newPreset);

      // In real app, Redux Persist would handle this
      // Here we just verify the data is in state and would be persisted
      expect(state.rotationPresets.find(p => p.id === 'offline-preset')).toBeDefined();
    });

    it('should allow CRUD operations on presets while offline', () => {
      // All CRUD operations should work with local state
      const preset: MealRotationPreset = {
        id: 'offline-crud',
        name: 'Offline CRUD Test',
        description: 'Testing offline CRUD',
        familyId: 'family1',
        isShared: false,
        rotationType: 'custom',
        rotationDays: [],
        tags: [],
        createdBy: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
      };

      // Create
      store.dispatch(addRotationPreset(preset));
      expect(store.getState().meals.rotationPresets).toContainEqual(preset);

      // Update
      store.dispatch(updateRotationPresetLocal({
        id: 'offline-crud',
        updates: { name: 'Updated Offline' }
      }));
      expect(store.getState().meals.rotationPresets.find(p => p.id === 'offline-crud')?.name)
        .toBe('Updated Offline');

      // Delete
      store.dispatch(removeRotationPreset('offline-crud'));
      expect(store.getState().meals.rotationPresets.find(p => p.id === 'offline-crud'))
        .toBeUndefined();
    });
  });

  describe('Preset Templates', () => {
    it('should verify all default templates have proper structure', () => {
      const state = store.getState().meals;

      state.rotationPresets.forEach(preset => {
        // Check required fields
        expect(preset.id).toBeDefined();
        expect(preset.name).toBeDefined();
        expect(preset.description).toBeDefined();
        expect(preset.rotationType).toMatch(/^(weekly|biweekly|monthly|custom)$/);
        expect(preset.rotationDays).toBeDefined();
        expect(Array.isArray(preset.rotationDays)).toBe(true);
        expect(preset.tags).toBeDefined();
        expect(Array.isArray(preset.tags)).toBe(true);

        // Check rotation days structure
        preset.rotationDays.forEach(day => {
          if (preset.rotationType === 'weekly' || preset.rotationType === 'biweekly') {
            expect(day.dayOfWeek).toBeDefined();
            expect(day.dayOfWeek).toBeGreaterThanOrEqual(0);
            expect(day.dayOfWeek).toBeLessThanOrEqual(6);
          } else if (preset.rotationType === 'monthly') {
            expect(day.dayOfMonth).toBeDefined();
            expect(day.dayOfMonth).toBeGreaterThanOrEqual(1);
            expect(day.dayOfMonth).toBeLessThanOrEqual(31);
          }

          // Check meals structure
          expect(day.meals).toBeDefined();
          expect(Array.isArray(day.meals)).toBe(true);

          day.meals.forEach(meal => {
            expect(meal.mealType).toMatch(/^(breakfast|lunch|dinner|snack)$/);
            expect(meal.servings).toBeGreaterThan(0);
            // Must have either recipeId or customMeal
            expect(meal.recipeId || meal.customMeal).toBeDefined();
          });
        });
      });
    });

    it('should have appropriate tags for each default preset', () => {
      const state = store.getState().meals;

      const tacoTuesday = state.rotationPresets.find(p => p.name === 'Taco Tuesday');
      expect(tacoTuesday?.tags).toContain('mexican');
      expect(tacoTuesday?.tags).toContain('family-favorite');

      const pizzaFriday = state.rotationPresets.find(p => p.name === 'Pizza Friday');
      expect(pizzaFriday?.tags).toContain('italian');
      expect(pizzaFriday?.tags).toContain('family-night');

      const meatlessMonday = state.rotationPresets.find(p => p.name === 'Meatless Monday');
      expect(meatlessMonday?.tags).toContain('vegetarian');
      expect(meatlessMonday?.tags).toContain('healthy');

      const sundayBrunch = state.rotationPresets.find(p => p.name === 'Sunday Brunch');
      expect(sundayBrunch?.tags).toContain('brunch');
      expect(sundayBrunch?.tags).toContain('weekend');
    });
  });
});