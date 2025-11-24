/**
 * E2E Test: Create Meal Plan Flow
 * Tests the complete end-to-end flow of creating a meal plan
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Create Meal Plan E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES', calendar: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should navigate to meal planner screen', async () => {
    // Open drawer navigation
    await element(by.id('drawer-menu-button')).tap();

    // Tap on Meal Planner
    await element(by.text('Meal Planner')).tap();

    // Verify meal planner screen is displayed
    await detoxExpect(element(by.id('meal-planner-screen'))).toBeVisible();
  });

  it('should create a new meal plan end-to-end', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Wait for screen to load
    await waitFor(element(by.id('meal-planner-screen')))
      .toBeVisible()
      .withTimeout(5000);

    // Tap on "Add Meal" button
    await element(by.id('add-meal-button')).tap();

    // Select a recipe
    await waitFor(element(by.id('recipe-picker')))
      .toBeVisible()
      .withTimeout(3000);

    await element(by.id('recipe-picker')).tap();
    await element(by.text('Chicken Alfredo')).tap();

    // Select date
    await element(by.id('date-picker-button')).tap();
    await element(by.id('calendar-date-20')).tap(); // Select 20th of the month

    // Select meal type
    await element(by.id('meal-type-picker')).tap();
    await element(by.text('Dinner')).tap();

    // Set servings
    await element(by.id('servings-input')).clearText();
    await element(by.id('servings-input')).typeText('4');

    // Save meal plan
    await element(by.id('save-meal-button')).tap();

    // Verify success message
    await waitFor(element(by.text(/meal added successfully/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify meal appears in calendar
    await detoxExpect(element(by.text('Chicken Alfredo'))).toBeVisible();

    // Verify meal details
    await element(by.text('Chicken Alfredo')).tap();
    await detoxExpect(element(by.text('4 servings'))).toBeVisible();
    await detoxExpect(element(by.text(/dinner/i))).toBeVisible();
  });

  it('should edit an existing meal plan', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Long press on an existing meal
    await element(by.text('Chicken Alfredo')).longPress();

    // Tap edit in context menu
    await element(by.text('Edit')).tap();

    // Change servings
    await element(by.id('servings-input')).clearText();
    await element(by.id('servings-input')).typeText('6');

    // Save changes
    await element(by.id('save-meal-button')).tap();

    // Verify changes
    await element(by.text('Chicken Alfredo')).tap();
    await detoxExpect(element(by.text('6 servings'))).toBeVisible();
  });

  it('should delete a meal plan', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Swipe left on meal to reveal delete button
    await element(by.id('meal-card-meal-1')).swipe('left');

    // Tap delete button
    await element(by.id('delete-meal-button')).tap();

    // Confirm deletion
    await element(by.text('Delete')).tap();

    // Verify meal is removed
    await waitFor(element(by.text('Chicken Alfredo')))
      .not.toBeVisible()
      .withTimeout(3000);
  });

  it('should plan a full week of meals', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    const recipes = [
      'Chicken Alfredo',
      'Beef Tacos',
      'Salmon Teriyaki',
      'Vegetable Stir Fry',
      'Pizza Margherita',
      'Grilled Chicken',
      'Pasta Carbonara',
    ];

    // Add a meal for each day of the week
    for (let i = 0; i < 7; i++) {
      // Tap add meal
      await element(by.id('add-meal-button')).tap();

      // Select recipe
      await element(by.id('recipe-picker')).tap();
      await element(by.text(recipes[i])).tap();

      // Select date (starting from today)
      await element(by.id('date-picker-button')).tap();
      await element(by.id(`calendar-date-${17 + i}`)).tap(); // Days 17-23

      // Select meal type
      await element(by.id('meal-type-picker')).tap();
      await element(by.text('Dinner')).tap();

      // Save
      await element(by.id('save-meal-button')).tap();

      // Wait for success
      await waitFor(element(by.text(/meal added successfully/i)))
        .toBeVisible()
        .withTimeout(3000);
    }

    // Verify week view shows all meals
    await element(by.id('week-view-button')).tap();

    // Check that all 7 meals are visible
    for (const recipe of recipes) {
      await detoxExpect(element(by.text(recipe))).toBeVisible();
    }

    // Verify XP was awarded
    await element(by.id('profile-button')).tap();
    await detoxExpect(element(by.id('xp-display'))).toBeVisible();
  });

  it('should navigate between month and week views', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Default should be month view
    await detoxExpect(element(by.id('calendar-month-view'))).toBeVisible();

    // Switch to week view
    await element(by.id('week-view-button')).tap();
    await detoxExpect(element(by.id('calendar-week-view'))).toBeVisible();

    // Switch back to month view
    await element(by.id('month-view-button')).tap();
    await detoxExpect(element(by.id('calendar-month-view'))).toBeVisible();
  });

  it('should mark a meal as completed and earn XP', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Tap on a meal
    await element(by.text('Chicken Alfredo')).tap();

    // Mark as completed
    await element(by.id('mark-completed-button')).tap();

    // Verify XP notification appears
    await waitFor(element(by.text(/\+40 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify meal status changed
    await detoxExpect(element(by.text(/completed/i))).toBeVisible();
  });

  it('should handle validation errors when creating meal plan', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Tap add meal
    await element(by.id('add-meal-button')).tap();

    // Try to save without selecting a recipe
    await element(by.id('save-meal-button')).tap();

    // Verify error message
    await detoxExpect(element(by.text(/please select a recipe/i))).toBeVisible();

    // Select recipe but leave date empty
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Chicken Alfredo')).tap();

    await element(by.id('save-meal-button')).tap();

    // Verify error message
    await detoxExpect(element(by.text(/please select a date/i))).toBeVisible();
  });

  it('should copy a meal to another date', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Long press on meal
    await element(by.text('Chicken Alfredo')).longPress();

    // Select copy option
    await element(by.text('Copy to Another Date')).tap();

    // Select new date
    await element(by.id('calendar-date-25')).tap();

    // Confirm copy
    await element(by.id('confirm-copy-button')).tap();

    // Verify meal appears on new date
    await element(by.id('calendar-date-25')).tap();
    await detoxExpect(element(by.text('Chicken Alfredo'))).toBeVisible();
  });
});
