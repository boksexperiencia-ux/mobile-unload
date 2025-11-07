/**
 * Avatar Evolution Service
 *
 * Tracks user achievements and milestones to unlock avatar accessories,
 * upgrades, and evolution stages. Integrates with gamification system
 * to create a progressive, rewarding avatar customization experience.
 *
 * Features:
 * - Evolution level tracking (Basic → Advanced → Expert → Master → Legendary)
 * - Automatic accessory unlocks based on achievements
 * - Milestone celebrations
 * - Integration with Redux gamification slice
 * - Persistent evolution state
 */

import type {
  AvatarAccessory,
  AvatarEvolution,
  AccessoryInventory,
  UnlockCondition,
} from '@/types/avatar';
import type { UserStats } from '@/features/gamification/store/gamificationSlice';

export interface EvolutionMilestone {
  id: string;
  name: string;
  description: string;
  level: number;
  unlocksAccessories: string[];
  unlocksFeatures: string[];
  badge?: string;
  celebrationMessage: string;
}

export interface EvolutionState {
  userId: string;
  currentStage: number; // 0-4 (Basic, Advanced, Expert, Master, Legendary)
  currentLevel: number;
  xpToNextEvolution: number;
  unlockedAccessories: string[];
  unlockedEvolutions: string[];
  totalMilestones: number;
  lastEvolutionDate?: string;
  evolutionHistory: {
    stage: number;
    unlockedAt: string;
    accessories: string[];
  }[];
}

export interface AccessoryUnlockResult {
  unlocked: boolean;
  accessory?: AvatarAccessory;
  reason?: string;
  celebration?: {
    title: string;
    message: string;
    showConfetti: boolean;
  };
}

/**
 * Avatar Evolution Service
 */
class AvatarEvolutionService {
  private static instance: AvatarEvolutionService;

  private constructor() {}

  static getInstance(): AvatarEvolutionService {
    if (!AvatarEvolutionService.instance) {
      AvatarEvolutionService.instance = new AvatarEvolutionService();
    }
    return AvatarEvolutionService.instance;
  }

  /**
   * Evolution stages configuration
   */
  private readonly evolutionStages: AvatarEvolution[] = [
    {
      id: 'basic',
      name: 'Basic',
      description: 'Just getting started',
      levelRequired: 1,
      theme: 'basic',
      styleModifiers: ['simple', 'clean'],
      effects: [],
    },
    {
      id: 'advanced',
      name: 'Advanced',
      description: 'Making progress',
      levelRequired: 5,
      theme: 'advanced',
      styleModifiers: ['colorful', 'dynamic'],
      effects: ['glow'],
    },
    {
      id: 'expert',
      name: 'Expert',
      description: 'Highly skilled',
      levelRequired: 10,
      theme: 'expert',
      styleModifiers: ['vibrant', 'detailed'],
      effects: ['glow', 'particles'],
    },
    {
      id: 'master',
      name: 'Master',
      description: 'True mastery achieved',
      levelRequired: 20,
      theme: 'master',
      styleModifiers: ['epic', 'radiant'],
      effects: ['glow', 'particles', 'aura'],
    },
    {
      id: 'legendary',
      name: 'Legendary',
      description: 'Legendary status',
      levelRequired: 50,
      theme: 'legendary',
      styleModifiers: ['legendary', 'divine'],
      effects: ['glow', 'particles', 'aura', 'sparkle'],
    },
  ];

