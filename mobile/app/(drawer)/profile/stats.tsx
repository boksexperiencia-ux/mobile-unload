import React from 'react';
import { Stack } from 'expo-router';
import StatsScreen from '@/screens/StatsScreen';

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
