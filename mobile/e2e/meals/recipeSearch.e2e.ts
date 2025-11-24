/**
 * E2E Test: Recipe Search and Favorites Flow
 * Tests the complete end-to-end flow of searching recipes and adding to favorites
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Recipe Search and Favorites E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should navigate to recipe finder screen', async () => {
    // Open drawer navigation
    await element(by.id('drawer-menu-button')).tap();

    // Tap on Recipe Finder
    await element(by.text('Recipe Finder')).tap();

    // Verify recipe finder screen is displayed
    await detoxExpect(element(by.id('recipe-finder-screen'))).toBeVisible();
  });

  it('should search for recipes', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Wait for screen to load
    await waitFor(element(by.id('recipe-finder-screen')))
      .toBeVisible()
      .withTimeout(5000);

    // Type in search bar
    await element(by.id('recipe-search-input')).typeText('pasta');

    // Wait for search results (debounced)
    await waitFor(element(by.id('recipe-results-list')))
      .toBeVisible()
      .withTimeout(1000);

    // Verify search results contain pasta recipes
    await detoxExpect(element(by.text(/pasta/i)).atIndex(0)).toBeVisible();
  });

  it('should add recipe to favorites and verify XP reward', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Wait for recipes to load
    await waitFor(element(by.id('recipe-card-recipe-1')))
      .toBeVisible()
      .withTimeout(5000);

    // Tap favorite button on first recipe
    await element(by.id('favorite-button-recipe-1')).tap();

    // Verify XP notification appears
    await waitFor(element(by.text(/\+5 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify favorite icon changes state
    await detoxExpect(
      element(by.id('favorite-button-recipe-1'))
    ).toHaveToggleValue(true);

    // Navigate to favorites view
    await element(by.id('favorites-tab')).tap();

    // Verify recipe appears in favorites
    await detoxExpect(element(by.id('recipe-card-recipe-1'))).toBeVisible();
  });

  it('should remove recipe from favorites', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Navigate to favorites
    await element(by.id('favorites-tab')).tap();

    // Tap favorite button to remove
    await element(by.id('favorite-button-recipe-1')).tap();

    // Verify recipe is removed from favorites list
    await waitFor(element(by.id('recipe-card-recipe-1')))
      .not.toBeVisible()
      .withTimeout(3000);

    // Verify empty state is shown if no favorites
    await detoxExpect(element(by.text(/no favorite recipes/i))).toBeVisible();
  });

  it('should filter recipes by cuisine', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Open filter sheet
    await element(by.id('filter-button')).tap();

    // Wait for filter sheet
    await waitFor(element(by.id('filter-sheet')))
      .toBeVisible()
      .withTimeout(2000);

    // Select Italian cuisine
    await element(by.text('Italian')).tap();

    // Apply filters
    await element(by.id('apply-filters-button')).tap();

    // Verify only Italian recipes are shown
    await waitFor(element(by.id('recipe-results-list')))
      .toBeVisible()
      .withTimeout(2000);

    // Check first recipe has Italian tag
    await element(by.id('recipe-card-recipe-1')).tap();
    await detoxExpect(element(by.text('Italian'))).toBeVisible();
  });

  it('should filter recipes by difficulty level', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Open filter sheet
    await element(by.id('filter-button')).tap();

    // Select easy difficulty
    await element(by.text('Easy')).tap();

    // Apply filters
    await element(by.id('apply-filters-button')).tap();

    // Verify easy recipes are shown
    await element(by.id('recipe-card-recipe-1')).tap();
    await detoxExpect(element(by.text(/easy/i))).toBeVisible();
  });

  it('should filter recipes by cooking time', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Open filter sheet
    await element(by.id('filter-button')).tap();

    // Select "Under 30 minutes"
    await element(by.text('Under 30 minutes')).tap();

    // Apply filters
    await element(by.id('apply-filters-button')).tap();

    // Verify recipes under 30 min are shown
    await element(by.id('recipe-card-recipe-1')).tap();
    await detoxExpect(element(by.text(/25|20|15 min/i))).toBeVisible();
  });

  it('should view recipe details', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Tap on a recipe card
    await element(by.id('recipe-card-recipe-1')).tap();

    // Verify recipe detail view is displayed
    await waitFor(element(by.id('recipe-detail-view')))
      .toBeVisible()
      .withTimeout(3000);

    // Verify all sections are present
    await detoxExpect(element(by.text('Ingredients'))).toBeVisible();
    await detoxExpect(element(by.text('Instructions'))).toBeVisible();
    await detoxExpect(element(by.text('Nutrition'))).toBeVisible();

    // Scroll to see all content
    await element(by.id('recipe-detail-scroll')).scrollTo('bottom');

    // Verify nutrition info
    await detoxExpect(element(by.text(/calories/i))).toBeVisible();
    await detoxExpect(element(by.text(/protein/i))).toBeVisible();
  });

  it('should add recipe from search to meal plan', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Search for a recipe
    await element(by.id('recipe-search-input')).typeText('chicken');

    // Wait for results
    await waitFor(element(by.id('recipe-card-recipe-1')))
      .toBeVisible()
      .withTimeout(2000);

    // Tap on recipe to view details
    await element(by.id('recipe-card-recipe-1')).tap();

    // Tap "Add to Meal Plan" button
    await element(by.id('add-to-meal-plan-button')).tap();

    // Select date in modal
    await element(by.id('calendar-date-20')).tap();

    // Select meal type
    await element(by.id('meal-type-dinner')).tap();

    // Confirm
    await element(by.id('confirm-add-to-plan-button')).tap();

    // Verify success message
    await waitFor(element(by.text(/added to meal plan/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Navigate to meal planner to verify
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Verify recipe appears in meal plan
    await element(by.id('calendar-date-20')).tap();
    await detoxExpect(element(by.text(/chicken/i))).toBeVisible();
  });

  it('should clear all filters', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Open filter sheet
    await element(by.id('filter-button')).tap();

    // Select multiple filters
    await element(by.text('Italian')).tap();
    await element(by.text('Easy')).tap();
    await element(by.text('Under 30 minutes')).tap();

    // Apply filters
    await element(by.id('apply-filters-button')).tap();

    // Reopen filter sheet
    await element(by.id('filter-button')).tap();

    // Reset filters
    await element(by.id('reset-filters-button')).tap();

    // Apply
    await element(by.id('apply-filters-button')).tap();

    // Verify all recipes are shown again
    await waitFor(element(by.id('recipe-results-list')))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should share a recipe', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Tap on a recipe
    await element(by.id('recipe-card-recipe-1')).tap();

    // Tap share button
    await element(by.id('share-recipe-button')).tap();

    // Verify XP notification for sharing
    await waitFor(element(by.text(/\+25 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Note: Actual share sheet testing is platform-specific
    // This verifies the share action was triggered
  });

  it('should rate a recipe', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Tap on a recipe
    await element(by.id('recipe-card-recipe-1')).tap();

    // Scroll to rating section
    await element(by.id('recipe-detail-scroll')).scrollTo('bottom');

    // Tap 5 stars
    await element(by.id('star-rating-5')).tap();

    // Verify XP notification
    await waitFor(element(by.text(/\+15 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify rating was saved
    await detoxExpect(element(by.text('Your Rating: 5'))).toBeVisible();
  });

  it('should search with autocomplete suggestions', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Type partial search
    await element(by.id('recipe-search-input')).typeText('chi');

    // Wait for autocomplete suggestions
    await waitFor(element(by.id('autocomplete-suggestions')))
      .toBeVisible()
      .withTimeout(1000);

    // Tap on suggestion
    await element(by.text('Chicken Alfredo')).atIndex(0).tap();

    // Verify search was completed
    await detoxExpect(element(by.id('recipe-search-input'))).toHaveText(
      'Chicken Alfredo'
    );

    // Verify results match search
    await detoxExpect(element(by.text('Chicken Alfredo'))).toBeVisible();
  });

  it('should handle empty search results', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Search for non-existent recipe
    await element(by.id('recipe-search-input')).typeText('xyzabc123notfound');

    // Wait for empty state
    await waitFor(element(by.text(/no recipes found/i)))
      .toBeVisible()
      .withTimeout(2000);

    // Verify empty state illustration
    await detoxExpect(element(by.id('empty-state-illustration'))).toBeVisible();
  });

  it('should browse recipes by category chips', async () => {
    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Tap on "Breakfast" category chip
    await element(by.id('category-chip-breakfast')).tap();

    // Verify breakfast recipes are shown
    await waitFor(element(by.id('recipe-results-list')))
      .toBeVisible()
      .withTimeout(2000);

    await element(by.id('recipe-card-recipe-1')).tap();
    await detoxExpect(element(by.text(/breakfast/i))).toBeVisible();
  });
});
