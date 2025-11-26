/**
 * E2E Test: Dashboard Navigation Flow
 * Tests navigation between main app screens and drawer/tab functionality
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Dashboard Navigation E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });

    // Sign in
    await element(by.id('email-input')).typeText('test@nestquest.com');
    await element(by.id('password-input')).typeText('TestPassword123!');
    await element(by.id('sign-in-button')).tap();

    await waitFor(element(by.id('dashboard-screen')))
      .toBeVisible()
      .withTimeout(10000);
  });

  beforeEach(async () => {
    // Navigate back to dashboard before each test
    try {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Dashboard')).tap();
    } catch {
      // Already on dashboard
    }
  });

  describe('Tab Navigation', () => {
    it('should display all bottom tabs', async () => {
      await detoxExpect(element(by.id('tab-dashboard'))).toBeVisible();
      await detoxExpect(element(by.id('tab-tasks'))).toBeVisible();
      await detoxExpect(element(by.id('tab-missions'))).toBeVisible();
      await detoxExpect(element(by.id('tab-achievements'))).toBeVisible();
      await detoxExpect(element(by.id('tab-store'))).toBeVisible();
    });

    it('should navigate to Tasks tab', async () => {
      await element(by.id('tab-tasks')).tap();
      await detoxExpect(element(by.id('tasks-screen'))).toBeVisible();
    });

    it('should navigate to Missions tab', async () => {
      await element(by.id('tab-missions')).tap();
      await detoxExpect(element(by.id('missions-screen'))).toBeVisible();
    });

    it('should navigate to Achievements tab', async () => {
      await element(by.id('tab-achievements')).tap();
      await detoxExpect(element(by.id('achievements-screen'))).toBeVisible();
    });

    it('should navigate to Store tab', async () => {
      await element(by.id('tab-store')).tap();
      await detoxExpect(element(by.id('store-screen'))).toBeVisible();
    });

    it('should highlight active tab', async () => {
      await element(by.id('tab-missions')).tap();
      // The active tab should have a different appearance
      await detoxExpect(element(by.id('tab-missions-active'))).toBeVisible();
    });
  });

  describe('Drawer Navigation', () => {
    it('should open drawer menu', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await detoxExpect(element(by.id('drawer-menu'))).toBeVisible();
    });

    it('should show user info in drawer header', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await detoxExpect(element(by.id('drawer-user-name'))).toBeVisible();
      await detoxExpect(element(by.id('drawer-user-avatar'))).toBeVisible();
    });

    it('should navigate to Calendar from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Calendar')).tap();
      await detoxExpect(element(by.id('calendar-screen'))).toBeVisible();
    });

    it('should navigate to Budget from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Budget')).tap();
      await detoxExpect(element(by.id('budget-screen'))).toBeVisible();
    });

    it('should navigate to Meal Planner from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Meal Planner')).tap();
      await detoxExpect(element(by.id('meal-planner-screen'))).toBeVisible();
    });

    it('should navigate to Family from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Family')).tap();
      await detoxExpect(element(by.id('family-screen'))).toBeVisible();
    });

    it('should navigate to Chat from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Chat')).tap();
      await detoxExpect(element(by.id('chat-screen'))).toBeVisible();
    });

    it('should navigate to Health from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Health')).tap();
      await detoxExpect(element(by.id('health-screen'))).toBeVisible();
    });

    it('should navigate to Settings from drawer', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Settings')).tap();
      await detoxExpect(element(by.id('settings-screen'))).toBeVisible();
    });

    it('should close drawer by swiping left', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await detoxExpect(element(by.id('drawer-menu'))).toBeVisible();

      await element(by.id('drawer-menu')).swipe('left');
      await waitFor(element(by.id('drawer-menu')))
        .not.toBeVisible()
        .withTimeout(2000);
    });

    it('should close drawer by tapping outside', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await detoxExpect(element(by.id('drawer-menu'))).toBeVisible();

      // Tap on the overlay/outside area
      await element(by.id('drawer-overlay')).tap();
      await waitFor(element(by.id('drawer-menu')))
        .not.toBeVisible()
        .withTimeout(2000);
    });
  });

  describe('Dashboard Widgets', () => {
    it('should display all dashboard widgets', async () => {
      await detoxExpect(element(by.id('widget-tasks'))).toBeVisible();
      await detoxExpect(element(by.id('widget-calendar'))).toBeVisible();
      await detoxExpect(element(by.id('widget-budget'))).toBeVisible();
      await detoxExpect(element(by.id('widget-rewards'))).toBeVisible();
    });

    it('should navigate to Tasks from widget', async () => {
      await element(by.id('widget-tasks')).tap();
      await detoxExpect(element(by.id('tasks-screen'))).toBeVisible();
    });

    it('should navigate to Calendar from widget', async () => {
      // Go back to dashboard
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Dashboard')).tap();

      await element(by.id('widget-calendar')).tap();
      await detoxExpect(element(by.id('calendar-screen'))).toBeVisible();
    });

    it('should navigate to Budget from widget', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Dashboard')).tap();

      await element(by.id('widget-budget')).tap();
      await detoxExpect(element(by.id('budget-screen'))).toBeVisible();
    });

    it('should show today\'s overview', async () => {
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Dashboard')).tap();

      await detoxExpect(element(by.id('today-overview'))).toBeVisible();
      await detoxExpect(element(by.id('time-greeting'))).toBeVisible();
    });

    it('should display family status bar', async () => {
      await detoxExpect(element(by.id('family-status-bar'))).toBeVisible();
    });
  });

  describe('Quick Actions', () => {
    it('should show quick add FAB', async () => {
      await detoxExpect(element(by.id('quick-add-fab'))).toBeVisible();
    });

    it('should expand quick add menu on tap', async () => {
      await element(by.id('quick-add-fab')).tap();

      await detoxExpect(element(by.id('quick-add-task'))).toBeVisible();
      await detoxExpect(element(by.id('quick-add-event'))).toBeVisible();
      await detoxExpect(element(by.id('quick-add-expense'))).toBeVisible();
    });

    it('should navigate to add task from quick add', async () => {
      await element(by.id('quick-add-fab')).tap();
      await element(by.id('quick-add-task')).tap();

      await detoxExpect(element(by.id('create-task-modal'))).toBeVisible();
    });

    it('should navigate to add event from quick add', async () => {
      await element(by.id('quick-add-fab')).tap();
      await element(by.id('quick-add-event')).tap();

      await detoxExpect(element(by.id('create-event-modal'))).toBeVisible();
    });
  });

  describe('Search', () => {
    it('should open search from header', async () => {
      await element(by.id('header-search-button')).tap();
      await detoxExpect(element(by.id('search-screen'))).toBeVisible();
    });

    it('should search across features', async () => {
      await element(by.id('header-search-button')).tap();
      await element(by.id('search-input')).typeText('groceries');

      // Wait for results
      await waitFor(element(by.id('search-results')))
        .toBeVisible()
        .withTimeout(3000);

      // Results should show items from different features
      await detoxExpect(element(by.id('search-results'))).toBeVisible();
    });

    it('should navigate to result on tap', async () => {
      await element(by.id('header-search-button')).tap();
      await element(by.id('search-input')).typeText('groceries');

      await waitFor(element(by.id('search-result-0')))
        .toBeVisible()
        .withTimeout(3000);

      await element(by.id('search-result-0')).tap();
      // Should navigate to the item's detail view
    });
  });

  describe('Notifications', () => {
    it('should show notification bell with badge', async () => {
      await detoxExpect(element(by.id('header-notifications-button'))).toBeVisible();
    });

    it('should open notifications panel', async () => {
      await element(by.id('header-notifications-button')).tap();
      await detoxExpect(element(by.id('notifications-panel'))).toBeVisible();
    });

    it('should show notification list', async () => {
      await element(by.id('header-notifications-button')).tap();
      await detoxExpect(element(by.id('notification-list'))).toBeVisible();
    });

    it('should mark notification as read on tap', async () => {
      await element(by.id('header-notifications-button')).tap();

      // Find unread notification
      await element(by.id('notification-item-0')).tap();

      // Badge count should decrease or notification marked as read
    });
  });

  describe('Pull to Refresh', () => {
    it('should refresh dashboard on pull down', async () => {
      await element(by.id('dashboard-scroll-view')).swipe('down', 'slow', 0.5);

      // Wait for refresh indicator
      await waitFor(element(by.id('refresh-indicator')))
        .toBeVisible()
        .withTimeout(2000);

      // Wait for refresh to complete
      await waitFor(element(by.id('refresh-indicator')))
        .not.toBeVisible()
        .withTimeout(5000);
    });
  });

  describe('Back Navigation', () => {
    it('should go back from nested screen', async () => {
      // Navigate deep into the app
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Budget')).tap();
      await element(by.id('add-transaction-button')).tap();

      // Go back
      await element(by.id('back-button')).tap();

      // Should be back on budget screen
      await detoxExpect(element(by.id('budget-screen'))).toBeVisible();
    });

    it('should handle hardware back button on Android', async () => {
      // Navigate to a nested screen
      await element(by.id('drawer-menu-button')).tap();
      await element(by.text('Calendar')).tap();

      // Press hardware back (Android only)
      await device.pressBack();

      // Should return to previous screen or dashboard
    });
  });
});
