import { RewardResponse } from '../types/api/gamification';

// Define Reward interface to match what the StoreScreen expects
export interface Reward {
  id: string;
  title: string;
  name: string; // alias for title
  description: string;
  type: 'physical' | 'digital' | 'experience' | 'privilege';
  cost: number; // simplified cost (just tickets)
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    emoji?: string;
    [key: string]: any;
  };
}

// Mock data for development
const MOCK_REWARDS: Reward[] = [
  {
    id: 'reward_1',
    title: 'Extra Screen Time',
    name: 'Extra Screen Time',
    description: 'Get an extra 30 minutes of screen time for games and videos',
    type: 'privilege',
    cost: 50,
    rarity: 'common',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '📱',
    },
  },
  {
    id: 'reward_2',
    title: 'Choose Family Movie',
    name: 'Choose Family Movie',
    description: 'Pick the next family movie night selection',
    type: 'privilege',
    cost: 75,
    rarity: 'rare',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '🎬',
    },
  },
  {
    id: 'reward_3',
    title: 'New Video Game',
    name: 'New Video Game',
    description: 'Get a new video game of your choice (up to $30)',
    type: 'digital',
    cost: 200,
    rarity: 'epic',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '🎮',
    },
  },
  {
    id: 'reward_4',
    title: 'Theme Park Trip',
    name: 'Theme Park Trip',
    description: 'A fun day at the local theme park with the family',
    type: 'experience',
    cost: 500,
    rarity: 'legendary',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '🎢',
    },
  },
  {
    id: 'reward_5',
    title: 'LEGO Set',
    name: 'LEGO Set',
    description: 'A new LEGO set to build and enjoy',
    type: 'physical',
    cost: 150,
    rarity: 'rare',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '🧱',
    },
  },
  {
    id: 'reward_6',
    title: 'Stay Up Late',
    name: 'Stay Up Late',
    description: 'Stay up 1 hour past bedtime on a weekend',
    type: 'privilege',
    cost: 40,
    rarity: 'common',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    metadata: {
      emoji: '🌙',
    },
  },
];

export interface GetRewardsOptions {
  sortBy?: 'cost' | 'rarity' | 'name';
  sortOrder?: 'asc' | 'desc';
  type?: Reward['type'];
  maxCost?: number;
}

export interface PurchaseOptions {
  memberId: string;
  memberTickets: number;
  memberLevel: number;
}

export interface PurchaseResponse {
  success: boolean;
  data?: {
    purchase: {
      id: string;
      rewardId: string;
      memberId: string;
      cost: number;
      purchasedAt: string;
    };
    member: {
      remainingTickets: number;
    };
  };
  error?: string;
}

export const getAvailableRewards = async (
  memberId: string,
  memberTickets: number,
  memberLevel: number,
  options: GetRewardsOptions = {}
): Promise<{ rewards: Reward[] }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  let rewards = [...MOCK_REWARDS];

  // Filter by type if specified
  if (options.type) {
    rewards = rewards.filter(reward => reward.type === options.type);
  }

  // Filter by max cost if specified
  if (options.maxCost !== undefined) {
    rewards = rewards.filter(reward => reward.cost <= options.maxCost!);
  }

  // Sort rewards
  if (options.sortBy) {
    rewards.sort((a, b) => {
      let aValue: any = a[options.sortBy!];
      let bValue: any = b[options.sortBy!];

      if (options.sortBy === 'rarity') {
        const rarityOrder = { common: 1, rare: 2, epic: 3, legendary: 4 };
        aValue = rarityOrder[a.rarity];
        bValue = rarityOrder[b.rarity];
      }

      if (options.sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1;
      }
      return aValue > bValue ? 1 : -1;
    });
  }

  return { rewards };
};

export const purchaseReward = async (
  rewardId: string,
  options: PurchaseOptions
): Promise<PurchaseResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const reward = MOCK_REWARDS.find(r => r.id === rewardId);
  
  if (!reward) {
    return {
      success: false,
      error: 'Reward not found',
    };
  }

  if (options.memberTickets < reward.cost) {
    return {
      success: false,
      error: 'Insufficient tickets',
    };
  }

  // Simulate successful purchase
  return {
    success: true,
    data: {
      purchase: {
        id: `purchase_${Date.now()}`,
        rewardId: reward.id,
        memberId: options.memberId,
        cost: reward.cost,
        purchasedAt: new Date().toISOString(),
      },
      member: {
        remainingTickets: options.memberTickets - reward.cost,
      },
    },
  };
};

export const getRewardById = async (rewardId: string): Promise<{ reward?: Reward; error?: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const reward = MOCK_REWARDS.find(r => r.id === rewardId);
  
  if (!reward) {
    return { error: 'Reward not found' };
  }

  return { reward };
};