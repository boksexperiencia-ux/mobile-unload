// Reward domain types

import {
  BaseEntity,
  AuditableEntity,
  EntityId,
  RewardCategory as RewardCategoryType,
  Rarity,
  PurchaseStatus,
} from './common';

export interface RewardCost {
  tickets: number;
  xp?: number;
}

export interface Reward extends AuditableEntity {
  title: string;
  description: string;
  category: RewardCategoryType;
  cost: RewardCost;
  rarity: Rarity;
  isActive: boolean;
  limitPerMember?: number;
  limitPerFamily?: number;
  expiresAt?: Date;
  imageUrl?: string;
  tags?: string[];
  ageRestriction?: {
    minAge: number;
    maxAge?: number;
  };
  parentApprovalRequired: boolean;
  availableQuantity?: number;
  redemptionInstructions?: string;
}

export interface RewardPurchase extends BaseEntity {
  rewardId: EntityId;
  memberId: EntityId;
  familyId: EntityId;
  quantity: number;
  totalCost: RewardCost;
  status: PurchaseStatus;
  purchasedAt: Date;
  approvedBy?: EntityId;
  approvedAt?: Date;
  redeemedAt?: Date;
  redemptionNotes?: string;
  expiresAt?: Date;
}

export interface RewardCategory {
  id: EntityId;
  name: string;
  description: string;
  iconUrl?: string;
  color: string;
  sortOrder: number;
  isActive: boolean;
  parentApprovalRequired: boolean;
}

export interface RewardTemplate extends BaseEntity {
  title: string;
  description: string;
  category: RewardCategoryType;
  suggestedCost: RewardCost;
  rarity: Rarity;
  tags: string[];
  isPublic: boolean;
  usageCount: number;
  createdBy: EntityId;
}

export interface MemberRewardHistory {
  memberId: EntityId;
  totalPurchases: number;
  totalSpent: RewardCost;
  favoriteCategory: RewardCategoryType;
  recentPurchases: RewardPurchase[];
  availableBalance: {
    tickets: number;
    xp: number;
  };
}

export interface RewardRedemption extends BaseEntity {
  purchaseId: EntityId;
  redeemedBy: EntityId;
  redemptionCode?: string;
  redemptionDate: Date;
  location?: string;
  notes?: string;
  rating?: number;
  feedback?: string;
}