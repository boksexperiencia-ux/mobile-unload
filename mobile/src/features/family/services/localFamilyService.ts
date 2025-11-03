import { familyRepository, familyMemberRepository } from '../../../services/storage/repositories';
import { Family, FamilyMember, UserPreferences, FamilySettings, UserStats } from '../types/family';
import { DatabaseResult } from '../../../types/database';
import { Family as DbFamily, FamilyMember as DbFamilyMember } from '../../../types/database';

export class LocalFamilyService {
  private get familyRepository() {
    return familyRepository.instance;
  }
  
  private get memberRepository() {
    return familyMemberRepository.instance;
  }

  // Family data operations
  async getFamilyData(familyId: string): Promise<Family> {
    const result = await this.familyRepository.getFamilyWithMembers(familyId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Family not found');
    }

    return this.convertDbFamilyToService(result.data as DbFamily & { members: DbFamilyMember[] });
  }

  async createFamily(familyData: Omit<Family, 'id' | 'createdAt' | 'updatedAt'>): Promise<Family> {
    const now = new Date().toISOString();
    const dbFamily: Omit<DbFamily, 'id'> = {
      name: familyData.name,
      settings: familyData.settings,
      created_at: now,
      updated_at: now,
    };

    const familyWithId: DbFamily = {
      ...dbFamily,
      id: this.generateId(),
    };

    const result = await this.familyRepository.create(familyWithId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create family');
    }

    return this.convertDbFamilyToService(result.data);
  }

  async updateFamilyData(familyId: string, updates: Partial<Family>): Promise<Family> {
    const dbUpdates: Partial<DbFamily> = {
      ...(updates.name && { name: updates.name }),
      ...(updates.settings && { settings: updates.settings }),
      updated_at: new Date().toISOString(),
    };

    const result = await this.familyRepository.update(familyId, dbUpdates);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family');
    }

