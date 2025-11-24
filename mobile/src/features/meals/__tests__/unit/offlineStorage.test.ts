import AsyncStorage from '@react-native-async-storage/async-storage';
import { OfflineStorage, SyncQueueItem } from '../../services/offlineStorage';
import { Recipe, MealPlan, ShoppingListItem, PantryItem } from '../../types/meals';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

describe('OfflineStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockRecipes: Recipe[] = [
    {
      id: '1',
      userId: 'user-001',
      name: 'Test Recipe',
      description: 'A test recipe',
      cuisine: 'American',
      category: 'Main Course',
      difficulty: 'easy',
      prepTime: 10,
      cookTime: 20,
      totalTime: 30,
      servings: 4,
      ingredients: [],
      instructions: [],
      nutrition: {
        calories: 500,
        protein: 25,
        carbs: 60,
        fat: 15,
        fiber: 5,
        sugar: 10,
        sodium: 800,
      },
      tags: ['quick', 'easy'],
      imageUrl: 'https://example.com/image.jpg',
      isFavorite: false,
      rating: 4.5,
      reviews: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  describe('cacheRecipes', () => {
    it('should cache recipes to AsyncStorage', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheRecipes(mockRecipes);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/recipes',
        JSON.stringify(mockRecipes)
      );
    });

    it('should log success message', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheRecipes(mockRecipes);

      expect(consoleSpy).toHaveBeenCalledWith('Cached 1 recipes');
      consoleSpy.mockRestore();
    });

    it('should handle storage errors gracefully', async () => {
      (AsyncStorage.setItem as jest.Mock).mockRejectedValue(new Error('Storage full'));

      await expect(OfflineStorage.cacheRecipes(mockRecipes)).rejects.toThrow('Storage full');
    });

    it('should handle empty array', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheRecipes([]);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@meals/recipes', JSON.stringify([]));
    });
  });

  describe('getCachedRecipes', () => {
    it('should retrieve cached recipes', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockRecipes));

      const recipes = await OfflineStorage.getCachedRecipes();

      expect(recipes).toEqual(mockRecipes);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('@meals/recipes');
    });

    it('should return empty array when no cache exists', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const recipes = await OfflineStorage.getCachedRecipes();

      expect(recipes).toEqual([]);
    });

    it('should handle storage errors', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Read error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const recipes = await OfflineStorage.getCachedRecipes();

      expect(recipes).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should handle malformed JSON', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('invalid json');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const recipes = await OfflineStorage.getCachedRecipes();

      expect(recipes).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('cacheRecipe', () => {
    it('should add new recipe to cache', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheRecipe(mockRecipes[0]);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/recipes',
        expect.stringContaining(mockRecipes[0].id)
      );
    });

    it('should update existing recipe in cache', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockRecipes));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const updatedRecipe = { ...mockRecipes[0], name: 'Updated Recipe' };
      await OfflineStorage.cacheRecipe(updatedRecipe);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/recipes',
        expect.stringContaining('Updated Recipe')
      );
    });
  });

  describe('removeCachedRecipe', () => {
    it('should remove recipe from cache', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockRecipes));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.removeCachedRecipe('1');

      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@meals/recipes', JSON.stringify([]));
    });

    it('should handle removing non-existent recipe', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockRecipes));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.removeCachedRecipe('non-existent');

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/recipes',
        JSON.stringify(mockRecipes)
      );
    });
  });

  describe('Meal Plans', () => {
    const mockMealPlans: MealPlan[] = [
      {
        id: 'plan-1',
        userId: 'user-001',
        familyId: 'family-001',
        name: 'Week 1 Plan',
        startDate: '2025-01-01',
        endDate: '2025-01-07',
        meals: [],
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    it('should cache meal plans', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheMealPlans(mockMealPlans);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/meal_plans',
        JSON.stringify(mockMealPlans)
      );
    });

    it('should retrieve cached meal plans', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockMealPlans));

      const plans = await OfflineStorage.getCachedMealPlans();

      expect(plans).toEqual(mockMealPlans);
    });

    it('should return empty array when no meal plans cached', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const plans = await OfflineStorage.getCachedMealPlans();

      expect(plans).toEqual([]);
    });
  });

  describe('Shopping List', () => {
    const mockShoppingList: ShoppingListItem[] = [
      {
        id: 'item-1',
        name: 'Milk',
        category: 'Dairy',
        quantity: 1,
        unit: 'gallon',
        checked: false,
        mealPlanId: 'plan-1',
        recipeIds: [],
        createdAt: new Date().toISOString(),
      },
    ];

    it('should cache shopping list', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheShoppingList(mockShoppingList);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/shopping_list',
        JSON.stringify(mockShoppingList)
      );
    });

    it('should retrieve cached shopping list', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockShoppingList));

      const list = await OfflineStorage.getCachedShoppingList();

      expect(list).toEqual(mockShoppingList);
    });
  });

  describe('Pantry Items', () => {
    const mockPantryItems: PantryItem[] = [
      {
        id: 'pantry-1',
        userId: 'user-001',
        name: 'Flour',
        category: 'Baking',
        quantity: 5,
        unit: 'lbs',
        expirationDate: '2025-12-31',
        location: 'pantry',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    it('should cache pantry items', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cachePantryItems(mockPantryItems);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/pantry_items',
        JSON.stringify(mockPantryItems)
      );
    });

    it('should retrieve cached pantry items', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockPantryItems));

      const items = await OfflineStorage.getCachedPantryItems();

      expect(items).toEqual(mockPantryItems);
    });
  });

  describe('Sync Queue', () => {
    it('should add item to sync queue', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const queueItem = {
        type: 'create' as const,
        entity: 'recipe' as const,
        data: mockRecipes[0],
      };

      const result = await OfflineStorage.addToSyncQueue(queueItem);

      expect(result.id).toBeDefined();
      expect(result.timestamp).toBeDefined();
      expect(result.retries).toBe(0);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/sync_queue',
        expect.any(String)
      );
    });

    it('should retrieve sync queue', async () => {
      const mockQueue: SyncQueueItem[] = [
        {
          id: 'queue-1',
          type: 'update',
          entity: 'meal_plan',
          data: {},
          timestamp: new Date().toISOString(),
          retries: 0,
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockQueue));

      const queue = await OfflineStorage.getSyncQueue();

      expect(queue).toEqual(mockQueue);
    });

    it('should update sync queue item', async () => {
      const mockQueue: SyncQueueItem[] = [
        {
          id: 'queue-1',
          type: 'create',
          entity: 'recipe',
          data: {},
          timestamp: new Date().toISOString(),
          retries: 0,
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockQueue));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const updatedItem = { ...mockQueue[0], retries: 1, lastError: 'Network error' };
      await OfflineStorage.updateSyncQueueItem(updatedItem);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/sync_queue',
        expect.stringContaining('Network error')
      );
    });

    it('should remove item from sync queue', async () => {
      const mockQueue: SyncQueueItem[] = [
        {
          id: 'queue-1',
          type: 'create',
          entity: 'recipe',
          data: {},
          timestamp: new Date().toISOString(),
          retries: 0,
        },
        {
          id: 'queue-2',
          type: 'update',
          entity: 'meal_plan',
          data: {},
          timestamp: new Date().toISOString(),
          retries: 0,
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockQueue));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.removeFromSyncQueue('queue-1');

      const setItemCall = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const savedQueue = JSON.parse(setItemCall[1]);
      expect(savedQueue.length).toBe(1);
      expect(savedQueue[0].id).toBe('queue-2');
    });

    it('should clear entire sync queue', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.clearSyncQueue();

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/sync_queue',
        JSON.stringify([])
      );
    });

    it('should get sync queue count', async () => {
      const mockQueue = [{}, {}, {}] as SyncQueueItem[];
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockQueue));

      const count = await OfflineStorage.getSyncQueueCount();

      expect(count).toBe(3);
    });

    it('should return 0 count on error', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const count = await OfflineStorage.getSyncQueueCount();

      expect(count).toBe(0);
      consoleSpy.mockRestore();
    });
  });

  describe('Last Sync Time', () => {
    it('should set last sync time', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.setLastSyncTime();

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/last_sync',
        expect.any(String)
      );
    });

    it('should set custom sync time', async () => {
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
      const customTime = '2025-01-01T00:00:00.000Z';

      await OfflineStorage.setLastSyncTime(customTime);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/last_sync',
        customTime
      );
    });

    it('should retrieve last sync time', async () => {
      const mockTime = '2025-01-01T12:00:00.000Z';
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(mockTime);

      const time = await OfflineStorage.getLastSyncTime();

      expect(time).toBe(mockTime);
    });

    it('should return null when no sync time exists', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const time = await OfflineStorage.getLastSyncTime();

      expect(time).toBeNull();
    });
  });

  describe('Image Caching', () => {
    it('should cache image URL', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheImageUrl(
        'https://example.com/image.jpg',
        'file:///local/image.jpg'
      );

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@meals/cached_images',
        expect.stringContaining('example.com')
      );
    });

    it('should update existing cached image', async () => {
      const existingImage = {
        url: 'https://example.com/image.jpg',
        localUri: 'file:///old/path.jpg',
        timestamp: '2025-01-01T00:00:00.000Z',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([existingImage]));
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.cacheImageUrl(
        'https://example.com/image.jpg',
        'file:///new/path.jpg'
      );

      const setItemCall = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const savedImages = JSON.parse(setItemCall[1]);
      expect(savedImages.length).toBe(1);
      expect(savedImages[0].localUri).toBe('file:///new/path.jpg');
    });

    it('should retrieve cached image URI', async () => {
      const cachedImage = {
        url: 'https://example.com/image.jpg',
        localUri: 'file:///local/image.jpg',
        timestamp: new Date().toISOString(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([cachedImage]));

      const uri = await OfflineStorage.getCachedImageUri('https://example.com/image.jpg');

      expect(uri).toBe('file:///local/image.jpg');
    });

    it('should return null for non-cached image', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));

      const uri = await OfflineStorage.getCachedImageUri('https://example.com/unknown.jpg');

      expect(uri).toBeNull();
    });
  });

  describe('clearAllCache', () => {
    it('should remove all cached data', async () => {
      (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);

      await OfflineStorage.clearAllCache();

      expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(5);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@meals/recipes');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@meals/meal_plans');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@meals/shopping_list');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@meals/pantry_items');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@meals/cached_images');
    });

    it('should handle errors during clear', async () => {
      (AsyncStorage.removeItem as jest.Mock).mockRejectedValue(new Error('Clear error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(OfflineStorage.clearAllCache()).rejects.toThrow('Clear error');

      consoleSpy.mockRestore();
    });
  });

  describe('getCacheStats', () => {
    it('should return accurate cache statistics', async () => {
      (AsyncStorage.getItem as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify([{}, {}])) // recipes
        .mockResolvedValueOnce(JSON.stringify([{}])) // meal plans
        .mockResolvedValueOnce(JSON.stringify([{}, {}, {}])) // shopping list
        .mockResolvedValueOnce(JSON.stringify([{}])) // pantry items
        .mockResolvedValueOnce(JSON.stringify([{}, {}])) // sync queue
        .mockResolvedValueOnce('2025-01-01T12:00:00.000Z'); // last sync

      const stats = await OfflineStorage.getCacheStats();

      expect(stats.recipes).toBe(2);
      expect(stats.mealPlans).toBe(1);
      expect(stats.shoppingItems).toBe(3);
      expect(stats.pantryItems).toBe(1);
      expect(stats.syncQueueItems).toBe(2);
      expect(stats.lastSync).toBe('2025-01-01T12:00:00.000Z');
    });

    it('should return zeros on error', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const stats = await OfflineStorage.getCacheStats();

      expect(stats.recipes).toBe(0);
      expect(stats.mealPlans).toBe(0);
      expect(stats.shoppingItems).toBe(0);
      expect(stats.pantryItems).toBe(0);
      expect(stats.syncQueueItems).toBe(0);
      expect(stats.lastSync).toBeNull();

      consoleSpy.mockRestore();
    });
  });
});
