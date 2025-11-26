import React from 'react';
import { OnboardingFlow } from '@/features/onboarding/screens/OnboardingFlow';
import { router } from '@/utils/navigation';

export default function OnboardingScreen() {
  const handleOnboardingComplete = () => {
    // Navigate to the main app after onboarding
    router.replace('/dashboard');
  };

  return <OnboardingFlow onComplete={handleOnboardingComplete} />;
}