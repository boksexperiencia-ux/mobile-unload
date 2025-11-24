/**
 * Sync Service
 * Manages offline/online synchronization for the meals feature
 *
 * Features:
 * - Monitors network connectivity
 * - Auto-syncs when coming online
 * - Manages sync queue with retry logic
 * - Provides sync status to UI components
 * - Handles conflict resolution
 */

import NetInfo from '@react-native-community/netinfo';
import { OfflineStorage, SyncQueueItem } from './offlineStorage';
import { MealsService } from './mealsService';
import { logger } from '@/utils/logger';

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  queueLength: number;
  lastSyncTime: string | null;
  lastSyncSuccess: boolean;
  lastError: string | null;
}

export interface SyncResult {
  success: number;
  failed: number;
  skipped: number;
}

type SyncStatusListener = (status: SyncStatus) => void;
type NetInfoUnsubscribe = () => void;

export class SyncService {
  private static isOnline = false;
  private static isSyncing = false;
  private static listeners: Set<SyncStatusListener> = new Set();
  private static currentStatus: SyncStatus = {
    isOnline: false,
    isSyncing: false,
    queueLength: 0,
    lastSyncTime: null,
    lastSyncSuccess: true,
    lastError: null,
  };
  private static autoSyncInterval: ReturnType<typeof setInterval> | null = null;
  private static netInfoUnsubscribe: NetInfoUnsubscribe | null = null;
  private static initialized = false;

  /**
   * Initialize the sync service
   * Sets up network listeners and auto-sync
   */
  static async initialize(): Promise<void> {
    if (this.initialized) {
      logger.debug('SyncService already initialized');
      return;
    }

    try {
      // Get initial network state
      const state = await NetInfo.fetch();
      this.isOnline = state.isConnected ?? false;

      // Listen to network changes and store unsubscribe function
      this.netInfoUnsubscribe = NetInfo.addEventListener(state => {
        const wasOnline = this.isOnline;
        this.isOnline = state.isConnected ?? false;

        logger.debug('Network state changed', {
          from: wasOnline ? 'online' : 'offline',
          to: this.isOnline ? 'online' : 'offline'
        });

        // Auto-sync when coming online
        if (!wasOnline && this.isOnline) {
          logger.info('Connection restored, triggering auto-sync');
          this.syncQueue();
        }

        this.updateStatus();
      });

      // Get initial queue length
      const queueLength = await OfflineStorage.getSyncQueueCount();
      this.currentStatus.queueLength = queueLength;

      // Get last sync time
      const lastSync = await OfflineStorage.getLastSyncTime();
      this.currentStatus.lastSyncTime = lastSync;

      // Setup periodic sync check (every 5 minutes)
      this.autoSyncInterval = setInterval(() => {
        if (this.isOnline && !this.isSyncing) {
          this.syncQueue();
        }
      }, 5 * 60 * 1000);

      this.initialized = true;
      this.updateStatus();
      logger.info('SyncService initialized');
    } catch (error) {
      logger.error('Failed to initialize SyncService', error);
      throw error;
    }
  }

  /**
   * Shutdown the sync service
   * Cleans up all timers, intervals, and event listeners
   */
  static shutdown(): void {
    // Clear auto-sync interval
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
      this.autoSyncInterval = null;
    }

    // Unsubscribe from network status changes
    if (this.netInfoUnsubscribe) {
      this.netInfoUnsubscribe();
      this.netInfoUnsubscribe = null;
    }

