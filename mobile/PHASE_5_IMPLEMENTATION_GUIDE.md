# Phase 5 Implementation Guide: Production Readiness

**Project:** NestQuest Mobile - Meals Feature
**Phase:** 5 (Final Phase - Production Readiness)
**Tasks:** MEAL-022 through MEAL-025
**Status:** In Progress

---

## Overview

This guide provides comprehensive instructions for implementing Phase 5 of the Meals feature, focusing on:
1. Internationalization (i18n)
2. Comprehensive Testing
3. Offline Support
4. Performance Optimization

---

## MEAL-022: Internationalization (COMPLETED ✅)

### Translation Files Created

**Location:** `/mobile/src/i18n/locales/{en,es,fr}/meals.json`

**Stats:**
- English: 300+ keys
- Spanish: 300+ keys
- French: 300+ keys

**Key Sections:**
- Screen titles and navigation (8 screens)
- Achievements (10+ categories)
- Streaks (12+ keys with pluralization)
- Progress dashboard (15+ metrics)
- Competitions (15+ keys)
- XP notifications (12 event types)
- Recipes (30+ keys)
- Meal plans (25+ keys)
- Shopping lists (20+ keys)
- Pantry management (25+ keys)
- Calendar (12+ keys)
- Preferences (10+ keys)
- Validation messages (10+ keys)
- Error messages (10+ keys)
- Offline notifications (10+ keys)
- Notifications (8+ types)
- Accessibility labels (15+ patterns)

### Next Steps: Update Components

Components that need i18n integration (30+ files):

#### High Priority Components:
1. `/src/features/meals/components/MealAchievementsScreen.tsx`
2. `/src/features/meals/components/MealProgressDashboard.tsx`
3. `/src/features/meals/components/MealStreaksScreen.tsx`
4. `/src/features/meals/components/FamilyCompetitionsScreen.tsx`
5. `/src/features/meals/components/RecipeDiscovery/RecipeCard.tsx`
6. `/src/features/meals/components/RecipeDiscovery/RecipeFilterSheet.tsx`
7. `/src/features/meals/components/ShoppingList/SmartShoppingList.tsx`
8. `/src/features/meals/components/Pantry/PantryItemCard.tsx`
9. `/src/features/meals/components/MealCalendar/EnhancedMealCalendar.tsx`

#### Implementation Pattern:
```typescript
import { useTranslation } from 'react-i18next';

const MyComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Text>{t('meals.achievements.title')}</Text>
    <Text>{t('meals.streaks.day', { count: days })}</Text>
    <Text>{t('meals.xp.earned', { amount: 50 })}</Text>
  );
};
```

---

## MEAL-023: Comprehensive Testing Suite

### Test Structure

```
/mobile/src/features/meals/__tests__/
├── unit/
│   ├── mealsSlice.test.ts
│   ├── mealStatsSlice.test.ts
│   ├── useMealGamification.test.ts
│   ├── useEnhancedMealGamification.test.ts
│   └── mealsApi.test.ts
├── integration/
│   ├── recipeWorkflow.test.tsx
│   ├── mealPlanningWorkflow.test.tsx
│   ├── shoppingListWorkflow.test.tsx
│   └── achievementWorkflow.test.tsx
└── components/
    ├── MealCalendar.test.tsx
    ├── RecipeCard.test.tsx
    ├── SmartShoppingList.test.tsx
    ├── MealAchievementsScreen.test.tsx
    └── MealProgressDashboard.test.tsx
```

### Test Coverage Goals

- **Redux Slices:** 80% coverage
- **Hooks/Services:** 80% coverage
- **Components:** 70% coverage
- **Overall:** 70% minimum

### Unit Test Example: mealsSlice

