import { UserStats, Streak, LeaderboardEntry } from '../store/gamificationSlice';

export class GamificationService {
  // XP and Level calculations
  static calculateLevel(totalXP: number): number {
    return Math.floor(totalXP / 100) + 1;
  }
  
  static getXPForLevel(level: number): number {
    return (level - 1) * 100;
  }
  
  static getXPNeededForNextLevel(totalXP: number): number {
    const currentLevel = this.calculateLevel(totalXP);
    const xpForNextLevel = this.getXPForLevel(currentLevel + 1);
    return xpForNextLevel - totalXP;
  }
  
  static getXPProgressInCurrentLevel(totalXP: number): { current: number; max: number; percentage: number } {
    const currentLevel = this.calculateLevel(totalXP);
    const xpForCurrentLevel = this.getXPForLevel(currentLevel);
    const xpInCurrentLevel = totalXP - xpForCurrentLevel;
    const percentage = (xpInCurrentLevel / 100) * 100;
    
    return {
      current: xpInCurrentLevel,
      max: 100,
      percentage,
    };
  }
  
  // Streak calculations
  static updateStreak(
    currentStreak: Streak,
    activityDate: string
  ): Streak {
    const lastActivity = new Date(currentStreak.lastActivityDate);
    const currentActivity = new Date(activityDate);
    const daysDiff = Math.floor((currentActivity.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    const newStreak = { ...currentStreak };
    
    if (daysDiff === 1) {
      // Consecutive day
      newStreak.currentStreak += 1;
      if (newStreak.currentStreak > newStreak.longestStreak) {
        newStreak.longestStreak = newStreak.currentStreak;
      }
    } else if (daysDiff > 1) {
      // Streak broken
      newStreak.currentStreak = 1;
    }
    // If daysDiff === 0, same day activity, no change to streak
    
    newStreak.lastActivityDate = activityDate;
    newStreak.bonusMultiplier = this.calculateStreakBonus(newStreak.currentStreak);
    
    return newStreak;
  }
  
  static calculateStreakBonus(streakDays: number): number {
    // 10% bonus per day, capped at 2x (100% bonus)
    return Math.min(1 + (streakDays * 0.1), 2.0);
  }
  
  static isStreakAtRisk(lastActivityDate: string): boolean {
    const lastActivity = new Date(lastActivityDate);
    const today = new Date();
    const daysSinceActivity = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysSinceActivity >= 1;
  }
  
  // Leaderboard calculations
  static calculateLeaderboard(userStats: { [userId: string]: UserStats }): LeaderboardEntry[] {
    const entries = Object.values(userStats).map(stats => ({
      userId: stats.userId,
      userName: 'User', // This would come from user data
      level: stats.level,
      xp: stats.xp,
      totalXP: stats.totalXP,
      rank: 0, // Will be calculated after sorting
      weeklyXP: 0, // Would need to be calculated from XP history
      monthlyXP: 0, // Would need to be calculated from XP history
    }));
    
    // Sort by total XP
    entries.sort((a, b) => b.totalXP - a.totalXP);
    
    // Assign ranks
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
    });
    
    return entries;
  }
  
  // Achievement checking
  static checkMissionAchievements(
    completedMissions: number,
    achievements: any[]
  ): string[] {
    const unlockedAchievements: string[] = [];
    
    achievements.forEach(achievement => {
      const missionRequirement = achievement.requirements.find(
        (req: any) => req.type === 'missions_completed'
      );
      
      if (missionRequirement && completedMissions >= missionRequirement.target) {
        unlockedAchievements.push(achievement.id);
      }
    });
    
    return unlockedAchievements;
  }
  
  static checkXPAchievements(
    totalXP: number,
    achievements: any[]
  ): string[] {
    const unlockedAchievements: string[] = [];
    
    achievements.forEach(achievement => {
      const xpRequirement = achievement.requirements.find(
        (req: any) => req.type === 'xp_earned'
      );
      
      if (xpRequirement && totalXP >= xpRequirement.target) {
        unlockedAchievements.push(achievement.id);
      }
    });
    
    return unlockedAchievements;
  }
  
