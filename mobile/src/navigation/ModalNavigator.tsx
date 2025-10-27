import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { ModalStackParamList } from './types';

// Placeholder modal screens - will be implemented in later tasks
const CreateMissionModal = () => null;
const AddTransactionModal = () => null;
const CreateEventModal = () => null;
const QuickActionsModal = () => null;
const EmergencyContactsModal = () => null;

const Stack = createStackNavigator<ModalStackParamList>();

export default function ModalNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#8B5CF6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        presentation: 'modal',
        cardStyle: {
          backgroundColor: '#ffffff',
        },
      }}
    >
      <Stack.Screen
        name="CreateMission"
        component={CreateMissionModal}
        options={{
          title: 'Create Mission',
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionModal}
        options={{
          title: 'Add Transaction',
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="CreateEvent"
        component={CreateEventModal}
        options={{
          title: 'Create Event',
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="QuickActions"
        component={QuickActionsModal}
        options={{
          title: 'Quick Actions',
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="EmergencyContacts"
        component={EmergencyContactsModal}
        options={{
          title: 'Emergency Contacts',
          headerLeft: () => null,
        }}
      />
    </Stack.Navigator>
  );
}