```typescript
import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, {
  fetchRecipes,
  toggleRecipeFavorite,
  setSearchQuery
} from '../store/mealsSlice';

describe('mealsSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: { meals: mealsReducer },
    });
  });

  describe('fetchRecipes', () => {
    it('should set loading state while fetching', () => {
      store.dispatch(fetchRecipes.pending('', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should populate recipes on success', () => {
      const mockRecipes = [
        { id: '1', name: 'Pasta', cuisine: 'Italian' },
        { id: '2', name: 'Tacos', cuisine: 'Mexican' },
      ];

      store.dispatch(fetchRecipes.fulfilled(mockRecipes, '', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(false);
      expect(state.recipes).toEqual(mockRecipes);
      expect(state.error).toBeNull();
    });

    it('should handle fetch error', () => {
      const error = new Error('Network error');
      store.dispatch(fetchRecipes.rejected(error, '', undefined));
      const state = store.getState().meals;

      expect(state.loading.recipes).toBe(false);
      expect(state.error).toBe('Failed to fetch recipes');
    });
  });

  describe('toggleRecipeFavorite', () => {
    it('should add recipe to favorites', () => {
      const recipe = { id: '1', name: 'Pasta', isFavorite: true };
      store.dispatch(toggleRecipeFavorite.fulfilled(recipe, '', '1'));
      const state = store.getState().meals;

      expect(state.favoriteRecipes).toContainEqual(recipe);
    });

    it('should remove recipe from favorites', () => {
      // Setup initial state with favorite
      const recipe = { id: '1', name: 'Pasta', isFavorite: true };
      store.dispatch(toggleRecipeFavorite.fulfilled(recipe, '', '1'));

      // Toggle off
      const unfavoritedRecipe = { ...recipe, isFavorite: false };
      store.dispatch(toggleRecipeFavorite.fulfilled(unfavoritedRecipe, '', '1'));
      const state = store.getState().meals;

      expect(state.favoriteRecipes).not.toContainEqual(unfavoritedRecipe);
    });
  });

  describe('synchronous actions', () => {
    it('should set search query', () => {
      store.dispatch(setSearchQuery('pasta'));
      const state = store.getState().meals;

      expect(state.searchQuery).toBe('pasta');
    });
  });
});
```

### Component Test Example: MealAchievementsScreen

```typescript
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { configureStore } from '@reduxjs/toolkit';
import { MealAchievementsScreen } from '../components/MealAchievementsScreen';
import mealStatsReducer from '../store/mealStatsSlice';

const inset = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const renderWithProviders = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      mealStats: mealStatsReducer,
      auth: () => ({ user: { id: 'user-001' } }),
    },
    preloadedState: {
      mealStats: {
        stats: {
          'user-001': {
            userId: 'user-001',
            familyId: 'family-001',
            recipesCreated: 5,
            mealsCooked: 20,
            totalXPFromMeals: 500,
            mealAchievementsUnlocked: 3,
          },
        },
        streaks: {},
        competitions: [],
        activeCompetitions: [],
        loading: { stats: false, streaks: false, competitions: false },
        error: null,
      },
    },
  });

  return render(
    <Provider store={store}>
      <NativeBaseProvider initialWindowMetrics={inset}>
        {component}
      </NativeBaseProvider>
    </Provider>
  );
};

describe('MealAchievementsScreen', () => {
  it('should render achievement stats', () => {
    const { getByText } = renderWithProviders(<MealAchievementsScreen />);

    expect(getByText('Meal Achievements')).toBeTruthy();
    expect(getByText('3/12')).toBeTruthy(); // Unlocked count
    expect(getByText('500')).toBeTruthy(); // Total XP
  });

  it('should filter achievements by status', async () => {
    const { getByText, getAllByTestId } = renderWithProviders(
      <MealAchievementsScreen />
    );

    // Default shows all
    const allAchievements = getAllByTestId('achievement-card');
    expect(allAchievements.length).toBeGreaterThan(0);

    // Filter to unlocked only
    const filterSelect = getByText('All');
    fireEvent.press(filterSelect);
    fireEvent.press(getByText('Unlocked'));

    await waitFor(() => {
      const unlockedAchievements = getAllByTestId('achievement-card');
      expect(unlockedAchievements.length).toBeLessThan(allAchievements.length);
    });
  });

  it('should filter achievements by category', async () => {
    const { getByText, getAllByTestId } = renderWithProviders(
      <MealAchievementsScreen />
    );

    // Filter by cooking category
    const categorySelect = getByText('All Categories');
    fireEvent.press(categorySelect);
    fireEvent.press(getByText('Cooking'));

    await waitFor(() => {
      const cookingAchievements = getAllByTestId('achievement-card');
      expect(cookingAchievements.length).toBeGreaterThan(0);
    });
  });

  it('should show loading state', () => {
    const store = configureStore({
      reducer: {
        mealStats: () => ({
          stats: {},
          loading: { stats: true },
        }),
        auth: () => ({ user: { id: 'user-001' } }),
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <NativeBaseProvider initialWindowMetrics={inset}>
          <MealAchievementsScreen />
        </NativeBaseProvider>
      </Provider>
    );

    expect(getByText('Loading achievements...')).toBeTruthy();
  });
});
```

