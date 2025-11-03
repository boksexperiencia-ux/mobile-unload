import { Mission, Achievement, MissionProgress } from '../types';

export class MissionService {
  // Mission validation
  static validateMission(mission: Partial<Mission>): string[] {
    const errors: string[] = [];
    
    if (!mission.title?.trim()) {
      errors.push('Mission title is required');
    }
    
    if (!mission.description?.trim()) {
      errors.push('Mission description is required');
    }
    
    if (!mission.difficulty || !['easy', 'medium', 'hard'].includes(mission.difficulty)) {
      errors.push('Valid difficulty level is required');
    }
    
    if (!mission.category?.trim()) {
      errors.push('Mission category is required');
    }
    
    if (!mission.reward?.xp || mission.reward.xp < 0) {
      errors.push('Valid XP reward is required');
    }
    
    if (!mission.reward?.tickets || mission.reward.tickets < 0) {
      errors.push('Valid ticket reward is required');
    }
    
    return errors;
  }
  
  // Progress calculations
  static calculateProgress(progress: MissionProgress): number {
    return (progress.currentStep / progress.totalSteps) * 100;
  }
  
  static isCompleted(progress: MissionProgress): boolean {
    return progress.currentStep >= progress.totalSteps;
  }
  
  static canAdvanceStep(mission: Mission, userId: string): boolean {
    if (mission.status !== 'in_progress') return false;
    if (this.isCompleted(mission.progress)) return false;
    
    // For collaborative missions, check if user hasn't already completed current step
    if (mission.isCollaborative) {
      const currentStepId = `step_${mission.progress.currentStep + 1}`;
      return !mission.progress.completedBy[currentStepId]?.includes(userId);
    }
    
    return true;
  }
  
  // Reward calculations
  static calculateRewards(
    difficulty: 'easy' | 'medium' | 'hard',
    totalSteps: number,
    isCollaborative: boolean
  ): { xp: number; tickets: number } {
    const baseRewards = {
      easy: { xp: 25, tickets: 2 },
      medium: { xp: 50, tickets: 5 },
      hard: { xp: 100, tickets: 10 },
    };
    
    let { xp, tickets } = baseRewards[difficulty];
    
    // Step multiplier with diminishing returns
    const stepMultiplier = Math.min(totalSteps, 5) + (Math.max(totalSteps - 5, 0) * 0.5);
    xp = Math.round(xp * stepMultiplier);
    tickets = Math.round(tickets * stepMultiplier);
    
    // Collaborative bonus
    if (isCollaborative) {
      xp = Math.round(xp * 1.2);
      tickets = Math.round(tickets * 1.2);
    }
    
    return { xp, tickets };
  }
  
  // Mission filtering and sorting
  static filterMissions(
    missions: Mission[],
    filters: {
      difficulty: string[];
      category: string[];
      status: string[];
      search?: string;
    }
  ): Mission[] {
    return missions.filter(mission => {
      // Difficulty filter
      if (filters.difficulty.length > 0 && !filters.difficulty.includes(mission.difficulty)) {
        return false;
      }
      
      // Category filter
      if (filters.category.length > 0 && !filters.category.includes(mission.category)) {
        return false;
      }
      
      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(mission.status)) {
        return false;
      }
      
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const searchableText = `${mission.title} ${mission.description} ${mission.category}`.toLowerCase();
        if (!searchableText.includes(searchTerm)) {
          return false;
        }
      }
      
      return true;
    });
  }
  
  static sortMissions(
    missions: Mission[],
    sortBy: 'created' | 'difficulty' | 'reward' | 'deadline',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Mission[] {
    const sorted = [...missions].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'difficulty':
          const difficultyOrder: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
          comparison = (difficultyOrder[a.difficulty] || 0) - (difficultyOrder[b.difficulty] || 0);
          break;
        case 'reward':
          comparison = a.reward.xp - b.reward.xp;
          break;
        case 'deadline':
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  }
  
  // Achievement checking
  static checkAchievements(
    missions: Mission[],
    userId: string,
    currentAchievements: Achievement[]
  ): Achievement[] {
    const newAchievements: Achievement[] = [];
    
    // Count completed missions
    const completedMissions = missions.filter(m => 
      m.status === 'completed' && 
      (m.assignedTo.includes(userId) || m.progress.completedBy[userId])
    );
    
    // Check mission count achievements
    const missionCountAchievements = currentAchievements.filter(a =>
      a.requirements.some(r => r.type === 'missions_completed')
    );

    missionCountAchievements.forEach(achievement => {
      const requirement = achievement.requirements.find(r => r.type === 'missions_completed');
      if (requirement && completedMissions.length >= requirement.target && !achievement.unlockedAt) {
        newAchievements.push({
          ...achievement,
          unlockedAt: new Date().toISOString(),
        });
      }
    });
    
    return newAchievements;
  }
  
  // Time and date utilities
  static formatDueDate(dueDate: string): string {
    const date = new Date(dueDate);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays <= 7) return `Due in ${diffDays} days`;
    
    return date.toLocaleDateString();
  }
  
  static isOverdue(dueDate?: string): boolean {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  }
  
  // Mission status utilities
  static getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'available': return '#8B5CF6';
      case 'expired': return '#6B7280';
      default: return '#6B7280';
    }
  }
  
  static getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return '#8B5CF6';
    }
  }
}