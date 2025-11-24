import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { useAppSelector } from '@/store/hooks';
// Using enhanced version with Phase 3 components
import { MealPlannerScreenEnhanced as MealPlannerScreen } from '@/features/meals/screens/MealPlannerScreenEnhanced';
import { StyleSheet } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function MealPlannerRoute() {
  const router = useRouter();
  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');

  const handleNavigate = (screen: string, params?: any) => {
    switch (screen) {
      case 'MealPlanDetail':
        router.push({
          pathname: '/meal-plan-detail',
          params,
        });
        break;
      case 'CreateMealPlan':
        router.push('/create-meal-plan');
        break;
      case 'EditMealPlan':
        router.push({
          pathname: '/edit-meal-plan',
          params,
        });
        break;
      case 'GenerateMealPlan':
        router.push('/generate-meal-plan');
        break;
      case 'RecipeFinder':
        router.push('/recipe-finder');
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Meal Planner',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <MealPlannerScreen familyId={familyId} onNavigate={handleNavigate} />
        </SafeAreaView>
      </ScreenErrorBoundary>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
