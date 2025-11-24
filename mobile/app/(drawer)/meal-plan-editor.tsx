import React from 'react';
import { Stack } from 'expo-router';
import MealPlanEditorScreen from '@/features/meals/screens/MealPlanEditorScreen';

export default function MealPlanEditor() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Edit Meal Plan',
          headerShown: true,
        }}
      />
      <MealPlanEditorScreen />
    </>
  );
}
