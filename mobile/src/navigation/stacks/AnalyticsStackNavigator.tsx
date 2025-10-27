import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type AnalyticsStackParamList = {
  Analytics: undefined;
};

const Stack = createStackNavigator<AnalyticsStackParamList>();

export default function AnalyticsStackNavigator() {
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
        name="Analytics"
        component={LazyScreens.AnalyticsScreen}
        options={{ title: 'Analytics' }}
      />
    </Stack.Navigator>
  );
}