### Integration Test Example

```typescript
import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useEnhancedMealGamification } from '../hooks/useEnhancedMealGamification';
import mealStatsReducer from '../store/mealStatsSlice';

describe('Recipe to Achievement Workflow', () => {
  it('should award XP and unlock achievement when creating recipes', async () => {
    const store = configureStore({
      reducer: {
        mealStats: mealStatsReducer,
        auth: () => ({ user: { id: 'user-001', familyId: 'family-001' } }),
        gamification: () => ({ userStats: {} }),
      },
    });

    const wrapper = ({ children }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useEnhancedMealGamification(), { wrapper });

    // Create first recipe
    act(() => {
      result.current.onRecipeCreated({
        id: '1',
        name: 'Healthy Salad',
        nutrition: {
          calories: 200,
          protein: 15,
          sodium: 300,
          fiber: 8,
        },
      });
    });

    // Verify stats updated
    const stats = store.getState().mealStats.stats['user-001'];
    expect(stats.recipesCreated).toBe(1);

    // Create more recipes to trigger achievement
    for (let i = 2; i <= 5; i++) {
      act(() => {
        result.current.onRecipeCreated({
          id: `${i}`,
          name: `Recipe ${i}`,
          nutrition: {
            calories: 300,
            protein: 20,
            sodium: 400,
            fiber: 5,
          },
        });
      });
    }

    // Check if "First Cook" achievement unlocked
    const updatedStats = store.getState().mealStats.stats['user-001'];
    expect(updatedStats.recipesCreated).toBe(5);
    expect(updatedStats.mealAchievementsUnlocked).toBeGreaterThan(0);
  });
});
```

### E2E Test Example (Detox)

