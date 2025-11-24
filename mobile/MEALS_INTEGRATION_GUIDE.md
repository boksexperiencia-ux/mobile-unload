# Meals Feature - Integration Guide

## Quick Start

This guide shows how to integrate the Phase 2 Meals components into your screens.

## Prerequisites

```bash
# From mobile/ directory
npm install
npm run type-check  # Ensure no TypeScript errors
```

## Component Import Paths

```typescript
// Meal Calendar
import { MealCalendar } from '@/features/meals/components/MealCalendar';

// Recipe Discovery
import {
  RecipeSearchBar,
  RecipeFilterSheet,
  RecipeCard
} from '@/features/meals/components/RecipeDiscovery';

// Shopping List
import { SmartShoppingList } from '@/features/meals/components/ShoppingList';

// Pantry
import {
  PantryItemCard,
  PantryFilterTabs
} from '@/features/meals/components/Pantry';

// Recipe Detail
import { RecipeDetailView } from '@/features/meals/components/RecipeDetail';

// Gamification
import { useMealGamification } from '@/features/meals/hooks/useMealGamification';

// Navigation
import { navigateToRecipeDetail, navigateToMealPlanner } from '@/features/meals/navigation/mealsNavigation';

// API
import { MealsApi } from '@/features/meals/services/mealsApi';
```

---

## Example 1: Enhanced Recipe Finder Screen

```typescript
// RecipeFinderScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { Box, FlatList } from 'native-base';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  RecipeSearchBar,
  RecipeFilterSheet,
  RecipeCard
} from '@/features/meals/components/RecipeDiscovery';
import { navigateToRecipeDetail } from '@/features/meals/navigation/mealsNavigation';
import { MealsApi } from '@/features/meals/services/mealsApi';
import { Recipe, RecipeFilters } from '@/features/meals/types/meals';

export const RecipeFinderScreen: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<RecipeFilters>({});
  const [searchQuery, setSearchQuery] = useState('');

  // Load recipes on mount
  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    setIsLoading(true);
    try {
      const data = await MealsApi.getRecipes();
      setRecipes(data);
      setFilteredRecipes(data);
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search with debouncing (already built into RecipeSearchBar)
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    setIsLoading(true);
    try {
      if (query.trim()) {
        const results = await MealsApi.searchRecipes(query, filters);
        setFilteredRecipes(results);
      } else {
        const results = await MealsApi.getRecipes(filters);
        setFilteredRecipes(results);
      }
    } catch (error) {
      console.error('Error searching recipes:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Handle filter application
  const handleApplyFilters = useCallback(async (newFilters: RecipeFilters) => {
    setFilters(newFilters);
    setIsLoading(true);
    try {
      const results = searchQuery
        ? await MealsApi.searchRecipes(searchQuery, newFilters)
        : await MealsApi.getRecipes(newFilters);
      setFilteredRecipes(results);
    } catch (error) {
      console.error('Error applying filters:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  // Handle favorite toggle
  const handleFavoritePress = useCallback(async (recipeId: string) => {
    try {
      await MealsApi.toggleRecipeFavorite(recipeId);
      // Reload to show updated favorite status
      loadRecipes();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }, []);

  return (
    <Box flex={1} bg="background">
      {/* Search Bar */}
      <RecipeSearchBar
        onSearch={handleSearch}
        onFilterPress={() => setShowFilters(true)}
        isLoading={isLoading}
      />

      {/* Recipe List */}
      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => navigateToRecipeDetail(item.id)}
            onFavoritePress={() => handleFavoritePress(item.id)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
      />

      {/* Filter Sheet */}
      <RecipeFilterSheet
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleApplyFilters}
        initialFilters={filters}
      />
    </Box>
  );
};
```

---

## Example 2: Meal Planner Screen with Calendar

