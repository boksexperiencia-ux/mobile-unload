/**
 * useProfileCompletion Hook
 *
 * Custom hook for accessing profile completion status and actions
 */

import { useMemo } from 'react';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';
import {
  profileCompletionService,
  ProfileSection,
  ProfileAction,
} from '@/services/profileCompletionService';

interface UseProfileCompletionReturn {
  // Completion data
  percentage: number;
  completedCount: number;
  totalCount: number;
  isComplete: boolean;

  // Sections
  sections: ProfileSection[];
  incompleteSections: ProfileSection[];
  completedSections: ProfileSection[];

  // Actions
  nextAction: ProfileAction | null;

  // XP
  potentialXP: number;
  earnedXP: number;

  // Utilities
  isSectionComplete: (sectionId: string) => boolean;
  getXPReward: (sectionId: string) => number;
  shouldShowCelebration: boolean;
  completionGrade: 'excellent' | 'good' | 'fair' | 'incomplete';
}

/**
 * Hook to access profile completion status
 */
export function useProfileCompletion(): UseProfileCompletionReturn {
  const user = useAppSelector(selectUser);

  // Memoize expensive calculations
  const completionData = useMemo(() => {
    if (!user) {
      return {
        percentage: 0,
        completedCount: 0,
        totalCount: 0,
        isComplete: false,
        sections: [],
        incompleteSections: [],
        completedSections: [],
        nextAction: null,
        potentialXP: 0,
        earnedXP: 0,
        shouldShowCelebration: false,
        completionGrade: 'incomplete' as const,
      };
    }

    const status = profileCompletionService.getCompletionStatus(user);
    const sections = profileCompletionService.getSections(user);
    const incompleteSections = profileCompletionService.getIncompleteSections(user);
    const completedSections = profileCompletionService.getCompletedSections(user);
    const potentialXP = profileCompletionService.getPotentialXP(user);
    const earnedXP = profileCompletionService.getEarnedXP(user);
    const shouldShowCelebration = profileCompletionService.shouldShowCompletionCelebration(user);
    const completionGrade = profileCompletionService.getCompletionGrade(user);

    return {
      percentage: status.percentage,
      completedCount: status.completedCount,
      totalCount: status.totalCount,
      isComplete: status.isComplete,
      sections,
      incompleteSections,
      completedSections,
      nextAction: status.nextAction,
      potentialXP,
      earnedXP,
      shouldShowCelebration,
      completionGrade,
    };
  }, [user]);

  // Utility functions
  const isSectionComplete = (sectionId: string): boolean => {
    if (!user) return false;
    return profileCompletionService.isSectionComplete(user, sectionId);
  };

  const getXPReward = (sectionId: string): number => {
    return profileCompletionService.getXPRewardForSection(sectionId);
  };

  return {
    ...completionData,
    isSectionComplete,
    getXPReward,
  };
}
