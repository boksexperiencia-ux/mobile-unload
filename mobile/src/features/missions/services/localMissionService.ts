import { MissionRepository } from '../../../services/storage/repositories/MissionRepository';
import { Mission, Achievement } from '../store/missionSlice';
import { DatabaseResult } from '../../../types/database';
import { FamilyMemberRepository } from '../../../services/storage/repositories/FamilyRepository';

export class LocalMissionService {
  private missionRepository: MissionRepository;
  private memberRepository: FamilyMemberRepository;

  constructor() {
    this.missionRepository = new MissionRepository();
    this.memberRepository = new FamilyMemberRepository();
  }

  // Mission CRUD operations
  async getMissions(familyId: string): Promise<Mission[]> {
    const result = await this.missionRepository.findByFamilyId(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get missions');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async getMissionById(missionId: string): Promise<Mission> {
    const result = await this.missionRepository.findById(missionId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Mission not found');
    }

    return this.convertDatabaseMissionToAppMission(result.data);
  }

  async createMission(missionData: Omit<Mission, 'id' | 'createdAt'>): Promise<Mission> {
    const now = new Date().toISOString();
    const dbMission = {
      id: this.generateId(),
      family_id: missionData.familyId,
      title: missionData.title,
      description: missionData.description,
      assigned_to: missionData.assignedTo.length > 0 ? missionData.assignedTo[0] : undefined,
      created_by: missionData.createdBy,
      status: missionData.status,
      reward: missionData.reward ? JSON.stringify(missionData.reward) : undefined,
      due_date: missionData.dueDate,
      category: missionData.category,
      difficulty: missionData.difficulty,
      created_at: now,
      updated_at: now,
    };

    const result = await this.missionRepository.create(dbMission);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create mission');
    }

    return this.convertDatabaseMissionToAppMission(result.data);
  }

