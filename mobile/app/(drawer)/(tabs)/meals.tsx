import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppSelector } from '@/store/hooks';
import { MealPlannerScreenEnhanced as MealPlannerScreen } from '@/features/meals/screens/MealPlannerScreenEnhanced';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function MealsTab() {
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
      case 'GroceryList':
        router.push('/grocery-list');
        break;
      case 'PantryManagement':
        router.push('/pantry-management');
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <ScreenErrorBoundary>
      <SafeAreaView style={styles.container}>
        <MealPlannerScreen familyId={familyId} onNavigate={handleNavigate} />
      </SafeAreaView>
    </ScreenErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