```typescript
// /mobile/e2e/meals.e2e.ts
describe('Meals Feature', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should create and view meal plan', async () => {
    // Navigate to meals
    await element(by.text('Meals')).tap();

    // Create new meal plan
    await element(by.id('create-meal-plan-button')).tap();
    await element(by.id('meal-plan-name-input')).typeText('Weekly Plan');
    await element(by.id('start-date-picker')).tap();
    await element(by.text('OK')).tap();
    await element(by.id('save-meal-plan-button')).tap();

    // Verify meal plan created
    await expect(element(by.text('Weekly Plan'))).toBeVisible();
  });

  it('should search and favorite recipes', async () => {
    await element(by.text('Recipe Finder')).tap();

    // Search for pasta
    await element(by.id('recipe-search-input')).typeText('pasta');
    await element(by.id('recipe-search-input')).tapReturnKey();

    // Wait for results
    await waitFor(element(by.id('recipe-card-0')))
      .toBeVisible()
      .withTimeout(2000);

    // Favorite first recipe
    await element(by.id('recipe-favorite-button-0')).tap();

    // Verify added to favorites
    await element(by.text('Favorites')).tap();
    await expect(element(by.id('recipe-card-0'))).toBeVisible();
  });

  it('should generate shopping list from meal plan', async () => {
    await element(by.text('Grocery List')).tap();

    // Generate from meal plan
    await element(by.id('generate-from-plan-button')).tap();
    await element(by.text('Weekly Plan')).tap();
    await element(by.text('Generate')).tap();

    // Wait for generation
    await waitFor(element(by.id('shopping-list-item-0')))
      .toBeVisible()
      .withTimeout(3000);

    // Check off items
    await element(by.id('shopping-list-item-checkbox-0')).tap();

    // Verify checked
    await expect(element(by.id('shopping-list-item-checked-0'))).toBeVisible();
  });

  it('should earn XP and unlock achievements', async () => {
    await element(by.text('Achievements')).tap();

    // Verify initial state
    const initialXP = await element(by.id('total-xp-value')).getAttributes();

    // Cook a meal
    await element(by.text('Meal Planner')).tap();
    await element(by.id('meal-card-0')).tap();
    await element(by.id('mark-completed-button')).tap();

    // Return to achievements
    await element(by.text('Achievements')).tap();

    // Verify XP increased
    const updatedXP = await element(by.id('total-xp-value')).getAttributes();
    expect(parseInt(updatedXP.text)).toBeGreaterThan(parseInt(initialXP.text));
  });
});
```

---

## MEAL-024: Offline Support

### Implementation Strategy

#### 1. Offline Storage Layer

**File:** `/mobile/src/features/meals/services/offlineStorage.ts`

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe, MealPlan, PantryItem } from '../types/meals';

const STORAGE_KEYS = {
  RECIPES: '@meals/recipes',
  MEAL_PLANS: '@meals/meal_plans',
  SHOPPING_LIST: '@meals/shopping_list',
  PANTRY_ITEMS: '@meals/pantry_items',
  SYNC_QUEUE: '@meals/sync_queue',
  LAST_SYNC: '@meals/last_sync',
};

export interface SyncQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'recipe' | 'meal_plan' | 'shopping_item' | 'pantry_item';
  data: any;
  timestamp: string;
  retries: number;
}

export class OfflineStorage {
  // Cache recipes for offline viewing
  static async cacheRecipes(recipes: Recipe[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RECIPES, JSON.stringify(recipes));
    } catch (error) {
      console.error('Failed to cache recipes:', error);
    }
  }

  static async getCachedRecipes(): Promise<Recipe[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.RECIPES);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached recipes:', error);
      return [];
    }
  }

  // Cache meal plans
  static async cacheMealPlans(mealPlans: MealPlan[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MEAL_PLANS, JSON.stringify(mealPlans));
    } catch (error) {
      console.error('Failed to cache meal plans:', error);
    }
  }

  static async getCachedMealPlans(): Promise<MealPlan[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_PLANS);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached meal plans:', error);
      return [];
    }
  }

  // Sync queue management
  static async addToSyncQueue(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retries'>): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const newItem: SyncQueueItem = {
        ...item,
        id: `${Date.now()}_${Math.random()}`,
        timestamp: new Date().toISOString(),
        retries: 0,
      };
      queue.push(newItem);
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to add to sync queue:', error);
    }
  }

  static async getSyncQueue(): Promise<SyncQueueItem[]> {
    try {
      const queue = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Failed to get sync queue:', error);
      return [];
    }
  }

  static async removeFromSyncQueue(id: string): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const updatedQueue = queue.filter(item => item.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(updatedQueue));
    } catch (error) {
      console.error('Failed to remove from sync queue:', error);
    }
  }

  static async clearSyncQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
    } catch (error) {
      console.error('Failed to clear sync queue:', error);
    }
  }

  static async setLastSyncTime(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
      console.error('Failed to set last sync time:', error);
    }
  }

  static async getLastSyncTime(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    } catch (error) {
      console.error('Failed to get last sync time:', error);
      return null;
    }
  }
}
```

#### 2. Sync Service

**File:** `/mobile/src/features/meals/services/syncService.ts`

```typescript
import NetInfo from '@react-native-community/netinfo';
import { OfflineStorage, SyncQueueItem } from './offlineStorage';
import { MealsService } from './mealsService';

