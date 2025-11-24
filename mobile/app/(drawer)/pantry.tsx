import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useAppSelector } from '@/store/hooks';
import { PantryManagementScreen } from '@/features/meals/screens/PantryManagementScreen';
import { StyleSheet } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';

export default function PantryRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');
  const filter = params.filter as string | undefined;

  const handleNavigate = (screen: string, navParams?: any) => {
    switch (screen) {
      case 'AddPantryItem':
        router.push('/add-pantry-item');
        break;
      case 'EditPantryItem':
        router.push({
          pathname: '/edit-pantry-item',
          params: navParams,
        });
        break;
      case 'PantryItemDetail':
        router.push({
          pathname: '/pantry-item-detail',
          params: navParams,
        });
        break;
      case 'RecipeSuggestions':
        router.push('/meal-suggestions');
        break;
      case 'GroceryList':
        router.push('/grocery-list');
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Pantry Management',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <PantryManagementScreen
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
