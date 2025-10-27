import { useState, useEffect, useCallback } from 'react';
import { 
  offlineDataManager, 
  OfflineStatus, 
  OfflineConfig 
} from '../services/storage/offlineDataManager';
import { offlineTaskService } from '../services/storage/offlineTaskService';
import { offlineCalendarService } from '../services/storage/offlineCalendarService';
import { syncService, SyncConflict } from '../services/storage/syncService';

export interface UseOfflineSyncReturn {
  // Status
  status: OfflineStatus;
  isOnline: boolean;
  isInitialized: boolean;
  isSyncing: boolean;
  
  // Configuration
  config: OfflineConfig;
  updateConfig: (config: Partial<OfflineConfig>) => Promise<void>;
  
  // Sync operations
  forceSync: () => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
  
  // Data management
  clearOfflineData: () => Promise<void>;
  cleanupOldData: () => Promise<void>;
  
  // Conflicts
  conflicts: SyncConflict[];
  resolveConflict: (conflictId: string, resolution: 'local' | 'server' | 'merge', mergedData?: any) => Promise<void>;
  
  // Feature availability
  isFeatureAvailable: (feature: 'tasks' | 'calendar' | 'chat' | 'budget') => boolean;
  
  // Task operations
  completeTaskOffline: (taskId: string, userId: string) => Promise<boolean>;
  updateTaskProgressOffline: (taskId: string, userId: string, progress: number) => Promise<boolean>;
  
  // Calendar operations
  createEventOffline: (eventData: any) => Promise<string>;
  updateEventOffline: (eventId: string, updates: any) => Promise<boolean>;
  deleteEventOffline: (eventId: string) => Promise<boolean>;
}

export const useOfflineSync = (): UseOfflineSyncReturn => {
  const [status, setStatus] = useState<OfflineStatus>({
    isOnline: false,
    isInitialized: false,
    lastSyncTime: 0,
    pendingActions: 0,
    storageUsage: { asyncStorage: 0, sqlite: 0, total: 0 },
    syncConflicts: 0,
    offlineCapabilities: {
      tasks: false,
      calendar: false,
      chat: false,
      budget: false,
    },
  });
  
  const [config, setConfig] = useState<OfflineConfig>(offlineDataManager.getConfig());
  const [conflicts, setConflicts] = useState<SyncConflict[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Initialize offline functionality
  useEffect(() => {
    const initializeOffline = async () => {
      try {
        await offlineDataManager.initialize();
        const initialStatus = await offlineDataManager.getOfflineStatus();
        setStatus(initialStatus);
        
        // Load conflicts
        const initialConflicts = await syncService.getConflicts();
        setConflicts(initialConflicts);
      } catch (error) {
        console.error('Failed to initialize offline functionality:', error);
      }
    };

    initializeOffline();
  }, []);

  // Setup status listener
  useEffect(() => {
    const unsubscribe = offlineDataManager.addListener((newStatus) => {
      setStatus(newStatus);
    });

    return unsubscribe;
  }, []);

  // Setup sync state listener
  useEffect(() => {
    const unsubscribe = syncService.addListener((syncState) => {
      setIsSyncing(syncState.isSyncing);
    });

    return unsubscribe;
  }, []);

  // Update configuration
  const updateConfig = useCallback(async (newConfig: Partial<OfflineConfig>) => {
    try {
      await offlineDataManager.saveConfig(newConfig);
      setConfig(offlineDataManager.getConfig());
    } catch (error) {
      console.error('Failed to update offline config:', error);
      throw error;
    }
  }, []);

  // Force sync all data
  const forceSync = useCallback(async () => {
    try {
      setIsSyncing(true);
      await offlineDataManager.forceSyncAll();
      
      // Refresh conflicts after sync
      const updatedConflicts = await syncService.getConflicts();
      setConflicts(updatedConflicts);
    } catch (error) {
      console.error('Failed to force sync:', error);
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Sync offline changes
  const syncOfflineChanges = useCallback(async () => {
    try {
      setIsSyncing(true);
      await offlineDataManager.syncOfflineChanges();
    } catch (error) {
      console.error('Failed to sync offline changes:', error);
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Clear offline data
  const clearOfflineData = useCallback(async () => {
    try {
      await offlineDataManager.clearAllOfflineData();
      setConflicts([]);
    } catch (error) {
      console.error('Failed to clear offline data:', error);
      throw error;
    }
  }, []);

  // Cleanup old data
  const cleanupOldData = useCallback(async () => {
    try {
      await offlineDataManager.cleanupOldData();
    } catch (error) {
      console.error('Failed to cleanup old data:', error);
      throw error;
    }
  }, []);

  // Resolve sync conflict
  const resolveConflict = useCallback(async (
    conflictId: string, 
    resolution: 'local' | 'server' | 'merge', 
    mergedData?: any
  ) => {
    try {
      await syncService.resolveConflict(conflictId, resolution, mergedData);
      
      // Refresh conflicts list
      const updatedConflicts = await syncService.getConflicts();
      setConflicts(updatedConflicts);
    } catch (error) {
      console.error('Failed to resolve conflict:', error);
      throw error;
    }
  }, []);

  // Check if feature is available offline
  const isFeatureAvailable = useCallback((feature: 'tasks' | 'calendar' | 'chat' | 'budget') => {
    return offlineDataManager.isFeatureAvailableOffline(feature);
  }, []);

  // Complete task offline
  const completeTaskOffline = useCallback(async (taskId: string, userId: string) => {
    try {
      return await offlineTaskService.completeTaskOffline(taskId, userId);
    } catch (error) {
      console.error('Failed to complete task offline:', error);
      return false;
    }
  }, []);

  // Update task progress offline
  const updateTaskProgressOffline = useCallback(async (
    taskId: string, 
    userId: string, 
    progress: number
  ) => {
    try {
      return await offlineTaskService.updateTaskProgressOffline(taskId, userId, progress);
    } catch (error) {
      console.error('Failed to update task progress offline:', error);
      return false;
    }
  }, []);

  // Create event offline
  const createEventOffline = useCallback(async (eventData: any) => {
    try {
      return await offlineCalendarService.createEventOffline(eventData);
    } catch (error) {
      console.error('Failed to create event offline:', error);
      throw error;
    }
  }, []);

  // Update event offline
  const updateEventOffline = useCallback(async (eventId: string, updates: any) => {
    try {
      return await offlineCalendarService.updateEventOffline(eventId, updates);
    } catch (error) {
      console.error('Failed to update event offline:', error);
      return false;
    }
  }, []);

  // Delete event offline
  const deleteEventOffline = useCallback(async (eventId: string) => {
    try {
      return await offlineCalendarService.deleteEventOffline(eventId);
    } catch (error) {
      console.error('Failed to delete event offline:', error);
      return false;
    }
  }, []);

  return {
    // Status
    status,
    isOnline: status.isOnline,
    isInitialized: status.isInitialized,
    isSyncing,
    
    // Configuration
    config,
    updateConfig,
    
    // Sync operations
    forceSync,
    syncOfflineChanges,
    
    // Data management
    clearOfflineData,
    cleanupOldData,
    
    // Conflicts
    conflicts,
    resolveConflict,
    
    // Feature availability
    isFeatureAvailable,
    
    // Task operations
    completeTaskOffline,
    updateTaskProgressOffline,
    
    // Calendar operations
    createEventOffline,
    updateEventOffline,
    deleteEventOffline,
  };
};