```typescript
// MealPlannerScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Box, VStack, HStack, Button, Icon } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { MealCalendar } from '@/features/meals/components/MealCalendar';
import { MealsApi } from '@/features/meals/services/mealsApi';
import { useMealGamification } from '@/features/meals/hooks/useMealGamification';
import { PlannedMeal, MealPlan } from '@/features/meals/types/meals';
import { navigateToRecipeDetail, navigateToCreateMealPlan } from '@/features/meals/navigation/mealsNavigation';

interface MealPlannerScreenProps {
  familyId: string;
}

export const MealPlannerScreen: React.FC<MealPlannerScreenProps> = ({ familyId }) => {
  const { t } = useTranslation();
  const { onMealPlanCreated } = useMealGamification();
  const [activeMealPlan, setActiveMealPlan] = useState<MealPlan | null>(null);
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentWeek, setCurrentWeek] = useState(0);

  // Calculate week dates
  const getWeekDates = () => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay() + (currentWeek * 7));
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    return { startDate, endDate };
  };

  const { startDate, endDate } = getWeekDates();

  // Load active meal plan
  useEffect(() => {
    loadActiveMealPlan();
  }, [familyId, currentWeek]);

  const loadActiveMealPlan = async () => {
    try {
      const mealPlans = await MealsApi.getMealPlans(familyId);
      // Find active plan for current week
      const active = mealPlans.find(mp => {
        const mpStart = new Date(mp.startDate);
        const mpEnd = new Date(mp.endDate);
        return mpStart <= endDate && mpEnd >= startDate && mp.isActive;
      });
      setActiveMealPlan(active || null);
    } catch (error) {
      console.error('Error loading meal plan:', error);
    }
  };

  // Handle meal drop (drag and drop)
  const handleMealDrop = useCallback(async (
    meal: PlannedMeal,
    newDate: Date,
    newMealType: string
  ) => {
    if (!activeMealPlan) return;

    try {
      // Update meal plan with new meal placement
      const updatedMeals = activeMealPlan.meals.map(m =>
        m.id === meal.id
          ? { ...m, date: newDate, mealType: newMealType as any }
          : m
      );

      await MealsApi.updateMealPlan(activeMealPlan.id, {
        meals: updatedMeals,
      });

      // Reload
      loadActiveMealPlan();
    } catch (error) {
      console.error('Error moving meal:', error);
    }
  }, [activeMealPlan]);

  // Handle meal press
  const handleMealPress = useCallback((meal: PlannedMeal) => {
    if (meal.recipeId) {
      navigateToRecipeDetail(meal.recipeId);
    }
  }, []);

  // Handle day press (create new meal)
  const handleDayPress = useCallback((date: Date) => {
    // Navigate to create meal for this date
    navigateToCreateMealPlan(date.toISOString(), date.toISOString());
  }, []);

  // Handle generate meal plan
  const handleGenerateMealPlan = async () => {
    try {
      const newPlan = await MealsApi.generateMealPlan(familyId, startDate, endDate);
      setActiveMealPlan(newPlan);
      onMealPlanCreated();
    } catch (error) {
      console.error('Error generating meal plan:', error);
    }
  };

  return (
    <Box flex={1} bg="background">
      {/* Header Actions */}
      <HStack p={4} justifyContent="space-between" bg="surface">
        <Button
          variant="outline"
          leftIcon={<Icon as={MaterialCommunityIcons} name="chevron-left" />}
          onPress={() => setCurrentWeek(prev => prev - 1)}
        >
          {t('meals.previousWeek')}
        </Button>

        <Button
          colorScheme="primary"
          leftIcon={<Icon as={MaterialCommunityIcons} name="auto-fix" />}
          onPress={handleGenerateMealPlan}
        >
          {t('meals.generate')}
        </Button>

        <Button
          variant="outline"
          rightIcon={<Icon as={MaterialCommunityIcons} name="chevron-right" />}
          onPress={() => setCurrentWeek(prev => prev + 1)}
        >
          {t('meals.nextWeek')}
        </Button>
      </HStack>

      {/* Meal Calendar */}
      <MealCalendar
        meals={activeMealPlan?.meals || []}
        startDate={startDate}
        endDate={endDate}
        onMealPress={handleMealPress}
        onDayPress={handleDayPress}
        onMealDrop={handleMealDrop}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
    </Box>
  );
};
```

