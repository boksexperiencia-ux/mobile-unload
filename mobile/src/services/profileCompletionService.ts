/**
 * Profile Completion Service
 *
 * Calculates profile completion percentage and tracks sections.
 * Awards XP for completing profile sections.
 */

import { User } from '@/features/auth/store/authSlice';

export interface ProfileSection {
  id: string;
  nameKey: string; // i18n key
  completed: boolean;
  xpReward: number;
  priority: number;
  callToAction: string; // i18n key
  weight: number; // percentage of total (must sum to 100)
  icon: string;
  checkComplete: (user: User) => boolean;
}

export interface ProfileCompletion {
  percentage: number;
  sections: {
    [key: string]: {
      completed: boolean;
      xpReward: number;
    };
  };
}

export interface ProfileAction {
  sectionId: string;
  nameKey: string;
  actionKey: string;
  icon: string;
  xpReward: number;
}

/**
 * Profile sections with their weights and completion criteria
 */
const PROFILE_SECTIONS: Omit<ProfileSection, 'completed'>[] = [
  {
    id: 'avatar',
    nameKey: 'profile:completion.setAvatar',
    weight: 25,
    xpReward: 50,
    priority: 1,
    callToAction: 'profile:completion.uploadAvatar',
    icon: 'person-circle-outline',
    checkComplete: (user: User) => !!user.avatar && user.avatar !== 'default',
  },
  {
    id: 'bio',
    nameKey: 'profile:completion.writeBio',
    weight: 15,
    xpReward: 30,
    priority: 2,
    callToAction: 'profile:completion.addBio',
    icon: 'create-outline',
    checkComplete: (user: User) => !!user.bio && user.bio.length >= 10,
  },
  {
    id: 'preferences',
    nameKey: 'profile:completion.setPreferences',
    weight: 20,
    xpReward: 20,
    priority: 3,
    callToAction: 'profile:completion.configurePreferences',
    icon: 'settings-outline',
    checkComplete: (user: User) =>
      !!user.preferences?.mode &&
      !!user.preferences?.theme &&
      !!user.preferences?.language,
  },
  {
    id: 'firstMission',
    nameKey: 'profile:completion.completeFirstMission',
    weight: 40,
    xpReward: 100,
    priority: 4,
    callToAction: 'profile:completion.startFirstMission',
    icon: 'trophy-outline',
    checkComplete: (user: User) => {
      // Check if user has completed at least one mission
      // This would typically check a missions completed count
      return false; // Default to false, will be updated by mission system
    },
  },
];

/**
 * Profile Completion Service class
 */
class ProfileCompletionService {
  /**
   * Calculate profile completion percentage and section status
   */
  calculateCompletion(user: User): ProfileCompletion {
    let totalPercentage = 0;
    const sections: ProfileCompletion['sections'] = {};

    PROFILE_SECTIONS.forEach((section) => {
      const completed = section.checkComplete(user);
      if (completed) {
        totalPercentage += section.weight;
      }
      sections[section.id] = {
        completed,
        xpReward: section.xpReward,
      };
    });

    return {
      percentage: totalPercentage,
      sections,
    };
  }

  /**
   * Get all profile sections with completion status
   */
  getSections(user: User): ProfileSection[] {
    return PROFILE_SECTIONS.map((section) => ({
      ...section,
      completed: section.checkComplete(user),
    }));
  }

  /**
   * Get incomplete sections sorted by priority
   */
  getIncompleteSections(user: User): ProfileSection[] {
    return this.getSections(user)
      .filter((section) => !section.completed)
      .sort((a, b) => a.priority - b.priority);
  }

  /**
   * Get completed sections
   */
  getCompletedSections(user: User): ProfileSection[] {
    return this.getSections(user).filter((section) => section.completed);
  }

  /**
   * Check if a specific section is complete
   */
  isSectionComplete(user: User, sectionId: string): boolean {
    const section = PROFILE_SECTIONS.find((s) => s.id === sectionId);
    if (!section) {
      console.warn(`[ProfileCompletion] Section not found: ${sectionId}`);
      return false;
    }
    return section.checkComplete(user);
  }

  /**
   * Get the next suggested action for profile completion
   */
  getNextAction(user: User): ProfileAction | null {
    const incompleteSections = this.getIncompleteSections(user);

    if (incompleteSections.length === 0) {
      return null; // Profile is 100% complete
    }

    const nextSection = incompleteSections[0]; // Highest priority
    return {
      sectionId: nextSection.id,
      nameKey: nextSection.nameKey,
      actionKey: nextSection.callToAction,
      icon: nextSection.icon,
      xpReward: nextSection.xpReward,
    };
  }

  /**
   * Calculate total XP available from incomplete sections
   */
  getPotentialXP(user: User): number {
    const incompleteSections = this.getIncompleteSections(user);
    return incompleteSections.reduce((total, section) => total + section.xpReward, 0);
  }

  /**
   * Calculate total XP earned from completed sections
   */
  getEarnedXP(user: User): number {
    const completedSections = this.getCompletedSections(user);
    return completedSections.reduce((total, section) => total + section.xpReward, 0);
  }

  /**
   * Get completion status for a user-friendly display
   */
  getCompletionStatus(user: User): {
    percentage: number;
    completedCount: number;
    totalCount: number;
    isComplete: boolean;
    nextAction: ProfileAction | null;
  } {
    const completion = this.calculateCompletion(user);
    const sections = this.getSections(user);
    const completedCount = sections.filter((s) => s.completed).length;
    const totalCount = sections.length;
    const isComplete = completion.percentage === 100;
    const nextAction = this.getNextAction(user);

    return {
      percentage: completion.percentage,
      completedCount,
      totalCount,
      isComplete,
      nextAction,
    };
  }

  /**
   * Award XP for completing a section (to be called by Redux action)
   * Returns the XP amount to award
   */
  getXPRewardForSection(sectionId: string): number {
    const section = PROFILE_SECTIONS.find((s) => s.id === sectionId);
    return section?.xpReward || 0;
  }

  /**
   * Check if profile completion milestone is reached
   */
  shouldShowCompletionCelebration(user: User): boolean {
    const completion = this.calculateCompletion(user);
    return completion.percentage === 100;
  }

  /**
   * Get profile completion grade
   */
  getCompletionGrade(user: User): 'excellent' | 'good' | 'fair' | 'incomplete' {
    const completion = this.calculateCompletion(user);
    if (completion.percentage === 100) return 'excellent';
    if (completion.percentage >= 75) return 'good';
    if (completion.percentage >= 50) return 'fair';
    return 'incomplete';
  }
}

// Export singleton instance
export const profileCompletionService = new ProfileCompletionService();

// Export class for testing
export { ProfileCompletionService };
