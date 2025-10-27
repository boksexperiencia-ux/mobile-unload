import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type HealthStackParamList = {
  HealthDashboard: undefined;
  MedicationTracker: undefined;
  HealthRecords: undefined;
  EmergencyContacts: undefined;
};

const Stack = createStackNavigator<HealthStackParamList>();

export default function HealthStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Headers handled by drawer
        cardStyleInterpolator: ({ current, layouts }) => ({
          cardStyle: {
            transform: [
              {
                translateX: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [layouts.screen.width, 0],
                }),
              },
            ],
          },
        }),
      }}
    >
      <Stack.Screen
        name="HealthDashboard"
        component={LazyScreens.HealthDashboardScreen}
        options={{ title: 'Health Dashboard' }}
      />
      <Stack.Screen
        name="MedicationTracker"
        component={LazyScreens.MedicationTrackerScreen}
        options={{ title: 'Medication Tracker' }}
      />
      <Stack.Screen
        name="HealthRecords"
        component={LazyScreens.HealthRecordsScreen}
        options={{ title: 'Health Records' }}
      />
      <Stack.Screen
        name="EmergencyContacts"
        component={LazyScreens.EmergencyContactsScreen}
        options={{ title: 'Emergency Contacts' }}
      />
    </Stack.Navigator>
  );
}