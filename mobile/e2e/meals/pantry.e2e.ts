/**
 * E2E Test: Pantry Management Flow
 * Tests pantry inventory tracking, expiration alerts, and low stock notifications
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Pantry Management E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES', camera: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should navigate to pantry screen', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();
    await detoxExpect(element(by.id('pantry-screen'))).toBeVisible();
  });

  it('should add new item to pantry', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap add button
    await element(by.id('add-pantry-item-button')).tap();

    // Enter item details
    await element(by.id('item-name-input')).typeText('Rice');

    // Select category
    await element(by.id('category-picker')).tap();
    await element(by.text('Grains')).tap();

    // Enter quantity
    await element(by.id('quantity-input')).typeText('5');

    // Select unit
    await element(by.id('unit-picker')).tap();
    await element(by.text('lbs')).tap();

    // Set expiration date
    await element(by.id('expiration-date-picker')).tap();
    // Select 30 days from now
    await element(by.id('calendar-date-future-30')).tap();

    // Save item
    await element(by.id('save-pantry-item-button')).tap();

    // Verify XP reward
    await waitFor(element(by.text(/\+10 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify item appears in pantry
    await detoxExpect(element(by.text('Rice'))).toBeVisible();
    await detoxExpect(element(by.text('5 lbs'))).toBeVisible();
  });

  it('should show expiration warnings for items nearing expiry', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Look for items with expiration warning badge
    await detoxExpect(element(by.id('expiration-warning-badge'))).toBeVisible();

    // Tap on warning to see details
    await element(by.id('expiration-warning-badge')).tap();

    // Verify expiring items list
    await detoxExpect(element(by.text(/expiring soon/i))).toBeVisible();

    // Verify suggested actions
    await detoxExpect(element(by.text(/use in a recipe/i))).toBeVisible();
  });

  it('should update item quantity when used', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap on an item
    await element(by.id('pantry-item-rice')).tap();

    // Tap quick-decrease button
    await element(by.id('decrease-quantity-button')).tap();

    // Verify quantity decreased
    await detoxExpect(element(by.text('4 lbs'))).toBeVisible();

    // Manually adjust quantity
    await element(by.id('edit-quantity-button')).tap();
    await element(by.id('quantity-input')).clearText();
    await element(by.id('quantity-input')).typeText('2.5');
    await element(by.id('save-quantity-button')).tap();

    // Verify update
    await detoxExpect(element(by.text('2.5 lbs'))).toBeVisible();
  });

  it('should show low stock alerts', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Add item with low threshold
    await element(by.id('add-pantry-item-button')).tap();
    await element(by.id('item-name-input')).typeText('Sugar');
    await element(by.id('quantity-input')).typeText('1');
    await element(by.id('unit-picker')).tap();
    await element(by.text('cups')).tap();

    // Set low stock threshold
    await element(by.id('low-stock-threshold-input')).typeText('2');

    await element(by.id('save-pantry-item-button')).tap();

    // Verify low stock badge appears
    await detoxExpect(element(by.id('low-stock-badge-sugar'))).toBeVisible();

    // Verify suggestion to add to shopping list
    await element(by.id('pantry-item-sugar')).tap();
    await detoxExpect(element(by.text(/add to shopping list/i))).toBeVisible();
  });

  it('should organize items by category', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Verify categories are displayed
    await detoxExpect(element(by.text('Grains'))).toBeVisible();
    await detoxExpect(element(by.text('Spices'))).toBeVisible();
    await detoxExpect(element(by.text('Canned Goods'))).toBeVisible();

    // Tap on a category to expand/collapse
    await element(by.id('category-grains')).tap();

    // Verify items in category
    await detoxExpect(element(by.text('Rice'))).toBeVisible();
  });

  it('should delete item from pantry', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Swipe left on item to reveal delete
    await element(by.id('pantry-item-rice')).swipe('left');

    // Tap delete button
    await element(by.id('delete-pantry-item-button')).tap();

    // Confirm deletion
    await element(by.text('Delete')).tap();

    // Verify item is removed
    await waitFor(element(by.text('Rice')))
      .not.toBeVisible()
      .withTimeout(2000);
  });

  it('should quick-add from shopping list to pantry', async () => {
    // First add items to shopping list
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Check off an item
    await element(by.id('checkbox-shopping-item-0')).tap();

    // Tap "Add to Pantry" quick action
    await element(by.id('add-to-pantry-quick-action-0')).tap();

    // Navigate to pantry
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Verify item was added
    await detoxExpect(element(by.id('recently-added-section'))).toBeVisible();

    // Verify XP for adding to pantry
    await waitFor(element(by.text(/\+10 XP/i)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should scan barcode to add item (placeholder)', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap scan button
    await element(by.id('scan-barcode-button')).tap();

    // Verify camera view opens
    await waitFor(element(by.id('barcode-scanner-view')))
      .toBeVisible()
      .withTimeout(2000);

    // Close scanner (can't actually test scanning)
    await element(by.id('close-scanner-button')).tap();

    // Verify placeholder message
    await detoxExpect(element(by.text(/barcode scanning coming soon/i))).toBeVisible();
  });

  it('should suggest recipes based on pantry items', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap "Find Recipes" button
    await element(by.id('find-recipes-button')).tap();

    // Verify navigation to recipe finder with pantry filter
    await waitFor(element(by.id('recipe-finder-screen')))
      .toBeVisible()
      .withTimeout(3000);

    // Verify filter is applied
    await detoxExpect(element(by.text(/using your pantry items/i))).toBeVisible();

    // Verify recipes shown match pantry ingredients
    await detoxExpect(element(by.id('recipe-results-list'))).toBeVisible();
  });

  it('should handle item with no expiration date', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Add item without expiration
    await element(by.id('add-pantry-item-button')).tap();
    await element(by.id('item-name-input')).typeText('Salt');
    await element(by.id('quantity-input')).typeText('1');

    // Skip expiration date
    await element(by.id('no-expiration-checkbox')).tap();

    await element(by.id('save-pantry-item-button')).tap();

    // Verify item appears without expiration warning
    await detoxExpect(element(by.text('Salt'))).toBeVisible();
    await detoxExpect(element(by.text(/no expiration/i))).toBeVisible();
  });

  it('should export pantry inventory list', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap menu
    await element(by.id('pantry-menu-button')).tap();

    // Select export option
    await element(by.text('Export Inventory')).tap();

    // Choose format
    await element(by.text('CSV')).tap();

    // Verify XP for export
    await waitFor(element(by.text(/\+15 XP/i)))
      .toBeVisible()
      .withTimeout(2000);

    // Note: Actual export is platform-specific
  });

  it('should search pantry items', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Tap search icon
    await element(by.id('search-pantry-button')).tap();

    // Type search query
    await element(by.id('pantry-search-input')).typeText('rice');

    // Verify filtered results
    await waitFor(element(by.text('Rice')))
      .toBeVisible()
      .withTimeout(1000);

    // Verify other items are hidden
    await detoxExpect(element(by.text('Salt'))).not.toBeVisible();
  });
});
