/**
 * Profile Sync Service Tests
 *
 * Tests offline sync functionality for profile updates
 */

import { profileSyncService } from '../profileSyncService';
import { offlineQueue } from '../storage/offlineQueue';

// Mock the offline queue
jest.mock('../storage/offlineQueue', () => ({
  offlineQueue: {
    addAction: jest.fn(),
    getPendingActions: jest.fn(),
  },
}));

// Mock the store
jest.mock('../../store', () => ({
  store: {
    dispatch: jest.fn(),
    getState: jest.fn(),
  },
}));

describe('ProfileSyncService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset sync status
    profileSyncService.resetStatus();
  });

  describe('queueProfileUpdate', () => {
    it('should queue profile update and set syncing status', async () => {
      const userId = 'user_1';
      const updates = {
        name: 'John Doe',
        bio: 'Test bio',
      };

      (offlineQueue.addAction as jest.Mock).mockResolvedValue('action_1');

      await profileSyncService.queueProfileUpdate(userId, updates);

      expect(offlineQueue.addAction).toHaveBeenCalledWith(
        'profile/update',
        { userId, updates },
        'high'
      );
      expect(profileSyncService.getSyncStatus()).toBe('syncing');
    });

    it('should handle errors when queueing profile update', async () => {
      const userId = 'user_1';
      const updates = { name: 'John Doe' };

      (offlineQueue.addAction as jest.Mock).mockRejectedValue(new Error('Queue error'));

      await expect(
        profileSyncService.queueProfileUpdate(userId, updates)
      ).rejects.toThrow('Queue error');

      expect(profileSyncService.getSyncStatus()).toBe('error');
      expect(profileSyncService.getSyncError()).toBe('Queue error');
    });
  });

  describe('queueAvatarUpdate', () => {
    it('should queue avatar update with high priority', async () => {
      const userId = 'user_1';
      const avatarUpdate = {
        avatar: 'https://example.com/avatar.jpg',
        avatarType: 'upload' as const,
      };

      (offlineQueue.addAction as jest.Mock).mockResolvedValue('action_2');

      await profileSyncService.queueAvatarUpdate(userId, avatarUpdate);

      expect(offlineQueue.addAction).toHaveBeenCalledWith(
        'profile/updateAvatar',
        { userId, ...avatarUpdate },
        'high'
      );
      expect(profileSyncService.getSyncStatus()).toBe('syncing');
    });
  });

  describe('queuePreferencesUpdate', () => {
    it('should queue preferences update with medium priority', async () => {
      const userId = 'user_1';
      const preferences = {
        mode: 'pro' as const,
        theme: 'dark' as const,
      };

      (offlineQueue.addAction as jest.Mock).mockResolvedValue('action_3');

      await profileSyncService.queuePreferencesUpdate(userId, preferences);

      expect(offlineQueue.addAction).toHaveBeenCalledWith(
        'profile/updatePreferences',
        { userId, preferences },
        'medium'
      );
      expect(profileSyncService.getSyncStatus()).toBe('syncing');
    });
  });

  describe('sync status management', () => {
    it('should track sync status changes', () => {
      expect(profileSyncService.getSyncStatus()).toBe('idle');

      profileSyncService.markSyncComplete();
      expect(profileSyncService.getSyncStatus()).toBe('synced');
      expect(profileSyncService.getLastSyncTime()).toBeTruthy();

      profileSyncService.markSyncFailed('Network error');
      expect(profileSyncService.getSyncStatus()).toBe('error');
      expect(profileSyncService.getSyncError()).toBe('Network error');

      profileSyncService.markOffline();
      expect(profileSyncService.getSyncStatus()).toBe('offline');

      profileSyncService.resetStatus();
      expect(profileSyncService.getSyncStatus()).toBe('idle');
    });

    it('should notify listeners of status changes', () => {
      const listener = jest.fn();
      const unsubscribe = profileSyncService.addListener(listener);

      profileSyncService.markSyncComplete();
      expect(listener).toHaveBeenCalledWith('synced', undefined);

      profileSyncService.markSyncFailed('Test error');
      expect(listener).toHaveBeenCalledWith('error', 'Test error');

      unsubscribe();
      listener.mockClear();

      profileSyncService.markOffline();
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('pending updates', () => {
    it('should check for pending profile updates', async () => {
      (offlineQueue.getPendingActions as jest.Mock).mockResolvedValue([
        { id: '1', type: 'profile/update', payload: {} },
        { id: '2', type: 'mission/complete', payload: {} },
        { id: '3', type: 'profile/updateAvatar', payload: {} },
      ]);

      const hasPending = await profileSyncService.hasPendingUpdates();
      expect(hasPending).toBe(true);

      const count = await profileSyncService.getPendingUpdateCount();
      expect(count).toBe(2); // Only profile-related actions
    });

    it('should return false when no pending profile updates', async () => {
      (offlineQueue.getPendingActions as jest.Mock).mockResolvedValue([
        { id: '1', type: 'mission/complete', payload: {} },
      ]);

      const hasPending = await profileSyncService.hasPendingUpdates();
      expect(hasPending).toBe(false);

      const count = await profileSyncService.getPendingUpdateCount();
      expect(count).toBe(0);
    });
  });
});
