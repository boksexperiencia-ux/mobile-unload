// Mission API contracts

export interface CreateMissionRequest {
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  reward: {
    xp: number;
    tickets: number;
    bonusMultiplier?: number;
  };
  assignedMembers: string[];
  dueDate?: string;
  recurring?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    endDate?: string;
  };
}

export interface UpdateMissionRequest {
  title?: string;
  description?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  reward?: {
    xp: number;
    tickets: number;
    bonusMultiplier?: number;
  };
  assignedMembers?: string[];
  dueDate?: string;
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface MissionResponse {
  id: string;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  reward: {
    xp: number;
    tickets: number;
    bonusMultiplier: number;
  };
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  assignedMembers: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  completedAt?: string;
  completedBy?: string;
  recurring?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    endDate?: string;
    nextDueDate?: string;
  };
}

export interface CompleteMissionRequest {
  memberId: string;
  completionNotes?: string;
  evidenceUrls?: string[];
}

export interface AssignMissionRequest {
  memberIds: string[];
}

export interface MissionFilters {
  status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  assignedTo?: string;
  createdBy?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
}

// Mission API endpoints
export const MISSION_ENDPOINTS = {
  CREATE: {
    method: 'POST' as const,
    path: '/api/missions',
    description: 'Create a new mission',
  },
  GET_ALL: {
    method: 'GET' as const,
    path: '/api/missions',
    description: 'Get all missions with filters',
  },
  GET_BY_ID: {
    method: 'GET' as const,
    path: '/api/missions/:id',
    description: 'Get mission by ID',
  },
  UPDATE: {
    method: 'PUT' as const,
    path: '/api/missions/:id',
    description: 'Update mission',
  },
  DELETE: {
    method: 'DELETE' as const,
    path: '/api/missions/:id',
    description: 'Delete mission',
  },
  COMPLETE: {
    method: 'POST' as const,
    path: '/api/missions/:id/complete',
    description: 'Complete mission',
  },
  ASSIGN: {
    method: 'POST' as const,
    path: '/api/missions/:id/assign',
    description: 'Assign mission to members',
  },
  GET_BY_FAMILY: {
    method: 'GET' as const,
    path: '/api/families/:familyId/missions',
    description: 'Get missions by family',
  },
} as const;