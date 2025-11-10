import NetInfo from '@react-native-community/netinfo';
import { 
  initializeOfflineDatabase, 
  sqliteHelpers, 
  asyncStorageHelpers, 
  storageManager 
} from './offlineStorage';
import { offlineQueue } from './offlineQueue';
import { syncService } from './syncService';
import { offlineTaskService } from './offlineTaskService';
import { offlineCalendarService } from './offlineCalendarService';

export interface OfflineStatus {
  isOnline: boolean;
  isInitialized: boolean;
  lastSyncTime: number;
  pendingActions: number;
  storageUsage: {
    asyncStorage: number;
    sqlite: number;
    total: number;
  };
  syncConflicts: number;
  offlineCapabilities: {
    tasks: boolean;
    calendar: boolean;
    chat: boolean;
    budget: boolean;
  };
}

export interface OfflineConfig {
  autoSync: boolean;
  syncInterval: number; // minutes
  maxStorageSize: number; // bytes
  enableOfflineTasks: boolean;
  enableOfflineCalendar: boolean;
  enableOfflineChat: boolean;
  enableOfflineBudget: boolean;
  conflictResolution: 'manual' | 'server' | 'local';
}

class OfflineDataManager {
  private isInitialized = false;
  private networkStatus = false;
  private config: OfflineConfig = {
    autoSync: true,
    syncInterval: 5, // 5 minutes
    maxStorageSize: 100 * 1024 * 1024, // 100MB
    enableOfflineTasks: true,
    enableOfflineCalendar: true,
    enableOfflineChat: false, // Chat requires real-time, limited offline support
    enableOfflineBudget: true,
    conflictResolution: 'manual',
  };
  private syncTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners: Array<(status: OfflineStatus) => void> = [];

  // Initialize offline functionality
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize SQLite database
      await initializeOfflineDatabase();

      // Load configuration
      await this.loadConfig();

      // Setup network monitoring
      this.setupNetworkMonitoring();

      // Initialize reminder checking for calendar
      if (this.config.enableOfflineCalendar) {
        offlineCalendarService.initializeReminderChecking();
      }

      // Start auto-sync if enabled
      if (this.config.autoSync) {
        this.startAutoSync();
      }

      this.isInitialized = true;
      this.notifyListeners();