export class SyncService {
  private static isOnline = false;
  private static isSyncing = false;
  private static listeners: Array<(status: boolean) => void> = [];

  static initialize(): void {
    // Listen to network changes
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected ?? false;
      this.notifyListeners(this.isOnline);

      // Auto-sync when coming online
      if (this.isOnline && !this.isSyncing) {
        this.syncQueue();
      }
    });
  }

  static addListener(callback: (status: boolean) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  private static notifyListeners(status: boolean): void {
    this.listeners.forEach(callback => callback(status));
  }

  static async syncQueue(): Promise<{ success: number; failed: number }> {
    if (this.isSyncing) {
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;
    let successCount = 0;
    let failedCount = 0;

    try {
      const queue = await OfflineStorage.getSyncQueue();

      for (const item of queue) {
        try {
          await this.syncItem(item);
          await OfflineStorage.removeFromSyncQueue(item.id);
          successCount++;
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          failedCount++;

          // Retry logic
          if (item.retries < 3) {
            item.retries++;
            // Keep in queue for retry
          } else {
            // Remove after 3 failed attempts
            await OfflineStorage.removeFromSyncQueue(item.id);
          }
        }
      }

      if (successCount > 0) {
        await OfflineStorage.setLastSyncTime();
      }
    } finally {
      this.isSyncing = false;
    }

    return { success: successCount, failed: failedCount };
  }

  private static async syncItem(item: SyncQueueItem): Promise<void> {
    switch (item.entity) {
      case 'recipe':
        await this.syncRecipe(item);
        break;
      case 'meal_plan':
        await this.syncMealPlan(item);
        break;
      case 'shopping_item':
        await this.syncShoppingItem(item);
        break;
      case 'pantry_item':
        await this.syncPantryItem(item);
        break;
    }
  }

  private static async syncRecipe(item: SyncQueueItem): Promise<void> {
    switch (item.type) {
      case 'create':
        await MealsService.createRecipe(item.data);
        break;
      case 'update':
        await MealsService.updateRecipe(item.data.id, item.data);
        break;
      case 'delete':
        await MealsService.deleteRecipe(item.data.id);
        break;
    }
  }

  private static async syncMealPlan(item: SyncQueueItem): Promise<void> {
    switch (item.type) {
      case 'create':
        await MealsService.createMealPlan(item.data);
        break;
      case 'update':
        await MealsService.updateMealPlan(item.data.id, item.data);
        break;
      case 'delete':
        await MealsService.deleteMealPlan(item.data.id);
        break;
    }
  }

  private static async syncShoppingItem(item: SyncQueueItem): Promise<void> {
    switch (item.type) {
      case 'create':
        await MealsService.addToShoppingList(item.data.mealPlanId, [item.data]);
        break;
      case 'update':
        await MealsService.updateShoppingListItem(item.data);
        break;
      case 'delete':
        await MealsService.removeFromShoppingList(item.data.id);
        break;
    }
  }

  private static async syncPantryItem(item: SyncQueueItem): Promise<void> {
    switch (item.type) {
      case 'create':
        await MealsService.createPantryItem(item.data);
        break;
      case 'update':
        await MealsService.updatePantryItem(item.data.id, item.data);
        break;
      case 'delete':
        await MealsService.deletePantryItem(item.data.id);
        break;
    }
  }
}
```

#### 3. Offline Banner Component

**File:** `/mobile/src/features/meals/components/OfflineBanner.tsx`

```typescript
import React, { useEffect, useState } from 'react';
import { Box, HStack, Text, Icon, Button } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SyncService } from '../services/syncService';
import { OfflineStorage } from '../services/offlineStorage';

