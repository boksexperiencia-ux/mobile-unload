import { offlineQueue } from './storage/offlineQueue';
import { store } from '../store';
import { updateUser, updateAvatar, updatePreferences } from '../features/auth/store/authSlice';

export interface ProfileUpdate {
  name?: string;
  username?: string;
  bio?: string;
  favoriteColor?: string;
}

export interface AvatarUpdate {
  avatar: string;
  avatarType: 'upload' | 'preset' | 'ai';
}

export interface PreferencesUpdate {
  mode?: 'pro' | 'play';
  theme?: 'light' | 'dark' | 'system';
  language?: 'en' | 'es' | 'fr';
  notifications?: {
    enabled: boolean;
    push: boolean;
    sound: boolean;
    vibration: boolean;
    categories: {
      tasks: boolean;
      calendar: boolean;
      budget: boolean;
      health: boolean;
      chat: boolean;
      achievements: boolean;
      family: boolean;
    };
    quietHours?: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  biometric?: {
    enabled: boolean;
    type?: 'fingerprint' | 'face' | 'iris';
  };
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

class ProfileSyncService {
  private static instance: ProfileSyncService;
  private syncStatus: SyncStatus = 'idle';
  private lastSyncTime: number | null = null;
  private syncError: string | null = null;
  private listeners: Array<(status: SyncStatus, error?: string) => void> = [];

  private constructor() {}

  static getInstance(): ProfileSyncService {
    if (!ProfileSyncService.instance) {
      ProfileSyncService.instance = new ProfileSyncService();
    }
    return ProfileSyncService.instance;
  }

  /**
   * Queue profile update for sync
   */
  async queueProfileUpdate(userId: string, updates: ProfileUpdate): Promise<void> {
    try {
      // Update local Redux state immediately
      store.dispatch(updateUser(updates));

      // Queue for sync with backend
      await offlineQueue.addAction(
        'profile/update',
        { userId, updates },
        'high' // High priority for profile updates
      );

      this.setSyncStatus('syncing');
    } catch (error) {
      console.error('Failed to queue profile update:', error);
      this.setSyncStatus('error', error instanceof Error ? error.message : 'Failed to queue update');
      throw error;
    }
  }

  /**
   * Queue avatar update for sync
   */
  async queueAvatarUpdate(userId: string, avatarUpdate: AvatarUpdate): Promise<void> {
    try {
      // Update local Redux state immediately
      store.dispatch(updateAvatar(avatarUpdate));

      // Queue for sync with backend
      await offlineQueue.addAction(
        'profile/updateAvatar',
        { userId, ...avatarUpdate },
        'high'
      );

      this.setSyncStatus('syncing');
    } catch (error) {
      console.error('Failed to queue avatar update:', error);
      this.setSyncStatus('error', error instanceof Error ? error.message : 'Failed to queue update');
      throw error;
    }
  }

  /**
   * Queue preferences update for sync
   */
  async queuePreferencesUpdate(userId: string, preferences: PreferencesUpdate): Promise<void> {
    try {
      // Update local Redux state immediately
      store.dispatch(updatePreferences(preferences));

      // Queue for sync with backend
      await offlineQueue.addAction(
        'profile/updatePreferences',
        { userId, preferences },
        'medium'
      );

      this.setSyncStatus('syncing');
    } catch (error) {
      console.error('Failed to queue preferences update:', error);
      this.setSyncStatus('error', error instanceof Error ? error.message : 'Failed to queue update');
      throw error;
    }
  }

  /**
   * Get current sync status
   */
  getSyncStatus(): SyncStatus {
    return this.syncStatus;
  }

  /**
   * Get last sync time
   */
  getLastSyncTime(): number | null {
    return this.lastSyncTime;
  }

  /**
   * Get sync error message
   */
  getSyncError(): string | null {
    return this.syncError;
  }

  /**
   * Set sync status and notify listeners
   */
  private setSyncStatus(status: SyncStatus, error?: string): void {
    this.syncStatus = status;
    
    if (status === 'synced') {
      this.lastSyncTime = Date.now();
      this.syncError = null;
    } else if (status === 'error') {
      this.syncError = error || 'Unknown error';
    } else if (status === 'idle') {
      this.syncError = null;
    }

    this.notifyListeners(status, error);
  }

  /**
   * Mark sync as complete
   */
  markSyncComplete(): void {
    this.setSyncStatus('synced');
  }

  /**
   * Mark sync as failed
   */
  markSyncFailed(error: string): void {
    this.setSyncStatus('error', error);
  }

  /**
   * Mark as offline
   */
  markOffline(): void {
    this.setSyncStatus('offline');
  }

  /**
   * Reset to idle state
   */
  resetStatus(): void {
    this.setSyncStatus('idle');
  }

  /**
   * Add listener for sync status changes
   */
  addListener(callback: (status: SyncStatus, error?: string) => void): () => void {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Notify all listeners of status change
   */
  private notifyListeners(status: SyncStatus, error?: string): void {
    this.listeners.forEach(callback => callback(status, error));
  }

  /**
   * Check if there are pending profile updates
   */
  async hasPendingUpdates(): Promise<boolean> {
    const pendingActions = await offlineQueue.getPendingActions();
    return pendingActions.some(action => 
      action.type.startsWith('profile/')
    );
  }

  /**
   * Get count of pending profile updates
   */
  async getPendingUpdateCount(): Promise<number> {
    const pendingActions = await offlineQueue.getPendingActions();
    return pendingActions.filter(action => 
      action.type.startsWith('profile/')
    ).length;
  }
}

// Export singleton instance
export const profileSyncService = ProfileSyncService.getInstance();
