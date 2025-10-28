export interface Mission {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  reward: {
    xp: number;
    tickets: number;
  };
  status: 'available' | 'in_progress' | 'completed' | 'expired';
  assignedTo: string[];
  createdBy: string;
  createdAt: string;
  dueDate?: string;
  progress: MissionProgress;
  isCollaborative: boolean;
  familyId: string;
}

export interface MissionProgress {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  completedBy: { [stepId: string]: string };
  startedAt?: string;
  completedAt?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  requirements: AchievementRequirement[];
  reward: {
    xp: number;
    tickets: number;
    badge?: string;
  };
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

export interface AchievementRequirement {
  type: 'missions_completed' | 'xp_earned' | 'streak_days' | 'category_mastery';
  target: number;
  category?: string;
}

export interface MissionState {
  missions: Mission[];
  achievements: Achievement[];
  categories: string[];
  filters: {
    difficulty: string[];
    category: string[];
    status: string[];
  };
  sortBy: 'created' | 'difficulty' | 'reward' | 'deadline';
  sortOrder: 'asc' | 'desc';
  isLoading: boolean;
  error: string | null;
}