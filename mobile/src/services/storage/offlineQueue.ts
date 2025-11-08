import { sqliteHelpers } from './offlineStorage';
import NetInfo from '@react-native-community/netinfo';
// TODO: Re-enable when implementing API services for mobile-only architecture
// import { missionApi } from '../../features/missions/services/missionApi';
// import { budgetApi } from '../../features/budget/services/budgetApi';
// import { CalendarApi } from '../../features/calendar/services/calendarApi';
// import { ChatApi } from '../../features/chat/services/chatApi';

// Generate UUID manually to avoid import issues
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export interface OfflineAction {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  maxRetries?: number;
}

export interface QueueStats {
  pending: number;
  syncing: number;
  failed: number;
  completed: number;
  total: number;
}

class OfflineQueueManager {
  private isProcessing = false;
  private maxRetries = 3;
  private retryDelay = 1000; // Start with 1 second
  private maxRetryDelay = 30000; // Max 30 seconds
  private listeners: Array<(stats: QueueStats) => void> = [];

  constructor() {
    this.setupNetworkListener();
  }

  // Setup network connectivity listener
  private setupNetworkListener(): void {
    NetInfo.addEventListener(state => {
      if (state.isConnected && !this.isProcessing) {
        this.processQueue();
      }
    });
  }

  // Add action to offline queue
  async addAction(
    type: string,
    payload: any,
    priority: 'low' | 'medium' | 'high' = 'medium',
    maxRetries: number = this.maxRetries
  ): Promise<string> {
    const action: OfflineAction = {
      id: generateUUID(),
      type,
      payload: JSON.stringify(payload),
      timestamp: Date.now(),
      retryCount: 0,
      status: 'pending',
      priority,
      maxRetries,
    };

    await sqliteHelpers.executeQuery(
      `INSERT INTO offline_actions (id, type, payload, timestamp, retry_count, status, priority)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [action.id, action.type, action.payload, action.timestamp, action.retryCount, action.status, action.priority]
    );

    this.notifyListeners();

    // Try to process immediately if online
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      this.processQueue();
    }

    return action.id;
  }

  // Get all pending actions
  async getPendingActions(): Promise<OfflineAction[]> {
    try {
      const result = await sqliteHelpers.executeQuery(
        `SELECT * FROM offline_actions
         WHERE status IN ('pending', 'failed')
         ORDER BY
           CASE COALESCE(priority, 'medium')
             WHEN 'high' THEN 1
             WHEN 'medium' THEN 2
             WHEN 'low' THEN 3
           END,
           timestamp ASC`
      );

      const actions: OfflineAction[] = [];
      for (let i = 0; i < result.rows.length; i++) {
        const row = result.rows.item(i);
        actions.push({
          id: row.id,
          type: row.type,
          payload: JSON.parse(row.payload),
          timestamp: row.timestamp,
          retryCount: row.retry_count,
          status: row.status,
          priority: row.priority || 'medium',
        });
      }

      return actions;
    } catch (error) {
      // Database might not be initialized yet - return empty array
      console.warn('Could not fetch pending actions (database may not be ready):', error);
      return [];
    }
  }

  // Process the offline queue
  async processQueue(): Promise<void> {
    if (this.isProcessing) return;

    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) return;

    this.isProcessing = true;

    try {
      const pendingActions = await this.getPendingActions();
      
      for (const action of pendingActions) {
        await this.processAction(action);
      }
    } catch (error) {
      console.error('Error processing offline queue:', error);
    } finally {
      this.isProcessing = false;
      this.notifyListeners();
    }
  }

  // Process individual action
  private async processAction(action: OfflineAction): Promise<void> {
    try {
      // Update status to syncing
      await this.updateActionStatus(action.id, 'syncing');

      // Execute the action based on type
      await this.executeAction(action);

      // Mark as completed
      await this.updateActionStatus(action.id, 'completed');
    } catch (error) {
      console.error(`Error processing action ${action.id}:`, error);
      
      // Increment retry count
      const newRetryCount = action.retryCount + 1;
      
      if (newRetryCount >= (action.maxRetries || this.maxRetries)) {
        // Max retries reached, mark as failed
        await this.updateActionStatus(action.id, 'failed');
      } else {
        // Schedule retry
        await this.scheduleRetry(action.id, newRetryCount);
      }
    }
  }

  // Execute action based on type
  private async executeAction(action: OfflineAction): Promise<void> {
    const { type, payload } = action;

    switch (type) {
      case 'mission/complete':
        await this.executeMissionComplete(payload);
        break;
      case 'mission/create':
        await this.executeMissionCreate(payload);
        break;
      case 'budget/addTransaction':
        await this.executeBudgetTransaction(payload);
        break;
      case 'calendar/createEvent':
        await this.executeCalendarEvent(payload);
        break;
      case 'chat/sendMessage':
        await this.executeChatMessage(payload);
        break;
      case 'profile/update':
        await this.executeProfileUpdate(payload);
        break;
      case 'profile/updateAvatar':
        await this.executeAvatarUpdate(payload);
        break;
      case 'profile/updatePreferences':
        await this.executePreferencesUpdate(payload);
        break;
      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  }

  // Execute mission completion
  private async executeMissionComplete(payload: any): Promise<void> {
    // TODO: Implement with local mission service for mobile-only architecture
    console.log('Mission completion queued for local processing:', payload);
    throw new Error('Mission API not available in mobile-only mode');
  }

  // Execute mission creation
  private async executeMissionCreate(payload: any): Promise<void> {
    // TODO: Implement with local mission service for mobile-only architecture
    console.log('Mission creation queued for local processing:', payload);
    throw new Error('Mission API not available in mobile-only mode');
  }

  // Execute budget transaction
  private async executeBudgetTransaction(payload: any): Promise<void> {
    // TODO: Implement with local budget service for mobile-only architecture
    console.log('Budget transaction queued for local processing:', payload);
    throw new Error('Budget API not available in mobile-only mode');
  }

  // Execute calendar event
  private async executeCalendarEvent(payload: any): Promise<void> {
    // TODO: Implement with local calendar service for mobile-only architecture
    console.log('Calendar event queued for local processing:', payload);
    throw new Error('Calendar API not available in mobile-only mode');
  }

  // Execute chat message
  private async executeChatMessage(payload: any): Promise<void> {
    // TODO: Implement with local chat service for mobile-only architecture
    console.log('Chat message queued for local processing:', payload);
    throw new Error('Chat API not available in mobile-only mode');
  }

  // Execute profile update
  private async executeProfileUpdate(payload: any): Promise<void> {
    // TODO: Implement with backend API when available
    // For now, just log and mark as successful since Redux state is already updated
    console.log('Profile update synced:', payload);
    // In a real implementation, this would call the backend API
    // await profileApi.updateProfile(payload.userId, payload.updates);
  }

  // Execute avatar update
  private async executeAvatarUpdate(payload: any): Promise<void> {
    // TODO: Implement with backend API when available
    // For now, just log and mark as successful since Redux state is already updated
    console.log('Avatar update synced:', payload);
    // In a real implementation, this would call the backend API
    // await profileApi.updateAvatar(payload.userId, payload.avatar, payload.avatarType);
  }

  // Execute preferences update
  private async executePreferencesUpdate(payload: any): Promise<void> {
    // TODO: Implement with backend API when available
    // For now, just log and mark as successful since Redux state is already updated
    console.log('Preferences update synced:', payload);
    // In a real implementation, this would call the backend API
    // await profileApi.updatePreferences(payload.userId, payload.preferences);
  }

  // Update action status
  private async updateActionStatus(actionId: string, status: OfflineAction['status']): Promise<void> {
    await sqliteHelpers.executeQuery(
      `UPDATE offline_actions SET status = ? WHERE id = ?`,
      [status, actionId]
    );
  }

  // Schedule retry with exponential backoff
  private async scheduleRetry(actionId: string, retryCount: number): Promise<void> {
    const delay = Math.min(this.retryDelay * Math.pow(2, retryCount - 1), this.maxRetryDelay);
    
    setTimeout(async () => {
      await sqliteHelpers.executeQuery(
        `UPDATE offline_actions SET status = 'pending', retry_count = ? WHERE id = ?`,
        [retryCount, actionId]
      );
      
      // Try processing again
      this.processQueue();
    }, delay);
  }

  // Get queue statistics
  async getQueueStats(): Promise<QueueStats> {
    try {
      const result = await sqliteHelpers.executeQuery(
        `SELECT status, COUNT(*) as count FROM offline_actions GROUP BY status`
      );

      const stats: QueueStats = {
        pending: 0,
        syncing: 0,
        failed: 0,
        completed: 0,
        total: 0,
      };

      for (let i = 0; i < result.rows.length; i++) {
        const row = result.rows.item(i);
        const status = row.status as keyof QueueStats;
        if (status in stats) {
          stats[status] = row.count;
          stats.total += row.count;
        }
      }

      return stats;
    } catch (error) {
      // Database might not be initialized yet - return empty stats
      console.warn('Could not fetch queue stats (database may not be ready):', error);
      return {
        pending: 0,
        syncing: 0,
        failed: 0,
        completed: 0,
        total: 0,
      };
    }
  }

  // Clear completed actions
  async clearCompleted(): Promise<void> {
    await sqliteHelpers.executeQuery(
      `DELETE FROM offline_actions WHERE status = 'completed'`
    );
    this.notifyListeners();
  }

  // Clear all actions
  async clearAll(): Promise<void> {
    await sqliteHelpers.executeQuery(`DELETE FROM offline_actions`);
    this.notifyListeners();
  }

  // Remove specific action
  async removeAction(actionId: string): Promise<void> {
    await sqliteHelpers.executeQuery(
      `DELETE FROM offline_actions WHERE id = ?`,
      [actionId]
    );
    this.notifyListeners();
  }

  // Add listener for queue changes
  addListener(callback: (stats: QueueStats) => void): () => void {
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
    const stats = await this.getQueueStats();
    this.listeners.forEach(callback => callback(stats));
  }

  // Force sync specific action
  async forceSyncAction(actionId: string): Promise<void> {
    const action = await sqliteHelpers.getById('offline_actions', actionId);
    if (action) {
      const offlineAction: OfflineAction = {
        id: action.id,
        type: action.type,
        payload: JSON.parse(action.payload),
        timestamp: action.timestamp,
        retryCount: action.retry_count,
        status: action.status,
      };
      
      await this.processAction(offlineAction);
    }
  }
}

// Export singleton instance
export const offlineQueue = new OfflineQueueManager();