// Achievement domain types

import {
  BaseEntity,
  AuditableEntity,
  EntityId,
  AchievementCategory as AchievementCategoryType,
  Rarity,
} from './common';

export interface UnlockCondition {
  type:
    | 'MISSION_COUNT'
    | 'XP_THRESHOLD'
    | 'STREAK_DAYS'
    | 'COLLABORATION'
    | 'CUSTOM';
  value: number;
  metadata?: Record<string, any>;
}

export interface AchievementReward {
  xp: number;
  tickets: number;
  badge?: string;
  title?: string;
  description?: string;
}

export interface Achievement extends AuditableEntity {
  title: string;
  description: string;
  category: AchievementCategoryType;
  rarity: Rarity;
  unlockConditions: UnlockCondition[];
  rewards: AchievementReward;
  isActive: boolean;
  iconUrl?: string;
  badgeUrl?: string;
  prerequisites?: EntityId[]; // other achievements that must be unlocked first
  isSecret: boolean; // hidden until unlocked
  seasonalStart?: Date;
  seasonalEnd?: Date;
}

export interface MemberAchievement extends BaseEntity {
  achievementId: EntityId;
  memberId: EntityId;
  unlockedAt: Date;
  progress: AchievementProgress;
  notificationSent: boolean;
}

export interface AchievementProgress {
  current: number;
  required: number;
  percentage: number;
  milestones?: {
    value: number;
    reached: boolean;
    reachedAt?: Date;
  }[];
}

export interface AchievementStreak {
  id: EntityId;
  memberId: EntityId;
  type: 'DAILY_MISSION' | 'WEEKLY_GOAL' | 'LOGIN' | 'CUSTOM';
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date;
  isActive: boolean;
}

export interface AchievementCategory {
  id: EntityId;
  name: string;
  description: string;
  iconUrl?: string;
  color: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SeasonalEvent extends BaseEntity {
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  achievements: EntityId[];
  rewards: EntityId[];
  isActive: boolean;
  iconUrl?: string;
  bannerUrl?: string;
}