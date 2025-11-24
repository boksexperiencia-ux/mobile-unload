import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useAppSelector } from '@/store/hooks';
import { EditMealPlanScreen } from '@/features/meals/screens/EditMealPlanScreen';
import { StyleSheet, Alert } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function EditMealPlanRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mealPlanId = params.mealPlanId as string;

  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');

  if (!mealPlanId) {
    logger.error('No meal plan ID provided to edit-meal-plan route');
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
      case 'RecipeFinder':
        router.push({
          pathname: '/recipe-finder' as any,
          params: {
            ...params,
            returnTo: '/edit-meal-plan',
            returnParams: { mealPlanId },
          },
        } as any);
        break;
      case 'RecipeDetail':
        router.push({
          pathname: '/recipe-detail' as any,
          params,
        } as any);
        break;
      case 'ShoppingList':
        router.push({
          pathname: '/shopping-list' as any,
          params: { mealPlanId },
        } as any);
        break;
      case 'MealPlanner':
        router.back();
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Edit Meal Plan',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <EditMealPlanScreen
            mealPlanId={mealPlanId}
            familyId={familyId}
            onNavigate={handleNavigate}
          />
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