export const OfflineBanner: React.FC = () => {
  const { t } = useTranslation();
  const [isOnline, setIsOnline] = useState(true);
  const [syncQueue, setSyncQueue] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Listen to network status
    const unsubscribe = SyncService.addListener(setIsOnline);

    // Check sync queue
    const checkQueue = async () => {
      const queue = await OfflineStorage.getSyncQueue();
      setSyncQueue(queue.length);
    };

    checkQueue();
    const interval = setInterval(checkQueue, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await SyncService.syncQueue();
      const queue = await OfflineStorage.getSyncQueue();
      setSyncQueue(queue.length);
    } finally {
      setIsSyncing(false);
    }
  };

  if (isOnline && syncQueue === 0) {
    return null;
  }

  return (
    <Box bg={isOnline ? 'blue.500' : 'gray.600'} px={4} py={3}>
      <HStack space={3} alignItems="center" justifyContent="space-between">
        <HStack space={2} alignItems="center" flex={1}>
          <Icon
            as={MaterialCommunityIcons}
            name={isOnline ? 'cloud-sync' : 'cloud-off-outline'}
            color="white"
            size="md"
          />
          <Box flex={1}>
            <Text fontSize="sm" fontWeight="bold" color="white">
              {isOnline ? t('meals.offline.syncing') : t('meals.offline.banner')}
            </Text>
            {syncQueue > 0 && (
              <Text fontSize="xs" color="white">
                {t('meals.offline.syncPending', { count: syncQueue })}
              </Text>
            )}
          </Box>
        </HStack>

        {isOnline && syncQueue > 0 && (
          <Button
            size="sm"
            variant="outline"
            borderColor="white"
            _text={{ color: 'white' }}
            onPress={handleSync}
            isLoading={isSyncing}
          >
            {t('meals.offline.syncNow')}
          </Button>
        )}
      </HStack>
    </Box>
  );
};
```

---

## MEAL-025: Performance Optimization

### Optimization Checklist

#### 1. Component Memoization

```typescript
import React, { memo, useMemo, useCallback } from 'react';

// Memoize expensive components
export const RecipeCard = memo<RecipeCardProps>(({ recipe, onPress }) => {
  const handlePress = useCallback(() => {
    onPress(recipe.id);
  }, [recipe.id, onPress]);

  const nutritionSummary = useMemo(() => {
    return `${recipe.nutrition.calories} cal, ${recipe.nutrition.protein}g protein`;
  }, [recipe.nutrition]);

  return (
    <Pressable onPress={handlePress}>
      {/* Card content */}
    </Pressable>
  );
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.recipe.id === nextProps.recipe.id &&
         prevProps.recipe.isFavorite === nextProps.recipe.isFavorite;
});
```

#### 2. Virtualized Lists

```typescript
import { FlatList } from 'react-native';

export const RecipeList: React.FC<RecipeListProps> = ({ recipes }) => {
  const renderRecipe = useCallback(({ item }) => (
    <RecipeCard recipe={item} />
  ), []);

  const keyExtractor = useCallback((item) => item.id, []);

  const getItemLayout = useCallback((data, index) => ({
    length: 120, // Fixed item height
    offset: 120 * index,
    index,
  }), []);

  return (
    <FlatList
      data={recipes}
      renderItem={renderRecipe}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={true}
      updateCellsBatchingPeriod={50}
    />
  );
};
```

#### 3. Image Optimization

```typescript
import { Image } from 'expo-image';

export const RecipeImage: React.FC<{ uri: string }> = ({ uri }) => {
  return (
    <Image
      source={{ uri }}
      placeholder={require('../assets/recipe-placeholder.png')}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      style={{ width: '100%', height: 200 }}
    />
  );
};
```

#### 4. Lazy Loading

```typescript
import React, { lazy, Suspense } from 'react';
import { Spinner } from 'native-base';

