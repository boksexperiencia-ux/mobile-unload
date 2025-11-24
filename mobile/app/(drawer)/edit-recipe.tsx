import React from 'react';
import { SafeAreaView, Alert, StyleSheet, View, Text } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { RecipeForm } from '@/features/meals/components/Recipes/RecipeForm';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateRecipe } from '@/features/meals/store/mealsSlice';
import { logger } from '@/utils/logger';

export default function EditRecipeRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams();
  const recipeId = params.recipeId as string;

  // Get the recipe from Redux store
  const recipe = useAppSelector((state) =>
    state.meals.recipes.find((r) => r.id === recipeId)
  );

  const handleSubmit = async (recipeData: any) => {
    if (!recipe) {
      Alert.alert('Error', 'Recipe not found');
      return;
    }

    try {
      // Transform the form data to match Recipe updates
      const updates = {
        title: recipeData.name,
        description: recipeData.description || '',
        prepTime: recipeData.prepTime || 0,
        cookTime: recipeData.cookTime || 0,
        ingredients: recipeData.ingredients.map((ing: string, index: number) => ({
          id: recipe.ingredients[index]?.id || `temp-${index}`,
          name: ing,
          amount: recipe.ingredients[index]?.amount || 1,
          unit: recipe.ingredients[index]?.unit || 'unit',
          isOptional: recipe.ingredients[index]?.isOptional || false,
        })),
        instructions: recipeData.instructions.map((inst: string, index: number) => ({
          id: recipe.instructions[index]?.id || `temp-${index}`,
          stepNumber: index + 1,
          instruction: inst,
        })),
      };

      await dispatch(updateRecipe({ id: recipe.id, updates })).unwrap();

      Alert.alert(
        'Success',
        'Recipe updated successfully!',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      logger.error('Error updating recipe', error as Error);
      Alert.alert('Error', 'Failed to update recipe. Please try again.');
    }
  };

  const handleCancel = () => {
    router.back();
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
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Recipe not found</Text>
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Edit Recipe',
          headerShown: true,
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <RecipeForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            initialData={{
              name: recipe.title,
              description: recipe.description,
              ingredients: recipe.ingredients.map((ing) => ing.name).join('\n'),
              instructions: recipe.instructions.map((inst) => inst.instruction).join('\n'),
              prepTime: recipe.prepTime.toString(),
              cookTime: recipe.cookTime.toString(),
            }}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
  },
});
