/**
 * Badge Service
 * Syncs badges from feature modules to the app grid
 */

import { store } from '@/store';
import { updateBadges, updateBadge } from '../store/appGridSlice';
import type { AppBadge, AppFeatureId } from '../types/appGrid';

/**
 * Calculate badge for chat app
 * Shows unread message count
 */
export const getChatBadge = (): AppBadge | null => {
  const state = store.getState();
  const { unreadCount } = state.chat;

  if (unreadCount > 0) {
    return {
      type: 'number',
      count: unreadCount,
      color: '#FF6B6B',
    };
  }

  return null;
};

/**
 * Calculate badge for missions/tasks app
 * Shows pending tasks count
 */
export const getMissionsBadge = (): AppBadge | null => {
  const state = store.getState();
  const pendingMissions = state.missions.missions.filter(
    (m) => m.status === 'available' || m.status === 'in_progress'
  );

  const pendingCount = pendingMissions.length;

  if (pendingCount > 0) {
    return {
      type: 'number',
      count: pendingCount,
      color: '#4ECDC4',
    };
  }

  return null;
};

/**
 * Calculate badge for calendar app
 * Shows today's events count
 */
export const getCalendarBadge = (): AppBadge | null => {
  const state = store.getState();
  const today = new Date().toISOString().split('T')[0];

  const todayEvents = state.calendar.events.filter((event) => {
    const eventDate = new Date(event.startDate).toISOString().split('T')[0];
    return eventDate === today;
  });

  const eventCount = todayEvents.length;

  if (eventCount > 0) {
    return {
      type: 'number',
      count: eventCount,
      color: '#FF6B6B',
    };
  }

  return null;
};

/**
 * Calculate badge for budget app
 * Shows pending transactions or budget alerts
 */
export const getBudgetBadge = (): AppBadge | null => {
  const state = store.getState();

  // Note: Transaction type doesn't have a status property
  // Just count recent transactions or goals that need attention
  const recentTransactions = state.budget.transactions || [];

  // Check for active goals that are approaching deadline
  const goals = state.budget.goals || [];
  const goalsNeedingAttention = goals.filter((goal) => {
    if (goal.status !== 'active') return false;
    const daysToDeadline = Math.floor(
      (new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return daysToDeadline <= 7 && goal.currentAmount < goal.targetAmount;
  }).length;

  if (goalsNeedingAttention > 0) {
    return {
      type: 'number',
      count: goalsNeedingAttention,
      color: '#FFD93D',
    };
  }

  return null;
};

/**
 * Calculate badge for notifications app
 * Shows unread notifications count
 */
export const getNotificationsBadge = (): AppBadge | null => {
  // This would connect to a notifications slice if it exists
  // For now, return null
  return null;
};

/**
 * Calculate badge for health app
 * Shows medication reminders
 */
export const getHealthBadge = (): AppBadge | null => {
  const state = store.getState();

  // Check for medications - medications is an object keyed by memberId
  const medications = state.health.medications || {};
  const today = new Date().toISOString().split('T')[0];

  // Flatten all medications from all members
  const allMedications = Object.values(medications).flat();

  const medicationsDue = allMedications.filter((med: any) => {
    if (!med.schedule) return false;
    // Check if medication is due today
    return med.schedule.includes(today);
  });

  const dueCount = medicationsDue.length;

  if (dueCount > 0) {
    return {
      type: 'number',
      count: dueCount,
      color: '#FF9AA2',
    };
  }

  return null;
};

/**
 * Calculate badge for meals app
 * Shows incomplete meal plans
 */
export const getMealsBadge = (): AppBadge | null => {
  const state = store.getState();

  // Check for missing meals in today's plan
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = state.meals.mealPlans?.filter((plan: any) => {
    const planDate = new Date(plan.date).toISOString().split('T')[0];
    return planDate === today && !plan.completed;
  }) || [];

  const incompleteMealsCount = todayMeals.length;

  if (incompleteMealsCount > 0) {
    return {
      type: 'number',
      count: incompleteMealsCount,
      color: '#FFDAC1',
    };
  }

  return null;
};

/**
 * Calculate badge for gamification/achievements app
 * Shows available rewards or new achievements
 */
export const getAchievementsBadge = (): AppBadge | null => {
  const state = store.getState();
  const currentUser = Object.keys(state.gamification.userStats)[0];

  if (!currentUser) return null;

  // Check for uncelebrated level ups
  const uncelebratedLevelUps = state.gamification.levelUpQueue.filter(
    (event) => !event.celebrated
  );

  if (uncelebratedLevelUps.length > 0) {
    return {
      type: 'number',
      count: uncelebratedLevelUps.length,
      color: '#FFD700',
      animated: true,
    };
  }

  return null;
};

/**
 * Calculate streak badge for gamification app
 * Shows current streak with fire icon
 */
export const getStreakBadge = (userId: string): AppBadge | null => {
  const state = store.getState();
  const userStreak = state.gamification.streaks[userId];

  if (userStreak && userStreak.currentStreak > 0) {
    return {
      type: 'streak',
      count: userStreak.currentStreak,
      color: '#FF9800',
      animated: true,
    };
  }

  return null;
};

/**
 * Update all app badges
 * Call this function to sync all badges from feature modules
 */
export const updateAllBadges = (): void => {
  const badges: Partial<Record<AppFeatureId, AppBadge | null>> = {
    chat: getChatBadge(),
    tasks: getMissionsBadge(),
    calendar: getCalendarBadge(),
    budget: getBudgetBadge(),
    health: getHealthBadge(),
    meals: getMealsBadge(),
    achievements: getAchievementsBadge(),
  };

  store.dispatch(updateBadges(badges));
};

/**
 * Update a specific app's badge
 */
export const updateAppBadge = (appId: AppFeatureId): void => {
  let badge: AppBadge | null = null;

  switch (appId) {
    case 'chat':
      badge = getChatBadge();
      break;
    case 'tasks':
    case 'quests':
      badge = getMissionsBadge();
      break;
    case 'calendar':
      badge = getCalendarBadge();
      break;
    case 'budget':
      badge = getBudgetBadge();
      break;
    case 'health':
      badge = getHealthBadge();
      break;
    case 'meals':
      badge = getMealsBadge();
      break;
    case 'achievements':
      badge = getAchievementsBadge();
      break;
  }

  store.dispatch(updateBadge({ appId, badge }));
};

/**
 * Setup badge listeners
 * This should be called when the app initializes
 */
export const setupBadgeListeners = (): (() => void) => {
  // Update badges initially
  updateAllBadges();

  // Subscribe to store changes
  const unsubscribe = store.subscribe(() => {
    // Throttle updates to avoid performance issues
    requestAnimationFrame(() => {
      updateAllBadges();
    });
  });

  return unsubscribe;
};

export default {
  getChatBadge,
  getMissionsBadge,
  getCalendarBadge,
  getBudgetBadge,
  getNotificationsBadge,
  getHealthBadge,
  getMealsBadge,
  getAchievementsBadge,
  getStreakBadge,
  updateAllBadges,
  updateAppBadge,
  setupBadgeListeners,
};
