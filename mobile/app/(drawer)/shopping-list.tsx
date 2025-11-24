import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useAppSelector } from '@/store/hooks';
import { ShoppingListScreen } from '@/features/meals/screens/ShoppingListScreen';
import { StyleSheet, Alert } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function ShoppingListRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mealPlanId = params.mealPlanId as string;

  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');

  if (!mealPlanId) {
    logger.error('No meal plan ID provided to shopping-list route');
    Alert.alert('Error', 'No meal plan selected', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
    return null;
  }

  const handleNavigate = (screen: string, params?: any) => {
    switch (screen) {
      case 'MealPlanner':
        router.push('/meal-planner');
        break;
      case 'EditMealPlan':
        router.push({
          pathname: '/edit-meal-plan' as any,
          params: { mealPlanId },
        } as any);
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Shopping List',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <ShoppingListScreen mealPlanId={mealPlanId} onNavigate={handleNavigate} />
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
