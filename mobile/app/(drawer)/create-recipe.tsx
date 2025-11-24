import React from 'react';
import { SafeAreaView, Alert, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { RecipeForm } from '@/features/meals/components/Recipes/RecipeForm';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createRecipe } from '@/features/meals/store/mealsSlice';
import { logger } from '@/utils/logger';

export default function CreateRecipeRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth?.user);

  const handleSubmit = async (recipeData: any) => {
    try {
      // Transform the form data to match Recipe type
      const recipePayload = {
        title: recipeData.name,
        description: recipeData.description || '',
        prepTime: recipeData.prepTime || 0,
        cookTime: recipeData.cookTime || 0,
        servings: 4, // Default servings
        difficulty: 'medium' as const,
        cuisine: 'Other',
        category: 'dinner' as const,
        ingredients: recipeData.ingredients.map((ing: string, index: number) => ({
          id: `temp-${index}`,
          name: ing,
          amount: 1,
          unit: 'unit',
          isOptional: false,
        })),
        instructions: recipeData.instructions.map((inst: string, index: number) => ({
          id: `temp-${index}`,
          stepNumber: index + 1,
          instruction: inst,
        })),
        nutrition: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0,
        },
        tags: [],
        rating: 0,
        reviewCount: 0,
        isFavorite: false,
        createdBy: currentUser?.id || 'anonymous',
        imageUrl: undefined,
      };

      await dispatch(createRecipe(recipePayload)).unwrap();

      Alert.alert(
        'Success',
        'Recipe created successfully!',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      logger.error('Error creating recipe', error as Error);
      Alert.alert('Error', 'Failed to create recipe. Please try again.');
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Create Recipe',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <RecipeForm onSubmit={handleSubmit} onCancel={handleCancel} />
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
