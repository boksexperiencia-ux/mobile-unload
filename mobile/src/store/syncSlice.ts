import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { offlineQueue, OfflineAction, QueueStats } from '../services/storage/offlineQueue';
import NetInfo from '@react-native-community/netinfo';

export interface SyncConflict {
  id: string;
  type: 'mission' | 'transaction' | 'event' | 'family_member';
  entityId: string;
  localData: any;
  remoteData: any;
  timestamp: string;
  resolution?: 'local' | 'remote' | 'merge';
}

export interface SyncStatus {
  isOnline: boolean;
  lastSyncTime: string | null;
  isSyncing: boolean;
  syncProgress: number; // 0-100
  failedSyncs: number;
  nextSyncAttempt: string | null;
}

export interface SyncState {
  status: SyncStatus;
  conflicts: SyncConflict[];
  queueStats: QueueStats;
  pendingActions: OfflineAction[];
  syncHistory: SyncHistoryEntry[];
  settings: SyncSettings;
  error: string | null;
}

export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  type: 'manual' | 'automatic' | 'conflict_resolution';
  status: 'success' | 'failed' | 'partial';
  itemsProcessed: number;
  errors?: string[];
}

export interface SyncSettings {
  autoSync: boolean;
  syncInterval: number; // minutes
  conflictResolution: 'ask_user' | 'prefer_local' | 'prefer_remote' | 'last_modified';
  syncOnlyOnWifi: boolean;
  maxRetries: number;
}

const initialState: SyncState = {
  status: {
    isOnline: false,
    lastSyncTime: null,
    isSyncing: false,
    syncProgress: 0,
    failedSyncs: 0,
    nextSyncAttempt: null,
  },
  conflicts: [],
  queueStats: {
    pending: 0,
    syncing: 0,
    failed: 0,
    completed: 0,
    total: 0,
  },
  pendingActions: [],
  syncHistory: [],
  settings: {
    autoSync: true,
    syncInterval: 15, // 15 minutes
    conflictResolution: 'ask_user',
    syncOnlyOnWifi: false,
    maxRetries: 3,
  },
  error: null,
};

// Async thunks for sync operations
export const initializeSync = createAsyncThunk(
  'sync/initialize',
  async () => {
    const netInfo = await NetInfo.fetch();
    const queueStats = await offlineQueue.getQueueStats();
    const pendingActions = await offlineQueue.getPendingActions();
    
    return {
      isOnline: netInfo.isConnected || false,
      queueStats,
      pendingActions,
    };
  }
);

export const startSync = createAsyncThunk(
  'sync/start',
  async (_, { dispatch, getState }) => {
    const state = getState() as { sync: SyncState };
    
    if (state.sync.status.isSyncing) {
      throw new Error('Sync already in progress');
    }
    
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      throw new Error('No internet connection');
    }
    
    // Start the sync process
    dispatch(setSyncProgress(0));
    
    try {
      // Process offline queue
      await offlineQueue.processQueue();
      
      // Update progress
      dispatch(setSyncProgress(100));
      
      // Record sync history
      const historyEntry: SyncHistoryEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        type: 'manual',
        status: 'success',
        itemsProcessed: state.sync.queueStats.pending,
      };
      
      return {
        success: true,
        historyEntry,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const historyEntry: SyncHistoryEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        type: 'manual',
        status: 'failed',
        itemsProcessed: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      };
      
      throw { error: error instanceof Error ? error.message : 'Sync failed', historyEntry };
    }
  }
);

export const resolveConflict = createAsyncThunk(
  'sync/resolveConflict',
  async ({ conflictId, resolution, mergedData }: { 
    conflictId: string; 
    resolution: 'local' | 'remote' | 'merge';
    mergedData?: any;
  }) => {
    // Here you would implement the actual conflict resolution logic
    // For now, we'll just mark the conflict as resolved
    return {
      conflictId,
      resolution,
      mergedData,
      timestamp: new Date().toISOString(),
    };
  }
);

export const updateQueueStats = createAsyncThunk(
  'sync/updateQueueStats',
  async () => {
    const queueStats = await offlineQueue.getQueueStats();
    const pendingActions = await offlineQueue.getPendingActions();
    
    return {
      queueStats,
      pendingActions,
    };
  }
);

export const clearSyncHistory = createAsyncThunk(
  'sync/clearHistory',
  async () => {
    // Clear completed actions from the queue
    await offlineQueue.clearCompleted();
    return true;
  }
);

