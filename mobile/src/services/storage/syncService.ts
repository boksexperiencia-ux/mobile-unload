import NetInfo from '@react-native-community/netinfo';
import { sqliteHelpers, asyncStorageHelpers, STORAGE_KEYS } from './offlineStorage';
import { offlineQueue } from './offlineQueue';

export interface SyncConflict {
  id: string;
  entityType: string;
  entityId: string;
  localData: any;
  serverData: any;
  createdAt: number;
}

export interface SyncState {
  lastSyncTime: number;
  isOnline: boolean;
  isSyncing: boolean;
  pendingConflicts: number;
  lastError?: string;
}

export interface SyncResult {
  success: boolean;
  syncedItems: number;
  conflicts: number;
  errors: string[];
}

class DataSyncService {
  private syncState: SyncState = {
    lastSyncTime: 0,
    isOnline: false,
    isSyncing: false,
    pendingConflicts: 0,
  };

  private listeners: Array<(state: SyncState) => void> = [];
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeSync();
  }

  // Initialize sync service
  private async initializeSync(): Promise<void> {
    // Load sync state from storage
    const savedState = await asyncStorageHelpers.getJSON(STORAGE_KEYS.SYNC_STATE);
    if (savedState) {
      this.syncState = { ...this.syncState, ...savedState };
    }

    // Setup network listener
    NetInfo.addEventListener(state => {
      const wasOnline = this.syncState.isOnline;
      this.syncState.isOnline = state.isConnected || false;
      
      if (!wasOnline && this.syncState.isOnline) {
        // Just came online, trigger sync
        this.performFullSync();
      }
      
      this.notifyListeners();
    });

    // Get initial network state
    const netInfo = await NetInfo.fetch();
    this.syncState.isOnline = netInfo.isConnected || false;

    // Start periodic sync when online
    this.startPeriodicSync();
  }

  // Start periodic sync
  private startPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    // Sync every 5 minutes when online
    this.syncInterval = setInterval(() => {
      if (this.syncState.isOnline && !this.syncState.isSyncing) {
        this.performIncrementalSync();
      }
    }, 5 * 60 * 1000);
  }

  // Perform full sync
  async performFullSync(): Promise<SyncResult> {
    if (this.syncState.isSyncing) {
      throw new Error('Sync already in progress');
    }

    this.syncState.isSyncing = true;
    this.syncState.lastError = undefined;
    this.notifyListeners();

    const result: SyncResult = {
      success: false,
      syncedItems: 0,
      conflicts: 0,
      errors: [],
    };

    try {
      // Process offline queue first
      await offlineQueue.processQueue();

      // Sync each data type
      await this.syncMissions(result);
      await this.syncCalendarEvents(result);
      await this.syncBudgetTransactions(result);
      await this.syncChatMessages(result);
      await this.syncFamilyData(result);

      // Update sync state
      this.syncState.lastSyncTime = Date.now();
      this.syncState.pendingConflicts = await this.getConflictCount();
      
      result.success = result.errors.length === 0;
      
      // Save sync state
      await this.saveSyncState();
      
    } catch (error) {
      console.error('Full sync failed:', error);
      this.syncState.lastError = error instanceof Error ? error.message : 'Unknown error';
      result.errors.push(this.syncState.lastError);
    } finally {
      this.syncState.isSyncing = false;
      this.notifyListeners();
    }

    return result;
  }

  // Perform incremental sync
  async performIncrementalSync(): Promise<SyncResult> {
    const lastSync = this.syncState.lastSyncTime;
    const now = Date.now();
    
    // Only sync if it's been more than 1 minute since last sync
    if (now - lastSync < 60000) {
      return { success: true, syncedItems: 0, conflicts: 0, errors: [] };
    }

    return this.performFullSync();
  }

  // Sync missions data
  private async syncMissions(result: SyncResult): Promise<void> {
    try {
      // Import store to dispatch RTK Query
      const store = await import('../../store');
      // TODO: Re-enable when implementing API services for mobile-only architecture
      // const { missionApi } = await import('../../features/missions/services/missionApi');
      
      // Get server data using RTK Query
      const serverMissionsResult = await store.store.dispatch(
        missionApi.endpoints.getMissions.initiate({ familyId: 'current' })
      );
      
      if (serverMissionsResult.error) {
        throw new Error('Failed to fetch missions from server');
      }
      
      const serverMissions = serverMissionsResult.data || [];
      
      // Get local cached data
      const localMissions = await sqliteHelpers.getAll('cached_missions');
      
      // Compare and sync
      for (const serverMission of serverMissions) {
        const localMission = localMissions.find(m => JSON.parse(m.data).id === serverMission.id);
        
        if (!localMission) {
          // New mission from server
          await this.cacheMission(serverMission);
          result.syncedItems++;
        } else {
          const localData = JSON.parse(localMission.data);
          if (this.hasDataChanged(localData, serverMission)) {
            // Check for conflicts
            if (localMission.last_updated > this.syncState.lastSyncTime) {
              await this.createConflict('mission', serverMission.id, localData, serverMission);
              result.conflicts++;
            } else {
              // Server version is newer, update local
              await this.cacheMission(serverMission);
              result.syncedItems++;
            }
          }
        }
      }
    } catch (error) {
      console.error('Mission sync failed:', error);
      result.errors.push(`Mission sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Sync calendar events
  private async syncCalendarEvents(result: SyncResult): Promise<void> {
    try {
      const { CalendarApi } = await import('../../features/calendar/services/calendarApi');
      
      const serverEvents = await CalendarApi.getEvents('current');
      const localEvents = await sqliteHelpers.getAll('cached_events');
      
      for (const serverEvent of serverEvents) {
        const localEvent = localEvents.find(e => JSON.parse(e.data).id === serverEvent.id);
        
        if (!localEvent) {
          await this.cacheEvent(serverEvent);
          result.syncedItems++;
        } else {
          const localData = JSON.parse(localEvent.data);
          if (this.hasDataChanged(localData, serverEvent)) {
            if (localEvent.last_updated > this.syncState.lastSyncTime) {
              await this.createConflict('event', serverEvent.id, localData, serverEvent);
              result.conflicts++;
            } else {
              await this.cacheEvent(serverEvent);
              result.syncedItems++;
            }
          }
        }
      }
    } catch (error) {
      console.error('Calendar sync failed:', error);
      result.errors.push(`Calendar sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Sync budget transactions
  private async syncBudgetTransactions(result: SyncResult): Promise<void> {
    try {
      // TODO: Re-enable when implementing API services for mobile-only architecture
      // const { budgetApi } = await import('../../features/budget/services/budgetApi');
      
      const serverTransactions = await budgetApi.getTransactions('current');
      const localTransactions = await sqliteHelpers.getAll('cached_transactions');
      
      for (const serverTransaction of serverTransactions) {
        const localTransaction = localTransactions.find(t => JSON.parse(t.data).id === serverTransaction.id);
        
        if (!localTransaction) {
          await this.cacheTransaction(serverTransaction);
          result.syncedItems++;
        } else {
          const localData = JSON.parse(localTransaction.data);
          if (this.hasDataChanged(localData, serverTransaction)) {
            if (localTransaction.last_updated > this.syncState.lastSyncTime) {
              await this.createConflict('transaction', serverTransaction.id, localData, serverTransaction);
              result.conflicts++;
            } else {
              await this.cacheTransaction(serverTransaction);
              result.syncedItems++;
            }
          }
        }
      }
    } catch (error) {
      console.error('Budget sync failed:', error);
      result.errors.push(`Budget sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Sync chat messages
  private async syncChatMessages(result: SyncResult): Promise<void> {
    try {
      // TODO: Re-enable when implementing API services for mobile-only architecture
      // const { ChatApi } = await import('../../features/chat/services/chatApi');
      
      // Get channels first
      const channels = await ChatApi.getChannels('current');
      
      for (const channel of channels) {
        const serverMessages = await ChatApi.getMessages(channel.id);
        const localMessages = await sqliteHelpers.executeQuery(
          'SELECT * FROM cached_messages WHERE channel_id = ?',
          [channel.id]
        );
        
        const localMessagesList = [];
        for (let i = 0; i < localMessages.rows.length; i++) {
          localMessagesList.push(localMessages.rows.item(i));
        }
        
        for (const serverMessage of serverMessages) {
          const localMessage = localMessagesList.find(m => JSON.parse(m.data).id === serverMessage.id);
          
          if (!localMessage) {
            await this.cacheMessage(serverMessage, channel.id);
            result.syncedItems++;
          }
        }
      }
    } catch (error) {
      console.error('Chat sync failed:', error);
      result.errors.push(`Chat sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Sync family data
  private async syncFamilyData(result: SyncResult): Promise<void> {
    try {
      // TODO: Re-enable when implementing API services for mobile-only architecture
      // const { FamilyApi } = await import('../../features/family/services/familyApi');
      
      const familyData = await FamilyApi.getFamilyData('current');
      
      // Cache family data
      await asyncStorageHelpers.setJSON('cached_family_data', familyData);
      result.syncedItems++;
    } catch (error) {
      console.error('Family sync failed:', error);
      result.errors.push(`Family sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Cache mission data
  private async cacheMission(mission: any): Promise<void> {
    await sqliteHelpers.upsert('cached_missions', {
      id: mission.id,
      data: JSON.stringify(mission),
      last_updated: Date.now(),
    }, 'id');
  }

  // Cache event data
  private async cacheEvent(event: any): Promise<void> {
    await sqliteHelpers.upsert('cached_events', {
      id: event.id,
      data: JSON.stringify(event),
      last_updated: Date.now(),
    }, 'id');
  }

  // Cache transaction data
  private async cacheTransaction(transaction: any): Promise<void> {
    await sqliteHelpers.upsert('cached_transactions', {
      id: transaction.id,
      data: JSON.stringify(transaction),
      last_updated: Date.now(),
    }, 'id');
  }

  // Cache message data
  private async cacheMessage(message: any, channelId: string): Promise<void> {
    await sqliteHelpers.upsert('cached_messages', {
      id: message.id,
      channel_id: channelId,
      data: JSON.stringify(message),
      last_updated: Date.now(),
    }, 'id');
  }

  // Create sync conflict
  private async createConflict(
    entityType: string,
    entityId: string,
    localData: any,
    serverData: any
  ): Promise<void> {
    const conflict: SyncConflict = {
      id: `${entityType}_${entityId}_${Date.now()}`,
      entityType,
      entityId,
      localData,
      serverData,
      createdAt: Date.now(),
    };

    await sqliteHelpers.upsert('sync_conflicts', {
      id: conflict.id,
      entity_type: conflict.entityType,
      entity_id: conflict.entityId,
      local_data: JSON.stringify(conflict.localData),
      server_data: JSON.stringify(conflict.serverData),
      created_at: conflict.createdAt,
    }, 'id');
  }

  // Check if data has changed
  private hasDataChanged(localData: any, serverData: any): boolean {
    // Simple comparison - in production, you might want more sophisticated comparison
    return JSON.stringify(localData) !== JSON.stringify(serverData);
  }

  // Get conflict count
  private async getConflictCount(): Promise<number> {
    const result = await sqliteHelpers.executeQuery(
      'SELECT COUNT(*) as count FROM sync_conflicts'
    );
    return result.rows.item(0).count;
  }

  // Get all conflicts
  async getConflicts(): Promise<SyncConflict[]> {
    const result = await sqliteHelpers.executeQuery(
      'SELECT * FROM sync_conflicts ORDER BY created_at DESC'
    );

    const conflicts: SyncConflict[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      conflicts.push({
        id: row.id,
        entityType: row.entity_type,
        entityId: row.entity_id,
        localData: JSON.parse(row.local_data),
        serverData: JSON.parse(row.server_data),
        createdAt: row.created_at,
      });
    }

    return conflicts;
  }

  // Resolve conflict
  async resolveConflict(conflictId: string, resolution: 'local' | 'server' | 'merge', mergedData?: any): Promise<void> {
    const conflict = await sqliteHelpers.getById('sync_conflicts', conflictId);
    if (!conflict) {
      throw new Error('Conflict not found');
    }

    const conflictData: SyncConflict = {
      id: conflict.id,
      entityType: conflict.entity_type,
      entityId: conflict.entity_id,
      localData: JSON.parse(conflict.local_data),
      serverData: JSON.parse(conflict.server_data),
      createdAt: conflict.created_at,
    };

    let resolvedData: any;
    switch (resolution) {
      case 'local':
        resolvedData = conflictData.localData;
        break;
      case 'server':
        resolvedData = conflictData.serverData;
        break;
      case 'merge':
        resolvedData = mergedData || conflictData.serverData;
        break;
    }

    // Update local cache with resolved data
    await this.updateLocalCache(conflictData.entityType, conflictData.entityId, resolvedData);

    // Remove conflict
    await sqliteHelpers.deleteById('sync_conflicts', conflictId);

    // Update conflict count
    this.syncState.pendingConflicts = await this.getConflictCount();
    this.notifyListeners();
  }

  // Update local cache
  private async updateLocalCache(entityType: string, entityId: string, data: any): Promise<void> {
    const table = `cached_${entityType}s`;
    await sqliteHelpers.upsert(table, {
      id: entityId,
      data: JSON.stringify(data),
      last_updated: Date.now(),
    }, 'id');
  }

  // Save sync state
  private async saveSyncState(): Promise<void> {
    await asyncStorageHelpers.setJSON(STORAGE_KEYS.SYNC_STATE, this.syncState);
  }

  // Get sync state
  getSyncState(): SyncState {
    return { ...this.syncState };
  }

  // Add listener for sync state changes
  addListener(callback: (state: SyncState) => void): () => void {
    this.listeners.push(callback);
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify listeners
  private notifyListeners(): void {
    this.listeners.forEach(callback => callback(this.syncState));
  }

  // Force sync
  async forceSync(): Promise<SyncResult> {
    return this.performFullSync();
  }

  // Clear all cached data
  async clearCache(): Promise<void> {
    const tables = ['cached_missions', 'cached_events', 'cached_transactions', 'cached_messages'];
    for (const table of tables) {
      await sqliteHelpers.clearTable(table);
    }
    
    await asyncStorageHelpers.clearAll();
    
    this.syncState.lastSyncTime = 0;
    this.syncState.pendingConflicts = 0;
    this.notifyListeners();
  }
}

// Export singleton instance
export const syncService = new DataSyncService();