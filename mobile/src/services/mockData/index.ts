/**
 * Mock Data Service
 * Central service for initializing and managing mock data
 *
 * Usage:
 * import { initializeMockData, getMockData } from '@/services/mockData';
 *
 * // Initialize on app start
 * initializeMockData();
 *
 * // Get specific mock data
 * const budgetData = getMockData('budget');
 */

import {
  mockFamily,
  generateMockBudgetData,
  generateMockCalendarData,
  generateMockTasksData,
  generateMockQuestsData,
} from './mockDataGenerator';

import {
  generateMockChatData,
  generateMockMealsData,
  generateMockAchievementsData,
  generateMockHealthData,
} from './mockDataGenerator2';

// Enable/disable mock data (can be configured via environment or feature flag)
let mockDataEnabled = __DEV__; // Enable in development by default

// Store all generated mock data
let mockDataStore: any = null;

/**
 * Initialize all mock data
 */
export const initializeMockData = () => {
  if (!mockDataEnabled) {
    console.log('📊 Mock data is disabled');
    return null;
  }

  console.log('📊 Generating mock data for UI/UX review...');

  try {
    const budgetData = generateMockBudgetData();
    const calendarData = generateMockCalendarData();
    const tasksData = generateMockTasksData();
    const questsData = generateMockQuestsData();
    const chatData = generateMockChatData();
    const mealsData = generateMockMealsData();
    const achievementsData = generateMockAchievementsData();
    const healthData = generateMockHealthData();

    mockDataStore = {
      family: mockFamily,
      budget: budgetData,
      calendar: calendarData,
      tasks: tasksData,
      quests: questsData,
      chat: chatData,
      meals: mealsData,
      achievements: achievementsData,
      health: healthData,
      // Analytics mock data
      analytics: {
        analyticsSummary: {
          queuedEvents: 127,
          isEnabled: true,
          lastSync: new Date().toISOString(),
        },
        crashReports: [],
        performanceSummary: {
          totalMetrics: 248,
          screenMetrics: 45,
          averageScreenLoadTime: 285,
          averageAPIResponseTime: 420,
          memoryUsage: 156 * 1024 * 1024, // 156 MB
        },
        feedbackAnalytics: {
          totalSubmissions: 34,
          averageRating: 4.6,
          responseRate: 87,
          topCategories: [
            { category: 'Budget', count: 12 },
            { category: 'Calendar', count: 9 },
            { category: 'Tasks', count: 7 },
            { category: 'Meals', count: 6 },
          ],
        },
        abTestingSummary: {
          activeTests: 3,
          userAssignments: 2,
          totalParticipants: 156,
        },
        featureUsageStats: [
          { featureId: 'budget', featureName: 'Budget Tracker', category: 'Finance', usageCount: 342, uniqueUsers: new Set(['user-001', 'user-002']) },
          { featureId: 'calendar', featureName: 'Family Calendar', category: 'Planning', usageCount: 289, uniqueUsers: new Set(['user-001', 'user-002', 'user-003']) },
          { featureId: 'tasks', featureName: 'Task Manager', category: 'Productivity', usageCount: 456, uniqueUsers: new Set(['user-001', 'user-002', 'user-003', 'user-004']) },
          { featureId: 'chat', featureName: 'Family Chat', category: 'Communication', usageCount: 523, uniqueUsers: new Set(mockFamily.members.map(m => m.id)) },
          { featureId: 'meals', featureName: 'Meal Planner', category: 'Planning', usageCount: 178, uniqueUsers: new Set(['user-001', 'user-002']) },
        ],
      },
      // Notifications mock data
      notifications: [
        {
          id: 'notif-001',
          title: 'Task Completed',
          body: 'Sofia completed "Clean bedroom"',
          type: 'task_completed',
          timestamp: new Date().toISOString(),
          read: false,
          icon: '✅',
        },
        {
          id: 'notif-002',
          title: 'Budget Alert',
          body: 'You\'ve spent 85% of your dining budget',
          type: 'budget_alert',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
          icon: '💰',
        },
        {
          id: 'notif-003',
          title: 'Upcoming Event',
          body: 'Soccer practice in 1 hour',
          type: 'calendar_reminder',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          read: true,
          icon: '⚽',
        },
        {
          id: 'notif-004',
          title: 'Achievement Unlocked',
          body: 'Sofia earned "Perfect Week" badge!',
          type: 'achievement',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          read: true,
          icon: '🏆',
        },
        {
          id: 'notif-005',
          title: 'New Message',
          body: 'Carlos: Don\'t forget to pick up groceries',
          type: 'chat_message',
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          read: true,
          icon: '💬',
        },
      ],
      // Goals/Renewals mock data
      goals: [
        {
          id: 'goal-001',
          title: 'Save $5000 for vacation',
          description: 'Family trip to Disney World',
          type: 'savings',
          targetAmount: 5000,
          currentAmount: 3200,
          targetDate: '2025-07-01',
          icon: '🏖️',
          progress: 64,
        },
        {
          id: 'goal-002',
          title: 'Pay off credit card',
          description: 'Clear $2000 balance',
          type: 'debt',
          targetAmount: 2000,
          currentAmount: 800,
          targetDate: '2025-06-01',
          icon: '💳',
          progress: 40,
        },
        {
          id: 'goal-003',
          title: 'Emergency fund',
          description: 'Build 6-month emergency fund',
          type: 'savings',
          targetAmount: 20000,
          currentAmount: 8500,
          targetDate: '2026-01-01',
          icon: '🛡️',
          progress: 42,
        },
      ],
      renewals: [
        {
          id: 'renewal-001',
          name: 'Netflix Subscription',
          category: 'Entertainment',
          amount: 15.99,
          frequency: 'monthly',
          nextDate: '2025-12-05',
          icon: '🎬',
          autoRenew: true,
        },
        {
          id: 'renewal-002',
          name: 'Car Insurance',
          category: 'Insurance',
          amount: 145,
          frequency: 'monthly',
          nextDate: '2025-12-01',
          icon: '🚗',
          autoRenew: true,
        },
        {
          id: 'renewal-003',
          name: 'Gym Membership',
          category: 'Health',
          amount: 50,
          frequency: 'monthly',
          nextDate: '2025-12-10',
          icon: '💪',
          autoRenew: true,
        },
        {
          id: 'renewal-004',
          name: 'Amazon Prime',
          category: 'Shopping',
          amount: 139,
          frequency: 'yearly',
          nextDate: '2025-03-15',
          icon: '📦',
          autoRenew: true,
        },
      ],
    };

    console.log('✅ Mock data initialized successfully');
    console.log(`   - Family: ${mockFamily.name} with ${mockFamily.members.length} members`);
    console.log(`   - Budget: ${budgetData.transactions.length} transactions`);
    console.log(`   - Calendar: ${calendarData.length} events`);
    console.log(`   - Tasks: ${tasksData.length} tasks`);
    console.log(`   - Quests: ${questsData.length} quests`);
    console.log(`   - Chat: ${chatData.messages.length} messages in ${chatData.channels.length} channels`);
    console.log(`   - Meals: ${mealsData.recipes.length} recipes, ${mealsData.mealPlan.length} days planned`);
    console.log(`   - Achievements: ${achievementsData.achievements.length} achievements`);
    console.log(`   - Rewards: ${achievementsData.rewards.length} rewards`);

    return mockDataStore;
  } catch (error) {
    console.error('❌ Error generating mock data:', error);
    return null;
  }
};

