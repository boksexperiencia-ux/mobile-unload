// Family API contracts

export interface CreateFamilyRequest {
  name: string;
  description?: string;
  settings?: {
    allowChildrenToCreateMissions: boolean;
    requireParentApproval: boolean;
    maxMissionsPerChild: number;
    xpMultiplier: number;
  };
}

export interface UpdateFamilyRequest {
  name?: string;
  description?: string;
  settings?: {
    allowChildrenToCreateMissions?: boolean;
    requireParentApproval?: boolean;
    maxMissionsPerChild?: number;
    xpMultiplier?: number;
  };
}

export interface FamilyResponse {
  id: string;
  name: string;
  description?: string;
  settings: {
    allowChildrenToCreateMissions: boolean;
    requireParentApproval: boolean;
    maxMissionsPerChild: number;
    xpMultiplier: number;
  };
  members: MemberResponse[];
  createdAt: string;
  updatedAt: string;
  totalXP: number;
  level: number;
}

export interface AddMemberRequest {
  email: string;
  role: 'PARENT' | 'CHILD' | 'GUARDIAN';
  name: string;
  dateOfBirth?: string;
}

export interface UpdateMemberRequest {
  name?: string;
  role?: 'PARENT' | 'CHILD' | 'GUARDIAN';
  isActive?: boolean;
  settings?: {
    allowNotifications: boolean;
    theme: 'LIGHT' | 'DARK' | 'AUTO';
    language: string;
  };
}

export interface MemberResponse {
  id: string;
  familyId: string;
  email: string;
  name: string;
  role: 'PARENT' | 'CHILD' | 'GUARDIAN';
  isActive: boolean;
  xp: number;
  level: number;
  tickets: number;
  dateOfBirth?: string;
  joinedAt: string;
  lastActiveAt?: string;
  settings: {
    allowNotifications: boolean;
    theme: 'LIGHT' | 'DARK' | 'AUTO';
    language: string;
  };
  achievements: string[];
}

export interface AwardXPRequest {
  memberId: string;
  amount: number;
  reason: string;
  source: 'MISSION_COMPLETION' | 'BONUS' | 'ACHIEVEMENT' | 'MANUAL';
}

export interface FamilyStatsResponse {
  totalMembers: number;
  activeMembers: number;
  totalXP: number;
  totalMissionsCompleted: number;
  totalAchievementsUnlocked: number;
  leaderboard: {
    memberId: string;
    memberName: string;
    xp: number;
    level: number;
    rank: number;
  }[];
  recentActivity: {
    type:
      | 'MISSION_COMPLETED'
      | 'ACHIEVEMENT_UNLOCKED'
      | 'LEVEL_UP'
      | 'MEMBER_JOINED';
    memberId: string;
    memberName: string;
    description: string;
    timestamp: string;
  }[];
}

// Family API endpoints
export const FAMILY_ENDPOINTS = {
  CREATE: {
    method: 'POST' as const,
    path: '/api/families',
    description: 'Create a new family',
  },
  GET_BY_ID: {
    method: 'GET' as const,
    path: '/api/families/:id',
    description: 'Get family by ID',
  },
  UPDATE: {
    method: 'PUT' as const,
    path: '/api/families/:id',
    description: 'Update family',
  },
  DELETE: {
    method: 'DELETE' as const,
    path: '/api/families/:id',
    description: 'Delete family',
  },
  ADD_MEMBER: {
    method: 'POST' as const,
    path: '/api/families/:id/members',
    description: 'Add member to family',
  },
  UPDATE_MEMBER: {
    method: 'PUT' as const,
    path: '/api/families/:familyId/members/:memberId',
    description: 'Update family member',
  },
  REMOVE_MEMBER: {
    method: 'DELETE' as const,
    path: '/api/families/:familyId/members/:memberId',
    description: 'Remove family member',
  },
  AWARD_XP: {
    method: 'POST' as const,
    path: '/api/families/:familyId/members/:memberId/xp',
    description: 'Award XP to member',
  },
  GET_STATS: {
    method: 'GET' as const,
    path: '/api/families/:id/stats',
    description: 'Get family statistics',
  },
  GET_LEADERBOARD: {
    method: 'GET' as const,
    path: '/api/families/:id/leaderboard',
    description: 'Get family leaderboard',
  },
} as const;