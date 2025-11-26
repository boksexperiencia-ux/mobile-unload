import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAppSelector } from '@/store';
import { selectIsAuthenticated } from '@/features/auth/store/authSlice';
import { selectIsOnboardingComplete } from '@/features/onboarding/store/onboardingSlice';

export default function Index() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isOnboardingComplete = useAppSelector(selectIsOnboardingComplete);

  console.log('🔷 [index.tsx] Auth state:', isAuthenticated, 'Onboarding complete:', isOnboardingComplete);

  // Navigation logic based on auth and onboarding state
  if (!isAuthenticated) {
    // User is not authenticated, go to sign-in
    console.log('🔷 [index.tsx] Not authenticated - redirecting to sign-in');
    return <Redirect href="/sign-in" />;
  }

  if (!isOnboardingComplete) {
    // User is authenticated but hasn't completed onboarding
    console.log('🔷 [index.tsx] Not onboarded - redirecting to onboarding');
    return <Redirect href="/onboarding" />;
  }

  // User is authenticated and has completed onboarding
  console.log('🔷 [index.tsx] Authenticated and onboarded - redirecting to dashboard');
  return <Redirect href="/(drawer)/(tabs)/dashboard" />;
}
