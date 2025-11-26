/**
 * Smart Contextual Notifications Service
 * Provides intelligent, context-aware notification messages for gamification
 */

import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Notification categories
export type NotificationCategory =
  | 'morning'
  | 'streakDanger'
  | 'achievementClose'
  | 'competitionUpdate'
  | 'weeklySummary'
  | 'dailyGoal'
  | 'encouragement';

// User context for personalization
interface UserContext {
  name?: string;
  streakDays?: number;
  hoursUntilStreakExpires?: number;
  nextAchievement?: string;
  achievementProgress?: { current: number; target: number };
  competitorName?: string;
  weeklyXP?: number;
  weeklyAchievements?: number;
  dailyGoalProgress?: number;
}

// Message templates
const MESSAGE_TEMPLATES: Record<NotificationCategory, string[]> = {
  morning: [
    "Rise and shine! Time to plan today's delicious meals 🌅",
    "Good morning! What's cooking today? 👨‍🍳",
    "Start your day right with a meal plan ☀️",
    "Morning! Let's make today tasty! 🍳",
    "Hey there! Ready to plan some amazing meals? ✨",
  ],
  streakDanger: [
    "Don't break your {days}-day streak! Quick, plan a meal 🔥",
    "Your streak needs you! Just one meal to keep it alive 💪",
    "{hours} hours left to save your streak! ⏰",
    "⚠️ Streak alert! Plan a meal to keep your {days}-day streak going",
    "Your {days}-day streak is counting on you! 🏃‍♂️",
  ],
  achievementClose: [
    "You're {count} meals away from {achievement}! 🏆",
    "So close to {achievement}! Keep going! 🎯",
    "Almost there! {achievement} is within reach! ✨",
    "Just {count} more to unlock {achievement}! 💫",
    "{count} meals to go! {achievement} awaits! 🌟",
  ],
  competitionUpdate: [
    "{name} just passed you! Time to cook something amazing 🍳",
    "Competition alert! {name} is catching up! ⚡",
    "You're neck and neck with {name}! Show them what you've got! 🔥",
    "{name} completed a meal! Will you answer the challenge? 🏆",
    "The competition is heating up with {name}! 🌶️",
  ],
  weeklySummary: [
    "📈 Your Week in Review: {xp} XP and {achievements} achievements!",
    "What a week! You earned {xp} XP and unlocked {achievements} badges! 🎉",
    "Week complete! {xp} XP, {achievements} achievements. You're crushing it! 💪",
    "This week's stats: {xp} XP, {achievements} achievements. Outstanding! ⭐",
    "Week recap: {xp} total XP and {achievements} achievements unlocked! 🚀",
  ],
  dailyGoal: [
    "You're {progress}% to your daily goal! Keep it up! 📊",
    "Daily goal progress: {progress}%! You've got this! 💪",
    "{progress}% of today's goal complete! Finish strong! 🎯",
    "Almost there! {progress}% of your daily goal done! ✨",
    "Great progress! {progress}% toward your daily goal! 🌟",
  ],
  encouragement: [
    "You're doing amazing! Keep up the great work! 💪",
    "Every meal planned is a step toward better health! 🌟",
    "Meal planning champion! You've got this! 🏆",
    "Your dedication to meal planning is inspiring! ✨",
    "One meal at a time, you're building great habits! 🎯",
  ],
};

// Notification settings key
const SETTINGS_KEY = '@contextual_notifications_settings';
const LAST_NOTIFICATION_KEY = '@last_notification_time';

// Default settings
interface NotificationSettings {
  enabled: boolean;
  morningTime: { hour: number; minute: number };
  streakReminders: boolean;
  achievementAlerts: boolean;
  competitionUpdates: boolean;
  weeklySummaries: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  morningTime: { hour: 8, minute: 0 },
  streakReminders: true,
  achievementAlerts: true,
  competitionUpdates: true,
  weeklySummaries: true,
};

/**
 * Initialize notification system
 */
export const initializeNotifications = async (): Promise<void> => {
  try {
    // Request permissions
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }

    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    // Set notification categories
    if (Platform.OS === 'ios') {
      await Notifications.setNotificationCategoryAsync('gamification', [
        {
          identifier: 'view',
          buttonTitle: 'View',
          options: {
            opensAppToForeground: true,
          },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: {
            isDestructive: true,
          },
        },
      ]);
    }
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to initialize:', error);
  }
};

/**
 * Get personalized message
 */