---

## Example 3: Smart Shopping List Integration

```typescript
// GroceryListScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Box } from 'native-base';
import { SmartShoppingList } from '@/features/meals/components/ShoppingList';
import { MealsApi } from '@/features/meals/services/mealsApi';
import { ShoppingListItem } from '@/features/meals/types/meals';
import { Share } from 'react-native';

interface GroceryListScreenProps {
  mealPlanId: string;
}

export const GroceryListScreen: React.FC<GroceryListScreenProps> = ({ mealPlanId }) => {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadShoppingList();
  }, [mealPlanId]);

  const loadShoppingList = async () => {
    try {
      const data = await MealsApi.getShoppingList(mealPlanId);
      setItems(data);
    } catch (error) {
      console.error('Error loading shopping list:', error);
    }
  };

  const handleToggleItem = async (id: string) => {
    try {
      const item = items.find(i => i.id === id);
      if (item) {
        await MealsApi.updateShoppingListItem({
          id,
          isPurchased: !item.isPurchased,
        });
        loadShoppingList();
      }
    } catch (error) {
      console.error('Error toggling item:', error);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await MealsApi.removeFromShoppingList(id);
      loadShoppingList();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleEditItem = (item: ShoppingListItem) => {
    // Navigate to edit screen
    // router.push({ pathname: '/edit-shopping-item', params: { id: item.id } });
  };

  const handleGenerateFromMealPlan = async () => {
    setIsGenerating(true);
    try {
      // Generate shopping list from meal plan ingredients
      const mealPlan = await MealsApi.getMealPlan(mealPlanId);

      // Extract all ingredients from recipes
      const ingredients: Omit<ShoppingListItem, 'id'>[] = [];
      mealPlan.meals.forEach(meal => {
        if (meal.recipe) {
          meal.recipe.ingredients.forEach(ing => {
            ingredients.push({
              name: ing.name,
              amount: ing.amount,
              unit: ing.unit,
              category: 'Other', // Categorize intelligently
              isPurchased: false,
              recipeIds: [meal.recipeId!],
            });
          });
        }
      });

      await MealsApi.addToShoppingList(mealPlanId, ingredients);
      loadShoppingList();
    } catch (error) {
      console.error('Error generating shopping list:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShareList = async () => {
    try {
      const listText = items
        .map(item => `${item.isPurchased ? '✓' : '☐'} ${item.name} (${item.amount} ${item.unit})`)
        .join('\n');

      await Share.share({
        message: `Shopping List:\n\n${listText}`,
        title: 'My Shopping List',
      });
    } catch (error) {
      console.error('Error sharing list:', error);
    }
  };

  return (
    <Box flex={1}>
      <SmartShoppingList
        items={items}
        onToggleItem={handleToggleItem}
        onDeleteItem={handleDeleteItem}
        onEditItem={handleEditItem}
        onGenerateFromMealPlan={handleGenerateFromMealPlan}
        onShareList={handleShareList}
        isGenerating={isGenerating}
      />
    </Box>
  );
};
```

---

## Example 4: Pantry Management

