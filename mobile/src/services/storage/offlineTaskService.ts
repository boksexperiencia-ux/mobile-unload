import { sqliteHelpers, asyncStorageHelpers } from './offlineStorage';
import { offlineQueue } from './offlineQueue';
import NetInfo from '@react-native-community/netinfo';

export interface OfflineTask {
  id: string;
  type: 'mission' | 'chore' | 'goal';
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'synced';
  progress: number;
  maxProgress: number;
  xpReward: number;
  ticketReward: number;
  assignedTo: string;
  completedAt?: number;
  completedOffline: boolean;
  localData: any;
  lastUpdated: number;
}

export interface TaskCompletionData {
  taskId: string;
  userId: string;
  completedAt: number;
  progress: number;
  notes?: string;
  evidence?: string[];
}

class OfflineTaskService {
  private readonly CACHE_KEY = 'offline_tasks';
  private readonly COMPLETION_QUEUE_KEY = 'task_completion_queue';

  // Get all cached tasks for offline access
  async getCachedTasks(userId?: string): Promise<OfflineTask[]> {
    try {
      const query = userId 
        ? 'SELECT * FROM cached_missions WHERE JSON_EXTRACT(data, "$.assignedTo") LIKE ? OR JSON_EXTRACT(data, "$.assignedTo") = ?'
        : 'SELECT * FROM cached_missions';
      
      const params = userId ? [`%${userId}%`, userId] : [];
      const result = await sqliteHelpers.executeQuery(query, params);
      
      const tasks: OfflineTask[] = [];
      for (let i = 0; i < result.rows.length; i++) {
        const row = result.rows.item(i);
        const missionData = JSON.parse(row.data);
        
        tasks.push({
          id: missionData.id,
          type: 'mission',
          title: missionData.title,
          description: missionData.description,
          status: missionData.status,
          progress: missionData.progress || 0,
          maxProgress: missionData.maxProgress || 1,
          xpReward: missionData.reward?.xp || 0,
          ticketReward: missionData.reward?.tickets || 0,
          assignedTo: missionData.assignedTo,
          completedAt: missionData.completedAt,
          completedOffline: false,
          localData: missionData,
          lastUpdated: row.last_updated,
        });
      }
      
      return tasks;
    } catch (error) {
      console.error('Error getting cached tasks:', error);
      return [];
    }
  }

  // Complete task offline
  async completeTaskOffline(
    taskId: string,
    userId: string,
    completionData: Partial<TaskCompletionData> = {}
  ): Promise<boolean> {
    try {
      const task = await this.getCachedTask(taskId);
      if (!task) {
        throw new Error('Task not found in cache');
      }

      const completion: TaskCompletionData = {
        taskId,
        userId,
        completedAt: Date.now(),
        progress: task.maxProgress,
        ...completionData,
      };

      // Update local task status
      const updatedTask: OfflineTask = {
        ...task,
        status: 'completed',
        progress: completion.progress,
        completedAt: completion.completedAt,
        completedOffline: true,
        lastUpdated: Date.now(),
      };

      // Update cached task
      await this.updateCachedTask(updatedTask);

      // Add to offline queue for sync
      await offlineQueue.addAction(
        'mission/complete',
        {
          missionId: taskId,
          userId,
          completionData: completion,
        },
        'high'
      );

      // Store completion in local queue
      await this.addToCompletionQueue(completion);

      // Award XP and tickets locally (will be reconciled on sync)
      await this.awardLocalRewards(userId, task.xpReward, task.ticketReward);

      return true;
    } catch (error) {
      console.error('Error completing task offline:', error);
      return false;
    }
  }

  // Update task progress offline
  async updateTaskProgressOffline(
    taskId: string,
    userId: string,
    progress: number,
    notes?: string
  ): Promise<boolean> {
    try {
      const task = await this.getCachedTask(taskId);
      if (!task) {
        throw new Error('Task not found in cache');
      }

      const updatedTask: OfflineTask = {
        ...task,
        progress: Math.min(progress, task.maxProgress),
        status: progress >= task.maxProgress ? 'completed' : 'in_progress',
        completedAt: progress >= task.maxProgress ? Date.now() : undefined,
        completedOffline: progress >= task.maxProgress,
        lastUpdated: Date.now(),
      };

      // Update cached task
      await this.updateCachedTask(updatedTask);

      // Add to offline queue
      await offlineQueue.addAction(
        'mission/updateProgress',
        {
          missionId: taskId,
          userId,
          progress,
          notes,
        },
        'medium'
      );

      // If completed, award rewards
      if (updatedTask.status === 'completed') {
        await this.awardLocalRewards(userId, task.xpReward, task.ticketReward);
      }

      return true;
    } catch (error) {
      console.error('Error updating task progress offline:', error);
      return false;
    }
  }

