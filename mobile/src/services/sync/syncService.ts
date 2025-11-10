import { store } from '../../store';
import { 
  initializeSync, 
  startSync, 
  resolveConflict, 
  updateQueueStats,
  clearSyncHistory,
  retryFailedSync,
  updateSyncSettings,
  SyncConflict,
  SyncSettings 
} from '../../store/syncSlice';
import { offlineQueue } from '../storage/offlineQueue';
import NetInfo from '@react-native-community/netinfo';

export class SyncService {
  private static instance: SyncService;
  private syncInterval: ReturnType<typeof setTimeout> | null = null;

  private constructor() {}

  static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  /**
   * Initialize the sync service
   */
  async initialize(): Promise<void> {
    await store.dispatch(initializeSync() as any);
    this.setupAutoSync();
  }

  /**
   * Start manual sync
   */
  async startManualSync(): Promise<boolean> {
    try {
      await store.dispatch(startSync() as any).unwrap();
      return true;
    } catch (error) {
      console.error('Manual sync failed:', error);
      return false;
    }
  }

  /**
   * Check if sync is currently in progress
   */
  isSyncing(): boolean {
    return store.getState().sync.status.isSyncing;
  }

  /**
   * Check if device is online
   */
  isOnline(): boolean {
    return store.getState().sync.status.isOnline;
  }

  /**
   * Get current sync status
   */
  getSyncStatus() {
    return store.getState().sync.status;
  }

  /**
   * Get pending conflicts
   */
  getConflicts(): SyncConflict[] {
    return store.getState().sync.conflicts;
  }

  /**
   * Resolve a sync conflict
   */
  async resolveConflict(
    conflictId: string, 
    resolution: 'local' | 'remote' | 'merge',
    mergedData?: any
  ): Promise<void> {
    await store.dispatch(resolveConflict({ conflictId, resolution, mergedData }) as any);
  }

  /**
   * Update sync settings
   */
  updateSettings(settings: Partial<SyncSettings>): void {
    store.dispatch(updateSyncSettings(settings));
    
    // Restart auto-sync if interval changed
    if (settings.syncInterval !== undefined || settings.autoSync !== undefined) {
      this.setupAutoSync();
    }
  }

  /**
   * Get current sync settings
   */
  getSettings(): SyncSettings {
    return store.getState().sync.settings;
  }

  /**
   * Get queue statistics
   */
  async getQueueStats() {
    await store.dispatch(updateQueueStats() as any);
    return store.getState().sync.queueStats;
  }

  /**
   * Get sync history
   */
  getSyncHistory() {
    return store.getState().sync.syncHistory;
  }

  /**
   * Clear sync history
   */
  async clearHistory(): Promise<void> {
    await store.dispatch(clearSyncHistory() as any);
  }

  /**
   * Retry a failed sync action
   */
  async retryFailedAction(actionId: string): Promise<void> {
    await store.dispatch(retryFailedSync(actionId) as any);
  }

  /**
   * Add an action to the offline queue
   */
  async queueAction(
    type: string,
    payload: any,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<string> {
    const actionId = await offlineQueue.addAction(type, payload, priority);
    await store.dispatch(updateQueueStats() as any);
    return actionId;
  }

  /**
   * Check if auto-sync should run based on current conditions
   */
  private async shouldAutoSync(): Promise<boolean> {
    const state = store.getState().sync;
    
    if (!state.settings.autoSync || state.status.isSyncing) {
      return false;
    }

    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      return false;
    }

    // Check WiFi requirement
    if (state.settings.syncOnlyOnWifi && netInfo.type !== 'wifi') {
      return false;
    }

    // Check if there are pending actions
    if (state.queueStats.pending === 0) {
      return false;
    }

    return true;
  }

  /**
   * Setup automatic sync based on settings
   */
  private setupAutoSync(): void {
    // Clear existing interval
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    const settings = store.getState().sync.settings;
    
    if (!settings.autoSync) {
      return;
    }

    // Set up new interval
    this.syncInterval = setInterval(async () => {
      if (await this.shouldAutoSync()) {
        try {
          await this.startManualSync();
        } catch (error) {
          console.error('Auto-sync failed:', error);
        }
      }
    }, settings.syncInterval * 60 * 1000); // Convert minutes to milliseconds
  }

  /**
   * Force sync all pending actions
   */
  async forceSyncAll(): Promise<void> {
    const pendingActions = store.getState().sync.pendingActions;
    
    for (const action of pendingActions) {
      try {
        await this.retryFailedAction(action.id);
      } catch (error) {
        console.error(`Failed to sync action ${action.id}:`, error);
      }
    }
    
    await store.dispatch(updateQueueStats() as any);
  }

  /**
   * Get network information
   */
  async getNetworkInfo() {
    return await NetInfo.fetch();
  }

  /**
   * Check if sync is available (online and not already syncing)
   */
  async isSyncAvailable(): Promise<boolean> {
    const netInfo = await NetInfo.fetch();
    const state = store.getState().sync;
    
    return (netInfo.isConnected || false) && !state.status.isSyncing;
  }

  /**
   * Get time until next auto-sync
   */
  getTimeUntilNextSync(): number | null {
    const state = store.getState().sync;
    
    if (!state.settings.autoSync || !state.status.nextSyncAttempt) {
      return null;
    }
    
    const nextSync = new Date(state.status.nextSyncAttempt).getTime();
    const now = Date.now();
    
    return Math.max(0, nextSync - now);
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }
}

// Export singleton instance
export const syncService = SyncService.getInstance();