const getPersonalizedMessage = (
  category: NotificationCategory,
  context: UserContext = {}
): string => {
  const templates = MESSAGE_TEMPLATES[category];
  const template = templates[Math.floor(Math.random() * templates.length)];

  // Replace placeholders
  let message = template;
  message = message.replace('{name}', context.name || 'your competitor');
  message = message.replace('{days}', String(context.streakDays || 0));
  message = message.replace('{hours}', String(context.hoursUntilStreakExpires || 24));
  message = message.replace('{achievement}', context.nextAchievement || 'an achievement');
  message = message.replace('{count}', String(context.achievementProgress?.current || 1));
  message = message.replace('{xp}', String(context.weeklyXP || 0));
  message = message.replace('{achievements}', String(context.weeklyAchievements || 0));
  message = message.replace('{progress}', String(Math.round(context.dailyGoalProgress || 0)));

  return message;
};

/**
 * Send a contextual notification
 */
export const sendContextualNotification = async (
  category: NotificationCategory,
  context?: UserContext,
  options?: {
    delay?: number;
    data?: any;
  }
): Promise<string | null> => {
  try {
    // Check if notifications are enabled
    const settings = await getNotificationSettings();
    if (!settings.enabled) {
      return null;
    }

    // Check category-specific settings
    if (
      (category === 'streakDanger' && !settings.streakReminders) ||
      (category === 'achievementClose' && !settings.achievementAlerts) ||
      (category === 'competitionUpdate' && !settings.competitionUpdates) ||
      (category === 'weeklySummary' && !settings.weeklySummaries)
    ) {
      return null;
    }

    // Rate limiting - don't send too many notifications
    const lastNotificationTime = await AsyncStorage.getItem(LAST_NOTIFICATION_KEY);
    if (lastNotificationTime) {
      const timeSinceLastTrigger = Date.now() - parseInt(lastNotificationTime, 10);
      // Min 5 minutes between notifications (except morning and weekly summary)
      if (timeSinceLastTrigger < 5 * 60 * 1000 && !['morning', 'weeklySummary'].includes(category)) {
        return null;
      }
    }

    // Get personalized message
    const message = getPersonalizedMessage(category, context);

    // Schedule notification
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: getTitleForCategory(category),
        body: message,
        data: options?.data || {},
        categoryIdentifier: 'gamification',
        sound: true,
      },
      trigger: options?.delay
        ? { type: SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.ceil(options.delay / 1000) }
        : null,
    });

    // Update last notification time
    await AsyncStorage.setItem(LAST_NOTIFICATION_KEY, String(Date.now()));

    return notificationId;
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to send notification:', error);
    return null;
  }
};

/**
 * Get title for notification category
 */
const getTitleForCategory = (category: NotificationCategory): string => {
  const titles: Record<NotificationCategory, string> = {
    morning: '🌅 Good Morning!',
    streakDanger: '🔥 Streak Alert!',
    achievementClose: '🏆 Achievement Close!',
    competitionUpdate: '⚡ Competition Update',
    weeklySummary: '📊 Weekly Summary',
    dailyGoal: '🎯 Daily Progress',
    encouragement: '💪 Keep Going!',
  };
  return titles[category];
};

/**
 * Schedule daily morning notification
 */
export const scheduleMorningNotification = async (
  context?: UserContext
): Promise<void> => {
  try {
    const settings = await getNotificationSettings();
    if (!settings.enabled) return;

    // Cancel existing morning notifications
    await Notifications.cancelScheduledNotificationAsync('morning');

    // Schedule new notification
    const trigger: Notifications.NotificationTriggerInput = {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: settings.morningTime.hour,
      minute: settings.morningTime.minute,
    };

    await Notifications.scheduleNotificationAsync({
      identifier: 'morning',
      content: {
        title: getTitleForCategory('morning'),
        body: getPersonalizedMessage('morning', context),
        categoryIdentifier: 'gamification',
        sound: true,
      },
      trigger,
    });
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to schedule morning notification:', error);
  }
};

/**
 * Get notification settings
 */
export const getNotificationSettings = async (): Promise<NotificationSettings> => {
  try {
    const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
    if (settingsJson) {
      return JSON.parse(settingsJson);
    }
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to get settings:', error);
  }
  return DEFAULT_SETTINGS;
};

/**
 * Update notification settings
 */
export const updateNotificationSettings = async (
  updates: Partial<NotificationSettings>
): Promise<void> => {
  try {
    const currentSettings = await getNotificationSettings();
    const newSettings = { ...currentSettings, ...updates };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));

    // Reschedule morning notification if time changed
    if (updates.morningTime) {
      await scheduleMorningNotification();
    }
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to update settings:', error);
  }
};

/**
 * Cancel all notifications
 */
export const cancelAllNotifications = async (): Promise<void> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('[ContextualNotifications] Failed to cancel notifications:', error);
  }
};

export default {
  initialize: initializeNotifications,
  send: sendContextualNotification,
  scheduleMorning: scheduleMorningNotification,
  getSettings: getNotificationSettings,
  updateSettings: updateNotificationSettings,
  cancelAll: cancelAllNotifications,
};
