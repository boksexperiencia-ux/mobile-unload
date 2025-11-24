import React from 'react';
import { Stack } from 'expo-router';
import MealSwapScreen from '@/features/meals/screens/MealSwapScreen';

export default function MealSwap() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Swap Meal',
          headerShown: true,
        }}
      />
      <MealSwapScreen />
    </>
  );
}
