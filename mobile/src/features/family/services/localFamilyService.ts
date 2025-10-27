import { FamilyRepository, FamilyMemberRepository } from '../../../services/storage/repositories/FamilyRepository';
import { Family, FamilyMember, UserPreferences, FamilySettings, UserStats } from '../types/family';
import { DatabaseResult } from '../../../types/database';

export class LocalFamilyService {
  private familyRepository: FamilyRepository;
  private memberRepository: FamilyMemberRepository;

  constructor() {
    this.familyRepository = new FamilyRepository();
    this.memberRepository = new FamilyMemberRepository();
  }

  // Family data operations
  async getFamilyData(familyId: string): Promise<Family> {
    const result = await this.familyRepository.getFamilyWithMembers(familyId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Family not found');
    }

    return result.data as Family;
  }

  async createFamily(familyData: Omit<Family, 'id' | 'createdAt' | 'updatedAt'>): Promise<Family> {
    const now = new Date().toISOString();
    const family = {
      ...familyData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };

    const result = await this.familyRepository.create(family);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create family');
    }

    return result.data;
  }

  async updateFamilyData(familyId: string, updates: Partial<Family>): Promise<Family> {
    const result = await this.familyRepository.update(familyId, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family');
    }

    return result.data;
  }

  async updateFamilySettings(familyId: string, settings: Partial<FamilySettings>): Promise<Family> {
    const result = await this.familyRepository.updateSettings(familyId, settings);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family settings');
    }

    return result.data;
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

    return result.data || [];
  }

  async getFamilyMember(memberId: string): Promise<FamilyMember> {
    const result = await this.memberRepository.findById(memberId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Family member not found');
    }

    return result.data;
  }

  async addFamilyMember(familyId: string, memberData: Omit<FamilyMember, 'id' | 'createdAt' | 'updatedAt' | 'family_id'>): Promise<FamilyMember> {
    const now = new Date().toISOString();
    const member = {
      ...memberData,
      id: this.generateId(),
      family_id: familyId,
      createdAt: now,
      updatedAt: now,
      stats: {
        level: 1,
        xp: 0,
        missions_completed: 0,
        achievements_unlocked: 0,
        streak_days: 0,
        last_active: now,
        ...memberData.stats,
      },
      preferences: {
        theme: 'system',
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
          fontSize: 'medium',
          highContrast: false,
          reduceMotion: false,
        },
        ...memberData.preferences,
      },
    };

    const result = await this.memberRepository.create(member);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to add family member');
    }

    return result.data;
  }

  async updateFamilyMember(memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember> {
    const result = await this.memberRepository.update(memberId, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update family member');
    }

    return result.data;
  }

  async updateMemberPreferences(memberId: string, preferences: Partial<UserPreferences>): Promise<FamilyMember> {
    const result = await this.memberRepository.updatePreferences(memberId, preferences);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update member preferences');
    }

    return result.data;
  }

  async updateMemberStats(memberId: string, stats: Partial<UserStats>): Promise<FamilyMember> {
    const result = await this.memberRepository.updateStats(memberId, stats);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update member stats');
    }

    return result.data;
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
    
    if (!result.success) {
      return null;
    }

    return result.data || null;
  }

  async findMemberByNameInFamily(familyId: string, name: string): Promise<FamilyMember | null> {
    const result = await this.memberRepository.findByNameInFamily(familyId, name);
    
    if (!result.success) {
      return null;
    }

    return result.data || null;
  }

  async getParents(familyId: string): Promise<FamilyMember[]> {
    const result = await this.memberRepository.getParents(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get parents');
    }

    return result.data || [];
  }

  async getChildren(familyId: string): Promise<FamilyMember[]> {
    const result = await this.memberRepository.getChildren(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get children');
    }

    return result.data || [];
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
}

// Export singleton instance
export const localFamilyService = new LocalFamilyService();