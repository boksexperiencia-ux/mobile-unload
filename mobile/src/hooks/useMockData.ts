/**
 * useMockData Hook
 * Easy access to mock data from any component
 *
 * Usage:
 * const { budget, calendar, tasks } = useMockData();
 * const budgetOnly = useMockData('budget');
 */

import { useMemo } from 'react';
import { getMockData, getAllMockData, isMockDataEnabled } from '@/services/mockData';

/**
 * Hook to access all mock data or specific category
 */
export const useMockData = (category?: string) => {
  const mockData = useMemo(() => {
    if (!isMockDataEnabled()) {
      return null;
    }

    if (category) {
      return getMockData(category);
    }

    return getAllMockData();
  }, [category]);

  return mockData;
};

/**
 * Hook to access budget mock data
 */
export const useMockBudget = () => {
  return useMockData('budget');
};

/**
 * Hook to access calendar mock data
 */
export const useMockCalendar = () => {
  return useMockData('calendar');
};

/**
 * Hook to access tasks mock data
 */
export const useMockTasks = () => {
  return useMockData('tasks');
};

/**
 * Hook to access quests mock data
 */
export const useMockQuests = () => {
  return useMockData('quests');
};

/**
 * Hook to access chat mock data
 */
export const useMockChat = () => {
  return useMockData('chat');
};

/**
 * Hook to access meals mock data
 */
export const useMockMeals = () => {
  return useMockData('meals');
};

/**
 * Hook to access achievements mock data
 */
export const useMockAchievements = () => {
  return useMockData('achievements');
};

/**
 * Hook to access family mock data
 */
export const useMockFamily = () => {
  return useMockData('family');
};

/**
 * Hook to access analytics mock data
 */
export const useMockAnalytics = () => {
  return useMockData('analytics');
};

/**
 * Hook to access notifications mock data
 */
export const useMockNotifications = () => {
  return useMockData('notifications');
};

/**
 * Hook to get data with fallback
 * Tries to use real data first, falls back to mock data if empty/unavailable
 */
export const useDataWithFallback = <T,>(
  realData: T | null | undefined,
  mockDataCategory: string
): T => {
  const mockData = useMockData(mockDataCategory);

  return useMemo(() => {
    // If real data exists and is not empty, use it
    if (realData) {
      if (Array.isArray(realData) && realData.length > 0) {
        return realData;
      }
      if (typeof realData === 'object' && Object.keys(realData).length > 0) {
        return realData;
      }
    }

    // Fall back to mock data
    return mockData || realData;
  }, [realData, mockData]);
};

export default useMockData;
