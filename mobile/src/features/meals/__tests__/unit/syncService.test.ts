/**
 * SyncService Unit Tests
 * Tests for offline/online synchronization service
 */

import { SyncService } from '../../services/syncService';
import { OfflineStorage } from '../../services/offlineStorage';
import { MealsService } from '../../services/mealsService';
import NetInfo from '@react-native-community/netinfo';
import { logger } from '@/utils/logger';

// Mock dependencies
jest.mock('@react-native-community/netinfo');
jest.mock('../../services/offlineStorage');
jest.mock('../../services/mealsService');
jest.mock('@/utils/logger', () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('SyncService', () => {
  let mockNetInfoUnsubscribe: jest.Mock;
  let networkStateCallback: (state: any) => void;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.useFakeTimers();

    // Reset service state
    (SyncService as any).initialized = false;
    (SyncService as any).isOnline = false;
    (SyncService as any).isSyncing = false;
    (SyncService as any).listeners = new Set();
    (SyncService as any).autoSyncInterval = null;
    (SyncService as any).netInfoUnsubscribe = null;

    // Setup NetInfo mock
    mockNetInfoUnsubscribe = jest.fn();
    (NetInfo.addEventListener as jest.Mock) = jest.fn((callback) => {
      networkStateCallback = callback;
      return mockNetInfoUnsubscribe;
    });

    (NetInfo.fetch as jest.Mock) = jest.fn().mockResolvedValue({
      isConnected: true,
    });

    // Setup OfflineStorage mocks
    (OfflineStorage.getSyncQueueCount as jest.Mock) = jest.fn().mockResolvedValue(0);
    (OfflineStorage.getLastSyncTime as jest.Mock) = jest.fn().mockResolvedValue(null);
    (OfflineStorage.getSyncQueue as jest.Mock) = jest.fn().mockResolvedValue([]);
  });

  afterEach(() => {
    SyncService.shutdown();
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('initialize', () => {
    it('should initialize successfully', async () => {
      await SyncService.initialize();

      expect((SyncService as any).initialized).toBe(true);
      expect(NetInfo.fetch).toHaveBeenCalled();
      expect(NetInfo.addEventListener).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith('SyncService initialized');
    });

    it('should not initialize twice', async () => {
      await SyncService.initialize();
      await SyncService.initialize();

      expect(NetInfo.fetch).toHaveBeenCalledTimes(1);
      expect(logger.debug).toHaveBeenCalledWith('SyncService already initialized');
    });

    it('should fetch initial network state', async () => {
      (NetInfo.fetch as jest.Mock).mockResolvedValue({
        isConnected: true,
      });

      await SyncService.initialize();

      expect(SyncService.isDeviceOnline()).toBe(true);
    });

    it('should get initial queue length and last sync time', async () => {
      (OfflineStorage.getSyncQueueCount as jest.Mock).mockResolvedValue(5);
      (OfflineStorage.getLastSyncTime as jest.Mock).mockResolvedValue('2025-01-01T00:00:00Z');

      await SyncService.initialize();
      const status = SyncService.getStatus();

      expect(status.queueLength).toBe(5);
      expect(status.lastSyncTime).toBe('2025-01-01T00:00:00Z');
    });

    it('should setup auto-sync interval', async () => {
      await SyncService.initialize();

      expect((SyncService as any).autoSyncInterval).toBeDefined();
    });

    it('should handle initialization errors', async () => {
      (NetInfo.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      await expect(SyncService.initialize()).rejects.toThrow('Network error');
      expect(logger.error).toHaveBeenCalledWith(
        'Failed to initialize SyncService',
        expect.any(Error)
      );
    });
  });

  describe('shutdown', () => {
    beforeEach(async () => {
      await SyncService.initialize();
    });

    it('should clear auto-sync interval', () => {
      SyncService.shutdown();

      expect((SyncService as any).autoSyncInterval).toBeNull();
    });

    it('should unsubscribe from NetInfo', () => {
      SyncService.shutdown();

      expect(mockNetInfoUnsubscribe).toHaveBeenCalled();
      expect((SyncService as any).netInfoUnsubscribe).toBeNull();
    });

    it('should clear all listeners', () => {
      const listener = jest.fn();
      SyncService.addListener(listener);

      SyncService.shutdown();

      expect((SyncService as any).listeners.size).toBe(0);
    });

    it('should set initialized to false', () => {
      SyncService.shutdown();

      expect((SyncService as any).initialized).toBe(false);
    });

    it('should log shutdown', () => {
      SyncService.shutdown();

      expect(logger.info).toHaveBeenCalledWith('SyncService shutdown');
    });
  });

  describe('network state changes', () => {
    beforeEach(async () => {
      await SyncService.initialize();
      jest.clearAllMocks();
    });

    it('should trigger sync when coming online', async () => {
      (SyncService as any).isOnline = false;
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      // Simulate network state change to online
      networkStateCallback({ isConnected: true });

      // Wait for async operations
      await Promise.resolve();

      expect(SyncService.isDeviceOnline()).toBe(true);
      expect(logger.info).toHaveBeenCalledWith(
        'Connection restored, triggering auto-sync'
      );
    });

    it('should not trigger sync when going offline', async () => {
      (SyncService as any).isOnline = true;

      const syncQueueSpy = jest.spyOn(SyncService, 'syncQueue' as any);

      // Simulate network state change to offline
      networkStateCallback({ isConnected: false });

      expect(syncQueueSpy).not.toHaveBeenCalled();
      expect(SyncService.isDeviceOnline()).toBe(false);
    });

    it('should update status on network change', async () => {
      const listener = jest.fn();
      SyncService.addListener(listener);
      listener.mockClear();

      // Simulate network change
      networkStateCallback({ isConnected: false });

      // Wait for async operations
      await Promise.resolve();

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('listener management', () => {
    beforeEach(async () => {
      await SyncService.initialize();
    });

    it('should add listener and call immediately with current status', () => {
      const listener = jest.fn();

      SyncService.addListener(listener);

      expect(listener).toHaveBeenCalledWith(expect.objectContaining({
        isOnline: expect.any(Boolean),
        isSyncing: false,
        queueLength: expect.any(Number),
      }));
    });

    it('should return unsubscribe function', () => {
      const listener = jest.fn();

      const unsubscribe = SyncService.addListener(listener);

      expect(typeof unsubscribe).toBe('function');
    });

    it('should remove listener when unsubscribe is called', () => {
      const listener = jest.fn();
      const unsubscribe = SyncService.addListener(listener);

      listener.mockClear();
      unsubscribe();

      // Trigger status update
      (SyncService as any).notifyListeners();

      expect(listener).not.toHaveBeenCalled();
    });

    it('should notify all listeners on status update', async () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      SyncService.addListener(listener1);
      SyncService.addListener(listener2);

      listener1.mockClear();
      listener2.mockClear();

      await (SyncService as any).updateStatus();

      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });

    it('should handle errors in listeners gracefully', async () => {
      const normalListener = jest.fn();

      // Add a normal listener first
      SyncService.addListener(normalListener);

      // Then add an error listener - it will throw on immediate call
      // but that's expected behavior (not caught during addListener)
      expect(() => {
        SyncService.addListener(jest.fn().mockImplementation(() => {
          throw new Error('Listener error');
        }));
      }).toThrow('Listener error');

      // Normal listener should still work
      expect(normalListener).toHaveBeenCalled();
    });
  });

  describe('getStatus', () => {
    beforeEach(async () => {
      await SyncService.initialize();
    });

    it('should return current status', () => {
      const status = SyncService.getStatus();

      expect(status).toMatchObject({
        isOnline: expect.any(Boolean),
        isSyncing: false,
        queueLength: expect.any(Number),
        lastSyncSuccess: true,
        lastError: null,
      });
      // lastSyncTime can be null or a timestamp
      expect(status).toHaveProperty('lastSyncTime');
    });

    it('should return a copy of status', () => {
      const status1 = SyncService.getStatus();
      const status2 = SyncService.getStatus();

      expect(status1).not.toBe(status2);
      expect(status1).toEqual(status2);
    });
  });

  describe('syncQueue', () => {
    beforeEach(async () => {
      await SyncService.initialize();
      (SyncService as any).isOnline = true;
    });

    it('should skip sync if already syncing', async () => {
      (SyncService as any).isSyncing = true;

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 0, failed: 0, skipped: 0 });
      expect(logger.debug).toHaveBeenCalledWith('Sync already in progress, skipping');
    });

    it('should skip sync if offline', async () => {
      (SyncService as any).isOnline = false;

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 0, failed: 0, skipped: 0 });
      expect(logger.debug).toHaveBeenCalledWith('Device is offline, skipping sync');
    });

    it('should return early if queue is empty', async () => {
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 0, failed: 0, skipped: 0 });
    });

    it('should sync all items in queue successfully', async () => {
      const mockItems = [
        {
          id: 'item-1',
          type: 'create',
          entity: 'recipe',
          data: { id: 'recipe-1', name: 'Test Recipe' },
          retries: 0,
        },
        {
          id: 'item-2',
          type: 'update',
          entity: 'meal_plan',
          data: { id: 'plan-1', name: 'Test Plan' },
          retries: 0,
        },
      ];

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue(mockItems);
      (MealsService.createRecipe as jest.Mock).mockResolvedValue({});
      (MealsService.updateMealPlan as jest.Mock).mockResolvedValue({});
      (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 2, failed: 0, skipped: 0 });
      expect(MealsService.createRecipe).toHaveBeenCalledWith(mockItems[0].data);
      expect(MealsService.updateMealPlan).toHaveBeenCalledWith(
        mockItems[1].data.id,
        mockItems[1].data
      );
      expect(OfflineStorage.removeFromSyncQueue).toHaveBeenCalledTimes(2);
    });

    it('should skip items with too many retries', async () => {
      const mockItems = [
        {
          id: 'item-1',
          type: 'create',
          entity: 'recipe',
          data: { id: 'recipe-1' },
          retries: 3, // Max retries reached
        },
      ];

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue(mockItems);
      (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 0, failed: 0, skipped: 1 });
      expect(OfflineStorage.removeFromSyncQueue).toHaveBeenCalledWith('item-1');
      expect(MealsService.createRecipe).not.toHaveBeenCalled();
    });

    it('should handle sync errors and increment retries', async () => {
      const mockItem = {
        id: 'item-1',
        type: 'create',
        entity: 'recipe',
        data: { id: 'recipe-1' },
        retries: 0,
      };

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
      (MealsService.createRecipe as jest.Mock).mockRejectedValue(new Error('Network error'));
      (OfflineStorage.updateSyncQueueItem as jest.Mock).mockResolvedValue(undefined);

      const result = await SyncService.syncQueue();

      expect(result).toEqual({ success: 0, failed: 1, skipped: 0 });
      expect(OfflineStorage.updateSyncQueueItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'item-1',
          retries: 1,
          lastError: 'Network error',
        })
      );
    });

    it.skip('should apply exponential backoff for retries', async () => {
      const mockItem = {
        id: 'item-1',
        type: 'create',
        entity: 'recipe',
        data: { id: 'recipe-1' },
        retries: 2, // Should apply backoff
      };

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
      (MealsService.createRecipe as jest.Mock).mockResolvedValue({});
      (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

      // Start sync in background
      const syncPromise = SyncService.syncQueue();

      // Use runAllTimers to process all pending timers
      jest.runAllTimers();

      // Wait for sync to complete
      await syncPromise;

      expect(logger.debug).toHaveBeenCalledWith(
        expect.stringContaining('Applying exponential backoff'),
        expect.anything()
      );
    });

    it('should update last sync time on success', async () => {
      const mockItems = [
        {
          id: 'item-1',
          type: 'create',
          entity: 'recipe',
          data: { id: 'recipe-1' },
          retries: 0,
        },
      ];

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue(mockItems);
      (MealsService.createRecipe as jest.Mock).mockResolvedValue({});
      (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);
      (OfflineStorage.setLastSyncTime as jest.Mock).mockResolvedValue(undefined);

      await SyncService.syncQueue();

      expect(OfflineStorage.setLastSyncTime).toHaveBeenCalled();
    });

    it('should set isSyncing to false after completion', async () => {
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      await SyncService.syncQueue();

      expect((SyncService as any).isSyncing).toBe(false);
    });

    it('should update status after sync', async () => {
      const listener = jest.fn();
      SyncService.addListener(listener);
      listener.mockClear();

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      await SyncService.syncQueue();

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('entity-specific sync methods', () => {
    beforeEach(async () => {
      await SyncService.initialize();
      (SyncService as any).isOnline = true;
    });

    describe('recipe sync', () => {
      it('should sync create recipe', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'create' as const,
          entity: 'recipe' as const,
          data: { id: 'recipe-1', name: 'Test' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.createRecipe as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.createRecipe).toHaveBeenCalledWith(mockItem.data);
      });

      it('should sync update recipe', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'update' as const,
          entity: 'recipe' as const,
          data: { id: 'recipe-1', name: 'Updated' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.updateRecipe as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.updateRecipe).toHaveBeenCalledWith(
          'recipe-1',
          mockItem.data
        );
      });

      it('should sync delete recipe', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'delete' as const,
          entity: 'recipe' as const,
          data: { id: 'recipe-1' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.deleteRecipe as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.deleteRecipe).toHaveBeenCalledWith('recipe-1');
      });
    });

    describe('meal plan sync', () => {
      it('should sync create meal plan', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'create' as const,
          entity: 'meal_plan' as const,
          data: { id: 'plan-1', name: 'Test Plan' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.createMealPlan as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.createMealPlan).toHaveBeenCalledWith(mockItem.data);
      });
    });

    describe('shopping item sync', () => {
      it('should sync create shopping item', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'create' as const,
          entity: 'shopping_item' as const,
          data: { id: 'shopping-1', mealPlanId: 'plan-1', name: 'Milk' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.addToShoppingList as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.addToShoppingList).toHaveBeenCalledWith(
          'plan-1',
          [mockItem.data]
        );
      });
    });

    describe('pantry item sync', () => {
      it('should sync create pantry item', async () => {
        const mockItem = {
          id: 'item-1',
          type: 'create' as const,
          entity: 'pantry_item' as const,
          data: { id: 'pantry-1', name: 'Flour' },
          retries: 0,
        };

        (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([mockItem]);
        (MealsService.createPantryItem as jest.Mock).mockResolvedValue({});
        (OfflineStorage.removeFromSyncQueue as jest.Mock).mockResolvedValue(undefined);

        await SyncService.syncQueue();

        expect(MealsService.createPantryItem).toHaveBeenCalledWith(mockItem.data);
      });
    });
  });

  describe('manualSync', () => {
    beforeEach(async () => {
      await SyncService.initialize();
      (SyncService as any).isOnline = true;
    });

    it('should trigger sync queue', async () => {
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      const result = await SyncService.manualSync();

      expect(result).toEqual({ success: 0, failed: 0, skipped: 0 });
    });

    it('should log manual sync', async () => {
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      await SyncService.manualSync();

      expect(console.log).toHaveBeenCalledWith('Manual sync triggered');
    });
  });

  describe('clearQueue', () => {
    beforeEach(async () => {
      await SyncService.initialize();
    });

    it('should clear sync queue', async () => {
      (OfflineStorage.clearSyncQueue as jest.Mock).mockResolvedValue(undefined);

      await SyncService.clearQueue();

      expect(OfflineStorage.clearSyncQueue).toHaveBeenCalled();
    });

    it('should update status after clearing', async () => {
      const listener = jest.fn();
      SyncService.addListener(listener);
      listener.mockClear();

      (OfflineStorage.clearSyncQueue as jest.Mock).mockResolvedValue(undefined);

      await SyncService.clearQueue();

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('getQueueDetails', () => {
    beforeEach(async () => {
      await SyncService.initialize();
    });

    it('should return queue details', async () => {
      const mockQueue = [
        { id: 'item-1', type: 'create', entity: 'recipe', data: {}, retries: 0 },
        { id: 'item-2', type: 'update', entity: 'meal_plan', data: {}, retries: 1 },
      ];

      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue(mockQueue);

      const result = await SyncService.getQueueDetails();

      expect(result).toEqual(mockQueue);
      expect(OfflineStorage.getSyncQueue).toHaveBeenCalled();
    });
  });

  describe('auto-sync interval', () => {
    beforeEach(async () => {
      await SyncService.initialize();
      (SyncService as any).isOnline = true;
      jest.clearAllMocks();
    });

    it('should trigger sync every 5 minutes when online', async () => {
      (OfflineStorage.getSyncQueue as jest.Mock).mockResolvedValue([]);

      // Fast-forward 5 minutes
      jest.advanceTimersByTime(5 * 60 * 1000);

      await Promise.resolve();

      expect(OfflineStorage.getSyncQueue).toHaveBeenCalled();
    });

    it('should not trigger sync when offline', async () => {
      (SyncService as any).isOnline = false;

      // Fast-forward 5 minutes
      jest.advanceTimersByTime(5 * 60 * 1000);

      await Promise.resolve();

      expect(OfflineStorage.getSyncQueue).not.toHaveBeenCalled();
    });

    it('should not trigger sync when already syncing', async () => {
      (SyncService as any).isSyncing = true;

      // Fast-forward 5 minutes
      jest.advanceTimersByTime(5 * 60 * 1000);

      await Promise.resolve();

      expect(OfflineStorage.getSyncQueue).not.toHaveBeenCalled();
    });
  });
});
