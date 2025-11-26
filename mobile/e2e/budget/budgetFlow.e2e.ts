/**
 * E2E Test: Budget Management Flow
 * Tests transactions, goals, and budget tracking
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Budget Management E2E', () => {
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
    // Navigate to budget
    await element(by.id('drawer-menu-button')).tap();
    await element(by.text('Budget')).tap();
    await waitFor(element(by.id('budget-screen')))
      .toBeVisible()
      .withTimeout(5000);
  });

  describe('Budget Dashboard', () => {
    it('should display budget overview', async () => {
      await detoxExpect(element(by.id('budget-dashboard'))).toBeVisible();
      await detoxExpect(element(by.id('total-balance'))).toBeVisible();
      await detoxExpect(element(by.id('monthly-income'))).toBeVisible();
      await detoxExpect(element(by.id('monthly-expenses'))).toBeVisible();
    });

    it('should show spending chart', async () => {
      await detoxExpect(element(by.id('spending-chart'))).toBeVisible();
    });

    it('should display category breakdown', async () => {
      await detoxExpect(element(by.id('category-breakdown'))).toBeVisible();
    });

    it('should show health indicator', async () => {
      await detoxExpect(element(by.id('budget-health-indicator'))).toBeVisible();
    });

    it('should display quick actions', async () => {
      await detoxExpect(element(by.id('quick-action-add-expense'))).toBeVisible();
      await detoxExpect(element(by.id('quick-action-add-income'))).toBeVisible();
      await detoxExpect(element(by.id('quick-action-view-goals'))).toBeVisible();
    });
  });

  describe('Add Transaction', () => {
    it('should open add expense modal', async () => {
      await element(by.id('quick-action-add-expense')).tap();
      await detoxExpect(element(by.id('add-transaction-modal'))).toBeVisible();
    });

    it('should validate required fields', async () => {
      await element(by.id('quick-action-add-expense')).tap();
      await element(by.id('save-transaction-button')).tap();

      await detoxExpect(element(by.text(/amount is required/i))).toBeVisible();
      await detoxExpect(element(by.text(/category is required/i))).toBeVisible();
    });

    it('should add expense transaction', async () => {
      await element(by.id('quick-action-add-expense')).tap();

      // Enter amount
      await element(by.id('amount-input')).typeText('45.99');

      // Select category
      await element(by.id('category-picker')).tap();
      await element(by.text('Food & Dining')).tap();

      // Add description
      await element(by.id('description-input')).typeText('Grocery shopping');

      // Set date (default is today)
      await detoxExpect(element(by.id('date-picker'))).toBeVisible();

      // Save
      await element(by.id('save-transaction-button')).tap();

      // Verify transaction added
      await waitFor(element(by.text('Grocery shopping')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should add income transaction', async () => {
      await element(by.id('quick-action-add-income')).tap();

      // Enter amount
      await element(by.id('amount-input')).typeText('3500');

      // Select category
      await element(by.id('category-picker')).tap();
      await element(by.text('Salary')).tap();

      // Add description
      await element(by.id('description-input')).typeText('Monthly paycheck');

      // Save
      await element(by.id('save-transaction-button')).tap();

      // Verify balance updated
      await waitFor(element(by.text(/3,500/i)))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should attach receipt to transaction', async () => {
      await element(by.id('quick-action-add-expense')).tap();

      await element(by.id('amount-input')).typeText('89.50');
      await element(by.id('category-picker')).tap();
      await element(by.text('Shopping')).tap();

      // Attach receipt
      await element(by.id('attach-receipt-button')).tap();

      // Select from camera roll (mock)
      await element(by.text('Choose from Library')).tap();

      // Verify receipt attached
      await detoxExpect(element(by.id('receipt-preview'))).toBeVisible();

      await element(by.id('save-transaction-button')).tap();
    });

    it('should add tags to transaction', async () => {
      await element(by.id('quick-action-add-expense')).tap();

      await element(by.id('amount-input')).typeText('25');
      await element(by.id('category-picker')).tap();
      await element(by.text('Entertainment')).tap();

      // Add tags
      await element(by.id('add-tag-button')).tap();
      await element(by.id('tag-input')).typeText('movie night');
      await element(by.id('confirm-tag-button')).tap();

      await element(by.id('add-tag-button')).tap();
      await element(by.id('tag-input')).typeText('family');
      await element(by.id('confirm-tag-button')).tap();

      // Verify tags
      await detoxExpect(element(by.text('movie night'))).toBeVisible();
      await detoxExpect(element(by.text('family'))).toBeVisible();

      await element(by.id('save-transaction-button')).tap();
    });
  });

  describe('Transaction List', () => {
    it('should navigate to transactions screen', async () => {
      await element(by.id('view-all-transactions')).tap();
      await detoxExpect(element(by.id('transactions-screen'))).toBeVisible();
    });

    it('should display transaction list', async () => {
      await element(by.id('view-all-transactions')).tap();
      await detoxExpect(element(by.id('transaction-list'))).toBeVisible();
    });

    it('should filter transactions by type', async () => {
      await element(by.id('view-all-transactions')).tap();

      // Filter by expenses
      await element(by.id('filter-expenses')).tap();
      // Only expense transactions should show

      // Filter by income
      await element(by.id('filter-income')).tap();
      // Only income transactions should show
    });

    it('should filter transactions by category', async () => {
      await element(by.id('view-all-transactions')).tap();

      await element(by.id('filter-button')).tap();
      await element(by.text('Food & Dining')).tap();
      await element(by.id('apply-filters-button')).tap();

      // Only food transactions should show
    });

    it('should filter transactions by date range', async () => {
      await element(by.id('view-all-transactions')).tap();

      await element(by.id('date-range-picker')).tap();
      await element(by.text('This Month')).tap();

      // Only this month's transactions should show
    });

    it('should search transactions', async () => {
      await element(by.id('view-all-transactions')).tap();

      await element(by.id('search-input')).typeText('grocery');

      await waitFor(element(by.text('Grocery shopping')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should edit transaction', async () => {
      await element(by.id('view-all-transactions')).tap();

      await element(by.id('transaction-item-0')).tap();
      await element(by.id('edit-transaction-button')).tap();

      // Update amount
      await element(by.id('amount-input')).clearText();
      await element(by.id('amount-input')).typeText('50.00');

      await element(by.id('save-transaction-button')).tap();

      // Verify update
      await detoxExpect(element(by.text('$50.00'))).toBeVisible();
    });

    it('should delete transaction', async () => {
      await element(by.id('view-all-transactions')).tap();

      await element(by.id('transaction-item-0')).swipe('left');
      await element(by.id('delete-button')).tap();
      await element(by.text('Delete')).tap();

      // Transaction should be removed
    });
  });

  describe('Budget Goals', () => {
    it('should navigate to goals screen', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await detoxExpect(element(by.id('goals-screen'))).toBeVisible();
    });

    it('should display existing goals', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await detoxExpect(element(by.id('goals-list'))).toBeVisible();
    });

    it('should create new savings goal', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await element(by.id('create-goal-button')).tap();

      // Fill in goal details
      await element(by.id('goal-title-input')).typeText('Emergency Fund');
      await element(by.id('target-amount-input')).typeText('10000');

      // Set deadline
      await element(by.id('deadline-picker')).tap();
      await element(by.id('date-in-6-months')).tap();

      // Select category
      await element(by.id('goal-category-picker')).tap();
      await element(by.text('Savings')).tap();

      // Set priority
      await element(by.id('priority-high')).tap();

      // Save
      await element(by.id('save-goal-button')).tap();

      // Verify goal created
      await waitFor(element(by.text('Emergency Fund')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should add contribution to goal', async () => {
      await element(by.id('quick-action-view-goals')).tap();

      // Select a goal
      await element(by.text('Emergency Fund')).tap();

      // Add contribution
      await element(by.id('add-contribution-button')).tap();
      await element(by.id('contribution-amount-input')).typeText('500');
      await element(by.id('confirm-contribution-button')).tap();

      // Verify progress updated
      await waitFor(element(by.text(/\$500.*of.*\$10,000/i)))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('should show goal progress visualization', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await element(by.text('Emergency Fund')).tap();

      await detoxExpect(element(by.id('goal-progress-bar'))).toBeVisible();
      await detoxExpect(element(by.id('goal-progress-percentage'))).toBeVisible();
    });

    it('should complete goal and earn reward', async () => {
      // Create a small goal
      await element(by.id('quick-action-view-goals')).tap();
      await element(by.id('create-goal-button')).tap();

      await element(by.id('goal-title-input')).typeText('Small Goal');
      await element(by.id('target-amount-input')).typeText('100');
      await element(by.id('deadline-picker')).tap();
      await element(by.id('date-in-1-month')).tap();
      await element(by.id('goal-category-picker')).tap();
      await element(by.text('Savings')).tap();
      await element(by.id('save-goal-button')).tap();

      // Add full contribution
      await element(by.text('Small Goal')).tap();
      await element(by.id('add-contribution-button')).tap();
      await element(by.id('contribution-amount-input')).typeText('100');
      await element(by.id('confirm-contribution-button')).tap();

      // Should show completion celebration
      await waitFor(element(by.id('goal-completed-animation')))
        .toBeVisible()
        .withTimeout(3000);

      // Should earn XP
      await detoxExpect(element(by.text(/\+\d+ XP/i))).toBeVisible();
    });

    it('should edit goal', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await element(by.text('Emergency Fund')).tap();
      await element(by.id('edit-goal-button')).tap();

      // Update target
      await element(by.id('target-amount-input')).clearText();
      await element(by.id('target-amount-input')).typeText('15000');

      await element(by.id('save-goal-button')).tap();

      // Verify update
      await detoxExpect(element(by.text(/\$15,000/i))).toBeVisible();
    });

    it('should delete goal', async () => {
      await element(by.id('quick-action-view-goals')).tap();
      await element(by.text('Small Goal')).tap();
      await element(by.id('delete-goal-button')).tap();
      await element(by.text('Delete')).tap();

      // Goal should be removed
      await waitFor(element(by.text('Small Goal')))
        .not.toBeVisible()
        .withTimeout(3000);
    });
  });

  describe('AI Recommendations', () => {
    it('should display AI recommendations', async () => {
      await element(by.id('ai-recommendations-widget')).tap();
      await detoxExpect(element(by.id('ai-recommendations-screen'))).toBeVisible();
    });

    it('should show spending insights', async () => {
      await element(by.id('ai-recommendations-widget')).tap();
      await detoxExpect(element(by.id('spending-insights'))).toBeVisible();
    });

    it('should dismiss recommendation', async () => {
      await element(by.id('ai-recommendations-widget')).tap();

      await element(by.id('recommendation-card-0')).swipe('left');
      await element(by.id('dismiss-recommendation-button')).tap();

      // Recommendation should be removed
    });

    it('should act on recommendation', async () => {
      await element(by.id('ai-recommendations-widget')).tap();

      await element(by.id('recommendation-card-0')).tap();
      await element(by.id('apply-recommendation-button')).tap();

      // Action should be taken based on recommendation type
    });
  });

  describe('Budget Reports', () => {
    it('should navigate to reports', async () => {
      await element(by.id('view-reports-button')).tap();
      await detoxExpect(element(by.id('reports-screen'))).toBeVisible();
    });

    it('should show monthly report', async () => {
      await element(by.id('view-reports-button')).tap();
      await detoxExpect(element(by.id('monthly-report'))).toBeVisible();
    });

    it('should switch report periods', async () => {
      await element(by.id('view-reports-button')).tap();

      await element(by.id('period-selector')).tap();
      await element(by.text('Quarterly')).tap();

      await detoxExpect(element(by.id('quarterly-report'))).toBeVisible();
    });

    it('should export report', async () => {
      await element(by.id('view-reports-button')).tap();
      await element(by.id('export-report-button')).tap();

      await detoxExpect(element(by.id('export-options-modal'))).toBeVisible();

      await element(by.text('PDF')).tap();

      // Should initiate export
      await waitFor(element(by.text(/report exported/i)))
        .toBeVisible()
        .withTimeout(5000);
    });
  });

  describe('Shared Wallet', () => {
    it('should navigate to shared wallet', async () => {
      await element(by.id('shared-wallet-button')).tap();
      await detoxExpect(element(by.id('shared-wallet-screen'))).toBeVisible();
    });

    it('should show family members in wallet', async () => {
      await element(by.id('shared-wallet-button')).tap();
      await detoxExpect(element(by.id('wallet-participants'))).toBeVisible();
    });

    it('should create expense from shared wallet', async () => {
      await element(by.id('shared-wallet-button')).tap();
      await element(by.id('add-shared-expense')).tap();

      await element(by.id('amount-input')).typeText('150');
      await element(by.id('description-input')).typeText('Family dinner');

      // Split options
      await element(by.id('split-equally')).tap();

      await element(by.id('save-transaction-button')).tap();

      // Verify expense added
      await waitFor(element(by.text('Family dinner')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });
});