    // Clear all listeners
    this.listeners.clear();
    this.initialized = false;
    logger.info('SyncService shutdown');
  }

  /**
   * Add a status listener
   * Returns an unsubscribe function
   */
  static addListener(callback: SyncStatusListener): () => void {
    this.listeners.add(callback);

    // Immediately call with current status
    callback(this.currentStatus);

    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Get current sync status
   */
  static getStatus(): SyncStatus {
    return { ...this.currentStatus };
  }

  /**
   * Check if device is online
   */
  static isDeviceOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Update status and notify listeners
   */
  private static async updateStatus(): Promise<void> {
    const queueLength = await OfflineStorage.getSyncQueueCount();

    this.currentStatus = {
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
      queueLength,
      lastSyncTime: this.currentStatus.lastSyncTime,
      lastSyncSuccess: this.currentStatus.lastSyncSuccess,
      lastError: this.currentStatus.lastError,
    };

    this.notifyListeners();
  }

  /**
   * Notify all listeners of status change
   */
  private static notifyListeners(): void {
    this.listeners.forEach(callback => {
      try {
        callback(this.currentStatus);
      } catch (error) {
        logger.error('Error in sync status listener', error);
      }
    });
  }

  /**
   * Sync the queue
   * Returns the number of successful and failed syncs
   */
  static async syncQueue(): Promise<SyncResult> {
    if (this.isSyncing) {
      logger.debug('Sync already in progress, skipping');
      return { success: 0, failed: 0, skipped: 0 };
    }

    if (!this.isOnline) {
      logger.debug('Device is offline, skipping sync');
      return { success: 0, failed: 0, skipped: 0 };
    }

    this.isSyncing = true;
    this.updateStatus();

    let successCount = 0;
    let failedCount = 0;
    let skippedCount = 0;

    try {
      const queue = await OfflineStorage.getSyncQueue();

      if (queue.length === 0) {
        console.log('Sync queue is empty');
        return { success: 0, failed: 0, skipped: 0 };
      }

      console.log(`Starting sync of ${queue.length} items`);

      for (const item of queue) {
        try {
          // Skip items that have failed too many times
          if (item.retries >= 3) {
            console.log(`Skipping item ${item.id} (too many retries)`);
            await OfflineStorage.removeFromSyncQueue(item.id);
            skippedCount++;
            continue;
          }

          // Apply exponential backoff for retries
          if (item.retries > 0) {
            const backoffDelay = Math.min(1000 * Math.pow(2, item.retries - 1), 8000); // Max 8 seconds
            logger.debug(`Applying exponential backoff: ${backoffDelay}ms for item ${item.id} (retry ${item.retries})`);
            await new Promise(resolve => setTimeout(resolve, backoffDelay));
          }

          await this.syncItem(item);
          await OfflineStorage.removeFromSyncQueue(item.id);
          successCount++;
          console.log(`Successfully synced ${item.entity} ${item.type} (${item.id})`);
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          failedCount++;

          // Update retry count
          item.retries++;
          item.lastError = error instanceof Error ? error.message : 'Unknown error';
          await OfflineStorage.updateSyncQueueItem(item);
        }
      }

      // Update last sync time if any items were successful
      if (successCount > 0) {
        await OfflineStorage.setLastSyncTime();
        this.currentStatus.lastSyncTime = new Date().toISOString();
      }

      this.currentStatus.lastSyncSuccess = failedCount === 0;
      this.currentStatus.lastError = failedCount > 0
        ? `${failedCount} items failed to sync`
        : null;

      console.log(
        `Sync complete: ${successCount} succeeded, ${failedCount} failed, ${skippedCount} skipped`
      );
    } catch (error) {
      console.error('Sync queue error:', error);
      this.currentStatus.lastSyncSuccess = false;
      this.currentStatus.lastError =
        error instanceof Error ? error.message : 'Unknown error';
    } finally {
      this.isSyncing = false;
      await this.updateStatus();
    }

    return { success: successCount, failed: failedCount, skipped: skippedCount };
  }

  /**
   * Sync a single queue item
   */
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
      default:
        throw new Error(`Unknown entity type: ${(item as any).entity}`);
    }
  }

  /**
   * Sync a recipe item
   */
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
      default:
        throw new Error(`Unknown operation type: ${(item as any).type}`);
    }
  }

  /**
   * Sync a meal plan item
   */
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
      default:
        throw new Error(`Unknown operation type: ${(item as any).type}`);
    }
  }

  /**
   * Sync a shopping list item
   */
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
      default:
        throw new Error(`Unknown operation type: ${(item as any).type}`);
    }
  }

  /**
   * Sync a pantry item
   */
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
      default:
        throw new Error(`Unknown operation type: ${(item as any).type}`);
    }
  }

  /**
   * Manually trigger a sync
   * Useful for pull-to-refresh or manual sync button
   */
  static async manualSync(): Promise<SyncResult> {
    console.log('Manual sync triggered');
    return this.syncQueue();
  }

  /**
   * Clear sync queue
   * WARNING: This will lose all pending changes
   */
  static async clearQueue(): Promise<void> {
    await OfflineStorage.clearSyncQueue();
    await this.updateStatus();
    console.log('Sync queue cleared');
  }

  /**
   * Get detailed queue information
   */
  static async getQueueDetails(): Promise<SyncQueueItem[]> {
    return OfflineStorage.getSyncQueue();
  }
}
