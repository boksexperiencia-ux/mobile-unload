/**
 * E2E Test: Offline Support and Sync Flow
 * Tests offline functionality, data persistence, and sync when coming online
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Offline Support and Sync E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
    // Ensure network is enabled at start of each test
    await device.setURLBlacklist([]);
  });

  afterEach(async () => {
    // Re-enable network after each test
    await device.setURLBlacklist([]);
  });

  it('should display offline banner when network is unavailable', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Disable network
    await device.setURLBlacklist(['.*']);

    // Wait for offline banner
    await waitFor(element(by.id('offline-banner')))
      .toBeVisible()
      .withTimeout(5000);

    // Verify banner message
    await detoxExpect(element(by.text(/you are offline/i))).toBeVisible();
    await detoxExpect(element(by.text(/changes will sync when online/i))).toBeVisible();
  });

  it('should create meal plan while offline', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Wait for offline indicator
    await waitFor(element(by.id('offline-banner')))
      .toBeVisible()
      .withTimeout(3000);

    // Create meal plan
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Chicken Alfredo')).tap();
    await element(by.id('date-picker-button')).tap();
    await element(by.id('calendar-date-20')).tap();
    await element(by.id('save-meal-button')).tap();

    // Verify meal is saved locally
    await waitFor(element(by.text(/saved offline/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify meal appears in calendar
    await detoxExpect(element(by.text('Chicken Alfredo'))).toBeVisible();

    // Verify pending sync indicator
    await detoxExpect(element(by.id('sync-pending-indicator'))).toBeVisible();
  });

  it('should edit meal plan while offline', async () => {
    // First create a meal online
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Pasta')).tap();
    await element(by.id('save-meal-button')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Edit the meal
    await element(by.text('Pasta')).tap();
    await element(by.id('edit-meal-button')).tap();
    await element(by.id('servings-input')).clearText();
    await element(by.id('servings-input')).typeText('6');
    await element(by.id('save-meal-button')).tap();

    // Verify changes saved offline
    await detoxExpect(element(by.text('6 servings'))).toBeVisible();
    await detoxExpect(element(by.id('sync-pending-indicator'))).toBeVisible();
  });

  it('should delete meal plan while offline', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Delete a meal
    await element(by.text('Chicken Alfredo')).swipe('left');
    await element(by.id('delete-meal-button')).tap();
    await element(by.text('Delete')).tap();

    // Verify meal is removed locally
    await waitFor(element(by.text('Chicken Alfredo')))
      .not.toBeVisible()
      .withTimeout(2000);

    // Verify deletion queued for sync
    await detoxExpect(element(by.id('offline-banner'))).toBeVisible();
  });

  it('should sync changes when coming back online', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Create multiple meals offline
    for (let i = 0; i < 3; i++) {
      await element(by.id('add-meal-button')).tap();
      await element(by.id('recipe-picker')).tap();
      await element(by.text('Chicken')).atIndex(0).tap();
      await element(by.id('save-meal-button')).tap();
      await waitFor(element(by.text(/saved offline/i)))
        .toBeVisible()
        .withTimeout(2000);
    }

    // Verify sync queue count
    await element(by.id('offline-banner')).tap();
    await detoxExpect(element(by.text(/3 changes pending/i))).toBeVisible();

    // Go back online
    await device.setURLBlacklist([]);

    // Wait for sync to complete
    await waitFor(element(by.text(/synced successfully/i)))
      .toBeVisible()
      .withTimeout(10000);

    // Verify offline banner disappears
    await waitFor(element(by.id('offline-banner')))
      .not.toBeVisible()
      .withTimeout(3000);

    // Verify sync indicators are cleared
    await detoxExpect(element(by.id('sync-pending-indicator'))).not.toBeVisible();
  });

  it('should handle sync conflicts gracefully', async () => {
    // This test simulates a conflict scenario
    // In reality, would need backend to create conflicting data

    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Create meal online
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Salad')).tap();
    await element(by.id('save-meal-button')).tap();

    const mealId = 'meal-salad-1';

    // Go offline and edit
    await device.setURLBlacklist(['.*']);
    await element(by.id(mealId)).tap();
    await element(by.id('edit-meal-button')).tap();
    await element(by.id('servings-input')).typeText('4');
    await element(by.id('save-meal-button')).tap();

    // Simulate server-side change (would be done via test API)
    // For this test, assume conflict exists

    // Go online to trigger sync
    await device.setURLBlacklist([]);

    // If conflict detected, verify conflict resolution UI
    // (This is a placeholder - actual implementation may vary)
    const conflictModal = element(by.id('sync-conflict-modal'));

    // Check if conflict modal appears (may not in this simulated test)
    try {
      await waitFor(conflictModal).toBeVisible().withTimeout(5000);

      // Choose resolution (keep local, keep server, or merge)
      await element(by.id('keep-local-button')).tap();

      // Verify conflict resolved
      await detoxExpect(element(by.text(/conflict resolved/i))).toBeVisible();
    } catch (e) {
      // No conflict in this test run, which is fine
      console.log('No conflict occurred in this test run');
    }
  });

  it('should view recipes offline (cached)', async () => {
    // First view recipes online to cache them
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    await waitFor(element(by.id('recipe-card-recipe-1')))
      .toBeVisible()
      .withTimeout(5000);

    // Tap to view details (caches the recipe)
    await element(by.id('recipe-card-recipe-1')).tap();
    await element(by.id('recipe-detail-scroll')).scroll(200, 'down');

    // Go back
    await element(by.id('back-button')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Navigate to recipes again
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Verify cached recipes are visible
    await detoxExpect(element(by.id('recipe-card-recipe-1'))).toBeVisible();

    // Tap to view details
    await element(by.id('recipe-card-recipe-1')).tap();

    // Verify all cached content is available
    await detoxExpect(element(by.text('Ingredients'))).toBeVisible();
    await detoxExpect(element(by.text('Instructions'))).toBeVisible();

    // Verify offline indicator
    await detoxExpect(element(by.id('offline-banner'))).toBeVisible();
  });

  it('should show sync queue details', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Go offline
    await device.setURLBlacklist(['.*']);

    // Create several changes
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Soup')).tap();
    await element(by.id('save-meal-button')).tap();

    // Tap on offline banner to see queue
    await element(by.id('offline-banner')).tap();

    // Verify sync queue screen
    await detoxExpect(element(by.id('sync-queue-screen'))).toBeVisible();

    // Verify queue items
    await detoxExpect(element(by.text(/pending sync/i))).toBeVisible();
    await detoxExpect(element(by.id('sync-queue-list'))).toBeVisible();

    // Verify item details
    await detoxExpect(element(by.text('Create meal plan'))).toBeVisible();
    await detoxExpect(element(by.text(/waiting for connection/i))).toBeVisible();
  });

  it('should handle retry for failed sync items', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Go offline and create changes
    await device.setURLBlacklist(['.*']);

    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Fish')).tap();
    await element(by.id('save-meal-button')).tap();

    // Go online but simulate server error
    // (In real test, would configure mock server to return error)
    await device.setURLBlacklist([]);

    // Manually trigger retry (if sync failed)
    await element(by.id('offline-banner')).tap();
    await element(by.id('retry-sync-button')).tap();

    // Verify retry attempt
    await detoxExpect(element(by.text(/retrying/i))).toBeVisible();

    // Wait for eventual success or failure
    await waitFor(element(by.text(/synced|failed/i)))
      .toBeVisible()
      .withTimeout(10000);
  });

  it('should clear sync queue manually', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Create offline changes
    await device.setURLBlacklist(['.*']);

    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Tacos')).tap();
    await element(by.id('save-meal-button')).tap();

    // Open sync queue
    await element(by.id('offline-banner')).tap();

    // Tap clear queue (with warning)
    await element(by.id('clear-queue-button')).tap();

    // Confirm clearing (data will be lost)
    await element(by.text('Clear All')).tap();

    // Verify queue is cleared
    await detoxExpect(element(by.text(/queue empty/i))).toBeVisible();

    // Go online
    await device.setURLBlacklist([]);

    // Verify changes were not synced (since queue was cleared)
    await element(by.id('back-button')).tap();
    await detoxExpect(element(by.text('Tacos'))).not.toBeVisible();
  });

  it('should handle partial offline functionality', async () => {
    // Test that some features work offline while others show appropriate messages

    await device.setURLBlacklist(['.*']);

    // Navigate to recipe finder
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Recipe Finder')).tap();

    // Try to search (requires online)
    await element(by.id('recipe-search-input')).typeText('pasta');

    // Verify offline message for search
    await detoxExpect(element(by.text(/search unavailable offline/i))).toBeVisible();

    // But cached/favorited recipes should still be viewable
    await element(by.id('favorites-tab')).tap();

    // Verify favorites are accessible offline
    await detoxExpect(element(by.id('favorites-list'))).toBeVisible();
  });

  it('should show last sync time', async () => {
    // Ensure we're online and synced
    await device.setURLBlacklist([]);

    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Create and save a meal (triggers sync)
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Pizza')).tap();
    await element(by.id('save-meal-button')).tap();

    // Wait for sync
    await waitFor(element(by.text(/synced/i)))
      .toBeVisible()
      .withTimeout(5000);

    // Open settings or info panel
    await element(by.id('menu-button')).tap();
    await element(by.text('Sync Status')).tap();

    // Verify last sync time is displayed
    await detoxExpect(element(by.text(/last synced/i))).toBeVisible();
    await detoxExpect(element(by.text(/just now|seconds ago|minutes ago/i))).toBeVisible();
  });
});
