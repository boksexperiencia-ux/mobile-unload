import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { RecipeFinderScreen } from '@/features/meals/screens/RecipeFinderScreen';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { logger } from '@/utils/logger';
import { Ionicons } from '@expo/vector-icons';

export default function RecipeFinderRoute() {
  const router = useRouter();

  const handleNavigate = (screen: string, params?: any) => {
    switch (screen) {
      case 'RecipeDetail':
        router.push({
          pathname: '/recipe-detail',
          params,
        });
        break;
      case 'CreateRecipe':
        router.push('/create-recipe');
        break;
      case 'EditRecipe':
        router.push({
          pathname: '/edit-recipe',
          params,
        });
        break;
      case 'ImportRecipe':
        router.push('/import-recipe');
        break;
      default:
        logger.warn(`Unknown navigation target: ${screen}`);
    }
  };

  const handleImportPress = () => {
    router.push('/import-recipe');
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Recipe Finder',
          headerShown: true,
          headerRight: () => (
            <TouchableOpacity onPress={handleImportPress} style={{ marginRight: 16 }}>
              <Ionicons name="download-outline" size={24} color="#2196F3" />
            </TouchableOpacity>
          ),
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
          <RecipeFinderScreen onNavigate={handleNavigate} />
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
