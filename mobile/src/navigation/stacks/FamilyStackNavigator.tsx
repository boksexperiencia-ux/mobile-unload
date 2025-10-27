import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type FamilyStackParamList = {
  FamilyDocuments: undefined;
  FamilyMemories: undefined;
  FamilyTimeline: undefined;
  LocationTracker: undefined;
};

const Stack = createStackNavigator<FamilyStackParamList>();

export default function FamilyStackNavigator() {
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
        name="FamilyDocuments"
        component={LazyScreens.FamilyDocumentsScreen}
        options={{ title: 'Family Documents' }}
      />
      <Stack.Screen
        name="FamilyMemories"
        component={LazyScreens.FamilyMemoriesScreen}
        options={{ title: 'Family Memories' }}
      />
      <Stack.Screen
        name="FamilyTimeline"
        component={LazyScreens.FamilyTimelineScreen}
        options={{ title: 'Family Timeline' }}
      />
      <Stack.Screen
        name="LocationTracker"
        component={LazyScreens.LocationTrackerScreen}
        options={{ title: 'Location Tracker' }}
      />
    </Stack.Navigator>
  );
}