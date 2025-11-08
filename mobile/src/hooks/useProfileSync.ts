import { useState, useEffect, useCallback } from 'react';
import { profileSyncService, SyncStatus } from '../services/profileSyncService';
import { useSyncStatus } from './useSync';
import NetInfo from '@react-native-community/netinfo';

export interface UseProfileSyncReturn {
  // Status
  syncStatus: SyncStatus;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  syncError: string | null;
  
  // Actions
  retrySyncnc: () => Promise<void>;
  
  // Utilities
  hasPendingUpdates: boolean;
  pendingUpdateCount: number;
}

export const useProfileSync = (): UseProfileSyncReturn => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(profileSyncService.getSyncStatus());
  const [isOnline, setIsOnline] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(profileSyncService.getLastSyncTime());
  const [syncError, setSyncError] = useState<string | null>(profileSyncService.getSyncError());
  const [hasPendingUpdates, setHasPendingUpdates] = useState(false);
  const [pendingUpdateCount, setPendingUpdateCount] = useState(0);
  
  const { isSyncing: globalIsSyncing } = useSyncStatus();

  // Monitor network status
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected || false);
      
      if (!state.isConnected) {
        profileSyncService.markOffline();
      }
    });

    // Check initial network status
    NetInfo.fetch().then(state => {
      setIsOnline(state.isConnected || false);
    });

    return unsubscribe;
  }, []);

  // Listen to profile sync status changes
  useEffect(() => {
    const unsubscribe = profileSyncService.addListener((status, error) => {
      setSyncStatus(status);
      setLastSyncTime(profileSyncService.getLastSyncTime());
      setSyncError(error || null);
    });

    return unsubscribe;
  }, []);

  // Check for pending updates periodically
  useEffect(() => {
    const checkPendingUpdates = async () => {
      const hasPending = await profileSyncService.hasPendingUpdates();
      const count = await profileSyncService.getPendingUpdateCount();
      setHasPendingUpdates(hasPending);
      setPendingUpdateCount(count);
    };

    checkPendingUpdates();

    // Check every 5 seconds
    const interval = setInterval(checkPendingUpdates, 5000);

    return () => clearInterval(interval);
  }, []);

  // Retry sync
  const retrySync = useCallback(async () => {
    if (!isOnline) {
      throw new Error('Cannot sync while offline');
    }

    try {
      profileSyncService.resetStatus();
      // The global sync service will handle retrying failed actions
      await profileSyncService.queueProfileUpdate('', {}); // Trigger sync
    } catch (error) {
      console.error('Failed to retry sync:', error);
      throw error;
    }
  }, [isOnline]);

  const isSyncing = syncStatus === 'syncing' || globalIsSyncing;

  return {
    // Status
    syncStatus,
    isOnline,
    isSyncing,
    lastSyncTime,
    syncError,
    
    // Actions
    retrySyncnc: retrySync,
    
    // Utilities
    hasPendingUpdates,
    pendingUpdateCount,
  };
};
