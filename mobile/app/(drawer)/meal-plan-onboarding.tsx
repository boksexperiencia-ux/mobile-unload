import React from 'react';
import { Stack } from 'expo-router';
import MealPlanOnboardingScreen from '@/features/meals/screens/MealPlanOnboardingScreen';

export default function MealPlanOnboarding() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Meal Planning Setup',
          headerShown: true,
        }}
      />
      <MealPlanOnboardingScreen />
    </>
  );
}
