import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { DrawerParamList } from './types';
import TabNavigator from './TabNavigator';
import { LazyScreens } from '../services/performance/lazyLoading';

// Create stack navigators with lazy loading
const BudgetStackNavigator = React.lazy(() => import('./stacks/BudgetStackNavigator'));
const CalendarStackNavigator = React.lazy(() => import('./stacks/CalendarStackNavigator'));
const ChatStackNavigator = React.lazy(() => import('./stacks/ChatStackNavigator'));
const MealPlanningStackNavigator = React.lazy(() => import('./stacks/MealPlanningStackNavigator'));
const HealthStackNavigator = React.lazy(() => import('./stacks/HealthStackNavigator'));
const FamilyStackNavigator = React.lazy(() => import('./stacks/FamilyStackNavigator'));
const ArcadeStackNavigator = React.lazy(() => import('./stacks/ArcadeStackNavigator'));
const AnalyticsStackNavigator = React.lazy(() => import('./stacks/AnalyticsStackNavigator'));
const NotificationStackNavigator = React.lazy(() => import('./stacks/NotificationStackNavigator'));
const HelpStackNavigator = React.lazy(() => import('./stacks/HelpStackNavigator'));

const Drawer = createDrawerNavigator<DrawerParamList>();

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#8B5CF6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        drawerStyle: {
          backgroundColor: '#f8fafc',
          width: 280,
        },
        drawerActiveTintColor: '#8B5CF6',
        drawerInactiveTintColor: '#64748b',
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '500',
        },
      }}
    >
      <Drawer.Screen
        name="HomeTabs"
        component={TabNavigator}
        options={{
          title: 'Home',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="BudgetHub"
        component={BudgetStackNavigator}
        options={{
          title: 'Budget Hub',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Calendar"
        component={CalendarStackNavigator}
        options={{
          title: 'Calendar',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Chat"
        component={ChatStackNavigator}
        options={{
          title: 'Family Chat',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="MealPlanning"
        component={MealPlanningStackNavigator}
        options={{
          title: 'Meal Planning',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="restaurant-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Health"
        component={HealthStackNavigator}
        options={{
          title: 'Health & Wellness',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="fitness-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Family"
        component={FamilyStackNavigator}
        options={{
          title: 'Family Management',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Arcade"
        component={ArcadeStackNavigator}
        options={{
          title: 'Arcade Room',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="game-controller-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Analytics"
        component={AnalyticsStackNavigator}
        options={{
          title: 'Analytics',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Leaderboard"
        component={LazyScreens.LeaderboardScreen}
        options={{
          title: 'Leaderboard',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="trophy-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Store"
        component={LazyScreens.StoreScreen}
        options={{
          title: 'Reward Store',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="storefront-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Achievements"
        component={LazyScreens.AchievementsScreen}
        options={{
          title: 'Achievements',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="medal-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Notifications"
        component={NotificationStackNavigator}
        options={{
          title: 'Notifications',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Help"
        component={HelpStackNavigator}
        options={{
          title: 'Help & Support',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="help-circle-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={LazyScreens.SettingsScreen}
        options={{
          title: 'Settings',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Profile"
        component={LazyScreens.ProfileScreen}
        options={{
          title: 'Profile',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}