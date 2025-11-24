/**
 * E2E Test: Meal Gamification Flow
 * Tests XP system, achievements, streaks, and family competitions
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Meal Gamification E2E', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should earn XP for creating a meal plan', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    // Add a meal
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Chicken Alfredo')).tap();
    await element(by.id('date-picker-button')).tap();
    await element(by.id('calendar-date-20')).tap();
    await element(by.id('save-meal-button')).tap();

    // Verify XP notification
    await waitFor(element(by.text(/\+20 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify XP animation plays
    await detoxExpect(element(by.id('xp-notification-animation'))).toBeVisible();
  });

  it('should track and display meal planning streak', async () => {
    // Navigate to meal streaks screen
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Streaks')).tap();

    // Verify streak screen
    await detoxExpect(element(by.id('meal-streaks-screen'))).toBeVisible();

    // Verify current streak is displayed
    await detoxExpect(element(by.id('current-streak-display'))).toBeVisible();
    await detoxExpect(element(by.text(/day streak/i))).toBeVisible();

    // Verify streak calendar
    await detoxExpect(element(by.id('streak-calendar'))).toBeVisible();

    // Verify streak milestones
    await detoxExpect(element(by.text(/next milestone/i))).toBeVisible();
  });

  it('should maintain streak when planning meals daily', async () => {
    // Day 1: Add meal
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();
    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Chicken Alfredo')).tap();
    await element(by.id('save-meal-button')).tap();

    // Check streak
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Streaks')).tap();
    await detoxExpect(element(by.text('1 day streak'))).toBeVisible();

    // Simulate next day (in a real test, would use mock date)
    // For now, verify streak indicator shows active
    await detoxExpect(element(by.id('streak-active-indicator'))).toBeVisible();
  });

  it('should unlock achievement for first meal plan', async () => {
    // Create first meal plan
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    await element(by.id('add-meal-button')).tap();
    await element(by.id('recipe-picker')).tap();
    await element(by.text('Pasta Carbonara')).tap();
    await element(by.id('save-meal-button')).tap();

    // Verify achievement unlock modal
    await waitFor(element(by.id('achievement-unlock-modal')))
      .toBeVisible()
      .withTimeout(3000);

    // Verify achievement details
    await detoxExpect(element(by.text(/first steps/i))).toBeVisible();
    await detoxExpect(element(by.text(/created your first meal plan/i))).toBeVisible();

    // Verify XP bonus
    await detoxExpect(element(by.text(/\+50 XP/i))).toBeVisible();

    // Close modal
    await element(by.id('close-achievement-modal-button')).tap();
  });

  it('should view all meal achievements', async () => {
    // Navigate to achievements screen
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Achievements')).tap();

    // Verify achievements screen
    await detoxExpect(element(by.id('meal-achievements-screen'))).toBeVisible();

    // Verify achievement categories
    await detoxExpect(element(by.text('Planning'))).toBeVisible();
    await detoxExpect(element(by.text('Cooking'))).toBeVisible();
    await detoxExpect(element(by.text('Sharing'))).toBeVisible();

    // Scroll through achievements
    await element(by.id('achievements-list')).scrollTo('bottom');

    // Tap on an achievement to see details
    await element(by.id('achievement-meal-master')).tap();

    // Verify achievement details modal
    await detoxExpect(element(by.text(/meal master/i))).toBeVisible();
    await detoxExpect(element(by.text(/progress/i))).toBeVisible();
  });

  it('should show achievement progress', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Achievements')).tap();

    // Tap on a multi-level achievement
    await element(by.id('achievement-recipe-explorer')).tap();

    // Verify progress bar
    await detoxExpect(element(by.id('achievement-progress-bar'))).toBeVisible();

    // Verify progress text (e.g., "3/10 recipes discovered")
    await detoxExpect(element(by.text(/\d+\/\d+/i))).toBeVisible();

    // Verify next milestone
    await detoxExpect(element(by.text(/next level/i))).toBeVisible();
  });

  it('should view meal progress dashboard', async () => {
    // Navigate to progress dashboard
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Progress')).tap();

    // Verify dashboard screen
    await detoxExpect(element(by.id('meal-progress-dashboard'))).toBeVisible();

    // Verify key stats are displayed
    await detoxExpect(element(by.text('Meals Planned'))).toBeVisible();
    await detoxExpect(element(by.text('Meals Completed'))).toBeVisible();
    await detoxExpect(element(by.text('Recipes Tried'))).toBeVisible();
    await detoxExpect(element(by.text('Total XP Earned'))).toBeVisible();

    // Verify charts
    await detoxExpect(element(by.id('meals-per-week-chart'))).toBeVisible();
    await detoxExpect(element(by.id('meal-type-breakdown-chart'))).toBeVisible();

    // Scroll to see more stats
    await element(by.id('dashboard-scroll')).scrollTo('bottom');

    // Verify historical data
    await detoxExpect(element(by.text(/this month/i))).toBeVisible();
  });

  it('should export meal statistics', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Progress')).tap();

    // Tap export button
    await element(by.id('export-stats-button')).tap();

    // Choose format
    await element(by.text('PDF Report')).tap();

    // Verify XP for export
    await waitFor(element(by.text(/\+20 XP/i)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should join family cooking competition', async () => {
    // Navigate to family competitions
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Family Competitions')).tap();

    // Verify competitions screen
    await detoxExpect(element(by.id('family-competitions-screen'))).toBeVisible();

    // Tap on active competition
    await element(by.id('competition-weekly-chef')).tap();

    // Verify competition details
    await detoxExpect(element(by.text(/weekly chef challenge/i))).toBeVisible();
    await detoxExpect(element(by.text(/leaderboard/i))).toBeVisible();

    // Verify family members in leaderboard
    await detoxExpect(element(by.id('leaderboard-list'))).toBeVisible();

    // Verify your position
    await detoxExpect(element(by.id('your-rank-display'))).toBeVisible();
  });

  it('should create new family competition', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Family Competitions')).tap();

    // Tap create competition
    await element(by.id('create-competition-button')).tap();

    // Select competition type
    await element(by.id('competition-type-picker')).tap();
    await element(by.text('Most Meals Cooked')).tap();

    // Set duration
    await element(by.id('duration-picker')).tap();
    await element(by.text('1 Week')).tap();

    // Set prize/reward
    await element(by.id('reward-input')).typeText('Winner picks dinner');

    // Create competition
    await element(by.id('create-competition-confirm-button')).tap();

    // Verify XP reward
    await waitFor(element(by.text(/\+30 XP/i)))
      .toBeVisible()
      .withTimeout(3000);

    // Verify competition appears in list
    await detoxExpect(element(by.text('Most Meals Cooked'))).toBeVisible();
  });

  it('should earn bonus XP for completing weekly goal', async () => {
    // Plan 7 meals (to complete weekly goal)
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Planner')).tap();

    const recipes = ['Chicken', 'Beef', 'Fish', 'Pasta', 'Salad', 'Soup', 'Tacos'];

    for (let i = 0; i < 7; i++) {
      await element(by.id('add-meal-button')).tap();
      await element(by.id('recipe-picker')).tap();
      await element(by.text(recipes[i])).atIndex(0).tap();
      await element(by.id('save-meal-button')).tap();

      await waitFor(element(by.text(/meal added/i)))
        .toBeVisible()
        .withTimeout(2000);
    }

    // Verify weekly goal completion notification
    await waitFor(element(by.text(/weekly goal complete/i)))
      .toBeVisible()
      .withTimeout(5000);

    // Verify bonus XP
    await detoxExpect(element(by.text(/\+100 XP bonus/i))).toBeVisible();

    // Verify achievement unlock
    await detoxExpect(element(by.text(/week planner/i))).toBeVisible();
  });

  it('should show XP breakdown in profile', async () => {
    // Navigate to profile
    await element(by.id('profile-button')).tap();

    // Scroll to XP section
    await element(by.id('profile-scroll')).scroll(200, 'down');

    // Tap on XP display to see breakdown
    await element(by.id('xp-display')).tap();

    // Verify XP breakdown modal
    await detoxExpect(element(by.id('xp-breakdown-modal'))).toBeVisible();

    // Verify XP by category
    await detoxExpect(element(by.text('Meal Planning XP'))).toBeVisible();
    await detoxExpect(element(by.text('Recipe Discovery XP'))).toBeVisible();
    await detoxExpect(element(by.text('Shopping XP'))).toBeVisible();
    await detoxExpect(element(by.text('Achievement XP'))).toBeVisible();

    // Verify total XP
    await detoxExpect(element(by.id('total-xp-display'))).toBeVisible();
  });

  it('should share achievement on social media', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Achievements')).tap();

    // Tap on unlocked achievement
    await element(by.id('achievement-first-steps')).tap();

    // Tap share button
    await element(by.id('share-achievement-button')).tap();

    // Verify XP for sharing
    await waitFor(element(by.text(/\+25 XP/i)))
      .toBeVisible()
      .withTimeout(2000);

    // Note: Actual share is platform-specific
  });

  it('should show streak recovery option', async () => {
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Meal Streaks')).tap();

    // Simulate broken streak (would need mock data in real test)
    // Tap on broken streak indicator
    await element(by.id('broken-streak-indicator')).tap();

    // Verify recovery option
    await detoxExpect(element(by.text(/recover your streak/i))).toBeVisible();

    // Verify cost (e.g., coins or premium feature)
    await detoxExpect(element(by.text(/recovery/i))).toBeVisible();

    // Tap recover (if user has currency)
    await element(by.id('recover-streak-button')).tap();

    // Verify streak is restored
    await waitFor(element(by.text(/streak recovered/i)))
      .toBeVisible()
      .withTimeout(2000);
  });
});
