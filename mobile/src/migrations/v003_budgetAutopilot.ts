/**
 * Migration v003: Budget Autopilot
 *
 * Adds recurring bills and autopilot settings for budget management.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Migration } from './migrationManager';

const KEYS = {
  BUDGET_DATA: '@nestquest:budget_data',
  RECURRING_BILLS: '@nestquest:recurring_bills',
  AUTOPILOT_SETTINGS: '@nestquest:autopilot_settings',
};

export const migration003: Migration = {
  version: 3,
  name: 'budget_autopilot',
  description: 'Add recurring bills and budget autopilot features',

  up: async () => {
    // Migrate existing budget data to add autopilot fields
    const budgetDataStr = await AsyncStorage.getItem(KEYS.BUDGET_DATA);

    if (budgetDataStr) {
      const budgetData = JSON.parse(budgetDataStr);

      // Add new fields to existing budget data
      const updatedBudgetData = {
        ...budgetData,
        recurringTransactionsEnabled: true,
        smartCategorization: true,
        version: 3,
      };

      await AsyncStorage.setItem(KEYS.BUDGET_DATA, JSON.stringify(updatedBudgetData));
    }

    // Initialize recurring bills storage
    const existingBills = await AsyncStorage.getItem(KEYS.RECURRING_BILLS);
    if (!existingBills) {
      const defaultBillsData = {
        bills: [],
        totalMonthlyAmount: 0,
        nextDueDate: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 3,
      };
      await AsyncStorage.setItem(KEYS.RECURRING_BILLS, JSON.stringify(defaultBillsData));
    }

    // Initialize autopilot settings
    const existingAutopilot = await AsyncStorage.getItem(KEYS.AUTOPILOT_SETTINGS);
    if (!existingAutopilot) {
      const defaultAutopilotSettings = {
        budgetAutopilot: {
          enabled: false,
          globalMode: 'semi_auto',
          lowBalanceThreshold: 100,
          lowBalanceAction: 'notify',
          notifyOnPayment: true,
          notifyOnFailure: true,
          approvalRequired: true,
          approvalThreshold: 500,
        },
        mealAutopilot: {
          enabled: false,
          schedule: 'weekly',
          generateOnDay: 0,
          planAheadDays: 7,
          requireApproval: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 3,
      };
      await AsyncStorage.setItem(KEYS.AUTOPILOT_SETTINGS, JSON.stringify(defaultAutopilotSettings));
    }

    console.log('Migration v003: Budget autopilot added');
  },

  down: async () => {
    // Rollback: Remove autopilot data
    await AsyncStorage.multiRemove([
      KEYS.RECURRING_BILLS,
      KEYS.AUTOPILOT_SETTINGS,
    ]);

    // Remove autopilot fields from budget data
    const budgetDataStr = await AsyncStorage.getItem(KEYS.BUDGET_DATA);
    if (budgetDataStr) {
      const budgetData = JSON.parse(budgetDataStr);
      const { recurringTransactionsEnabled, smartCategorization, version, ...rest } = budgetData;
      await AsyncStorage.setItem(KEYS.BUDGET_DATA, JSON.stringify({ ...rest, version: 2 }));
    }

    console.log('Migration v003: Rolled back budget autopilot');
  },
};

export default migration003;
