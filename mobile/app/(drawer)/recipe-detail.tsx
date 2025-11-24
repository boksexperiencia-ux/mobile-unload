import React from 'react';
import { SafeAreaView, Alert } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { RecipeDetailView } from '@/features/meals/components/RecipeDetail/RecipeDetailView';
import { StyleSheet } from 'react-native';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleRecipeFavorite } from '@/features/meals/store/mealsSlice';
import { logger } from '@/utils/logger';

export default function RecipeDetailRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams();
  const recipeId = params.recipeId as string;

  // Get the recipe from Redux store
  const recipe = useAppSelector((state) =>
    state.meals.recipes.find((r) => r.id === recipeId)
  );

  const handleBack = () => {
    router.back();
  };

  const handleFavoritePress = async () => {
    if (!recipe) return;
    try {
      await dispatch(toggleRecipeFavorite(recipe.id));
    } catch (error) {
      logger.error('Error toggling favorite', error as Error);
      Alert.alert('Error', 'Failed to update favorite status');
    }
  };

  const handleAddToMealPlan = () => {
    if (!recipe) return;
    // Navigate to meal plan selection or creation
    router.push({
      pathname: '/create-meal-plan',
      params: { recipeId: recipe.id },
    });
  };

  const handleShare = async () => {
    if (!recipe) return;
    try {
      const message = `Check out this recipe: ${recipe.title}\n\n${recipe.description}`;
      // You can implement Share.share() here if needed
      logger.info('Share recipe', { title: recipe.title });
      Alert.alert('Share', 'Recipe sharing coming soon!');
    } catch (error) {
      logger.error('Error sharing recipe', error as Error);
    }
  };

  if (!recipe) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Recipe Not Found',
            headerShown: true,
          }}
        />
        <SafeAreaView style={styles.container}>
          {/* Add a "not found" view here */}
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: recipe.title,
          headerShown: false, // RecipeDetailView has its own header
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <RecipeDetailView
            recipe={recipe}
            onBack={handleBack}
            onFavoritePress={handleFavoritePress}
            onAddToMealPlan={handleAddToMealPlan}
            onShare={handleShare}
          />
        </SafeAreaView>
      </ScreenErrorBoundary>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
