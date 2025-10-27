import { BaseRepository } from './BaseRepository';
import { Mission, DatabaseResult } from '../../../types/database';

export class MissionRepository extends BaseRepository<Mission> {
  constructor() {
    super('missions');
  }

  /**
   * Find missions by family ID
   */
  async findByFamilyId(familyId: string): Promise<DatabaseResult<Mission[]>> {
    return await this.findAll({
      where: { family_id: familyId },
      orderBy: 'created_at',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find missions assigned to a specific member
   */
  async findByAssignedTo(assignedTo: string): Promise<DatabaseResult<Mission[]>> {
    return await this.findAll({
      where: { assigned_to: assignedTo },
      orderBy: 'due_date',
      orderDirection: 'ASC',
    });
  }

  /**
   * Find missions by status
   */
  async findByStatus(familyId: string, status: Mission['status']): Promise<DatabaseResult<Mission[]>> {
    return await this.findAll({
      where: { family_id: familyId, status },
      orderBy: 'created_at',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find missions by category
   */
  async findByCategory(familyId: string, category: string): Promise<DatabaseResult<Mission[]>> {
    return await this.findAll({
      where: { family_id: familyId, category },
      orderBy: 'created_at',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find overdue missions
   */
  async findOverdue(familyId: string): Promise<DatabaseResult<Mission[]>> {
    try {
      const now = new Date().toISOString();
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND due_date IS NOT NULL 
          AND due_date < ? 
          AND status NOT IN ('completed', 'verified')
        ORDER BY due_date ASC
      `;
      
      return await this.executeCustomQuery(query, [familyId, now]);
    } catch (error) {
      console.error('Error finding overdue missions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find missions due today
   */
  async findDueToday(familyId: string): Promise<DatabaseResult<Mission[]>> {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND due_date IS NOT NULL 
          AND due_date >= ? 
          AND due_date < ?
          AND status NOT IN ('completed', 'verified')
        ORDER BY due_date ASC
      `;
      
      return await this.executeCustomQuery(query, [familyId, startOfDay, endOfDay]);
    } catch (error) {
      console.error('Error finding missions due today:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update mission status
   */
  async updateStatus(missionId: string, status: Mission['status']): Promise<DatabaseResult<Mission>> {
    return await this.update(missionId, { status });
  }

  /**
   * Assign mission to a family member
   */
  async assignToMember(missionId: string, memberId: string): Promise<DatabaseResult<Mission>> {
    return await this.update(missionId, { 
      assigned_to: memberId,
      status: 'pending' // Reset status when reassigning
    });
  }

  /**
   * Complete mission
   */
  async completeMission(missionId: string): Promise<DatabaseResult<Mission>> {
    return await this.update(missionId, { 
      status: 'completed'
    });
  }

  /**
   * Verify completed mission
   */
  async verifyMission(missionId: string): Promise<DatabaseResult<Mission>> {
    return await this.update(missionId, { 
      status: 'verified'
    });
  }

  /**
   * Get mission statistics for a family
   */
  async getStatistics(familyId: string): Promise<DatabaseResult<{
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
    verified: number;
    overdue: number;
  }>> {
    try {
      const now = new Date().toISOString();
      
      const queries = [
        { key: 'total', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ?`, params: [familyId] },
        { key: 'pending', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND status = 'pending'`, params: [familyId] },
        { key: 'in_progress', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND status = 'in_progress'`, params: [familyId] },
        { key: 'completed', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND status = 'completed'`, params: [familyId] },
        { key: 'verified', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND status = 'verified'`, params: [familyId] },
        { key: 'overdue', query: `SELECT COUNT(*) as count FROM ${this.tableName} WHERE family_id = ? AND due_date IS NOT NULL AND due_date < ? AND status NOT IN ('completed', 'verified')`, params: [familyId, now] },
      ];

      const stats: any = {};
      
      for (const { key, query, params } of queries) {
        const result = await this.executeCustomQuery(query, params);
        if (result.success && result.data && result.data.length > 0) {
          stats[key] = result.data[0].count;
        } else {
          stats[key] = 0;
        }
      }

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      console.error('Error getting mission statistics:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get missions by difficulty
   */
  async findByDifficulty(familyId: string, difficulty: Mission['difficulty']): Promise<DatabaseResult<Mission[]>> {
    return await this.findAll({
      where: { family_id: familyId, difficulty },
      orderBy: 'created_at',
      orderDirection: 'DESC',
    });
  }

  /**
   * Search missions by title or description
   */
  async search(familyId: string, searchTerm: string): Promise<DatabaseResult<Mission[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND (title LIKE ? OR description LIKE ?)
        ORDER BY created_at DESC
      `;
      
      const searchPattern = `%${searchTerm}%`;
      return await this.executeCustomQuery(query, [familyId, searchPattern, searchPattern]);
    } catch (error) {
      console.error('Error searching missions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  protected validateRecord(data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.family_id || typeof data.family_id !== 'string') {
      errors.push('Family ID is required');
    }

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Mission title is required and must be a non-empty string');
    }

    if (data.title && data.title.length > 200) {
      errors.push('Mission title must be less than 200 characters');
    }

    if (data.description && data.description.length > 1000) {
      errors.push('Mission description must be less than 1000 characters');
    }

    if (!data.created_by || typeof data.created_by !== 'string') {
      errors.push('Created by (member ID) is required');
    }

    if (!data.status || !['pending', 'in_progress', 'completed', 'verified'].includes(data.status)) {
      errors.push('Status must be one of: pending, in_progress, completed, verified');
    }

    if (!data.category || typeof data.category !== 'string' || data.category.trim().length === 0) {
      errors.push('Mission category is required');
    }

    if (!data.difficulty || !['easy', 'medium', 'hard'].includes(data.difficulty)) {
      errors.push('Difficulty must be one of: easy, medium, hard');
    }

    if (data.due_date && isNaN(Date.parse(data.due_date))) {
      errors.push('Due date must be a valid ISO date string');
    }

    if (data.reward && typeof data.reward !== 'object') {
      errors.push('Reward must be an object if provided');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}