  // Get cached task by ID
  private async getCachedTask(taskId: string): Promise<OfflineTask | null> {
    try {
      const result = await sqliteHelpers.executeQuery(
        'SELECT * FROM cached_missions WHERE id = ?',
        [taskId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows.item(0);
      const missionData = JSON.parse(row.data);

      return {
        id: missionData.id,
        type: 'mission',
        title: missionData.title,
        description: missionData.description,
        status: missionData.status,
        progress: missionData.progress || 0,
        maxProgress: missionData.maxProgress || 1,
        xpReward: missionData.reward?.xp || 0,
        ticketReward: missionData.reward?.tickets || 0,
        assignedTo: missionData.assignedTo,
        completedAt: missionData.completedAt,
        completedOffline: false,
        localData: missionData,
        lastUpdated: row.last_updated,
      };
    } catch (error) {
      console.error('Error getting cached task:', error);
      return null;
    }
  }

  // Update cached task
  private async updateCachedTask(task: OfflineTask): Promise<void> {
    const updatedMissionData = {
      ...task.localData,
      status: task.status,
      progress: task.progress,
      completedAt: task.completedAt,
    };

    await sqliteHelpers.upsert('cached_missions', {
      id: task.id,
      data: JSON.stringify(updatedMissionData),
      last_updated: task.lastUpdated,
    }, 'id');
  }

  // Add completion to local queue
  private async addToCompletionQueue(completion: TaskCompletionData): Promise<void> {
    const existingQueue = await asyncStorageHelpers.getJSON(this.COMPLETION_QUEUE_KEY) || [];
    existingQueue.push(completion);
    await asyncStorageHelpers.setJSON(this.COMPLETION_QUEUE_KEY, existingQueue);
  }

  // Award local rewards (XP and tickets)
  private async awardLocalRewards(userId: string, xp: number, tickets: number): Promise<void> {
    try {
      // Get current user stats
      const userStats = await asyncStorageHelpers.getJSON(`user_stats_${userId}`) || {
        xp: 0,
        tickets: 0,
        level: 1,
      };

      // Update stats
      userStats.xp += xp;
      userStats.tickets += tickets;
      
      // Calculate level (simple formula: level = floor(xp / 1000) + 1)
      userStats.level = Math.floor(userStats.xp / 1000) + 1;

      // Save updated stats
      await asyncStorageHelpers.setJSON(`user_stats_${userId}`, userStats);

      // Add to offline queue for server sync
      await offlineQueue.addAction(
        'user/updateStats',
        {
          userId,
          xpGained: xp,
          ticketsGained: tickets,
          newLevel: userStats.level,
        },
        'medium'
      );
    } catch (error) {
      console.error('Error awarding local rewards:', error);
    }
  }

  // Get offline completion queue
  async getCompletionQueue(): Promise<TaskCompletionData[]> {
    return await asyncStorageHelpers.getJSON(this.COMPLETION_QUEUE_KEY) || [];
  }

  // Clear completion queue (after successful sync)
  async clearCompletionQueue(): Promise<void> {
    await asyncStorageHelpers.setJSON(this.COMPLETION_QUEUE_KEY, []);
  }

  // Get user stats (including offline rewards)
  async getUserStats(userId: string): Promise<{ xp: number; tickets: number; level: number }> {
    return await asyncStorageHelpers.getJSON(`user_stats_${userId}`) || {
      xp: 0,
      tickets: 0,
      level: 1,
    };
  }

  // Sync offline completions when online
  async syncOfflineCompletions(): Promise<void> {
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      return;
    }

    try {
      // Process offline queue
      await offlineQueue.processQueue();

      // Clear completion queue after successful sync
      await this.clearCompletionQueue();
    } catch (error) {
      console.error('Error syncing offline completions:', error);
    }
  }

  // Check if task can be completed offline
  canCompleteOffline(task: OfflineTask): boolean {
    // Tasks can be completed offline if they don't require real-time validation
    // or external API calls
    return task.type === 'mission' || task.type === 'chore';
  }

  // Get offline-capable tasks
  async getOfflineCapableTasks(userId?: string): Promise<OfflineTask[]> {
    const allTasks = await this.getCachedTasks(userId);
    return allTasks.filter(task => this.canCompleteOffline(task));
  }
}

export const offlineTaskService = new OfflineTaskService();