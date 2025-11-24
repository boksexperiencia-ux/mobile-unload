import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Box, VStack, HStack, Skeleton } from 'native-base';

/**
 * Skeleton loader for recipe card
 */
export const RecipeCardSkeleton: React.FC = () => {
  return (
    <Box
      bg="white"
      borderRadius="lg"
      shadow={2}
      p={0}
      mb={4}
      overflow="hidden"
      accessible={true}
      accessibilityRole="none"
      accessibilityLabel="Loading recipe"
    >
      <Skeleton height="200" />
      <VStack space={2} p={4}>
        <Skeleton.Text lines={1} w="80%" />
        <Skeleton.Text lines={2} />
        <HStack space={4} mt={2}>
          <Skeleton h="6" w="16" rounded="md" />
          <Skeleton h="6" w="16" rounded="md" />
          <Skeleton h="6" w="16" rounded="md" />
        </HStack>
      </VStack>
    </Box>
  );
};

/**
 * Skeleton loader for recipe list
 */
export const RecipeListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <VStack space={4} p={4}>
      {Array.from({ length: count }).map((_, index) => (
        <RecipeCardSkeleton key={`recipe-skeleton-${index}`} />
      ))}
    </VStack>
  );
};

/**
 * Skeleton loader for meal plan calendar
 */
export const MealPlanSkeleton: React.FC = () => {
  return (
    <VStack space={4} p={4}>
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="center">
        <Skeleton h="8" w="48" rounded="md" />
        <Skeleton h="10" w="24" rounded="md" />
      </HStack>

      {/* Days of week */}
      <HStack space={2} justifyContent="space-around">
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton key={`day-${index}`} h="6" w="10" rounded="md" />
        ))}
      </HStack>

      {/* Meal cards */}
      {Array.from({ length: 3 }).map((_, dayIndex) => (
        <Box key={`day-meals-${dayIndex}`} bg="white" p={4} borderRadius="lg" shadow={1}>
          <Skeleton.Text lines={1} w="32" mb={3} />
          <VStack space={3}>
            {Array.from({ length: 3 }).map((_, mealIndex) => (
              <HStack
                key={`meal-${dayIndex}-${mealIndex}`}
                space={3}
                alignItems="center"
              >
                <Skeleton h="16" w="16" rounded="md" />
                <VStack flex={1} space={1}>
                  <Skeleton.Text lines={1} w="75%" />
                  <Skeleton.Text lines={1} w="50%" />
                </VStack>
              </HStack>
            ))}
          </VStack>
        </Box>
      ))}
    </VStack>
  );
};

/**
 * Skeleton loader for shopping list
 */
export const ShoppingListSkeleton: React.FC = () => {
  return (
    <VStack space={4} p={4}>
      {/* Categories */}
      {Array.from({ length: 4 }).map((_, categoryIndex) => (
        <Box key={`category-${categoryIndex}`}>
          <Skeleton h="6" w="32" mb={3} rounded="md" />
          <VStack space={2}>
            {Array.from({ length: 3 }).map((_, itemIndex) => (
              <HStack
                key={`item-${categoryIndex}-${itemIndex}`}
                space={3}
                alignItems="center"
                bg="white"
                p={3}
                borderRadius="md"
              >
                <Skeleton h="6" w="6" rounded="full" />
                <VStack flex={1} space={1}>
                  <Skeleton.Text lines={1} w="60%" />
                  <Skeleton.Text lines={1} w="40%" />
                </VStack>
                <Skeleton h="6" w="16" rounded="md" />
              </HStack>
            ))}
          </VStack>
        </Box>
      ))}
    </VStack>
  );
};

/**
 * Skeleton loader for pantry items
 */
export const PantrySkeleton: React.FC = () => {
  return (
    <VStack space={3} p={4}>
      {/* Filter tabs */}
      <HStack space={2} mb={2}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={`tab-${index}`} h="8" w="24" rounded="full" />
        ))}
      </HStack>

      {/* Items grid */}
      <VStack space={3}>
        {Array.from({ length: 6 }).map((_, index) => (
          <HStack
            key={`pantry-item-${index}`}
            space={3}
            alignItems="center"
            bg="white"
            p={4}
            borderRadius="lg"
            shadow={1}
          >
            <Skeleton h="16" w="16" rounded="md" />
            <VStack flex={1} space={2}>
              <Skeleton.Text lines={1} w="70%" />
              <Skeleton.Text lines={1} w="50%" />
              <HStack space={2}>
                <Skeleton h="5" w="20" rounded="full" />
                <Skeleton h="5" w="24" rounded="full" />
              </HStack>
            </VStack>
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
};

/**
 * Skeleton loader for recipe detail
 */
export const RecipeDetailSkeleton: React.FC = () => {
  return (
    <VStack space={4}>
      {/* Image */}
      <Skeleton height="300" />

      <VStack space={4} p={4}>
        {/* Title and rating */}
        <VStack space={2}>
          <Skeleton.Text lines={2} />
          <HStack space={2} alignItems="center">
            <Skeleton h="5" w="24" rounded="md" />
            <Skeleton h="5" w="20" rounded="md" />
          </HStack>
        </VStack>

        {/* Stats */}
        <HStack space={4} justifyContent="space-around">
          {Array.from({ length: 4 }).map((_, index) => (
            <VStack key={`stat-${index}`} alignItems="center" space={1}>
              <Skeleton h="6" w="6" rounded="full" />
              <Skeleton.Text lines={1} w="16" />
            </VStack>
          ))}
        </HStack>

        {/* Ingredients */}
        <Box>
          <Skeleton h="6" w="32" mb={3} />
          <VStack space={2}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton.Text key={`ingredient-${index}`} lines={1} w="80%" />
            ))}
          </VStack>
        </Box>

        {/* Instructions */}
        <Box>
          <Skeleton h="6" w="32" mb={3} />
          <VStack space={3}>
            {Array.from({ length: 5 }).map((_, index) => (
              <HStack key={`step-${index}`} space={3}>
                <Skeleton h="8" w="8" rounded="full" />
                <Skeleton.Text flex={1} lines={2} />
              </HStack>
            ))}
          </VStack>
        </Box>
      </VStack>
    </VStack>
  );
};

/**
 * Generic card skeleton
 */
export const CardSkeleton: React.FC = () => {
  return (
    <Box bg="white" p={4} borderRadius="lg" shadow={1} mb={3}>
      <VStack space={3}>
        <Skeleton.Text lines={1} w="60%" />
        <Skeleton.Text lines={2} />
        <HStack space={2} mt={2}>
          <Skeleton h="8" w="24" rounded="md" />
          <Skeleton h="8" w="24" rounded="md" />
        </HStack>
      </VStack>
    </Box>
  );
};
