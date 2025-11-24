import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Box, VStack, HStack, Spinner, Text, Center } from 'native-base';
import { useTranslation } from 'react-i18next';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'lg';
  accessibilityLabel?: string;
}

/**
 * Generic loading state component for meals feature
 * Displays spinner with optional message
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message,
  size = 'lg',
  accessibilityLabel,
}) => {
  const { t } = useTranslation();

  return (
    <Center
      flex={1}
      accessible={true}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel || message || t('common.loading', 'Loading...')}
      accessibilityState={{ busy: true }}
    >
      <VStack space={4} alignItems="center">
        <Spinner
          size={size}
          color="primary.500"
          accessibilityLabel={t('common.loading', 'Loading...')}
        />
        {message && (
          <Text color="gray.600" fontSize="sm">
            {message}
          </Text>
        )}
      </VStack>
    </Center>
  );
};

/**
 * Loading state for recipes
 */
export const RecipesLoadingState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingState
      message={t('meals.loading.recipes', 'Loading recipes...')}
      accessibilityLabel={t('meals.loading.recipes', 'Loading recipes...')}
    />
  );
};

/**
 * Loading state for meal plans
 */
export const MealPlansLoadingState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingState
      message={t('meals.loading.mealPlans', 'Loading meal plans...')}
      accessibilityLabel={t('meals.loading.mealPlans', 'Loading meal plans...')}
    />
  );
};

/**
 * Loading state for shopping list
 */
export const ShoppingListLoadingState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingState
      message={t('meals.loading.shoppingList', 'Loading shopping list...')}
      accessibilityLabel={t('meals.loading.shoppingList', 'Loading shopping list...')}
    />
  );
};

/**
 * Loading state for pantry items
 */
export const PantryLoadingState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingState
      message={t('meals.loading.pantry', 'Loading pantry items...')}
      accessibilityLabel={t('meals.loading.pantry', 'Loading pantry items...')}
    />
  );
};

/**
 * Inline loading indicator for small operations
 */
export const InlineLoader: React.FC<{ message?: string }> = ({ message }) => {
  const { t } = useTranslation();

  return (
    <HStack space={2} alignItems="center" py={2}>
      <Spinner size="sm" color="primary.500" />
      {message && (
        <Text fontSize="xs" color="gray.600">
          {message}
        </Text>
      )}
    </HStack>
  );
};

/**
 * Full page loading overlay
 */
export const LoadingOverlay: React.FC<{ visible: boolean; message?: string }> = ({
  visible,
  message,
}) => {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <Box
      position="absolute"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0, 0, 0, 0.5)"
      justifyContent="center"
      alignItems="center"
      zIndex={999}
      accessible={true}
      accessibilityRole="progressbar"
      accessibilityLabel={message || t('common.loading', 'Loading...')}
      accessibilityState={{ busy: true }}
    >
      <Box bg="white" p={6} borderRadius="lg" shadow={5}>
        <VStack space={4} alignItems="center">
          <Spinner size="lg" color="primary.500" />
          {message && (
            <Text color="gray.700" fontSize="md" textAlign="center">
              {message}
            </Text>
          )}
        </VStack>
      </Box>
    </Box>
  );
};

/**
 * Button loading state (for inline button loading)
 */
export const ButtonLoader: React.FC = () => {
  return (
    <Spinner
      size="sm"
      color="white"
      accessibilityLabel="Processing"
    />
  );
};