export const retryFailedSync = createAsyncThunk(
  'sync/retryFailed',
  async (actionId: string) => {
    await offlineQueue.forceSyncAction(actionId);
    return actionId;
  }
);

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.status.isOnline = action.payload;
      
      if (action.payload && state.settings.autoSync && !state.status.isSyncing) {
        // Auto-sync when coming online
        state.status.nextSyncAttempt = new Date().toISOString();
      }
    },
    setSyncProgress: (state, action: PayloadAction<number>) => {
      state.status.syncProgress = Math.max(0, Math.min(100, action.payload));
    },
    addConflict: (state, action: PayloadAction<SyncConflict>) => {
      state.conflicts.push(action.payload);
    },
    removeConflict: (state, action: PayloadAction<string>) => {
      state.conflicts = state.conflicts.filter(c => c.id !== action.payload);
    },
    updateSyncSettings: (state, action: PayloadAction<Partial<SyncSettings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    addSyncHistoryEntry: (state, action: PayloadAction<SyncHistoryEntry>) => {
      state.syncHistory.unshift(action.payload);
      
      // Keep only last 50 entries
      if (state.syncHistory.length > 50) {
        state.syncHistory = state.syncHistory.slice(0, 50);
      }
    },
    incrementFailedSyncs: (state) => {
      state.status.failedSyncs += 1;
      
      // Calculate next retry attempt with exponential backoff
      const delay = Math.min(1000 * Math.pow(2, state.status.failedSyncs), 30000); // Max 30 seconds
      state.status.nextSyncAttempt = new Date(Date.now() + delay).toISOString();
    },
    resetFailedSyncs: (state) => {
      state.status.failedSyncs = 0;
      state.status.nextSyncAttempt = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Initialize sync
    builder
      .addCase(initializeSync.fulfilled, (state, action) => {
        state.status.isOnline = action.payload.isOnline;
        state.queueStats = action.payload.queueStats;
        state.pendingActions = action.payload.pendingActions;
      })
      
    // Start sync
    builder
      .addCase(startSync.pending, (state) => {
        state.status.isSyncing = true;
        state.status.syncProgress = 0;
        state.error = null;
      })
      .addCase(startSync.fulfilled, (state, action) => {
        state.status.isSyncing = false;
        state.status.lastSyncTime = action.payload.timestamp;
        state.status.syncProgress = 100;
        state.syncHistory.unshift(action.payload.historyEntry);
        state.status.failedSyncs = 0;
        state.status.nextSyncAttempt = null;
        
        // Keep only last 50 entries
        if (state.syncHistory.length > 50) {
          state.syncHistory = state.syncHistory.slice(0, 50);
        }
      })
      .addCase(startSync.rejected, (state, action) => {
        state.status.isSyncing = false;
        state.status.syncProgress = 0;
        state.status.failedSyncs += 1;
        
        if (action.payload && typeof action.payload === 'object' && 'error' in action.payload) {
          const payload = action.payload as { error: string; historyEntry: SyncHistoryEntry };
          state.error = payload.error;
          state.syncHistory.unshift(payload.historyEntry);
        } else {
          state.error = action.error.message || 'Sync failed';
        }
        
        // Calculate next retry attempt
        const delay = Math.min(1000 * Math.pow(2, state.status.failedSyncs), 30000);
        state.status.nextSyncAttempt = new Date(Date.now() + delay).toISOString();
      })
      
    // Resolve conflict
    builder
      .addCase(resolveConflict.fulfilled, (state, action) => {
        const { conflictId, resolution } = action.payload;
        const conflict = state.conflicts.find(c => c.id === conflictId);
        
        if (conflict) {
          conflict.resolution = resolution;
          // Remove resolved conflict after a delay to show resolution
          setTimeout(() => {
            state.conflicts = state.conflicts.filter(c => c.id !== conflictId);
          }, 2000);
        }
      })
      
    // Update queue stats
    builder
      .addCase(updateQueueStats.fulfilled, (state, action) => {
        state.queueStats = action.payload.queueStats;
        state.pendingActions = action.payload.pendingActions;
      })
      
    // Clear sync history
    builder
      .addCase(clearSyncHistory.fulfilled, (state) => {
        state.syncHistory = state.syncHistory.filter(entry => entry.status !== 'success');
      })
      
    // Retry failed sync
    builder
      .addCase(retryFailedSync.fulfilled, (state, action) => {
        // Remove the retried action from pending actions
        state.pendingActions = state.pendingActions.filter(a => a.id !== action.payload);
      });
  },
});

export const {
  setOnlineStatus,
  setSyncProgress,
  addConflict,
  removeConflict,
  updateSyncSettings,
  addSyncHistoryEntry,
  incrementFailedSyncs,
  resetFailedSyncs,
  setError,
  clearError,
} = syncSlice.actions;

export default syncSlice.reducer;