  /**
   * Milestone definitions
   */
  private readonly milestones: EvolutionMilestone[] = [
    {
      id: 'first_avatar',
      name: 'First Avatar',
      description: 'Set your first avatar',
      level: 1,
      unlocksAccessories: ['common_hat_1', 'common_glasses_1'],
      unlocksFeatures: ['avatar_history'],
      celebrationMessage: 'Welcome to NestQuest! Here are some starter accessories.',
    },
    {
      id: 'level_5',
      name: 'Rising Star',
      description: 'Reach Level 5',
      level: 5,
      unlocksAccessories: ['rare_hat_1', 'rare_background_1'],
      unlocksFeatures: ['advanced_customization'],
      badge: 'rising_star',
      celebrationMessage: 'Advanced customization unlocked!',
    },
    {
      id: 'level_10',
      name: 'Expert Achiever',
      description: 'Reach Level 10',
      level: 10,
      unlocksAccessories: ['epic_effect_1', 'epic_frame_1', 'epic_clothing_1'],
      unlocksFeatures: ['ai_avatar_generation'],
      badge: 'expert_achiever',
      celebrationMessage: 'AI Avatar Generator unlocked!',
    },
    {
      id: 'streak_7',
      name: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      level: 0,
      unlocksAccessories: ['rare_badge_streak_7'],
      unlocksFeatures: ['streak_bonus'],
      celebrationMessage: 'Keep that streak going!',
    },
    {
      id: 'streak_30',
      name: 'Month Master',
      description: 'Maintain a 30-day streak',
      level: 0,
      unlocksAccessories: ['epic_badge_streak_30', 'epic_effect_flame'],
      unlocksFeatures: ['streak_protection'],
      celebrationMessage: 'Amazing dedication! Streak protection enabled.',
    },
    {
      id: 'profile_complete',
      name: 'Profile Perfectionist',
      description: 'Complete your profile 100%',
      level: 0,
      unlocksAccessories: ['epic_frame_complete'],
      unlocksFeatures: ['profile_showcase'],
      celebrationMessage: 'Your profile looks amazing!',
    },
    {
      id: 'level_20',
      name: 'Master of NestQuest',
      description: 'Reach Level 20',
      level: 20,
      unlocksAccessories: ['legendary_pet_1', 'legendary_aura_1'],
      unlocksFeatures: ['master_customization'],
      badge: 'master',
      celebrationMessage: 'You are a true master!',
    },
    {
      id: 'achievement_collector',
      name: 'Achievement Collector',
      description: 'Unlock 20 achievements',
      level: 0,
      unlocksAccessories: ['epic_badge_collector'],
      unlocksFeatures: ['achievement_showcase'],
      celebrationMessage: 'Your achievement collection is impressive!',
    },
  ];

  /**
   * Calculate current evolution stage based on level
   */
  getCurrentEvolutionStage(level: number): AvatarEvolution {
    const sorted = [...this.evolutionStages].sort((a, b) => b.levelRequired - a.levelRequired);
    return sorted.find((stage) => level >= stage.levelRequired) || this.evolutionStages[0];
  }

  /**
   * Get next evolution stage
   */
  getNextEvolutionStage(currentLevel: number): AvatarEvolution | null {
    const currentStage = this.getCurrentEvolutionStage(currentLevel);
    const currentIndex = this.evolutionStages.findIndex((s) => s.id === currentStage.id);

    if (currentIndex === -1 || currentIndex === this.evolutionStages.length - 1) {
      return null; // Already at max
    }

    return this.evolutionStages[currentIndex + 1];
  }

  /**
   * Calculate XP needed for next evolution
   */
  getXPToNextEvolution(currentLevel: number, currentXP: number): number {
    const nextStage = this.getNextEvolutionStage(currentLevel);
    if (!nextStage) return 0;

    // Calculate total XP needed for next evolution level
    const xpPerLevel = 100;
    const totalXPNeeded = nextStage.levelRequired * xpPerLevel;
    const currentTotalXP = currentLevel * xpPerLevel + currentXP;

    return Math.max(0, totalXPNeeded - currentTotalXP);
  }

  /**
   * Get evolution state for user
   */
  getEvolutionState(userStats: UserStats): EvolutionState {
    const currentStage = this.getCurrentEvolutionStage(userStats.level);
    const stageIndex = this.evolutionStages.findIndex((s) => s.id === currentStage.id);

    return {
      userId: userStats.userId,
      currentStage: stageIndex,
      currentLevel: userStats.level,
      xpToNextEvolution: this.getXPToNextEvolution(userStats.level, userStats.xp),
      unlockedAccessories: this.getUnlockedAccessoryIds(userStats),
      unlockedEvolutions: this.evolutionStages
        .filter((stage) => userStats.level >= stage.levelRequired)
        .map((stage) => stage.id),
      totalMilestones: this.getMilestonesCompleted(userStats),
      evolutionHistory: [],
    };
  }

  /**
   * Check if user meets unlock condition
   */
  checkUnlockCondition(condition: UnlockCondition, userStats: UserStats): boolean {
    switch (condition.type) {
      case 'level':
        return userStats.level >= condition.value;

      case 'achievement':
        return userStats.achievements.includes(condition.value);

      case 'streak':
        return userStats.streak >= condition.value;

      case 'profileCompletion':
        // TODO: Get profile completion from user data
        return false;

      case 'xpTotal':
        return userStats.totalXP >= condition.value;

      case 'missionCount':
        // TODO: Get mission count from missions slice
        return false;

      default:
        return false;
    }
  }

  /**
   * Get all unlocked accessory IDs for user
   */
  private getUnlockedAccessoryIds(userStats: UserStats): string[] {
    const unlocked: string[] = [];

    // Unlock based on milestones
    this.milestones.forEach((milestone) => {
      if (this.checkMilestoneCompleted(milestone, userStats)) {
        unlocked.push(...milestone.unlocksAccessories);
      }
    });

    return unlocked;
  }