/**
 * Get all mock data
 */
export const getAllMockData = () => {
  if (!mockDataStore) {
    return initializeMockData();
  }
  return mockDataStore;
};

/**
 * Get specific mock data by category
 */
export const getMockData = (category: string) => {
  if (!mockDataStore) {
    initializeMockData();
  }
  return mockDataStore?.[category] || null;
};

/**
 * Check if mock data is enabled
 */
export const isMockDataEnabled = () => mockDataEnabled;

/**
 * Enable/disable mock data
 */
export const setMockDataEnabled = (enabled: boolean) => {
  mockDataEnabled = enabled;
  if (enabled && !mockDataStore) {
    initializeMockData();
  }
};

/**
 * Reset mock data (regenerate all)
 */
export const resetMockData = () => {
  mockDataStore = null;
  return initializeMockData();
};

/**
 * Get mock user data
 */
export const getMockUser = (userId?: string) => {
  if (!mockDataStore) {
    initializeMockData();
  }

  if (userId) {
    return mockFamily.members.find(m => m.id === userId);
  }

  // Return first parent as default user
  return mockFamily.members[0];
};

/**
 * Get mock family
 */
export const getMockFamily = () => {
  return mockFamily;
};

// Auto-initialize on import in development
if (__DEV__) {
  initializeMockData();
}

export default {
  initializeMockData,
  getAllMockData,
  getMockData,
  isMockDataEnabled,
  setMockDataEnabled,
  resetMockData,
  getMockUser,
  getMockFamily,
};
