/**
 * Example usage of the offline functionality
 * This file demonstrates how to use the offline services
 */

import { offlineDataManager } from './offlineDataManager';
import { offlineTaskService } from './offlineTaskService';
import { offlineCalendarService } from './offlineCalendarService';
import { useOfflineSync } from '../../hooks/useOfflineSync';

// Example: Initialize offline functionality
export const initializeOfflineExample = async () => {
  try {
    // Initialize the offline data manager
    await offlineDataManager.initialize();
    console.log('Offline functionality initialized successfully');

    // Get current offline status
    const status = await offlineDataManager.getOfflineStatus();
    console.log('Offline Status:', {
      isOnline: status.isOnline,
      isInitialized: status.isInitialized,
      pendingActions: status.pendingActions,
      storageUsage: status.storageUsage,
      offlineCapabilities: status.offlineCapabilities,
    });

    return true;
  } catch (error) {
    console.error('Failed to initialize offline functionality:', error);
    return false;
  }
};

// Example: Complete a task offline
export const completeTaskOfflineExample = async (taskId: string, userId: string) => {
  try {
    // Check if we can complete tasks offline
    if (!offlineDataManager.isFeatureAvailableOffline('tasks')) {
      throw new Error('Task completion not available offline');
    }

    // Complete the task offline
    const success = await offlineTaskService.completeTaskOffline(taskId, userId);
    
    if (success) {
      console.log(`Task ${taskId} completed offline successfully`);
      
      // Get updated user stats
      const userStats = await offlineTaskService.getUserStats(userId);
      console.log('Updated user stats:', userStats);
      
      return true;
    } else {
      console.error('Failed to complete task offline');
      return false;
    }
  } catch (error) {
    console.error('Error completing task offline:', error);
    return false;
  }
};

// Example: Create a calendar event offline
export const createEventOfflineExample = async (eventData: any) => {
  try {
    // Check if we can create events offline
    if (!offlineDataManager.isFeatureAvailableOffline('calendar')) {
      throw new Error('Calendar events not available offline');
    }

    // Create the event offline
    const eventId = await offlineCalendarService.createEventOffline(eventData);
    console.log(`Event created offline with ID: ${eventId}`);

    // Get calendar stats
    const stats = await offlineCalendarService.getCalendarStats();
    console.log('Calendar stats:', stats);

    return eventId;
  } catch (error) {
    console.error('Error creating event offline:', error);
    throw error;
  }
};

// Example: Sync offline changes when coming back online
export const syncOfflineChangesExample = async () => {
  try {
    // Check if we're online
    if (!offlineDataManager.isOnline()) {
      console.log('Still offline, cannot sync');
      return false;
    }

    console.log('Coming back online, syncing offline changes...');
    
    // Sync all offline changes
    await offlineDataManager.syncOfflineChanges();
    
    // Force a full sync
    await offlineDataManager.forceSyncAll();
    
    console.log('Offline changes synced successfully');
    return true;
  } catch (error) {
    console.error('Error syncing offline changes:', error);
    return false;
  }
};

// Example: React component usage with the useOfflineSync hook
export const OfflineExampleComponent = () => {
  const {
    status,
    isOnline,
    isSyncing,
    conflicts,
    forceSync,
    completeTaskOffline,
    createEventOffline,
    resolveConflict,
  } = useOfflineSync();

  const handleCompleteTask = async (taskId: string, userId: string) => {
    if (isOnline) {
      // Online: use regular API
      console.log('Completing task online...');
      // Call regular API
    } else {
      // Offline: use offline service
      console.log('Completing task offline...');
      const success = await completeTaskOffline(taskId, userId);
      if (success) {
        console.log('Task completed offline, will sync when online');
      }
    }
  };

  const handleCreateEvent = async (eventData: any) => {
    if (isOnline) {
      // Online: use regular API
      console.log('Creating event online...');
      // Call regular API
    } else {
      // Offline: use offline service
      console.log('Creating event offline...');
      const eventId = await createEventOffline(eventData);
      console.log(`Event created offline: ${eventId}`);
    }
  };

  const handleSync = async () => {
    if (!isOnline) {
      console.log('Cannot sync while offline');
      return;
    }

    try {
      await forceSync();
      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Sync failed:', error);
    }
  };

  const handleResolveConflict = async (conflictId: string) => {
    try {
      // Resolve conflict by choosing server version
      await resolveConflict(conflictId, 'server');
      console.log('Conflict resolved');
    } catch (error) {
      console.error('Failed to resolve conflict:', error);
    }
  };

  return {
    // Component would render UI here
    // This is just an example of how to use the hook
    status,
    isOnline,
    isSyncing,
    conflicts,
    handleCompleteTask,
    handleCreateEvent,
    handleSync,
    handleResolveConflict,
  };
};

// Example: Configuration management
export const configureOfflineExample = async () => {
  try {
    // Get current configuration
    const currentConfig = offlineDataManager.getConfig();
    console.log('Current offline config:', currentConfig);

    // Update configuration
    await offlineDataManager.saveConfig({
      autoSync: true,
      syncInterval: 10, // 10 minutes
      enableOfflineTasks: true,
      enableOfflineCalendar: true,
      enableOfflineBudget: true,
      conflictResolution: 'manual',
    });

    console.log('Offline configuration updated');
    return true;
  } catch (error) {
    console.error('Error configuring offline functionality:', error);
    return false;
  }
};

// Example: Storage management
export const manageStorageExample = async () => {
  try {
    // Get current storage usage
    const status = await offlineDataManager.getOfflineStatus();
    console.log('Storage usage:', {
      total: `${Math.round(status.storageUsage.total / 1024)} KB`,
      asyncStorage: `${Math.round(status.storageUsage.asyncStorage / 1024)} KB`,
      sqlite: `${Math.round(status.storageUsage.sqlite / 1024)} KB`,
    });

    // Cleanup old data if needed
    if (status.storageUsage.total > 50 * 1024 * 1024) { // 50MB
      console.log('Storage usage high, cleaning up old data...');
      await offlineDataManager.cleanupOldData();
      console.log('Old data cleaned up');
    }

    return true;
  } catch (error) {
    console.error('Error managing storage:', error);
    return false;
  }
};

// Export all examples
export const offlineExamples = {
  initializeOfflineExample,
  completeTaskOfflineExample,
  createEventOfflineExample,
  syncOfflineChangesExample,
  OfflineExampleComponent,
  configureOfflineExample,
  manageStorageExample,
};