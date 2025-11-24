import React from 'react';
import { Stack } from 'expo-router';
import MealPreferencesScreen from '@/features/meals/screens/MealPreferencesScreen';

export default function MealPreferences() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Meal Preferences',
          headerShown: true,
        }}
      />
      <MealPreferencesScreen />
    </>
  );
}