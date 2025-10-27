import { BaseRepository } from './BaseRepository';
import { Family, FamilyMember, DatabaseResult } from '../../../types/database';

export class FamilyRepository extends BaseRepository<Family> {
  constructor() {
    super('families');
  }

  /**
   * Find family by name
   */
  async findByName(name: string): Promise<DatabaseResult<Family>> {
    try {
      const query = `SELECT * FROM ${this.tableName} WHERE name = ? LIMIT 1`;
      const result = await this.executeCustomQuery(query, [name]);

      if (result.success && result.data && result.data.length > 0) {
        return {
          success: true,
          data: result.data[0],
        };
      } else {
        return {
          success: false,
          error: 'Family not found',
        };
      }
    } catch (error) {
      console.error('Error finding family by name:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get family with all members
   */
  async getFamilyWithMembers(familyId: string): Promise<DatabaseResult<Family & { members: FamilyMember[] }>> {
    try {
      // Get family
      const familyResult = await this.findById(familyId);
      if (!familyResult.success || !familyResult.data) {
        return {
          success: false,
          error: 'Family not found',
        };
      }

      // Get family members
      const membersQuery = `
        SELECT * FROM family_members 
        WHERE family_id = ? 
        ORDER BY role DESC, name ASC
      `;
      const membersResult = await this.executeCustomQuery(membersQuery, [familyId]);

      const familyWithMembers = {
        ...familyResult.data,
        members: membersResult.success ? membersResult.data || [] : [],
      };

      return {
        success: true,
        data: familyWithMembers,
      };
    } catch (error) {
      console.error('Error getting family with members:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update family settings
   */
  async updateSettings(familyId: string, settings: Partial<Family['settings']>): Promise<DatabaseResult<Family>> {
    try {
      // Get current family to merge settings
      const currentFamily = await this.findById(familyId);
      if (!currentFamily.success || !currentFamily.data) {
        return {
          success: false,
          error: 'Family not found',
        };
      }

      const updatedSettings = {
        ...currentFamily.data.settings,
        ...settings,
      };

      return await this.update(familyId, { settings: updatedSettings });
    } catch (error) {
      console.error('Error updating family settings:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  protected validateRecord(data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push('Family name is required and must be a non-empty string');
    }

    if (data.name && data.name.length > 100) {
      errors.push('Family name must be less than 100 characters');
    }

    if (!data.settings || typeof data.settings !== 'object') {
      errors.push('Family settings are required and must be an object');
    } else {
      // Validate settings structure
      const { settings } = data;
      
      if (!settings.timezone || typeof settings.timezone !== 'string') {
        errors.push('Timezone is required in family settings');
      }
      
      if (!settings.currency || typeof settings.currency !== 'string') {
        errors.push('Currency is required in family settings');
      }
      
      if (!settings.language || typeof settings.language !== 'string') {
        errors.push('Language is required in family settings');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

export class FamilyMemberRepository extends BaseRepository<FamilyMember> {
  constructor() {
    super('family_members');
  }

  /**
   * Find members by family ID
   */
  async findByFamilyId(familyId: string): Promise<DatabaseResult<FamilyMember[]>> {
    return await this.findAll({
      where: { family_id: familyId },
      orderBy: 'role',
      orderDirection: 'DESC', // Parents first, then children
    });
  }

  /**
   * Find member by name within a family
   */
  async findByNameInFamily(familyId: string, name: string): Promise<DatabaseResult<FamilyMember>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName} 
        WHERE family_id = ? AND name = ? 
        LIMIT 1
      `;
      const result = await this.executeCustomQuery(query, [familyId, name]);

      if (result.success && result.data && result.data.length > 0) {
        return {
          success: true,
          data: result.data[0],
        };
      } else {
        return {
          success: false,
          error: 'Family member not found',
        };
      }
    } catch (error) {
      console.error('Error finding family member by name:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get parents in a family
   */
  async getParents(familyId: string): Promise<DatabaseResult<FamilyMember[]>> {
    return await this.findAll({
      where: { family_id: familyId, role: 'parent' },
      orderBy: 'name',
    });
  }

  /**
   * Get children in a family
   */
  async getChildren(familyId: string): Promise<DatabaseResult<FamilyMember[]>> {
    return await this.findAll({
      where: { family_id: familyId, role: 'child' },
      orderBy: 'name',
    });
  }

  /**
   * Update member stats
   */
  async updateStats(memberId: string, stats: Partial<FamilyMember['stats']>): Promise<DatabaseResult<FamilyMember>> {
    try {
      // Get current member to merge stats
      const currentMember = await this.findById(memberId);
      if (!currentMember.success || !currentMember.data) {
        return {
          success: false,
          error: 'Family member not found',
        };
      }

      const updatedStats = {
        ...currentMember.data.stats,
        ...stats,
        last_active: new Date().toISOString(),
      };

      return await this.update(memberId, { stats: updatedStats });
    } catch (error) {
      console.error('Error updating member stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update member preferences
   */
  async updatePreferences(memberId: string, preferences: Partial<FamilyMember['preferences']>): Promise<DatabaseResult<FamilyMember>> {
    try {
      // Get current member to merge preferences
      const currentMember = await this.findById(memberId);
      if (!currentMember.success || !currentMember.data) {
        return {
          success: false,
          error: 'Family member not found',
        };
      }

      const updatedPreferences = {
        ...currentMember.data.preferences,
        ...preferences,
      };

      return await this.update(memberId, { preferences: updatedPreferences });
    } catch (error) {
      console.error('Error updating member preferences:', error);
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

    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push('Member name is required and must be a non-empty string');
    }

    if (data.name && data.name.length > 50) {
      errors.push('Member name must be less than 50 characters');
    }

    if (!data.role || !['parent', 'child'].includes(data.role)) {
      errors.push('Role must be either "parent" or "child"');
    }

    if (!data.preferences || typeof data.preferences !== 'object') {
      errors.push('Member preferences are required and must be an object');
    }

    if (!data.stats || typeof data.stats !== 'object') {
      errors.push('Member stats are required and must be an object');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}