  static checkStreakAchievements(
    currentStreak: number,
    longestStreak: number,
    achievements: any[]
  ): string[] {
    const unlockedAchievements: string[] = [];
    
    achievements.forEach(achievement => {
      const streakRequirement = achievement.requirements.find(
        (req: any) => req.type === 'streak_days'
      );
      
      if (streakRequirement) {
        const targetStreak = streakRequirement.target;
        if (currentStreak >= targetStreak || longestStreak >= targetStreak) {
          unlockedAchievements.push(achievement.id);
        }
      }
    });
    
    return unlockedAchievements;
  }
  
  // Reward calculations
  static calculateMissionReward(
    baseXP: number,
    baseTickets: number,
    difficulty: 'easy' | 'medium' | 'hard',
    isCollaborative: boolean,
    streakBonus: number = 1
  ): { xp: number; tickets: number } {
    let xp = baseXP;
    let tickets = baseTickets;
    
    // Apply streak bonus
    xp = Math.round(xp * streakBonus);
    tickets = Math.round(tickets * streakBonus);
    
    // Collaborative bonus (already applied in mission creation, but could be additional)
    if (isCollaborative) {
      xp = Math.round(xp * 1.1); // Small additional bonus
      tickets = Math.round(tickets * 1.1);
    }
    
    return { xp, tickets };
  }
  
  // Statistics and analytics
  static calculateUserStats(
    xpHistory: { date: string; xp: number; source: string }[],
    timeframe: 'week' | 'month' | 'year' = 'week'
  ): {
    totalXP: number;
    averageDaily: number;
    bestDay: number;
    activeDays: number;
  } {
    const now = new Date();
    const timeframeMs = {
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      year: 365 * 24 * 60 * 60 * 1000,
    };
    
    const cutoffDate = new Date(now.getTime() - timeframeMs[timeframe]);
    
    const recentHistory = xpHistory.filter(entry => 
      new Date(entry.date) >= cutoffDate
    );
    
    const totalXP = recentHistory.reduce((sum, entry) => sum + entry.xp, 0);
    
    // Group by day
    const dailyXP: { [date: string]: number } = {};
    recentHistory.forEach(entry => {
      const date = new Date(entry.date).toDateString();
      dailyXP[date] = (dailyXP[date] || 0) + entry.xp;
    });
    
    const dailyValues = Object.values(dailyXP);
    const activeDays = dailyValues.length;
    const averageDaily = activeDays > 0 ? totalXP / activeDays : 0;
    const bestDay = dailyValues.length > 0 ? Math.max(...dailyValues) : 0;
    
    return {
      totalXP,
      averageDaily: Math.round(averageDaily),
      bestDay,
      activeDays,
    };
  }
  
  // Utility functions
  static formatXP(xp: number): string {
    if (xp >= 1000000) {
      return `${(xp / 1000000).toFixed(1)}M`;
    } else if (xp >= 1000) {
      return `${(xp / 1000).toFixed(1)}K`;
    }
    return xp.toString();
  }
  
  static getNextLevelRewards(level: number): { xp: number; tickets: number; badge?: string } {
    const baseReward = { xp: 100, tickets: 10 };
    
    // Special rewards for milestone levels
    const milestoneRewards: { [level: number]: { xp: number; tickets: number; badge?: string } } = {
      5: { xp: 200, tickets: 25, badge: 'Novice' },
      10: { xp: 300, tickets: 50, badge: 'Apprentice' },
      25: { xp: 500, tickets: 100, badge: 'Expert' },
      50: { xp: 1000, tickets: 250, badge: 'Master' },
      100: { xp: 2000, tickets: 500, badge: 'Legend' },
    };
    
    return milestoneRewards[level] || baseReward;
  }
}