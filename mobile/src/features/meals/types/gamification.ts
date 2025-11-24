import { AchievementRarity, StreakTypeKey, CompetitionTypeKey } from '../constants/gamification';

/**
 * Meal Stats for Gamification
 * Tracks all metrics used for achievements, streaks, and competitions
 */
export interface MealStats {
  userId: string;
  familyId: string;

  // Recipe Stats
  recipesCreated: number;
  mealsCooked: number;
  favoriteRecipes: number;
  fiveStarRecipes: number;
  uniqueCuisines: number;

  // Planning Stats
  mealPlansCreated: number;
  consecutivePlanningDays: number;
  advancePlanningDays: number;
  weeklyPlansCompleted: number;

  // Shopping & Pantry Stats
  shoppingListsCompleted: number;
  pantryItemsCount: number;
  pantryMaintenanceDays: number;

  // Health & Efficiency Stats
  healthyMealsCompleted: number;
  zeroWasteWeeks: number;
  budgetStreakWeeks: number;

  // Engagement Stats
  recipesShared: number;
  recipesReviewed: number;

  // Streak Stats
  currentDailyStreak: number;
  longestDailyStreak: number;
  currentWeeklyStreak: number;
  longestWeeklyStreak: number;
  currentCookingStreak: number;
  longestCookingStreak: number;

  // Timestamps
  lastActivityDate: string;
  lastMealCookedDate: string;
  lastPlanningDate: string;

  // Computed Stats
  totalXPFromMeals: number;
  mealAchievementsUnlocked: number;

  updatedAt: string;
}

/**
 * Streak Tracking
 */
export interface MealStreak {
  id: string;
  userId: string;
  familyId: string;
  type: StreakTypeKey;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  streakStartDate: string;
  bonusMultiplier: number;
  freezesAvailable: number;
  freezesUsed: number;
  lastFreezeDate?: string;
  milestones: StreakMilestone[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StreakMilestone {
  days: number;
  achievedAt: string;
  xpAwarded: number;
}

/**
 * Family Competition
 */
export interface FamilyCompetition {
  id: string;
  familyId: string;
  type: CompetitionTypeKey;
  name: string;
  description: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';

  // Timing
  startDate: string;
  endDate: string;
  duration: number; // days

  // Participants
  participants: CompetitionParticipant[];
  createdBy: string;

  // Rules
  metric: string;
  minParticipants: number;
  maxParticipants: number;
  rules?: string;
  isPublic: boolean;

  // Rewards
  rewards: CompetitionReward[];

  // Leaderboard
  leaderboard: CompetitionLeaderboardEntry[];

  createdAt: string;
  updatedAt: string;
}

export interface CompetitionParticipant {
  userId: string;
  userName: string;
  avatar?: string;
  joinedAt: string;
  status: 'active' | 'inactive' | 'withdrawn';
}

export interface CompetitionReward {
  place: number; // 1st, 2nd, 3rd, etc.
  xp: number;
  tickets?: number;
  badge?: string;
  title?: string;
}

export interface CompetitionLeaderboardEntry {
  userId: string;
  userName: string;
  avatar?: string;
  rank: number;
  score: number;
  lastUpdated: string;
}

/**
 * Achievement Progress
 */
export interface AchievementProgress {
  achievementId: string;
  userId: string;
  progress: number;
  total: number;
  percentage: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  xpAwarded: number;
}

/**
 * XP Transaction
 */
export interface XPTransaction {
  id: string;
  userId: string;
  amount: number;
  source: string;
  description: string;
  multiplier: number;
  timestamp: string;
  metadata?: {
    achievementId?: string;
    streakDays?: number;
    competitionId?: string;
    [key: string]: any;
  };
}

/**
 * Meal Planning Statistics
 * For the progress dashboard
 */
export interface MealPlanningStatistics {
  userId: string;
  familyId: string;
  period: 'week' | 'month' | 'year';
  startDate: string;
  endDate: string;

  // Planning Metrics
  mealsPlannedCount: number;
  mealsCookedCount: number;
  completionRate: number; // percentage
  averageAdvancePlanningDays: number;
  uniqueRecipesCount: number;
  repeatedRecipesCount: number;

  // Nutrition Metrics
  balancedMealsPercentage: number;
  averageCaloriesPerDay: number;
  macroDistribution: {
    protein: number;
    carbs: number;
    fat: number;
  };
  homeCookingVsTakeoutRatio: number;

  // Efficiency Metrics
  shoppingListUsageRate: number;
  pantryWasteReduction: number;
  recipeSuccessRate: number;
  budgetAdherence: number;

  // Engagement Metrics
  xpEarned: number;
  achievementsUnlocked: number;
  currentStreak: number;
  longestStreak: number;

  // Trends
  comparedToPreviousPeriod: {
    mealsPlanned: number; // percentage change
    mealsCooked: number;
    completionRate: number;
    xpEarned: number;
  };

  // Charts Data
  mealsByDayOfWeek: { [day: string]: number };
  cuisineDistribution: { [cuisine: string]: number };
  mealTypeDistribution: { [type: string]: number };
  xpOverTime: { date: string; xp: number }[];

  insights: string[];
  personalBests: PersonalBest[];

  generatedAt: string;
}

export interface PersonalBest {
  metric: string;
  value: number;
  achievedAt: string;
  description: string;
}

/**
 * Leaderboard Entry (Family-wide)
 */
export interface MealLeaderboardEntry {
  userId: string;
  userName: string;
  avatar?: string;
  rank: number;

  // Scores
  totalXP: number;
  weeklyXP: number;
  monthlyXP: number;

  // Stats
  mealsCooked: number;
  mealPlansCreated: number;
  currentStreak: number;
  achievementsUnlocked: number;

  // Badges
  badges: string[];

  lastActivityDate: string;
}

/**
 * Notification Types for Gamification
 */
export interface GamificationNotification {
  type: 'xp_earned' | 'achievement_unlocked' | 'streak_milestone' | 'level_up' | 'competition_update';
  title: string;
  message: string;
  data?: any;
  timestamp: string;
}
