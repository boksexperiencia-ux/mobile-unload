import { useCallback, useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { addXP, unlockAchievement, addBadge } from '@/features/gamification/store/gamificationSlice';
import {
  incrementStat,
  addXPToMeals,
  unlockMealAchievement,
  incrementStreak,
  addStreakMilestone,
  updateStreakMultiplier,
  initializeUserStats,
  initializeStreak,
} from '../store/mealStatsSlice';
import {
  MEAL_XP_EVENTS,
  MEAL_ACHIEVEMENTS,
  MEAL_BADGES,
  MEAL_STREAK_MILESTONES,
  STREAK_TYPES,
  type MealXPEventKey,
  type MealAchievementKey,
  type MealBadgeKey,
  type StreakTypeKey,
} from '../constants/gamification';
import { Recipe } from '../types/meals';
import { MealStats } from '../types/gamification';

/**
 * Enhanced Meal Gamification Hook
 * Comprehensive gamification system for meal features
 *
 * Features:
 * - XP tracking with multipliers
 * - Achievement system
 * - Streak management
 * - Visual feedback
 * - Automatic persistence
 */
export const useEnhancedMealGamification = () => {
  const dispatch = useAppDispatch();
  const currentUserId = useAppSelector((state) => state.auth?.user?.id || 'user-001');
  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');
  const userStats = useAppSelector((state) => state.gamification.userStats[currentUserId]);
  const mealStats = useAppSelector((state) => state.mealStats.stats[currentUserId]);
  const streaks = useAppSelector((state) => state.mealStats.streaks[currentUserId] || {});

  const [xpNotification, setXPNotification] = useState<{
    visible: boolean;
    amount: number;
    description: string;
    multiplier: number;
  }>({
    visible: false,
    amount: 0,
    description: '',
    multiplier: 1,
  });

  const [achievementModal, setAchievementModal] = useState<{
    visible: boolean;
    achievement: any;
  }>({
    visible: false,
    achievement: null,
  });

  // Initialize user stats and streaks on mount
  useEffect(() => {
    if (!mealStats) {
      dispatch(initializeUserStats({ userId: currentUserId, familyId }));
    }

    // Initialize all streak types
    Object.keys(STREAK_TYPES).forEach((type) => {
      if (!streaks[type]) {
        dispatch(
          initializeStreak({
            userId: currentUserId,
            familyId,
            type: type as StreakTypeKey,
          })
        );
      }
    });
  }, [currentUserId, familyId]);

  /**
   * Calculate XP multiplier based on active streaks
   */
  const calculateXPMultiplier = useCallback((): number => {
    let maxMultiplier = 1;

    Object.values(streaks).forEach((streak) => {
      if (streak.isActive && streak.currentStreak > 0) {
        const milestone = MEAL_STREAK_MILESTONES.find(
          (m) => m.days <= streak.currentStreak
        );
        if (milestone && milestone.xpMultiplier > maxMultiplier) {
          maxMultiplier = milestone.xpMultiplier;
        }
      }
    });

    return maxMultiplier;
  }, [streaks]);

  /**
   * Award XP for a meal-related event
   */
  const awardXP = useCallback(
    (eventKey: MealXPEventKey, customAmount?: number, showNotification: boolean = true) => {
      const event = MEAL_XP_EVENTS[eventKey];
      const baseXP = customAmount || event.xp;
      const multiplier = calculateXPMultiplier();
      const finalXP = Math.floor(baseXP * multiplier);

      // Add XP to app-wide gamification
      dispatch(
        addXP({
          userId: currentUserId,
          xp: finalXP,
          source: event.id,
        })
      );

      // Add XP to meal-specific tracking
      dispatch(
        addXPToMeals({
          userId: currentUserId,
          xp: finalXP,
        })
      );

      // Show notification
      if (showNotification) {
        setXPNotification({
          visible: true,
          amount: baseXP,
          description: event.description,
          multiplier,
        });

        // Hide after delay
        setTimeout(() => {
          setXPNotification((prev) => ({ ...prev, visible: false }));
        }, 2500);
      }

      return finalXP;
    },
    [dispatch, currentUserId, calculateXPMultiplier]
  );

  /**
   * Update a streak
   */
  const updateStreak = useCallback(
    (type: StreakTypeKey) => {
      dispatch(
        incrementStreak({
          userId: currentUserId,
          type,
        })
      );

      const streak = streaks[type];
      if (streak) {
        // Check for milestone achievements
        const milestone = MEAL_STREAK_MILESTONES.find(
          (m) => m.days === streak.currentStreak + 1
        );

        if (milestone) {
          dispatch(
            addStreakMilestone({
              userId: currentUserId,
              type,
              days: milestone.days,
              xpAwarded: milestone.xpBonus,
            })
          );

          dispatch(
            updateStreakMultiplier({
              userId: currentUserId,
              type,
              multiplier: milestone.xpMultiplier,
            })
          );

          // Award bonus XP
          awardXP('MEAL_PLANNED', milestone.xpBonus, true);
        }
      }
    },
    [dispatch, currentUserId, streaks, awardXP]
  );

  /**
   * Check and unlock achievements
   */
  const checkAchievements = useCallback(
    (stats: MealStats) => {
      Object.entries(MEAL_ACHIEVEMENTS).forEach(([key, achievement]) => {
        const achievementKey = key as MealAchievementKey;
        const isUnlocked = userStats?.achievements.includes(achievement.id);

        if (!isUnlocked && achievement.condition(stats)) {
          // Unlock in app-wide gamification
          dispatch(
            unlockAchievement({
              userId: currentUserId,
              achievementId: achievement.id,
            })
          );

          // Unlock in meal-specific tracking
          dispatch(unlockMealAchievement({ userId: currentUserId }));

          // Award XP
          dispatch(
            addXP({
              userId: currentUserId,
              xp: achievement.xpReward,
              source: achievement.id,
            })
          );

          dispatch(
            addXPToMeals({
              userId: currentUserId,
              xp: achievement.xpReward,
            })
          );

          // Show modal
          setAchievementModal({
            visible: true,
            achievement,
          });
        }
      });
    },
    [dispatch, currentUserId, userStats]
  );

  /**
   * Award a badge
   */
  const awardBadge = useCallback(
    (badgeKey: MealBadgeKey) => {
      const badge = MEAL_BADGES[badgeKey];
      const hasBadge = userStats?.badges.includes(badge.id);

      if (!hasBadge) {
        dispatch(
          addBadge({
            userId: currentUserId,
            badgeId: badge.id,
          })
        );
      }
    },
    [dispatch, currentUserId, userStats]
  );

  /**
   * Handler: Recipe Created
   */
  const onRecipeCreated = useCallback(
    (recipe: Recipe) => {
      awardXP('RECIPE_CREATED');
      dispatch(incrementStat({ userId: currentUserId, stat: 'recipesCreated' }));

      // Check for achievements
      if (mealStats) {
        checkAchievements(mealStats);
      }
    },
    [awardXP, dispatch, currentUserId, mealStats, checkAchievements]
  );

  /**
   * Handler: Meal Planned
   */
  const onMealPlanned = useCallback(() => {
    awardXP('MEAL_PLANNED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'mealPlansCreated' }));
    updateStreak('DAILY_PREP');

    if (mealStats) {
      checkAchievements(mealStats);
    }
  }, [awardXP, dispatch, currentUserId, updateStreak, mealStats, checkAchievements]);

  /**
   * Handler: Recipe Cooked
   */
  const onRecipeCooked = useCallback(() => {
    awardXP('RECIPE_COOKED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'mealsCooked' }));
    updateStreak('COOKING');

    if (mealStats) {
      checkAchievements(mealStats);
    }
  }, [awardXP, dispatch, currentUserId, updateStreak, mealStats, checkAchievements]);

  /**
   * Handler: Grocery List Generated
   */
  const onGroceryListGenerated = useCallback(() => {
    awardXP('GROCERY_LIST_GENERATED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'shoppingListsCompleted' }));
    updateStreak('SHOPPING');

    if (mealStats) {
      checkAchievements(mealStats);
    }
  }, [awardXP, dispatch, currentUserId, updateStreak, mealStats, checkAchievements]);

  /**
   * Handler: Pantry Item Added
   */
  const onPantryItemAdded = useCallback(() => {
    awardXP('PANTRY_ITEM_ADDED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'pantryItemsCount' }));
    updateStreak('PANTRY_UPDATE');
  }, [awardXP, dispatch, currentUserId, updateStreak]);

  /**
   * Handler: Recipe Favorited
   */
  const onRecipeFavorited = useCallback(() => {
    awardXP('RECIPE_FAVORITED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'favoriteRecipes' }));

    if (mealStats) {
      checkAchievements(mealStats);
    }
  }, [awardXP, dispatch, currentUserId, mealStats, checkAchievements]);

  /**
   * Handler: Meal Shared
   */
  const onMealShared = useCallback(() => {
    awardXP('MEAL_SHARED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'recipesShared' }));
  }, [awardXP, dispatch, currentUserId]);

  /**
   * Handler: Weekly Plan Completed
   */
  const onWeeklyPlanCompleted = useCallback(() => {
    awardXP('WEEKLY_PLAN_COMPLETED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'weeklyPlansCompleted' }));
    updateStreak('WEEKLY_COMPLETION');

    if (mealStats) {
      checkAchievements(mealStats);
    }
  }, [awardXP, dispatch, currentUserId, updateStreak, mealStats, checkAchievements]);

  /**
   * Handler: Recipe Reviewed
   */
  const onRecipeReviewed = useCallback(() => {
    awardXP('RECIPE_REVIEWED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'recipesReviewed' }));
  }, [awardXP, dispatch, currentUserId]);

  /**
   * Handler: Pantry Updated
   */
  const onPantryUpdated = useCallback(() => {
    awardXP('PANTRY_UPDATED');
    dispatch(incrementStat({ userId: currentUserId, stat: 'pantryMaintenanceDays' }));
    updateStreak('PANTRY_UPDATE');
  }, [awardXP, dispatch, currentUserId, updateStreak]);

  /**
   * Get achievement progress
   */
  const getAchievementProgress = useCallback(
    (achievementKey: MealAchievementKey) => {
      if (!mealStats) {
        return { progress: 0, total: 0, percentage: 0 };
      }

      const achievement = MEAL_ACHIEVEMENTS[achievementKey];
      const progress = achievement.progress(mealStats);
      const total = achievement.total;
      const percentage = Math.min((progress / total) * 100, 100);

      return {
        progress,
        total,
        percentage,
        isUnlocked: userStats?.achievements.includes(achievement.id) || false,
      };
    },
    [mealStats, userStats]
  );

  /**
   * Get current streak info
   */
  const getStreakInfo = useCallback(
    (type: StreakTypeKey) => {
      const streak = streaks[type];
      if (!streak) {
        return {
          current: 0,
          longest: 0,
          multiplier: 1,
          isActive: false,
        };
      }

      return {
        current: streak.currentStreak,
        longest: streak.longestStreak,
        multiplier: streak.bonusMultiplier,
        isActive: streak.isActive,
        freezesAvailable: streak.freezesAvailable,
      };
    },
    [streaks]
  );

  return {
    // XP
    awardXP,
    xpNotification,

    // Achievements
    checkAchievements,
    getAchievementProgress,
    achievementModal,
    setAchievementModal,
    awardBadge,

    // Streaks
    updateStreak,
    getStreakInfo,

    // Event Handlers
    onRecipeCreated,
    onMealPlanned,
    onRecipeCooked,
    onGroceryListGenerated,
    onPantryItemAdded,
    onRecipeFavorited,
    onMealShared,
    onWeeklyPlanCompleted,
    onRecipeReviewed,
    onPantryUpdated,

    // Stats
    mealStats,
    streaks,
    userStats,
  };
};
