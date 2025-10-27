import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LazyScreens } from '../../services/performance/lazyLoading';

export type CalendarStackParamList = {
  Calendar: undefined;
  CreateEvent: undefined;
  EventDetail: { eventId: string };
  CalendarIntegrations: undefined;
  EventInvitations: undefined;
};

const Stack = createStackNavigator<CalendarStackParamList>();

export default function CalendarStackNavigator() {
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
        name="Calendar"
        component={LazyScreens.CalendarScreen}
        options={{ title: 'Calendar' }}
      />
      <Stack.Screen
        name="CreateEvent"
        component={LazyScreens.CreateEventScreen}
        options={{ title: 'Create Event' }}
      />
      <Stack.Screen
        name="EventDetail"
        component={LazyScreens.EventDetailScreen}
        options={{ title: 'Event Details' }}
      />
      <Stack.Screen
        name="CalendarIntegrations"
        component={LazyScreens.CalendarIntegrationsScreen}
        options={{ title: 'Calendar Integrations' }}
      />
      <Stack.Screen
        name="EventInvitations"
        component={LazyScreens.EventInvitationsScreen}
        options={{ title: 'Event Invitations' }}
      />
    </Stack.Navigator>
  );
}