const MealAchievementsScreen = lazy(() =>
  import('./components/MealAchievementsScreen').then(module => ({
    default: module.MealAchievementsScreen
  }))
);

export const AchievementsRoute = () => (
  <Suspense fallback={<Spinner />}>
    <MealAchievementsScreen />
  </Suspense>
);
```

#### 5. Selector Optimization

```typescript
import { createSelector } from '@reduxjs/toolkit';

// Memoized selectors
export const selectRecipes = (state: RootState) => state.meals.recipes;
export const selectSearchQuery = (state: RootState) => state.meals.searchQuery;
export const selectFilters = (state: RootState) => state.meals.recipeFilters;

export const selectFilteredRecipes = createSelector(
  [selectRecipes, selectSearchQuery, selectFilters],
  (recipes, query, filters) => {
    return recipes.filter(recipe => {
      // Search
      if (query && !recipe.name.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }

      // Filters
      if (filters.cuisine && recipe.cuisine !== filters.cuisine) {
        return false;
      }

      if (filters.difficulty && recipe.difficulty !== filters.difficulty) {
        return false;
      }

      return true;
    });
  }
);
```

### Performance Targets

- **Time to Interactive:** < 2 seconds
- **First Contentful Paint:** < 1 second
- **Scroll Performance:** 60fps sustained
- **Memory Usage:** < 150MB for meals feature
- **Bundle Size:** < 500KB for meals module

---

## Testing Commands

```bash
# Unit and integration tests
cd mobile
npm test -- features/meals

# Test with coverage
npm test -- features/meals --coverage

# Watch mode
npm test -- features/meals --watch

# E2E tests
npm run e2e:build:ios
npm run e2e:test:ios

# Type checking
npm run type-check

# Linting
npm run lint

# Full validation
npm test && npm run type-check && npm run lint
```

---

## Success Criteria Verification

### i18n Validation
- [ ] All hardcoded strings replaced with `t()` calls
- [ ] Spanish translations complete (300+ keys)
- [ ] French translations complete (300+ keys)
- [ ] Pluralization works correctly
- [ ] Date/number formatting localized
- [ ] No missing translation warnings

### Test Coverage Validation
- [ ] Redux slices: ≥ 80% coverage
- [ ] Hooks/services: ≥ 80% coverage
- [ ] Components: ≥ 70% coverage
- [ ] Overall: ≥ 70% coverage
- [ ] E2E tests cover 3+ critical journeys
- [ ] All tests pass in CI

### Offline Support Validation
- [ ] Recipes viewable offline
- [ ] Meal plans editable offline
- [ ] Changes queued for sync
- [ ] Sync works when online
- [ ] Offline banner displays correctly
- [ ] Last sync time tracked

### Performance Validation
- [ ] Screen load time < 2 seconds
- [ ] Smooth 60fps scrolling
- [ ] No memory leaks
- [ ] Bundle size < 500KB
- [ ] Images lazy load
- [ ] Lists virtualized

---

## Next Steps

1. **Replace hardcoded strings** in all meal components with i18n
2. **Write comprehensive tests** for Redux slices, hooks, and components
3. **Implement offline storage** and sync queue
4. **Optimize performance** with memoization and virtualization
5. **Run full test suite** and verify coverage
6. **Validate all success criteria**
7. **Document APIs** and usage patterns
8. **Create production build** and test on devices

---

## Conclusion

This implementation guide provides a comprehensive roadmap for completing Phase 5 of the Meals feature. Follow each section systematically, verify success criteria, and ensure all tests pass before marking the phase as complete.

**Key Deliverables:**
- ✅ 300+ i18n keys in 3 languages
- 🔄 30+ component files updated with i18n
- 🔄 Comprehensive test suite (70%+ coverage)
- 🔄 Offline support with sync queue
- 🔄 Performance optimizations
- 🔄 Production-ready codebase

**Timeline Estimate:** 3-5 days for full implementation
**Priority:** P0 (Critical for production launch)
