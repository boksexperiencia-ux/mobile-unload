// Repository exports
export { BaseRepository } from './BaseRepository';
export { FamilyRepository, FamilyMemberRepository } from './FamilyRepository';
export { MissionRepository } from './MissionRepository';
export { CalendarRepository } from './CalendarRepository';
export { BudgetRepository } from './BudgetRepository';

// Import classes for lazy instantiation
import { FamilyRepository, FamilyMemberRepository } from './FamilyRepository';
import { MissionRepository } from './MissionRepository';
import { CalendarRepository } from './CalendarRepository';
import { BudgetRepository } from './BudgetRepository';

// Repository instances (initialized on demand)
let _repositoriesInitialized = false;
let _familyRepository: any = null;
let _familyMemberRepository: any = null;
let _missionRepository: any = null;
let _calendarRepository: any = null;
let _budgetRepository: any = null;

function initializeRepositories() {
  if (_repositoriesInitialized) return;
  
  _familyRepository = new FamilyRepository();
  _familyMemberRepository = new FamilyMemberRepository();
  _missionRepository = new MissionRepository();
  _calendarRepository = new CalendarRepository();
  _budgetRepository = new BudgetRepository();
  
  _repositoriesInitialized = true;
}

export const familyRepository = {
  get instance() {
    initializeRepositories();
    return _familyRepository;
  }
};

export const familyMemberRepository = {
  get instance() {
    initializeRepositories();
    return _familyMemberRepository;
  }
};

export const missionRepository = {
  get instance() {
    initializeRepositories();
    return _missionRepository;
  }
};

export const calendarRepository = {
  get instance() {
    initializeRepositories();
    return _calendarRepository;
  }
};

export const budgetRepository = {
  get instance() {
    initializeRepositories();
    return _budgetRepository;
  }
};

// Repository factory for dependency injection
export class RepositoryFactory {
  private static repositories: Map<string, any> = new Map();

  static getRepository<T>(repositoryClass: new () => T): T {
    const className = repositoryClass.name;
    
    if (!this.repositories.has(className)) {
      this.repositories.set(className, new repositoryClass());
    }
    
    return this.repositories.get(className);
  }

  static clearCache(): void {
    this.repositories.clear();
  }
}

// Repository manager for coordinated operations
export class RepositoryManager {
  private get familyRepo() { return familyRepository.instance; }
  private get memberRepo() { return familyMemberRepository.instance; }
  private get missionRepo() { return missionRepository.instance; }
  private get calendarRepo() { return calendarRepository.instance; }
  private get budgetRepo() { return budgetRepository.instance; }

  /**
   * Create a new family with initial setup
   */
  async createFamilyWithMember(
    familyData: any,
    memberData: any
  ) {
    try {
      // Create family first
      const familyResult = await this.familyRepo.create(familyData);
      if (!familyResult.success || !familyResult.data) {
        return {
          success: false,
          error: 'Failed to create family',
        };
      }

      // Create initial family member
      const memberWithFamilyId = {
        ...memberData,
        family_id: familyResult.data.id,
      };

      const memberResult = await this.memberRepo.create(memberWithFamilyId);
      if (!memberResult.success) {
        // Rollback family creation if member creation fails
        await this.familyRepo.delete(familyResult.data.id);
        return {
          success: false,
          error: 'Failed to create initial family member',
        };
      }

      return {
        success: true,
        data: {
          family: familyResult.data,
          member: memberResult.data,
        },
      };
    } catch (error) {
      console.error('Error creating family with member:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Delete family and all related data
   */
  async deleteFamilyCompletely(familyId: string) {
    try {
      // Delete in reverse dependency order
      // Note: Foreign key constraints with CASCADE should handle this automatically,
      // but we'll be explicit for safety

      // Delete budget items
      const budgetItems = await this.budgetRepo.findByFamilyId(familyId);
      if (budgetItems.success && budgetItems.data) {
        for (const item of budgetItems.data) {
          await this.budgetRepo.delete(item.id);
        }
      }

      // Delete calendar events
      const events = await this.calendarRepo.findByFamilyId(familyId);
      if (events.success && events.data) {
        for (const event of events.data) {
          await this.calendarRepo.delete(event.id);
        }
      }

      // Delete missions
      const missions = await this.missionRepo.findByFamilyId(familyId);
      if (missions.success && missions.data) {
        for (const mission of missions.data) {
          await this.missionRepo.delete(mission.id);
        }
      }

      // Delete family members
      const members = await this.memberRepo.findByFamilyId(familyId);
      if (members.success && members.data) {
        for (const member of members.data) {
          await this.memberRepo.delete(member.id);
        }
      }

      // Finally delete the family
      const result = await this.familyRepo.delete(familyId);

      return {
        success: result.success,
        error: result.error,
      };
    } catch (error) {
      console.error('Error deleting family completely:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get comprehensive family data
   */
  async getFamilyOverview(familyId: string) {
    try {
      const [
        familyResult,
        membersResult,
        missionsResult,
        eventsResult,
        budgetResult,
      ] = await Promise.all([
        this.familyRepo.findById(familyId),
        this.memberRepo.findByFamilyId(familyId),
        this.missionRepo.getStatistics(familyId),
        this.calendarRepo.getStatistics(familyId),
        this.budgetRepo.getCurrentMonth(familyId),
      ]);

      if (!familyResult.success || !familyResult.data) {
        return {
          success: false,
          error: 'Family not found',
        };
      }

      return {
        success: true,
        data: {
          family: familyResult.data,
          members: membersResult.success ? membersResult.data || [] : [],
          missionStats: missionsResult.success ? missionsResult.data : null,
          calendarStats: eventsResult.success ? eventsResult.data : null,
          budgetItems: budgetResult.success ? budgetResult.data || [] : [],
        },
      };
    } catch (error) {
      console.error('Error getting family overview:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get all repositories for advanced operations
   */
  getRepositories() {
    return {
      family: this.familyRepo,
      member: this.memberRepo,
      mission: this.missionRepo,
      calendar: this.calendarRepo,
      budget: this.budgetRepo,
    };
  }
}

// Export singleton instance
export const repositoryManager = new RepositoryManager();