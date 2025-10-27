// Gamification API contracts

export interface CreateAchievementRequest {
  title: string;
  description: string;
  category: 'MISSION' | 'STREAK' | 'MILESTONE' | 'COLLABORATION' | 'SEASONAL';
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  unlockConditions: {
    type:
      | 'MISSION_COUNT'
      | 'XP_THRESHOLD'
      | 'STREAK_DAYS'
      | 'COLLABORATION'
      | 'CUSTOM';
    value: number;
    metadata?: Record<string, any>;
  }[];
  rewards: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  isActive: boolean;
}

export interface UpdateAchievementRequest {
  title?: string;
  description?: string;
  category?: 'MISSION' | 'STREAK' | 'MILESTONE' | 'COLLABORATION' | 'SEASONAL';
  rarity?: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  unlockConditions?: {
    type:
      | 'MISSION_COUNT'
      | 'XP_THRESHOLD'
      | 'STREAK_DAYS'
      | 'COLLABORATION'
      | 'CUSTOM';
    value: number;
    metadata?: Record<string, any>;
  }[];
  rewards?: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  isActive?: boolean;
}

export interface AchievementResponse {
  id: string;
  title: string;
  description: string;
  category: 'MISSION' | 'STREAK' | 'MILESTONE' | 'COLLABORATION' | 'SEASONAL';
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  unlockConditions: {
    type:
      | 'MISSION_COUNT'
      | 'XP_THRESHOLD'
      | 'STREAK_DAYS'
      | 'COLLABORATION'
      | 'CUSTOM';
    value: number;
    metadata?: Record<string, any>;
  }[];
  rewards: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRewardRequest {
  title: string;
  description: string;
  category: 'PRIVILEGE' | 'ITEM' | 'EXPERIENCE' | 'DIGITAL';
  cost: {
    tickets: number;
    xp?: number;
  };
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  isActive: boolean;
  limitPerMember?: number;
  expiresAt?: string;
}

export interface UpdateRewardRequest {
  title?: string;
  description?: string;
  category?: 'PRIVILEGE' | 'ITEM' | 'EXPERIENCE' | 'DIGITAL';
  cost?: {
    tickets: number;
    xp?: number;
  };
  rarity?: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  isActive?: boolean;
  limitPerMember?: number;
  expiresAt?: string;
}

export interface RewardResponse {
  id: string;
  title: string;
  description: string;
  category: 'PRIVILEGE' | 'ITEM' | 'EXPERIENCE' | 'DIGITAL';
  cost: {
    tickets: number;
    xp?: number;
  };
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  isActive: boolean;
  limitPerMember?: number;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseRewardRequest {
  memberId: string;
  quantity?: number;
}

export interface MemberAchievementResponse {
  achievementId: string;
  achievement: AchievementResponse;
  unlockedAt: string;
  progress: {
    current: number;
    required: number;
    percentage: number;
  };
}

export interface MemberRewardPurchaseResponse {
  id: string;
  rewardId: string;
  reward: RewardResponse;
  memberId: string;
  quantity: number;
  totalCost: {
    tickets: number;
    xp?: number;
  };
  purchasedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REDEEMED' | 'EXPIRED';
}

// Gamification API endpoints
export const GAMIFICATION_ENDPOINTS = {
  // Achievements
  CREATE_ACHIEVEMENT: {
    method: 'POST' as const,
    path: '/api/achievements',
    description: 'Create achievement',
  },
  GET_ACHIEVEMENTS: {
    method: 'GET' as const,
    path: '/api/achievements',
    description: 'Get all achievements',
  },
  GET_ACHIEVEMENT: {
    method: 'GET' as const,
    path: '/api/achievements/:id',
    description: 'Get achievement by ID',
  },
  UPDATE_ACHIEVEMENT: {
    method: 'PUT' as const,
    path: '/api/achievements/:id',
    description: 'Update achievement',
  },
  DELETE_ACHIEVEMENT: {
    method: 'DELETE' as const,
    path: '/api/achievements/:id',
    description: 'Delete achievement',
  },

  // Rewards
  CREATE_REWARD: {
    method: 'POST' as const,
    path: '/api/rewards',
    description: 'Create reward',
  },
  GET_REWARDS: {
    method: 'GET' as const,
    path: '/api/rewards',
    description: 'Get all rewards',
  },
  GET_REWARD: {
    method: 'GET' as const,
    path: '/api/rewards/:id',
    description: 'Get reward by ID',
  },
  UPDATE_REWARD: {
    method: 'PUT' as const,
    path: '/api/rewards/:id',
    description: 'Update reward',
  },
  DELETE_REWARD: {
    method: 'DELETE' as const,
    path: '/api/rewards/:id',
    description: 'Delete reward',
  },
  PURCHASE_REWARD: {
    method: 'POST' as const,
    path: '/api/rewards/:id/purchase',
    description: 'Purchase reward',
  },

  // Member progress
  GET_MEMBER_ACHIEVEMENTS: {
    method: 'GET' as const,
    path: '/api/members/:id/achievements',
    description: 'Get member achievements',
  },
  GET_MEMBER_PURCHASES: {
    method: 'GET' as const,
    path: '/api/members/:id/purchases',
    description: 'Get member reward purchases',
  },
  CHECK_ACHIEVEMENTS: {
    method: 'POST' as const,
    path: '/api/members/:id/check-achievements',
    description: 'Check and unlock achievements',
  },
} as const;