      console.log('Offline data manager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize offline data manager:', error);
      throw error;
    }
  }

  // Load configuration from storage
  private async loadConfig(): Promise<void> {
    try {
      const savedConfig = await asyncStorageHelpers.getJSON('offline_config');
      if (savedConfig) {
        this.config = { ...this.config, ...savedConfig };
      }
    } catch (error) {
      console.error('Error loading offline config:', error);
    }
  }

  // Save configuration to storage
  async saveConfig(config: Partial<OfflineConfig>): Promise<void> {
    try {
      this.config = { ...this.config, ...config };
      await asyncStorageHelpers.setJSON('offline_config', this.config);
      
      // Restart auto-sync if interval changed
      if (config.autoSync !== undefined || config.syncInterval !== undefined) {
        this.stopAutoSync();
        if (this.config.autoSync) {
          this.startAutoSync();
        }
      }
      
      this.notifyListeners();
    } catch (error) {
      console.error('Error saving offline config:', error);
    }
  }

  // Setup network monitoring
  private setupNetworkMonitoring(): void {
    NetInfo.addEventListener(state => {
      const wasOnline = this.networkStatus;
      this.networkStatus = state.isConnected || false;
      
      if (!wasOnline && this.networkStatus) {
        // Just came online
        this.handleOnlineTransition();
      } else if (wasOnline && !this.networkStatus) {
        // Just went offline
        this.handleOfflineTransition();
      }
      
      this.notifyListeners();
    });
  }

  // Handle transition to online
  private async handleOnlineTransition(): Promise<void> {
    console.log('Device came online, starting sync...');
    
    try {
      // Sync offline changes
      await this.syncOfflineChanges();
      
      // Perform full sync
      if (this.config.autoSync) {
        await syncService.performFullSync();
      }
    } catch (error) {
      console.error('Error handling online transition:', error);
    }
  }

  // Handle transition to offline
  private handleOfflineTransition(): void {
    console.log('Device went offline, enabling offline mode...');
    // Offline mode is automatically enabled, no special action needed
  }

  // Start auto-sync timer
  private startAutoSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }

    this.syncTimer = setInterval(async () => {
      if (this.networkStatus) {
        try {
          await syncService.performIncrementalSync();
        } catch (error) {
          console.error('Auto-sync failed:', error);
        }
      }
    }, this.config.syncInterval * 60 * 1000);
  }

  // Stop auto-sync timer
  private stopAutoSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  // Sync offline changes
  async syncOfflineChanges(): Promise<void> {
    try {
      // Process offline queue
      await offlineQueue.processQueue();

      // Sync task completions
      if (this.config.enableOfflineTasks) {
        await offlineTaskService.syncOfflineCompletions();
      }

      // Sync calendar changes
      if (this.config.enableOfflineCalendar) {
        await offlineCalendarService.syncOfflineChanges();
      }
    } catch (error) {
      console.error('Error syncing offline changes:', error);
      throw error;
    }
  }

  // Get offline status
  async getOfflineStatus(): Promise<OfflineStatus> {
    try {
      const queueStats = await offlineQueue.getQueueStats();
      const storageUsage = await storageManager.getStorageUsage();
      const syncState = syncService.getSyncState();

      return {
        isOnline: this.networkStatus,
        isInitialized: this.isInitialized,
        lastSyncTime: syncState.lastSyncTime,
        pendingActions: queueStats.pending + queueStats.syncing,
        storageUsage: {
          asyncStorage: storageUsage.asyncStorage,
          sqlite: storageUsage.sqlite,
          total: storageUsage.asyncStorage + storageUsage.sqlite,
        },
        syncConflicts: syncState.pendingConflicts,
        offlineCapabilities: {
          tasks: this.config.enableOfflineTasks,
          calendar: this.config.enableOfflineCalendar,
          chat: this.config.enableOfflineChat,
          budget: this.config.enableOfflineBudget,
        },
      };
    } catch (error) {
      console.error('Error getting offline status:', error);
      return {
        isOnline: this.networkStatus,
        isInitialized: this.isInitialized,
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
      };
    }
  }

  // Force sync all data
  async forceSyncAll(): Promise<void> {
    if (!this.networkStatus) {
      throw new Error('Cannot sync while offline');
    }

    try {
      await this.syncOfflineChanges();
      await syncService.forceSync();
    } catch (error) {
      console.error('Error forcing sync:', error);
      throw error;
    }
  }

  // Clear all offline data
  async clearAllOfflineData(): Promise<void> {
    try {
      // Clear offline queue
      await offlineQueue.clearAll();

      // Clear sync service cache
      await syncService.clearCache();

      // Clear task completions
      await offlineTaskService.clearCompletionQueue();

      // Clear storage
      await asyncStorageHelpers.clearAll();

      // Clear SQLite tables
      const tables = ['cached_missions', 'cached_events', 'cached_transactions', 'cached_messages', 'offline_actions', 'sync_conflicts'];
      for (const table of tables) {
        await sqliteHelpers.clearTable(table);
      }

      this.notifyListeners();
    } catch (error) {
      console.error('Error clearing offline data:', error);
      throw error;
    }
  }

  // Cleanup old data
  async cleanupOldData(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    try {
      await storageManager.cleanup(maxAge);
      this.notifyListeners();
    } catch (error) {
      console.error('Error cleaning up old data:', error);
    }
  }

  // Check storage usage and cleanup if needed
  async checkStorageUsage(): Promise<void> {
    try {
      const usage = await storageManager.getStorageUsage();
      const totalUsage = usage.asyncStorage + usage.sqlite;

      if (totalUsage > this.config.maxStorageSize) {
        console.log('Storage limit exceeded, cleaning up old data...');
        await this.cleanupOldData();
      }
    } catch (error) {
      console.error('Error checking storage usage:', error);
    }
  }

  // Get configuration
  getConfig(): OfflineConfig {
    return { ...this.config };
  }

  // Add status listener
  addListener(callback: (status: OfflineStatus) => void): () => void {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify all listeners
  private async notifyListeners(): Promise<void> {
    try {
      const status = await this.getOfflineStatus();
      this.listeners.forEach(callback => callback(status));
    } catch (error) {
      console.error('Error notifying listeners:', error);
    }
  }

  // Check if feature is available offline
  isFeatureAvailableOffline(feature: 'tasks' | 'calendar' | 'chat' | 'budget'): boolean {
    switch (feature) {
      case 'tasks':
        return this.config.enableOfflineTasks;
      case 'calendar':
        return this.config.enableOfflineCalendar;
      case 'chat':
        return this.config.enableOfflineChat;
      case 'budget':
        return this.config.enableOfflineBudget;
      default:
        return false;
    }
  }

  // Get network status
  isOnline(): boolean {
    return this.networkStatus;
  }

  // Shutdown offline manager
  async shutdown(): Promise<void> {
    this.stopAutoSync();
    this.listeners = [];
    this.isInitialized = false;
  }
}

// Export singleton instance
export const offlineDataManager = new OfflineDataManager();