    return this.convertDbFamilyToService(result.data);
  }

  async updateFamilySettings(familyId: string, settings: Partial<FamilySettings>): Promise<Family> {
    const result = await this.familyRepository.updateSettings(familyId, settings);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family settings');
    }

    return this.convertDbFamilyToService(result.data);
  }

  async deleteFamily(familyId: string): Promise<void> {
    // First delete all family members
    const membersResult = await this.memberRepository.findByFamilyId(familyId);
    if (membersResult.success && membersResult.data) {
      for (const member of membersResult.data) {
        await this.memberRepository.delete(member.id);
      }
    }

    // Then delete the family
    const result = await this.familyRepository.delete(familyId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to delete family');
    }
  }

  // Family member operations
  async getFamilyMembers(familyId: string): Promise<FamilyMember[]> {
    const result = await this.memberRepository.findByFamilyId(familyId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to get family members');
    }

    return (result.data || []).map((member: DbFamilyMember) => this.convertDbMemberToService(member));
  }

  async getFamilyMember(memberId: string): Promise<FamilyMember> {
    const result = await this.memberRepository.findById(memberId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Family member not found');
    }

    return this.convertDbMemberToService(result.data);
  }

  async addFamilyMember(familyId: string, memberData: Omit<FamilyMember, 'id' | 'createdAt' | 'updatedAt' | 'family_id'>): Promise<FamilyMember> {
    const now = new Date().toISOString();

    const defaultStats: UserStats = {
      level: 1,
      xp: 0,
      missions_completed: 0,
      achievements_unlocked: 0,
      streak_days: 0,
      last_active: now,
    };

    const defaultPreferences: UserPreferences = {
      theme: 'system' as const,
      notifications: {
        enabled: true,
        quiet_hours: {
          start: '22:00',
          end: '07:00',
        },
        types: {
          missions: true,
          calendar: true,
          budget: true,
          chat: true,
          achievements: true,
        },
      },
      privacy: {
        showOnlineStatus: true,
        allowDirectMessages: true,
      },
      accessibility: {
        fontSize: 'medium' as const,
        highContrast: false,
        reduceMotion: false,
      },
    };

    const dbMember: DbFamilyMember = {
      id: this.generateId(),
      family_id: familyId,
      name: memberData.name,
      role: memberData.role,
      avatar: memberData.avatar,
      created_at: now,
      updated_at: now,
      stats: memberData.stats ? { ...defaultStats, ...memberData.stats } : defaultStats,
      preferences: memberData.preferences ? { ...defaultPreferences, ...memberData.preferences } : defaultPreferences,
    };

    const result = await this.memberRepository.create(dbMember);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to add family member');
    }

    return this.convertDbMemberToService(result.data);
  }

  async updateFamilyMember(memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember> {
    const dbUpdates: Partial<DbFamilyMember> = {
      ...(updates.name && { name: updates.name }),
      ...(updates.role && { role: updates.role }),
      ...(updates.avatar !== undefined && { avatar: updates.avatar }),
      ...(updates.preferences && { preferences: updates.preferences }),
      ...(updates.stats && { stats: updates.stats }),
      updated_at: new Date().toISOString(),
    };

    const result = await this.memberRepository.update(memberId, dbUpdates);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family member');
    }

    return this.convertDbMemberToService(result.data);
  }

  async updateMemberPreferences(memberId: string, preferences: Partial<UserPreferences>): Promise<FamilyMember> {
    const result = await this.memberRepository.updatePreferences(memberId, preferences);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update member preferences');
    }

    return this.convertDbMemberToService(result.data);
  }

  async updateMemberStats(memberId: string, stats: Partial<UserStats>): Promise<FamilyMember> {
    const result = await this.memberRepository.updateStats(memberId, stats);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update member stats');
    }

    return this.convertDbMemberToService(result.data);
  }

  async removeFamilyMember(memberId: string): Promise<void> {
    const result = await this.memberRepository.delete(memberId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to remove family member');
    }
  }

  // Utility methods
  async findFamilyByName(name: string): Promise<Family | null> {
    const result = await this.familyRepository.findByName(name);

    if (!result.success || !result.data) {
      return null;
    }

    return this.convertDbFamilyToService(result.data);
  }

  async findMemberByNameInFamily(familyId: string, name: string): Promise<FamilyMember | null> {
    const result = await this.memberRepository.findByNameInFamily(familyId, name);

    if (!result.success || !result.data) {
      return null;
    }

    return this.convertDbMemberToService(result.data);
  }

  async getParents(familyId: string): Promise<FamilyMember[]> {
    const result = await this.memberRepository.getParents(familyId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to get parents');
    }

    return (result.data || []).map((member: DbFamilyMember) => this.convertDbMemberToService(member));
  }

  async getChildren(familyId: string): Promise<FamilyMember[]> {
    const result = await this.memberRepository.getChildren(familyId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to get children');
    }

    return (result.data || []).map((member: DbFamilyMember) => this.convertDbMemberToService(member));
  }

  // Family statistics
  async getFamilyStats(familyId: string): Promise<{
    totalMembers: number;
    parents: number;
    children: number;
    totalXP: number;
    totalTickets: number;
    totalAchievements: number;
  }> {
    const members = await this.getFamilyMembers(familyId);

    const stats = {
      totalMembers: members.length,
      parents: members.filter(m => m.role === 'parent').length,
      children: members.filter(m => m.role === 'child').length,
      totalXP: members.reduce((sum, m) => sum + (m.stats?.xp || 0), 0),
      totalTickets: 0, // Removed tickets from stats
      totalAchievements: members.reduce((sum, m) => sum + (m.stats?.achievements_unlocked || 0), 0),
    };

    return stats;
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private convertDbFamilyToService(dbFamily: DbFamily & { members?: DbFamilyMember[] }): Family {
    return {
      id: dbFamily.id,
      name: dbFamily.name,
      settings: dbFamily.settings,
      members: dbFamily.members?.map(member => this.convertDbMemberToService(member)),
      createdAt: dbFamily.created_at,
      updatedAt: dbFamily.updated_at,
    };
  }

  private convertDbMemberToService(dbMember: DbFamilyMember): FamilyMember {
    return {
      id: dbMember.id,
      family_id: dbMember.family_id,
      name: dbMember.name,
      role: dbMember.role,
      avatar: dbMember.avatar,
      preferences: dbMember.preferences,
      stats: dbMember.stats,
      createdAt: dbMember.created_at,
      updatedAt: dbMember.updated_at,
    };
  }
}

// Export singleton instance
export const localFamilyService = new LocalFamilyService();

// Static wrapper methods for compatibility with familySlice
export class LocalFamilyServiceStatic {
  static async getFamily(familyId: string): Promise<Family> {
    return localFamilyService.getFamilyData(familyId);
  }

  static async createFamily(familyData: Omit<Family, 'id' | 'createdAt' | 'updatedAt'>): Promise<Family> {
    return localFamilyService.createFamily(familyData);
  }

  static async updateFamily(familyId: string, updates: Partial<Family>): Promise<Family> {
    return localFamilyService.updateFamilyData(familyId, updates);
  }

  static async getMembers(familyId: string): Promise<FamilyMember[]> {
    return localFamilyService.getFamilyMembers(familyId);
  }

  static async addMember(familyId: string, member: Omit<FamilyMember, 'id'>): Promise<FamilyMember> {
    return localFamilyService.addFamilyMember(familyId, member as Omit<FamilyMember, 'id' | 'createdAt' | 'updatedAt' | 'family_id'>);
  }

  static async updateMember(familyId: string, memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember> {
    return localFamilyService.updateFamilyMember(memberId, updates);
  }

  static async removeMember(familyId: string, memberId: string): Promise<void> {
    return localFamilyService.removeFamilyMember(memberId);
  }

  static async updateFamilySettings(familyId: string, settings: Partial<FamilySettings>): Promise<Family> {
    return localFamilyService.updateFamilySettings(familyId, settings);
  }
}