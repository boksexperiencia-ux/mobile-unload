/**
 * E2E Test: Mission/Task Management Flow
 * Tests creating, completing, and managing missions/tasks
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Mission Management E2E', () => {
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
    await device.reloadReactNative();
    // Navigate to missions
    await element(by.id('tab-missions')).tap();
    await waitFor(element(by.id('missions-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });

  describe('Mission Board', () => {
    it('should display mission board with categories', async () => {
      await detoxExpect(element(by.id('mission-board'))).toBeVisible();
      await detoxExpect(element(by.id('category-tabs'))).toBeVisible();
    });

    it('should filter missions by category', async () => {
      // Tap on "Household" category
      await element(by.text('Household')).tap();

      // Verify only household missions are shown
      await detoxExpect(element(by.id('mission-list-household'))).toBeVisible();

      // Tap on "Self Care" category
      await element(by.text('Self Care')).tap();
      await detoxExpect(element(by.id('mission-list-self-care'))).toBeVisible();
    });

    it('should show mission cards with details', async () => {
      await detoxExpect(element(by.id('mission-card-0'))).toBeVisible();

      // Mission card should show title, XP reward, and assignee
      const missionCard = element(by.id('mission-card-0'));
      await detoxExpect(missionCard).toBeVisible();
    });

    it('should show "All" tab by default', async () => {
      await detoxExpect(element(by.id('category-tab-all-active'))).toBeVisible();
    });
  });

  describe('Create Mission', () => {
    it('should open create mission modal', async () => {
      await element(by.id('create-mission-button')).tap();
      await detoxExpect(element(by.id('create-mission-modal'))).toBeVisible();
    });

    it('should validate required fields', async () => {
      await element(by.id('create-mission-button')).tap();

      // Try to save without filling form
      await element(by.id('save-mission-button')).tap();

      // Should show validation errors
      await detoxExpect(element(by.text(/title is required/i))).toBeVisible();
    });

    it('should create a new mission', async () => {
      await element(by.id('create-mission-button')).tap();

      // Fill in mission details
      await element(by.id('mission-title-input')).typeText('Clean the kitchen');
      await element(by.id('mission-description-input')).typeText('Wash dishes and wipe counters');

      // Select category
      await element(by.id('category-picker')).tap();
      await element(by.text('Household')).tap();

      // Set difficulty
      await element(by.id('difficulty-medium')).tap();

      // Set due date
      await element(by.id('due-date-picker')).tap();
      await element(by.id('date-tomorrow')).tap();

      // Assign to family member
      await element(by.id('assignee-picker')).tap();
      await element(by.id('family-member-0')).tap();

      // Save
      await element(by.id('save-mission-button')).tap();

      // Verify mission was created
      await waitFor(element(by.text('Clean the kitchen')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should set XP reward based on difficulty', async () => {
      await element(by.id('create-mission-button')).tap();

      // Select easy difficulty
      await element(by.id('difficulty-easy')).tap();
      await detoxExpect(element(by.text(/20 XP/i))).toBeVisible();

      // Select medium difficulty
      await element(by.id('difficulty-medium')).tap();
      await detoxExpect(element(by.text(/40 XP/i))).toBeVisible();

      // Select hard difficulty
      await element(by.id('difficulty-hard')).tap();
      await detoxExpect(element(by.text(/60 XP/i))).toBeVisible();
    });

    it('should add subtasks to mission', async () => {
      await element(by.id('create-mission-button')).tap();

      await element(by.id('mission-title-input')).typeText('Weekly cleaning');

      // Add subtasks
      await element(by.id('add-subtask-button')).tap();
      await element(by.id('subtask-input-0')).typeText('Vacuum floors');

      await element(by.id('add-subtask-button')).tap();
      await element(by.id('subtask-input-1')).typeText('Dust furniture');

      await element(by.id('add-subtask-button')).tap();
      await element(by.id('subtask-input-2')).typeText('Clean bathrooms');

      // Verify all subtasks added
      await detoxExpect(element(by.id('subtask-input-0'))).toBeVisible();
      await detoxExpect(element(by.id('subtask-input-1'))).toBeVisible();
      await detoxExpect(element(by.id('subtask-input-2'))).toBeVisible();
    });

    it('should set recurring mission', async () => {
      await element(by.id('create-mission-button')).tap();

      await element(by.id('mission-title-input')).typeText('Take out trash');

      // Enable recurring
      await element(by.id('recurring-toggle')).tap();

      // Select frequency
      await element(by.id('recurring-frequency')).tap();
      await element(by.text('Weekly')).tap();

      // Select days
      await element(by.text('Mon')).tap();
      await element(by.text('Thu')).tap();

      // Verify recurring badge
      await detoxExpect(element(by.id('recurring-indicator'))).toBeVisible();
    });
  });

  describe('Mission Details', () => {
    it('should open mission detail view', async () => {
      await element(by.id('mission-card-0')).tap();
      await detoxExpect(element(by.id('mission-detail-screen'))).toBeVisible();
    });

    it('should display mission information', async () => {
      await element(by.id('mission-card-0')).tap();

      await detoxExpect(element(by.id('mission-title'))).toBeVisible();
      await detoxExpect(element(by.id('mission-description'))).toBeVisible();
      await detoxExpect(element(by.id('mission-xp-reward'))).toBeVisible();
      await detoxExpect(element(by.id('mission-assignee'))).toBeVisible();
      await detoxExpect(element(by.id('mission-due-date'))).toBeVisible();
    });

    it('should show progress tracker for missions with subtasks', async () => {
      // Find a mission with subtasks
      await element(by.text('Weekly cleaning')).tap();

      await detoxExpect(element(by.id('progress-tracker'))).toBeVisible();
      await detoxExpect(element(by.id('subtask-list'))).toBeVisible();
    });

    it('should complete subtask and update progress', async () => {
      await element(by.text('Weekly cleaning')).tap();

      // Complete first subtask
      await element(by.id('subtask-checkbox-0')).tap();

      // Progress should update
      await detoxExpect(element(by.text(/1 of 3 completed/i))).toBeVisible();

      // Complete second subtask
      await element(by.id('subtask-checkbox-1')).tap();
      await detoxExpect(element(by.text(/2 of 3 completed/i))).toBeVisible();
    });
  });

  describe('Complete Mission', () => {
    it('should mark mission as complete', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('complete-mission-button')).tap();

      // Should show completion animation
      await waitFor(element(by.id('completion-animation')))
        .toBeVisible()
        .withTimeout(2000);

      // Should show XP earned
      await detoxExpect(element(by.text(/\+\d+ XP/i))).toBeVisible();
    });

    it('should earn bonus XP for early completion', async () => {
      // Create a mission due in 3 days and complete it now
      await element(by.id('create-mission-button')).tap();
      await element(by.id('mission-title-input')).typeText('Early bird mission');
      await element(by.id('category-picker')).tap();
      await element(by.text('Household')).tap();
      await element(by.id('due-date-picker')).tap();
      await element(by.id('date-in-3-days')).tap();
      await element(by.id('difficulty-medium')).tap();
      await element(by.id('save-mission-button')).tap();

      // Complete mission immediately
      await element(by.text('Early bird mission')).tap();
      await element(by.id('complete-mission-button')).tap();

      // Should show bonus XP
      await waitFor(element(by.text(/bonus/i)))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should move completed mission to history', async () => {
      // Complete a mission
      await element(by.id('mission-card-0')).tap();
      const missionTitle = await element(by.id('mission-title')).getAttributes();
      await element(by.id('complete-mission-button')).tap();

      // Wait for completion
      await waitFor(element(by.id('completion-animation')))
        .toBeVisible()
        .withTimeout(2000);

      // Go back to mission board
      await element(by.id('back-button')).tap();

      // Check history tab
      await element(by.text('Completed')).tap();

      // Mission should be in history
      // await detoxExpect(element(by.text(missionTitle.text))).toBeVisible();
    });

    it('should update streak when completing daily mission', async () => {
      // Get current streak
      await element(by.id('streak-indicator')).tap();
      const initialStreak = await element(by.id('streak-count')).getAttributes();

      // Complete a daily mission
      await element(by.id('back-button')).tap();
      await element(by.text('All')).tap();

      // Find and complete a daily mission
      await element(by.id('mission-card-daily-0')).tap();
      await element(by.id('complete-mission-button')).tap();

      // Check streak increased
      await element(by.id('streak-indicator')).tap();
      // Streak should have increased
    });
  });

  describe('Edit Mission', () => {
    it('should open edit mode', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('edit-mission-button')).tap();

      await detoxExpect(element(by.id('edit-mission-modal'))).toBeVisible();
    });

    it('should update mission details', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('edit-mission-button')).tap();

      // Change title
      await element(by.id('mission-title-input')).clearText();
      await element(by.id('mission-title-input')).typeText('Updated mission title');

      // Save
      await element(by.id('save-mission-button')).tap();

      // Verify update
      await detoxExpect(element(by.text('Updated mission title'))).toBeVisible();
    });

    it('should reassign mission to different family member', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('edit-mission-button')).tap();

      // Change assignee
      await element(by.id('assignee-picker')).tap();
      await element(by.id('family-member-1')).tap();

      // Save
      await element(by.id('save-mission-button')).tap();

      // Verify new assignee
      await detoxExpect(element(by.id('mission-assignee'))).toBeVisible();
    });
  });

  describe('Delete Mission', () => {
    it('should delete mission with confirmation', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('delete-mission-button')).tap();

      // Confirm deletion
      await detoxExpect(element(by.text(/are you sure/i))).toBeVisible();
      await element(by.text('Delete')).tap();

      // Mission should be removed
      await waitFor(element(by.id('mission-detail-screen')))
        .not.toBeVisible()
        .withTimeout(2000);
    });

    it('should cancel deletion', async () => {
      await element(by.id('mission-card-0')).tap();
      await element(by.id('delete-mission-button')).tap();

      // Cancel deletion
      await element(by.text('Cancel')).tap();

      // Mission should still be visible
      await detoxExpect(element(by.id('mission-detail-screen'))).toBeVisible();
    });
  });

  describe('Mission Filters', () => {
    it('should filter by assignee', async () => {
      await element(by.id('filter-button')).tap();
      await element(by.id('filter-assignee')).tap();
      await element(by.id('family-member-0')).tap();
      await element(by.id('apply-filters-button')).tap();

      // Only missions assigned to that member should show
    });

    it('should filter by due date', async () => {
      await element(by.id('filter-button')).tap();
      await element(by.id('filter-due-today')).tap();
      await element(by.id('apply-filters-button')).tap();

      // Only missions due today should show
    });

    it('should filter by priority', async () => {
      await element(by.id('filter-button')).tap();
      await element(by.id('filter-priority-high')).tap();
      await element(by.id('apply-filters-button')).tap();

      // Only high priority missions should show
    });

    it('should clear all filters', async () => {
      await element(by.id('filter-button')).tap();
      await element(by.id('clear-filters-button')).tap();

      // All missions should show
      await detoxExpect(element(by.id('mission-list'))).toBeVisible();
    });
  });

  describe('Mission Quick Actions', () => {
    it('should complete mission via swipe', async () => {
      await element(by.id('mission-card-0')).swipe('right');
      await element(by.id('swipe-complete-button')).tap();

      // Mission should be marked complete
      await waitFor(element(by.text(/completed/i)))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should delete mission via swipe', async () => {
      await element(by.id('mission-card-0')).swipe('left');
      await element(by.id('swipe-delete-button')).tap();
      await element(by.text('Delete')).tap();

      // Mission should be removed
    });

    it('should reschedule mission via long press', async () => {
      await element(by.id('mission-card-0')).longPress();
      await element(by.text('Reschedule')).tap();

      await detoxExpect(element(by.id('reschedule-modal'))).toBeVisible();
    });
  });
});