  /**
   * Check if milestone is completed
   */
  checkMilestoneCompleted(milestone: EvolutionMilestone, userStats: UserStats): boolean {
    // Level-based milestones
    if (milestone.level > 0 && userStats.level < milestone.level) {
      return false;
    }

    // Special milestone conditions
    if (milestone.id.startsWith('streak_')) {
      const requiredStreak = parseInt(milestone.id.split('_')[1]);
      return userStats.streak >= requiredStreak;
    }

    if (milestone.id === 'achievement_collector') {
      return userStats.achievements.length >= 20;
    }

    if (milestone.id === 'profile_complete') {
      // TODO: Check profile completion percentage
      return false;
    }

    return true;
  }

  /**
   * Get milestones completed count
   */
  getMilestonesCompleted(userStats: UserStats): number {
    return this.milestones.filter((m) => this.checkMilestoneCompleted(m, userStats)).length;
  }

  /**
   * Get available milestones (not yet completed but close)
   */
  getAvailableMilestones(userStats: UserStats): EvolutionMilestone[] {
    return this.milestones.filter((milestone) => {
      if (this.checkMilestoneCompleted(milestone, userStats)) {
        return false; // Already completed
      }

      // Show if within 2 levels or 3 streak days
      if (milestone.level > 0) {
        return milestone.level - userStats.level <= 2;
      }

      if (milestone.id.startsWith('streak_')) {
        const requiredStreak = parseInt(milestone.id.split('_')[1]);
        return requiredStreak - userStats.streak <= 3;
      }

      return true;
    });
  }

  /**
   * Attempt to unlock accessory
   */
  async unlockAccessory(
    accessory: AvatarAccessory,
    userStats: UserStats
  ): Promise<AccessoryUnlockResult> {
    // Check if already unlocked
    if (accessory.isUnlocked) {
      return {
        unlocked: false,
        reason: 'Already unlocked',
      };
    }

    // Check unlock condition
    const conditionMet = this.checkUnlockCondition(accessory.unlockCondition, userStats);

    if (!conditionMet) {
      return {
        unlocked: false,
        reason: 'Requirements not met',
      };
    }

    // Unlock the accessory
    const unlockedAccessory: AvatarAccessory = {
      ...accessory,
      isUnlocked: true,
      unlockedAt: new Date().toISOString(),
    };

    // Determine celebration level
    const showConfetti = accessory.rarity === 'epic' || accessory.rarity === 'legendary';

    return {
      unlocked: true,
      accessory: unlockedAccessory,
      celebration: {
        title: `${accessory.rarity?.toUpperCase()} Unlocked!`,
        message: `You unlocked ${accessory.name}!`,
        showConfetti,
      },
    };
  }