  async updateMission(missionId: string, updates: Partial<Mission>): Promise<Mission> {
    const dbUpdates: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.assignedTo !== undefined) {
      dbUpdates.assigned_to = updates.assignedTo.length > 0 ? updates.assignedTo[0] : null;
    }
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.reward !== undefined) dbUpdates.reward = JSON.stringify(updates.reward);
    if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.difficulty !== undefined) dbUpdates.difficulty = updates.difficulty;

    const result = await this.missionRepository.update(missionId, dbUpdates);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update mission');
    }

    return this.convertDatabaseMissionToAppMission(result.data);
  }

  async deleteMission(missionId: string): Promise<void> {
    const result = await this.missionRepository.delete(missionId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete mission');
    }
  }

  // Mission status operations
  async startMission(missionId: string, userId: string): Promise<Mission> {
    const mission = await this.getMissionById(missionId);
    
    // Update mission status and progress
    const updatedMission = await this.updateMission(missionId, {
      status: 'in_progress',
      progress: {
        ...mission.progress,
        startedAt: new Date().toISOString(),
      },
    });

    return updatedMission;
  }

  async completeMission(missionId: string, userId: string): Promise<Mission> {
    const mission = await this.getMissionById(missionId);
    
    // Update mission status
    const updatedMission = await this.updateMission(missionId, {
      status: 'completed',
      progress: {
        ...mission.progress,
        completedAt: new Date().toISOString(),
        currentStep: mission.progress.totalSteps,
      },
    });

    // Update member stats
    await this.updateMemberStatsForCompletion(userId, mission);

    // Check for achievements
    await this.checkAndUnlockAchievements(userId, mission);

    return updatedMission;
  }

  async updateMissionProgress(missionId: string, stepId: string, userId: string, completed: boolean): Promise<Mission> {
    const mission = await this.getMissionById(missionId);
    
    const updatedCompletedSteps = completed 
      ? [...mission.progress.completedSteps, stepId]
      : mission.progress.completedSteps.filter(id => id !== stepId);

    const updatedCompletedBy = { ...mission.progress.completedBy };
    if (completed) {
      updatedCompletedBy[stepId] = userId;
    } else {
      delete updatedCompletedBy[stepId];
    }

    const updatedProgress = {
      ...mission.progress,
      completedSteps: updatedCompletedSteps,
      completedBy: updatedCompletedBy,
      currentStep: updatedCompletedSteps.length,
    };

    return await this.updateMission(missionId, {
      progress: updatedProgress,
      status: updatedProgress.currentStep >= updatedProgress.totalSteps ? 'completed' : 'in_progress',
    });
  }

  // Mission queries
  async getMissionsByStatus(familyId: string, status: Mission['status']): Promise<Mission[]> {
    const result = await this.missionRepository.findByStatus(familyId, status);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get missions by status');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async getMissionsByAssignee(assignedTo: string): Promise<Mission[]> {
    const result = await this.missionRepository.findByAssignedTo(assignedTo);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get missions by assignee');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async getMissionsByCategory(familyId: string, category: string): Promise<Mission[]> {
    const result = await this.missionRepository.findByCategory(familyId, category);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get missions by category');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async getOverdueMissions(familyId: string): Promise<Mission[]> {
    const result = await this.missionRepository.findOverdue(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get overdue missions');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async getMissionsDueToday(familyId: string): Promise<Mission[]> {
    const result = await this.missionRepository.findDueToday(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get missions due today');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  async searchMissions(familyId: string, searchTerm: string): Promise<Mission[]> {
    const result = await this.missionRepository.search(familyId, searchTerm);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to search missions');
    }

    return this.convertDatabaseMissionsToAppMissions(result.data || []);
  }

  // Mission statistics
  async getMissionStatistics(familyId: string): Promise<{
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
    verified: number;
    overdue: number;
  }> {
    const result = await this.missionRepository.getStatistics(familyId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get mission statistics');
    }

    return result.data;
  }

  // Achievement operations (simplified for now)
  async getAchievements(familyId: string): Promise<Achievement[]> {
    // For now, return empty array - achievements will be implemented later
    return [];
  }

  async getUserAchievements(userId: string): Promise<Achievement[]> {
    // For now, return empty array - achievements will be implemented later
    return [];
  }

  async unlockAchievement(userId: string, achievementId: string): Promise<Achievement> {
    // For now, throw error - achievements will be implemented later
    throw new Error('Achievement system not yet implemented');
  }

  // Private helper methods
  private convertDatabaseMissionToAppMission(dbMission: any): Mission {
    return {
      id: dbMission.id,
      title: dbMission.title,
      description: dbMission.description || '',
      difficulty: dbMission.difficulty,
      category: dbMission.category,
      reward: dbMission.reward ? JSON.parse(dbMission.reward) : { xp: 0, tickets: 0 },
      status: this.mapDatabaseStatusToAppStatus(dbMission.status),
      assignedTo: dbMission.assigned_to ? [dbMission.assigned_to] : [],
      createdBy: dbMission.created_by,
      createdAt: dbMission.created_at,
      dueDate: dbMission.due_date,
      progress: {
        currentStep: 0,
        totalSteps: 1,
        completedSteps: [],
        completedBy: {},
        startedAt: dbMission.status === 'in_progress' ? dbMission.updated_at : undefined,
        completedAt: dbMission.status === 'completed' ? dbMission.updated_at : undefined,
      },
      isCollaborative: false,
      familyId: dbMission.family_id,
    };
  }

  private convertDatabaseMissionsToAppMissions(dbMissions: any[]): Mission[] {
    return dbMissions.map(dbMission => this.convertDatabaseMissionToAppMission(dbMission));
  }

  private mapDatabaseStatusToAppStatus(dbStatus: string): Mission['status'] {
    switch (dbStatus) {
      case 'pending': return 'available';
      case 'in_progress': return 'in_progress';
      case 'completed': return 'completed';
      case 'verified': return 'completed';
      default: return 'available';
    }
  }

  private async updateMemberStatsForCompletion(userId: string, mission: Mission): Promise<void> {
    try {
      const member = await this.memberRepository.findById(userId);
      if (member.success && member.data) {
        const currentStats = member.data.stats;
        const updatedStats = {
          ...currentStats,
          xp: currentStats.xp + mission.reward.xp,
          missions_completed: currentStats.missions_completed + 1,
          last_active: new Date().toISOString(),
        };

        // Calculate level based on XP
        updatedStats.level = Math.floor(updatedStats.xp / 100) + 1;

        await this.memberRepository.updateStats(userId, updatedStats);
      }
    } catch (error) {
      console.error('Error updating member stats:', error);
    }
  }

  private async checkAndUnlockAchievements(userId: string, mission: Mission): Promise<void> {
    // Achievement checking logic will be implemented later
    // For now, just log that we would check achievements
    console.log(`Would check achievements for user ${userId} after completing mission ${mission.id}`);
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const localMissionService = new LocalMissionService();