```typescript
// PantryManagementScreen.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, FlatList, VStack } from 'native-base';
import { PantryItemCard, PantryFilterTabs } from '@/features/meals/components/Pantry';
import { MealsApi } from '@/features/meals/services/mealsApi';
import { PantryItem } from '@/features/meals/types/meals';

interface PantryManagementScreenProps {
  familyId: string;
}

export const PantryManagementScreen: React.FC<PantryManagementScreenProps> = ({ familyId }) => {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'low-stock' | 'expiring'>('all');

  useEffect(() => {
    loadPantryItems();
  }, [familyId]);

  const loadPantryItems = async () => {
    try {
      const data = await MealsApi.getPantryItems(familyId);
      setItems(data);
    } catch (error) {
      console.error('Error loading pantry items:', error);
    }
  };

  // Filter items based on active filter
  const filteredItems = useMemo(() => {
    switch (filter) {
      case 'low-stock':
        return items.filter(item => item.isLowStock);
      case 'expiring':
        // Items expiring in next 7 days
        const now = new Date();
        const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        return items.filter(item => {
          if (!item.expirationDate) return false;
          const expDate = new Date(item.expirationDate);
          return expDate > now && expDate <= futureDate;
        });
      default:
        return items;
    }
  }, [items, filter]);

  // Calculate filter counts
  const filterCounts = useMemo(() => ({
    all: items.length,
    lowStock: items.filter(item => item.isLowStock).length,
    expiring: items.filter(item => {
      if (!item.expirationDate) return false;
      const now = new Date();
      const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const expDate = new Date(item.expirationDate);
      return expDate > now && expDate <= futureDate;
    }).length,
  }), [items]);

  const handleItemPress = (item: PantryItem) => {
    // Navigate to item detail
    // router.push({ pathname: '/pantry-item-detail', params: { id: item.id } });
  };

  const handleDelete = async (itemId: string) => {
    try {
      await MealsApi.deletePantryItem(itemId);
      loadPantryItems();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleEdit = (item: PantryItem) => {
    // Navigate to edit screen
    // router.push({ pathname: '/edit-pantry-item', params: { id: item.id } });
  };

  return (
    <VStack flex={1}>
      {/* Filter Tabs */}
      <PantryFilterTabs
        activeFilter={filter}
        onFilterChange={setFilter}
        counts={filterCounts}
      />

      {/* Items List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PantryItemCard
            item={item}
            onPress={() => handleItemPress(item)}
            onDelete={() => handleDelete(item.id)}
            onEdit={() => handleEdit(item)}
          />
        )}
        contentContainerStyle={{ padding: 16 }}
      />
    </VStack>
  );
};
```

---

## Example 5: Recipe Detail Screen

```typescript
// RecipeDetailRoute.tsx (in app/(drawer)/)
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { RecipeDetailView } from '@/features/meals/components/RecipeDetail';
import { MealsApi } from '@/features/meals/services/mealsApi';
import { Recipe } from '@/features/meals/types/meals';
import { StyleSheet } from 'react-native';

export default function RecipeDetailRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    if (id) {
      loadRecipe();
    }
  }, [id]);

  const loadRecipe = async () => {
    try {
      const data = await MealsApi.getRecipe(id);
      setRecipe(data);
    } catch (error) {
      console.error('Error loading recipe:', error);
    }
  };

  const handleFavoritePress = async () => {
    if (!recipe) return;
    try {
      await MealsApi.toggleRecipeFavorite(recipe.id);
      loadRecipe();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleAddToMealPlan = () => {
    // Navigate to add to meal plan screen
    router.push({
      pathname: '/add-to-meal-plan',
      params: { recipeId: recipe?.id },
    });
  };

  const handleShare = async () => {
    // Share is handled internally by RecipeDetailView
  };

  if (!recipe) {
    return null; // Or loading state
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container} edges={['top']}>
        <RecipeDetailView
          recipe={recipe}
          onBack={() => router.back()}
          onFavoritePress={handleFavoritePress}
          onAddToMealPlan={handleAddToMealPlan}
          onShare={handleShare}
        />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
```

---

## Common Patterns

### 1. Loading Data with Mock API

