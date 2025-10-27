import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { HomeTabParamList } from './types';
import { LazyScreens } from '../services/performance/lazyLoading';
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

const Tab = createBottomTabNavigator<HomeTabParamList>();

export default function TabNavigator() {
  const { startNavigationMeasurement } = usePerformanceMonitor();

  // Handle tab press for performance monitoring
  const handleTabPress = React.useCallback(() => {
    startNavigationMeasurement();
  }, [startNavigationMeasurement]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Tasks':
              iconName = focused ? 'checkbox' : 'checkbox-outline';
              break;
            case 'Calendar':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'Chat':
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#8B5CF6',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false, // Headers are handled by drawer navigator
        // Performance optimizations
        lazy: true, // Enable lazy loading for tabs
        unmountOnBlur: false, // Keep tabs mounted for better performance
      })}
      screenListeners={{
        tabPress: handleTabPress,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={LazyScreens.SimpleDashboardScreen}
        options={{
          title: 'Home',
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={LazyScreens.MissionBoardScreen}
        options={{
          title: 'Tasks',
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={LazyScreens.CalendarScreen}
        options={{
          title: 'Calendar',
        }}
      />
      <Tab.Screen
        name="Chat"
        component={LazyScreens.ChatScreen}
        options={{
          title: 'Chat',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={LazyScreens.ProfileScreen}
        options={{
          title: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}