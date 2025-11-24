import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Box, VStack, Icon, Heading, Button } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface EmptyStateProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/**
 * Generic empty state component for meals feature
 * Displays icon, message, and optional action button
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { t } = useTranslation();

  return (
    <Box
      flex={1}
      justifyContent="center"
      alignItems="center"
      px={6}
      py={8}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
    >
      <VStack space={4} alignItems="center" maxW="md">
        <Icon
          as={MaterialCommunityIcons}
          name={icon}
          size="6xl"
          color="gray.300"
          accessible={false}
        />
        <Heading
          size="md"
          textAlign="center"
          color="gray.700"
          accessibilityRole="header"
        >
          {title}
        </Heading>
        <Text
          style={styles.description}
          accessible={true}
          accessibilityRole="text"
        >
          {description}
        </Text>
        {actionLabel && onAction && (
          <Button
            mt={4}
            onPress={onAction}
            accessibilityLabel={actionLabel}
            accessibilityHint={accessibilityHint || `Tap to ${actionLabel.toLowerCase()}`}
            accessibilityRole="button"
          >
            {actionLabel}
          </Button>
        )}
      </VStack>
    </Box>
  );
};

/**
 * Empty state for when no recipes are found
 */
export const EmptyRecipesState: React.FC<{ onAddRecipe?: () => void }> = ({
  onAddRecipe,
}) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="food-off"
      title={t('meals.emptyStates.noRecipes.title', 'No Recipes Found')}
      description={t(
        'meals.emptyStates.noRecipes.description',
        'Start building your recipe collection by adding your first recipe or searching for new ones.'
      )}
      actionLabel={onAddRecipe ? t('meals.emptyStates.noRecipes.action', 'Add Recipe') : undefined}
      onAction={onAddRecipe}
      accessibilityLabel={t('meals.emptyStates.noRecipes.title', 'No Recipes Found')}
      accessibilityHint={t(
        'meals.emptyStates.noRecipes.hint',
        'No recipes available. Add a new recipe to get started.'
      )}
    />
  );
};

/**
 * Empty state for when no meal plans exist
 */
export const EmptyMealPlansState: React.FC<{ onCreatePlan?: () => void }> = ({
  onCreatePlan,
}) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="calendar-blank"
      title={t('meals.emptyStates.noMealPlans.title', 'No Meal Plans')}
      description={t(
        'meals.emptyStates.noMealPlans.description',
        'Create your first meal plan to organize your family meals for the week.'
      )}
      actionLabel={onCreatePlan ? t('meals.emptyStates.noMealPlans.action', 'Create Plan') : undefined}
      onAction={onCreatePlan}
      accessibilityLabel={t('meals.emptyStates.noMealPlans.title', 'No Meal Plans')}
      accessibilityHint={t(
        'meals.emptyStates.noMealPlans.hint',
        'No meal plans available. Create a new plan to get started.'
      )}
    />
  );
};

/**
 * Empty state for shopping list
 */
export const EmptyShoppingListState: React.FC<{ onAddItems?: () => void }> = ({
  onAddItems,
}) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="cart-outline"
      title={t('meals.emptyStates.noShoppingList.title', 'Shopping List Empty')}
      description={t(
        'meals.emptyStates.noShoppingList.description',
        'Your shopping list is empty. Add items from your meal plans or manually.'
      )}
      actionLabel={onAddItems ? t('meals.emptyStates.noShoppingList.action', 'Add Items') : undefined}
      onAction={onAddItems}
      accessibilityLabel={t('meals.emptyStates.noShoppingList.title', 'Shopping List Empty')}
      accessibilityHint={t(
        'meals.emptyStates.noShoppingList.hint',
        'Shopping list is empty. Add items to start shopping.'
      )}
    />
  );
};

/**
 * Empty state for pantry items
 */
export const EmptyPantryState: React.FC<{ onAddItem?: () => void }> = ({
  onAddItem,
}) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="food-apple"
      title={t('meals.emptyStates.noPantry.title', 'Pantry Empty')}
      description={t(
        'meals.emptyStates.noPantry.description',
        'Start tracking your pantry items to get smart meal suggestions and avoid food waste.'
      )}
      actionLabel={onAddItem ? t('meals.emptyStates.noPantry.action', 'Add Item') : undefined}
      onAction={onAddItem}
      accessibilityLabel={t('meals.emptyStates.noPantry.title', 'Pantry Empty')}
      accessibilityHint={t(
        'meals.emptyStates.noPantry.hint',
        'Pantry is empty. Add items to start tracking.'
      )}
    />
  );
};

/**
 * Empty state for search results
 */
export const EmptySearchState: React.FC<{ searchQuery: string }> = ({
  searchQuery,
}) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="magnify"
      title={t('meals.emptyStates.noSearchResults.title', 'No Results Found')}
      description={t(
        'meals.emptyStates.noSearchResults.description',
        'No recipes found for "{{query}}". Try adjusting your search or filters.',
        { query: searchQuery }
      )}
      accessibilityLabel={t(
        'meals.emptyStates.noSearchResults.title',
        'No Results Found for {{query}}',
        { query: searchQuery }
      )}
      accessibilityHint={t(
        'meals.emptyStates.noSearchResults.hint',
        'No search results. Try a different search term.'
      )}
    />
  );
};

/**
 * Empty state for favorites
 */
export const EmptyFavoritesState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="heart-outline"
      title={t('meals.emptyStates.noFavorites.title', 'No Favorites Yet')}
      description={t(
        'meals.emptyStates.noFavorites.description',
        'Mark recipes as favorites to quickly find them here later.'
      )}
      accessibilityLabel={t('meals.emptyStates.noFavorites.title', 'No Favorites Yet')}
      accessibilityHint={t(
        'meals.emptyStates.noFavorites.hint',
        'No favorite recipes. Mark recipes as favorites to see them here.'
      )}
    />
  );
};

const styles = StyleSheet.create({
  description: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
});
