import { useCallback, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { syncService } from '../services/sync';
import { 
  SyncConflict, 
  SyncStatus, 
  SyncSettings,
  initializeSync,
  updateQueueStats 
} from '../store/syncSlice';

export interface UseSyncReturn {
  // Status
  status: SyncStatus;
  conflicts: SyncConflict[];
  queueStats: {
    pending: number;
    syncing: number;
    failed: number;
    completed: number;
    total: number;
  };
  settings: SyncSettings;
  error: string | null;
  
  // Actions
  startSync: () => Promise<boolean>;
  resolveConflict: (conflictId: string, resolution: 'local' | 'remote' | 'merge', mergedData?: any) => Promise<void>;
  updateSettings: (settings: Partial<SyncSettings>) => void;
  retryFailedAction: (actionId: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  
  // Utilities
  isSyncing: boolean;
  isOnline: boolean;
  canSync: boolean;
  timeUntilNextSync: number | null;
}

export const useSync = (): UseSyncReturn => {
  const dispatch = useAppDispatch();
  
  const syncState = useAppSelector(state => state.sync);
  const { status, conflicts, queueStats, settings, error } = syncState;

  // Initialize sync service on mount
  useEffect(() => {
    const initSync = async () => {
      await syncService.initialize();
      dispatch(updateQueueStats());
    };
    
    initSync();
    
    // Cleanup on unmount
    return () => {
      syncService.cleanup();
    };
  }, [dispatch]);

  // Actions
  const startSync = useCallback(async (): Promise<boolean> => {
    return await syncService.startManualSync();
  }, []);

  const resolveConflict = useCallback(async (
    conflictId: string, 
    resolution: 'local' | 'remote' | 'merge',
    mergedData?: any
  ): Promise<void> => {
    await syncService.resolveConflict(conflictId, resolution, mergedData);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<SyncSettings>): void => {
    syncService.updateSettings(newSettings);
  }, []);

  const retryFailedAction = useCallback(async (actionId: string): Promise<void> => {
    await syncService.retryFailedAction(actionId);
  }, []);

  const clearHistory = useCallback(async (): Promise<void> => {
    await syncService.clearHistory();
  }, []);

  // Computed values
  const isSyncing = status.isSyncing;
  const isOnline = status.isOnline;
  const canSync = isOnline && !isSyncing && queueStats.pending > 0;
  const timeUntilNextSync = syncService.getTimeUntilNextSync();

  return {
    // Status
    status,
    conflicts,
    queueStats,
    settings,
    error,
    
    // Actions
    startSync,
    resolveConflict,
    updateSettings,
    retryFailedAction,
    clearHistory,
    
    // Utilities
    isSyncing,
    isOnline,
    canSync,
    timeUntilNextSync,
  };
};

// Hook for sync status only (lighter weight)
export const useSyncStatus = () => {
  const { status, queueStats, isSyncing, isOnline, canSync } = useAppSelector(state => ({
    status: state.sync.status,
    queueStats: state.sync.queueStats,
    isSyncing: state.sync.status.isSyncing,
    isOnline: state.sync.status.isOnline,
    canSync: state.sync.status.isOnline && 
             !state.sync.status.isSyncing && 
             state.sync.queueStats.pending > 0,
  }));

  return {
    status,
    queueStats,
    isSyncing,
    isOnline,
    canSync,
  };
};

// Hook for sync conflicts only
export const useSyncConflicts = () => {
  const dispatch = useAppDispatch();
  const conflicts = useAppSelector(state => state.sync.conflicts);

  const resolveConflict = useCallback(async (
    conflictId: string, 
    resolution: 'local' | 'remote' | 'merge',
    mergedData?: any
  ): Promise<void> => {
    await syncService.resolveConflict(conflictId, resolution, mergedData);
  }, []);

  return {
    conflicts,
    resolveConflict,
    hasConflicts: conflicts.length > 0,
  };
};