```typescript
import { MealsApi } from '@/features/meals/services/mealsApi';

// Get all recipes
const recipes = await MealsApi.getRecipes();

// Search recipes
const results = await MealsApi.searchRecipes('pasta', { cuisine: ['Italian'] });

// Get meal plans
const mealPlans = await MealsApi.getMealPlans('family-001');

// Get shopping list
const shoppingList = await MealsApi.getShoppingList('meal-plan-001');

// Get pantry items
const pantryItems = await MealsApi.getPantryItems('family-001');
```

### 2. Using Gamification Hooks

```typescript
import { useMealGamification } from '@/features/meals/hooks/useMealGamification';

const {
  onMealCompleted,
  onRecipeCreated,
  onMealPlanCreated,
  onShoppingListGenerated,
  onPantryItemAdded,
  onRecipeShared,
} = useMealGamification();

// Award XP when user completes actions
const handleMealComplete = () => {
  onMealCompleted(7); // 7-day streak
};

const handleRecipeCreate = (recipe: Recipe) => {
  onRecipeCreated(recipe, 12.50); // $12.50 per serving
};
```

### 3. Navigation

```typescript
import {
  navigateToRecipeDetail,
  navigateToMealPlanner,
  navigateToGroceryList,
  navigateToPantry,
} from '@/features/meals/navigation/mealsNavigation';

// Navigate to recipe detail
navigateToRecipeDetail('recipe-001');

// Navigate to meal planner with date
navigateToMealPlanner({ date: '2024-01-15' });

// Navigate to grocery list
navigateToGroceryList('meal-plan-001');

// Navigate to pantry with filter
navigateToPantry('expiring');
```

---

## Testing

### Component Testing Example

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import { RecipeCard } from '@/features/meals/components/RecipeDiscovery';

describe('RecipeCard', () => {
  const mockRecipe = {
    id: 'recipe-001',
    title: 'Test Recipe',
    // ... other properties
  };

  it('should call onPress when card is pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <RecipeCard
        recipe={mockRecipe}
        onPress={onPress}
        onFavoritePress={jest.fn()}
      />
    );

    fireEvent.press(getByText('Test Recipe'));
    expect(onPress).toHaveBeenCalled();
  });
});
```

---

## Troubleshooting

### Common Issues

**Issue:** Components not rendering
- **Solution:** Ensure all imports use `@/` path aliases
- Check that NativeBase is properly configured in `app/_layout.tsx`

**Issue:** Navigation not working
- **Solution:** Import navigation from `@/utils/navigation`, not `@react-navigation/native`

**Issue:** Gamification XP not showing
- **Solution:** Verify Redux store is configured with gamification slice
- Check that `useMealGamification` hook is called in component

**Issue:** Images not loading
- **Solution:** Mock data uses Unsplash URLs - ensure device has internet connection
- Replace with local images for offline testing

---

## Best Practices

1. **Always use path aliases:** `@/features/meals` instead of relative paths
2. **Use translation hooks:** `useTranslation()` for all user-facing text
3. **Leverage gamification:** Award XP for user actions to increase engagement
4. **Handle errors gracefully:** Wrap API calls in try-catch blocks
5. **Provide loading states:** Show skeletons or spinners during data fetch
6. **Test on both platforms:** iOS and Android may have subtle differences
7. **Use TypeScript:** Leverage type safety for better developer experience
8. **Follow accessibility guidelines:** Add accessibilityLabel to interactive elements

---

## Next Steps

1. Replace mock data with real API calls
2. Add authentication checks before data access
3. Implement offline storage with AsyncStorage
4. Add error boundaries for graceful failure handling
5. Implement analytics tracking for user actions
6. Add unit tests for components
7. Add E2E tests for critical user flows
8. Optimize images and bundle size

---

## Support

For questions or issues:
1. Check `/mobile/PHASE_2_IMPLEMENTATION_SUMMARY.md` for detailed component documentation
2. Review `/mobile/src/features/meals/types/meals.ts` for type definitions
3. Look at mock data in `/mobile/src/features/meals/services/mockMealsData.ts` for data structure examples

Happy coding! 🚀
