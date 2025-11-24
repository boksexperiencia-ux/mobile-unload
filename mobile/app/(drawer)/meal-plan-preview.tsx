import React from 'react';
import { Stack } from 'expo-router';
import MealPlanPreviewScreen from '@/features/meals/screens/MealPlanPreviewScreen';

export default function MealPlanPreview() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Meal Plan Preview',
          headerShown: true,
        }}
      />
      <MealPlanPreviewScreen />
    </>
  );
}