  /**
   * Get mock accessories for demo
   * TODO: Replace with actual accessory data from backend
   */
  getMockAccessories(userLevel: number): AvatarAccessory[] {
    const baseUrl = 'https://api.dicebear.com/7.x';

    return [
      // Common accessories (Level 1)
      {
        id: 'common_hat_1',
        type: 'hat',
        name: 'Basic Cap',
        description: 'A simple cap for starters',
        assetUrl: `${baseUrl}/avataaars/svg?accessories=hat`,
        unlockCondition: { type: 'level', value: 1 },
        isUnlocked: userLevel >= 1,
        rarity: 'common',
      },
      {
        id: 'common_glasses_1',
        type: 'glasses',
        name: 'Classic Glasses',
        description: 'See clearly with style',
        assetUrl: `${baseUrl}/avataaars/svg?accessories=glasses`,
        unlockCondition: { type: 'level', value: 1 },
        isUnlocked: userLevel >= 1,
        rarity: 'common',
      },

      // Rare accessories (Level 5)
      {
        id: 'rare_hat_1',
        type: 'hat',
        name: 'Cool Beanie',
        description: 'Stay warm and stylish',
        assetUrl: `${baseUrl}/avataaars/svg?accessories=beanie`,
        unlockCondition: { type: 'level', value: 5 },
        isUnlocked: userLevel >= 5,
        rarity: 'rare',
      },
      {
        id: 'rare_background_1',
        type: 'background',
        name: 'Gradient Sky',
        description: 'Beautiful gradient background',
        assetUrl: `${baseUrl}/shapes/svg?seed=gradient`,
        unlockCondition: { type: 'level', value: 5 },
        isUnlocked: userLevel >= 5,
        rarity: 'rare',
      },

      // Epic accessories (Level 10)
      {
        id: 'epic_effect_1',
        type: 'effect',
        name: 'Sparkle Aura',
        description: 'Magical sparkle effect',
        assetUrl: `${baseUrl}/shapes/svg?seed=sparkle`,
        unlockCondition: { type: 'level', value: 10 },
        isUnlocked: userLevel >= 10,
        rarity: 'epic',
      },
      {
        id: 'epic_frame_1',
        type: 'frame',
        name: 'Golden Frame',
        description: 'Prestigious golden border',
        assetUrl: `${baseUrl}/shapes/svg?seed=gold`,
        unlockCondition: { type: 'level', value: 10 },
        isUnlocked: userLevel >= 10,
        rarity: 'epic',
      },

      // Streak-based accessories
      {
        id: 'rare_badge_streak_7',
        type: 'badge',
        name: '7-Day Streak',
        description: 'Earned by maintaining a week-long streak',
        assetUrl: `${baseUrl}/shapes/svg?seed=streak7`,
        unlockCondition: { type: 'streak', value: 7 },
        isUnlocked: false, // Calculated from actual streak
        rarity: 'rare',
      },
      {
        id: 'epic_badge_streak_30',
        type: 'badge',
        name: '30-Day Streak',
        description: 'Incredible dedication!',
        assetUrl: `${baseUrl}/shapes/svg?seed=streak30`,
        unlockCondition: { type: 'streak', value: 30 },
        isUnlocked: false,
        rarity: 'epic',
      },

      // Legendary accessories (Level 20+)
      {
        id: 'legendary_pet_1',
        type: 'pet',
        name: 'Phoenix Companion',
        description: 'A legendary phoenix by your side',
        assetUrl: `${baseUrl}/bottts/svg?seed=phoenix`,
        unlockCondition: { type: 'level', value: 20 },
        isUnlocked: userLevel >= 20,
        rarity: 'legendary',
      },
      {
        id: 'legendary_aura_1',
        type: 'effect',
        name: 'Divine Aura',
        description: 'Radiate with legendary power',
        assetUrl: `${baseUrl}/shapes/svg?seed=divine`,
        unlockCondition: { type: 'level', value: 20 },
        isUnlocked: userLevel >= 20,
        rarity: 'legendary',
      },
    ];
  }

  /**
   * Check for new unlocks after level up
   */
  checkNewUnlocks(previousLevel: number, newLevel: number, userStats: UserStats): {
    newAccessories: AvatarAccessory[];
    newMilestones: EvolutionMilestone[];
    evolutionStageUp: boolean;
  } {
    const newAccessories: AvatarAccessory[] = [];
    const newMilestones: EvolutionMilestone[] = [];

    // Check if evolution stage increased
    const previousStage = this.getCurrentEvolutionStage(previousLevel);
    const currentStage = this.getCurrentEvolutionStage(newLevel);
    const evolutionStageUp = previousStage.id !== currentStage.id;

    // Check milestones unlocked at this level
    this.milestones.forEach((milestone) => {
      if (milestone.level === newLevel) {
        newMilestones.push(milestone);
      }
    });

    // Get accessories unlocked by new milestones
    const allAccessories = this.getMockAccessories(newLevel);
    newMilestones.forEach((milestone) => {
      milestone.unlocksAccessories.forEach((accessoryId) => {
        const accessory = allAccessories.find((a) => a.id === accessoryId);
        if (accessory && !newAccessories.find((a) => a.id === accessory.id)) {
          newAccessories.push(accessory);
        }
      });
    });

    return {
      newAccessories,
      newMilestones,
      evolutionStageUp,
    };
  }

  /**
   * Get inventory for user
   */
  getAccessoryInventory(userStats: UserStats): AccessoryInventory {
    const accessories = this.getMockAccessories(userStats.level);
    const unlocked = accessories.filter((a) => a.isUnlocked);

    const countByRarity: Record<string, number> = {
      common: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    };

    unlocked.forEach((accessory) => {
      if (accessory.rarity) {
        countByRarity[accessory.rarity]++;
      }
    });

    return {
      userId: userStats.userId,
      accessories,
      equipped: {}, // TODO: Get from user preferences
      totalUnlocked: unlocked.length,
      countByRarity,
    };
  }

  /**
   * Get evolution progress percentage
   */
  getEvolutionProgress(userStats: UserStats): number {
    const currentStage = this.getCurrentEvolutionStage(userStats.level);
    const nextStage = this.getNextEvolutionStage(userStats.level);

    if (!nextStage) {
      return 100; // Max level
    }

    const levelRange = nextStage.levelRequired - currentStage.levelRequired;
    const currentProgress = userStats.level - currentStage.levelRequired;

    return Math.min(100, (currentProgress / levelRange) * 100);
  }
}

export const avatarEvolutionService = AvatarEvolutionService.getInstance();
export default avatarEvolutionService;
