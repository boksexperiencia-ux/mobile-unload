/**
 * E2E Test: Shopping List Flow
 * Tests smart shopping list generation, grouping, and check-off functionality
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Shopping List E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should navigate to shopping list screen', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();
    await detoxExpect(element(by.id('shopping-list-screen'))).toBeVisible();
  });

  it('should auto-generate shopping list from meal plans', async () => {
    // Navigate to shopping list
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Tap auto-generate button
    await element(by.id('auto-generate-button')).tap();

    // Select date range for meal plans
    await element(by.id('start-date-picker')).tap();
    await element(by.id('calendar-date-17')).tap();

    await element(by.id('end-date-picker')).tap();
    await element(by.id('calendar-date-23')).tap();

    // Confirm generation
    await element(by.id('generate-list-button')).tap();

    // Wait for generation to complete
    await waitFor(element(by.text(/shopping list generated/i)))
      .toBeVisible()
      .withTimeout(5000);

    // Verify items are grouped by aisle
    await detoxExpect(element(by.text('Produce'))).toBeVisible();
    await detoxExpect(element(by.text('Dairy'))).toBeVisible();
    await detoxExpect(element(by.text('Meat'))).toBeVisible();

    // Verify XP was awarded
    await waitFor(element(by.text(/\+30 XP/i)))
      .toBeVisible()
      .withTimeout(3000);
  });

  it('should consolidate duplicate ingredients with quantities', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Generate list
    await element(by.id('auto-generate-button')).tap();
    await element(by.id('generate-list-button')).tap();

    // Wait for list
    await waitFor(element(by.id('shopping-list-items')))
      .toBeVisible()
      .withTimeout(3000);

    // Tap on an item to see details
    await element(by.id('shopping-item-chicken')).tap();

    // Verify consolidated quantity (e.g., "2 lbs" from multiple recipes)
    await detoxExpect(element(by.text(/total: \d+\.?\d* (lbs|kg|oz)/i))).toBeVisible();

    // Verify source meals are listed
    await detoxExpect(element(by.text(/used in \d+ meals/i))).toBeVisible();
  });

  it('should check off items and earn XP', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Wait for items to load
    await waitFor(element(by.id('shopping-item-0')))
      .toBeVisible()
      .withTimeout(3000);

    // Check off first item
    await element(by.id('checkbox-shopping-item-0')).tap();

    // Verify animation plays
    await waitFor(element(by.id('check-animation-0')))
      .toBeVisible()
      .withTimeout(1000);

    // Verify item is crossed out or moved to completed section
    await detoxExpect(
      element(by.id('shopping-item-0'))
    ).toHaveToggleValue(true);

    // Check off multiple items
    await element(by.id('checkbox-shopping-item-1')).tap();
    await element(by.id('checkbox-shopping-item-2')).tap();

    // Verify XP notification
    await waitFor(element(by.text(/\+10 XP/i)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should manually add items to shopping list', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Tap add button
    await element(by.id('add-item-button')).tap();

    // Enter item name
    await element(by.id('item-name-input')).typeText('Bananas');

    // Select category/aisle
    await element(by.id('category-picker')).tap();
    await element(by.text('Produce')).tap();

    // Enter quantity
    await element(by.id('quantity-input')).typeText('6');

    // Save item
    await element(by.id('save-item-button')).tap();

    // Verify item appears in list under Produce
    await element(by.id('aisle-produce')).tap(); // Expand section
    await detoxExpect(element(by.text('Bananas'))).toBeVisible();
    await detoxExpect(element(by.text('6'))).toBeVisible();
  });

  it('should share shopping list', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Wait for list to load
    await waitFor(element(by.id('shopping-list-items')))
      .toBeVisible()
      .withTimeout(3000);

    // Tap share button
    await element(by.id('share-list-button')).tap();

    // Verify XP for sharing
    await waitFor(element(by.text(/\+15 XP/i)))
      .toBeVisible()
      .withTimeout(2000);

    // Note: Actual share sheet is platform-specific
  });

  it('should track price estimates', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Tap on an item
    await element(by.id('shopping-item-0')).tap();

    // Enter price
    await element(by.id('price-input')).clearText();
    await element(by.id('price-input')).typeText('4.99');

    // Save
    await element(by.id('save-price-button')).tap();

    // Verify total price updates
    await detoxExpect(element(by.id('total-price-display'))).toBeVisible();
    await detoxExpect(element(by.text(/\$.*\d+\.\d{2}/))).toBeVisible();
  });

  it('should clear completed items', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Check off several items
    await element(by.id('checkbox-shopping-item-0')).tap();
    await element(by.id('checkbox-shopping-item-1')).tap();

    // Tap clear completed
    await element(by.id('clear-completed-button')).tap();

    // Confirm action
    await element(by.text('Clear')).tap();

    // Verify completed items are removed
    await waitFor(element(by.id('shopping-item-0')))
      .not.toBeVisible()
      .withTimeout(2000);
  });

  it('should filter items by aisle', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Open aisle filter
    await element(by.id('aisle-filter-button')).tap();

    // Select only Produce
    await element(by.text('Produce')).tap();

    // Apply filter
    await element(by.id('apply-filter-button')).tap();

    // Verify only Produce items are visible
    await detoxExpect(element(by.id('aisle-produce'))).toBeVisible();
    await detoxExpect(element(by.id('aisle-dairy'))).not.toBeVisible();
  });

  it('should move items from pantry to shopping list', async () => {
    // First navigate to pantry
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Pantry')).tap();

    // Long press on a low-stock item
    await element(by.id('pantry-item-flour')).longPress();

    // Tap "Add to Shopping List"
    await element(by.text('Add to Shopping List')).tap();

    // Navigate to shopping list
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Verify item appears
    await detoxExpect(element(by.text('Flour'))).toBeVisible();
  });

  it('should handle offline mode for shopping list', async () => {
    // Enable airplane mode
    await device.setURLBlacklist(['.*']);

    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Shopping List')).tap();

    // Add item while offline
    await element(by.id('add-item-button')).tap();
    await element(by.id('item-name-input')).typeText('Milk');
    await element(by.id('save-item-button')).tap();

    // Verify offline banner
    await detoxExpect(element(by.text(/offline/i))).toBeVisible();

    // Verify item is saved locally
    await detoxExpect(element(by.text('Milk'))).toBeVisible();

    // Re-enable network
    await device.setURLBlacklist([]);

    // Wait for sync
    await waitFor(element(by.text(/synced/i)))
      .toBeVisible()
      .withTimeout(5000);
  });
});
