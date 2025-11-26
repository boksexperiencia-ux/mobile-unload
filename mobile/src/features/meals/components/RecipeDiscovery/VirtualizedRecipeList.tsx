/**
 * Virtualized Recipe List Component
 * Performance optimizations:
 * - FlatList with windowing for virtualization
 * - Optimized item rendering with getItemLayout
 * - Memory-efficient scrolling
 * - Proper key extraction
 */

import React, { useCallback, useMemo } from 'react';
import { FlatList, ListRenderItemInfo, StyleSheet, RefreshControl } from 'react-native';
import { Box, Text, Spinner, VStack } from 'native-base';
import { OptimizedRecipeCard } from './OptimizedRecipeCard';
import { Recipe } from '../../types/meals';
import { performanceMonitor } from '../../utils/performance';

interface VirtualizedRecipeListProps {
  recipes: Recipe[];
  onRecipePress: (recipe: Recipe) => void;
  onFavoritePress: (recipeId: string) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  isLoading?: boolean;
  emptyMessage?: string;
  ListHeaderComponent?: React.ComponentType<any> | React.ReactElement | null;
  ListFooterComponent?: React.ComponentType<any> | React.ReactElement | null;
}

// Estimated item height for performance optimization
const ITEM_HEIGHT = 280; // Approximate height of RecipeCard
const SEPARATOR_HEIGHT = 0;

export const VirtualizedRecipeList: React.FC<VirtualizedRecipeListProps> = ({
  recipes,
  onRecipePress,
  onFavoritePress,
  onRefresh,
  isRefreshing = false,
  isLoading = false,
  emptyMessage = 'No recipes found',
  ListHeaderComponent,
  ListFooterComponent,
}) => {
  /**
   * Render individual recipe item
   * Wrapped in useCallback to prevent recreation on every render
   */
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Recipe>) => (
      <OptimizedRecipeCard
        recipe={item}
        onPress={() => onRecipePress(item)}
        onFavoritePress={() => onFavoritePress(item.id)}
      />
    ),
    [onRecipePress, onFavoritePress]
  );

  /**
   * Extract unique key for each item
   * Crucial for FlatList performance
   */
  const keyExtractor = useCallback((item: Recipe) => item.id, []);

  /**
   * Optimize FlatList by providing item layout
   * Prevents expensive layout calculations
   */
  const getItemLayout = useCallback(
    (_data: ArrayLike<Recipe> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  /**
   * Empty state component
   */
  const ListEmptyComponent = useMemo(
    () => (
      <VStack space={4} alignItems="center" justifyContent="center" py={16}>
        {isLoading ? (
          <>
            <Spinner size="lg" color="primary.500" />
            <Text color="gray.500">Loading recipes...</Text>
          </>
        ) : (
          <>
            <Text fontSize="lg" color="gray.500">
              {emptyMessage}
            </Text>
            <Text fontSize="sm" color="gray.400" textAlign="center" px={8}>
              Try adjusting your search or filters
            </Text>
          </>
        )}
      </VStack>
    ),
    [isLoading, emptyMessage]
  );

  /**
   * Refresh control for pull-to-refresh
   */
  const refreshControl = useMemo(
    () =>
      onRefresh ? (
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      ) : undefined,
    [onRefresh, isRefreshing]
  );

  /**
   * Handle scroll to track performance
   */
  const handleScroll = useCallback(() => {
    // Track scroll performance if needed
    // Could measure frame drops here
  }, []);

  /**
   * Handle viewability changes for analytics
   */
  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    // Track which items are visible
    // Useful for analytics or lazy loading
    if (__DEV__) {
      console.log(`${viewableItems.length} recipes visible`);
    }
  }, []);

  const viewabilityConfig = useMemo(
    () => ({
      itemVisiblePercentThreshold: 50,
      minimumViewTime: 300,
    }),
    []
  );

  return (
    <FlatList
      data={recipes}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      ListEmptyComponent={ListEmptyComponent}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={ListFooterComponent}
      refreshControl={refreshControl}
      onScroll={handleScroll}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      // Performance optimizations
      removeClippedSubviews={true} // Unmount offscreen components
      maxToRenderPerBatch={10} // Reduce initial render time
      updateCellsBatchingPeriod={50} // Increase time between renders
      initialNumToRender={10} // Initial items to render
      windowSize={5} // Number of screens to render
      // Style
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={true}
      // Accessibility
      accessible={true}
      accessibilityLabel="Recipe list"
    />
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
});
