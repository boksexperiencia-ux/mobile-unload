/**
 * Offline Storage Service
 * Handles caching and offline data management for the meals feature
 *
 * Features:
 * - Caches recipes, meal plans, shopping lists, and pantry items
 * - Manages sync queue for offline changes
 * - Tracks last sync timestamp
 * - Provides conflict resolution support
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe, MealPlan, ShoppingListItem, PantryItem } from '../types/meals';

const STORAGE_KEYS = {
  RECIPES: '@meals/recipes',
  MEAL_PLANS: '@meals/meal_plans',
  SHOPPING_LIST: '@meals/shopping_list',
  PANTRY_ITEMS: '@meals/pantry_items',
  SYNC_QUEUE: '@meals/sync_queue',
  LAST_SYNC: '@meals/last_sync',
  CACHED_IMAGES: '@meals/cached_images',
} as const;

export interface SyncQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'recipe' | 'meal_plan' | 'shopping_item' | 'pantry_item';
  data: any;
  timestamp: string;
  retries: number;
  lastError?: string;
}

export interface CachedImage {
  url: string;
  localUri: string;
  timestamp: string;
}

export class OfflineStorage {
  /**
   * Cache recipes for offline viewing
   */
  static async cacheRecipes(recipes: Recipe[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RECIPES, JSON.stringify(recipes));
      console.log(`Cached ${recipes.length} recipes`);
    } catch (error) {
      console.error('Failed to cache recipes:', error);
      throw error;
    }
  }

  /**
   * Get cached recipes
   */
  static async getCachedRecipes(): Promise<Recipe[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.RECIPES);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached recipes:', error);
      return [];
    }
  }

  /**
   * Cache a single recipe (for updates)
   */
  static async cacheRecipe(recipe: Recipe): Promise<void> {
    try {
      const recipes = await this.getCachedRecipes();
      const index = recipes.findIndex(r => r.id === recipe.id);

      if (index !== -1) {
        recipes[index] = recipe;
      } else {
        recipes.push(recipe);
      }

      await this.cacheRecipes(recipes);
    } catch (error) {
      console.error('Failed to cache recipe:', error);
      throw error;
    }
  }

  /**
   * Remove a cached recipe
   */
  static async removeCachedRecipe(recipeId: string): Promise<void> {
    try {
      const recipes = await this.getCachedRecipes();
      const filtered = recipes.filter(r => r.id !== recipeId);
      await this.cacheRecipes(filtered);
    } catch (error) {
      console.error('Failed to remove cached recipe:', error);
      throw error;
    }
  }

  /**
   * Cache meal plans for offline viewing
   */
  static async cacheMealPlans(mealPlans: MealPlan[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MEAL_PLANS, JSON.stringify(mealPlans));
      console.log(`Cached ${mealPlans.length} meal plans`);
    } catch (error) {
      console.error('Failed to cache meal plans:', error);
      throw error;
    }
  }

  /**
   * Get cached meal plans
   */
  static async getCachedMealPlans(): Promise<MealPlan[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_PLANS);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached meal plans:', error);
      return [];
    }
  }

  /**
   * Cache shopping list
   */
  static async cacheShoppingList(items: ShoppingListItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to cache shopping list:', error);
      throw error;
    }
  }

  /**
   * Get cached shopping list
   */
  static async getCachedShoppingList(): Promise<ShoppingListItem[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.SHOPPING_LIST);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached shopping list:', error);
      return [];
    }
  }

  /**
   * Cache pantry items
   */
  static async cachePantryItems(items: PantryItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PANTRY_ITEMS, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to cache pantry items:', error);
      throw error;
    }
  }

  /**
   * Get cached pantry items
   */
  static async getCachedPantryItems(): Promise<PantryItem[]> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.PANTRY_ITEMS);
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Failed to get cached pantry items:', error);
      return [];
    }
  }

  /**
   * Add an item to the sync queue
   */
  static async addToSyncQueue(
    item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retries'>
  ): Promise<SyncQueueItem> {
    try {
      const queue = await this.getSyncQueue();
      const newItem: SyncQueueItem = {
        ...item,
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        retries: 0,
      };
      queue.push(newItem);
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
      console.log(`Added item to sync queue: ${newItem.entity} ${newItem.type}`);
      return newItem;
    } catch (error) {
      console.error('Failed to add to sync queue:', error);
      throw error;
    }
  }

  /**
   * Get the sync queue
   */
  static async getSyncQueue(): Promise<SyncQueueItem[]> {
    try {
      const queue = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Failed to get sync queue:', error);
      return [];
    }
  }

  /**
   * Update a sync queue item (for retry tracking)
   */
  static async updateSyncQueueItem(item: SyncQueueItem): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const index = queue.findIndex(i => i.id === item.id);

      if (index !== -1) {
        queue[index] = item;
        await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
      }
    } catch (error) {
      console.error('Failed to update sync queue item:', error);
      throw error;
    }
  }

  /**
   * Remove an item from the sync queue
   */
  static async removeFromSyncQueue(id: string): Promise<void> {
    try {
      const queue = await this.getSyncQueue();
      const updatedQueue = queue.filter(item => item.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(updatedQueue));
      console.log(`Removed item from sync queue: ${id}`);
    } catch (error) {
      console.error('Failed to remove from sync queue:', error);
      throw error;
    }
  }

  /**
   * Clear the entire sync queue
   */
  static async clearSyncQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
      console.log('Cleared sync queue');
    } catch (error) {
      console.error('Failed to clear sync queue:', error);
      throw error;
    }
  }

  /**
   * Get sync queue count
   */
  static async getSyncQueueCount(): Promise<number> {
    try {
      const queue = await this.getSyncQueue();
      return queue.length;
    } catch (error) {
      console.error('Failed to get sync queue count:', error);
      return 0;
    }
  }

  /**
   * Set last sync timestamp
   */
  static async setLastSyncTime(timestamp?: string): Promise<void> {
    try {
      const time = timestamp || new Date().toISOString();
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, time);
      console.log(`Last sync time set: ${time}`);
    } catch (error) {
      console.error('Failed to set last sync time:', error);
      throw error;
    }
  }

  /**
   * Get last sync timestamp
   */
  static async getLastSyncTime(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    } catch (error) {
      console.error('Failed to get last sync time:', error);
      return null;
    }
  }

  /**
   * Cache image URL mapping (for offline image viewing)
   */
  static async cacheImageUrl(url: string, localUri: string): Promise<void> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.CACHED_IMAGES);
      const images: CachedImage[] = cached ? JSON.parse(cached) : [];

      const existing = images.find(img => img.url === url);
      if (existing) {
        existing.localUri = localUri;
        existing.timestamp = new Date().toISOString();
      } else {
        images.push({
          url,
          localUri,
          timestamp: new Date().toISOString(),
        });
      }

      await AsyncStorage.setItem(STORAGE_KEYS.CACHED_IMAGES, JSON.stringify(images));
    } catch (error) {
      console.error('Failed to cache image URL:', error);
      throw error;
    }
  }

  /**
   * Get cached image local URI
   */
  static async getCachedImageUri(url: string): Promise<string | null> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.CACHED_IMAGES);
      if (!cached) return null;

      const images: CachedImage[] = JSON.parse(cached);
      const image = images.find(img => img.url === url);
      return image?.localUri || null;
    } catch (error) {
      console.error('Failed to get cached image URI:', error);
      return null;
    }
  }

  /**
   * Clear all cached data (for testing or reset)
   */
  static async clearAllCache(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.RECIPES),
        AsyncStorage.removeItem(STORAGE_KEYS.MEAL_PLANS),
        AsyncStorage.removeItem(STORAGE_KEYS.SHOPPING_LIST),
        AsyncStorage.removeItem(STORAGE_KEYS.PANTRY_ITEMS),
        AsyncStorage.removeItem(STORAGE_KEYS.CACHED_IMAGES),
      ]);
      console.log('Cleared all cache');
    } catch (error) {
      console.error('Failed to clear all cache:', error);
      throw error;
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    recipes: number;
    mealPlans: number;
    shoppingItems: number;
    pantryItems: number;
    syncQueueItems: number;
    lastSync: string | null;
  }> {
    try {
      const [recipes, mealPlans, shoppingList, pantryItems, syncQueue, lastSync] =
        await Promise.all([
          this.getCachedRecipes(),
          this.getCachedMealPlans(),
          this.getCachedShoppingList(),
          this.getCachedPantryItems(),
          this.getSyncQueue(),
          this.getLastSyncTime(),
        ]);

      return {
        recipes: recipes.length,
        mealPlans: mealPlans.length,
        shoppingItems: shoppingList.length,
        pantryItems: pantryItems.length,
        syncQueueItems: syncQueue.length,
        lastSync,
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      return {
        recipes: 0,
        mealPlans: 0,
        shoppingItems: 0,
        pantryItems: 0,
        syncQueueItems: 0,
        lastSync: null,
      };
    }
  }
}
