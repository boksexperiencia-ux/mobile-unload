import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface ScreenItem {
  name: string;
  path: string;
  category: string;
}

const screens: ScreenItem[] = [
  // Dashboard & Home
  { name: 'Home Dashboard', path: '/home-dashboard', category: 'Dashboard' },
  { name: 'Simple Dashboard', path: '/simple-dashboard', category: 'Dashboard' },
  { name: 'Home Screen', path: '/home', category: 'Dashboard' },

  // Budget
  { name: 'Budget Hub', path: '/budget-hub', category: 'Budget' },
  { name: 'Budget Overview', path: '/budget-overview', category: 'Budget' },
  { name: 'Budget Goals', path: '/budget-goals', category: 'Budget' },
  { name: 'Budget Transactions', path: '/budget-transactions', category: 'Budget' },
  { name: 'Budget Recommendations', path: '/budget-recommendations', category: 'Budget' },

  // Calendar & Events
  { name: 'Calendar', path: '/calendar', category: 'Calendar' },
  { name: 'Create Event', path: '/create-event', category: 'Calendar' },
  { name: 'Export Calendar', path: '/export-calendar', category: 'Calendar' },
  { name: 'Reminders', path: '/reminders', category: 'Calendar' },

  // Tasks & Missions
  { name: 'Tasks', path: '/tasks', category: 'Tasks' },
  { name: 'Chores', path: '/chores', category: 'Tasks' },
  { name: 'Mission Detail', path: '/mission-detail', category: 'Tasks' },

  // Quests & Gamification
  { name: 'Quest Board', path: '/quest-board', category: 'Quests' },
  { name: 'Create Quest', path: '/create-quest', category: 'Quests' },
  { name: 'Achievements', path: '/achievements', category: 'Quests' },
  { name: 'Store', path: '/store', category: 'Quests' },
  { name: 'Reward Detail', path: '/reward-detail', category: 'Quests' },
  { name: 'Arcade Room', path: '/arcade-room', category: 'Quests' },

  // Goals
  { name: 'Goals', path: '/goals', category: 'Goals' },
  { name: 'Create Goal', path: '/create-goal', category: 'Goals' },
  { name: 'Goal Detail', path: '/goal-detail', category: 'Goals' },

  // Renewals
  { name: 'Renewals', path: '/renewals', category: 'Renewals' },
  { name: 'Renewal Detail', path: '/renewal-detail', category: 'Renewals' },
  { name: 'Renewal Budget', path: '/renewal-budget', category: 'Renewals' },
  { name: 'Renewal Alerts', path: '/renewal-alerts', category: 'Renewals' },
  { name: 'Renewal Settings', path: '/renewal-settings', category: 'Renewals' },
  { name: 'Renewal Onboarding', path: '/renewal-onboarding', category: 'Renewals' },

  // Chat & Channels
  { name: 'Chat Dashboard', path: '/chat-dashboard', category: 'Chat' },
  { name: 'Chat', path: '/chat', category: 'Chat' },
  { name: 'Channel', path: '/channel', category: 'Chat' },
  { name: 'Create Channel', path: '/create-channel', category: 'Chat' },

  // Meal Planning
  { name: 'Meal Planner', path: '/meal-planner', category: 'Meals' },
  { name: 'Recipe Finder', path: '/recipe-finder', category: 'Meals' },
  { name: 'Grocery List', path: '/grocery-list', category: 'Meals' },

  // Health
  { name: 'Health Records', path: '/health-records', category: 'Health' },
  { name: 'Medication Tracker', path: '/medication-tracker', category: 'Health' },

  // Family
  { name: 'Family Documents', path: '/family-documents', category: 'Family' },
  { name: 'Family Memories', path: '/family-memories', category: 'Family' },
  { name: 'Emergency Contacts', path: '/emergency-contacts', category: 'Family' },
  { name: 'Leaderboard', path: '/leaderboard', category: 'Family' },

  // Transactions
  { name: 'Transactions', path: '/transactions', category: 'Budget' },

  // Profile & Settings
  { name: 'Profile', path: '/profile', category: 'Profile' },
  { name: 'User Profile', path: '/user-profile', category: 'Profile' },
  { name: 'Settings', path: '/settings', category: 'Settings' },
  { name: 'Security Settings', path: '/security-settings', category: 'Settings' },
  { name: 'Accessibility Settings', path: '/accessibility-settings', category: 'Settings' },
  { name: 'Household Settings', path: '/household-settings', category: 'Settings' },
  { name: 'Parental Controls', path: '/parental-controls', category: 'Settings' },
  { name: 'Notification Settings', path: '/notification-settings', category: 'Settings' },

  // Notifications
  { name: 'Notifications', path: '/notifications', category: 'Notifications' },
  { name: 'Notification Analytics', path: '/notification-analytics', category: 'Notifications' },
  { name: 'Notification Test', path: '/notification-test', category: 'Notifications' },

  // Analytics & Debug
  { name: 'Analytics', path: '/analytics', category: 'Analytics' },
  { name: 'Routes', path: '/routes', category: 'Debug' },
  { name: 'Feature Flags', path: '/feature-flags', category: 'Debug' },

  // Onboarding
  { name: 'Setup Wizard', path: '/setup-wizard', category: 'Onboarding' },
];

export default function ScreensTab() {
  const { t } = useI18n();
  const categories = Array.from(new Set(screens.map(s => s.category))).sort();

  const handleNavigate = (path: string) => {
    try {
      router.push(path);
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('navigation:screensTab.title', 'All Screens ({{count}})', { count: screens.length })}</Text>
        <Text style={styles.headerSubtitle}>{t('navigation:screensTab.subtitle', 'Tap any button to navigate to that screen')}</Text>
      </View>

      {categories.map(category => {
        const categoryScreens = screens.filter(s => s.category === category);
        return (
          <View key={category} style={styles.categoryContainer}>
            <Text style={styles.categoryTitle}>{category}</Text>
            <View style={styles.buttonsContainer}>
              {categoryScreens.map(screen => (
                <TouchableOpacity
                  key={screen.path}
                  style={styles.button}
                  onPress={() => handleNavigate(screen.path)}
                >
                  <Text style={styles.buttonText}>{screen.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    backgroundColor: '#3b82f6',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e0e0e0',
  },
  categoryContainer: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  buttonsContainer: {
    gap: 8,
  },
  button: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonText: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '600',
  },
});
