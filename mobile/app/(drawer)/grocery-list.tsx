import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
// Using enhanced version with Phase 3 components
import { GroceryListScreenEnhanced as GroceryListScreen } from '@/features/meals/screens/GroceryListScreenEnhanced';
import { StyleSheet } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function GroceryListRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const familyId = params.familyId as string | undefined;

  const handleNavigate = (screen: string, navParams?: any) => {
    switch (screen) {
      case 'MealPlanDetail':
        router.push({
          pathname: '/meal-plan-detail',
          params: navParams,
        });
        break;
      case 'PantryManagement':
        router.push('/pantry');
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Grocery List',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <GroceryListScreen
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
    backgroundColor: '#f9fafb',
  },
});
