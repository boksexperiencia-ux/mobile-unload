import React from 'react';
import { Stack } from 'expo-router';
import StatsScreen from '@/features/profile/screens/StatsScreen';

export default function Stats() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Statistics',
          headerShown: true,
        }}
      />
      <StatsScreen />
    </>
  );
}
