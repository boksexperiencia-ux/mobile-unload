import { useCallback } from 'react';
import { useToast } from 'native-base';
import { useAppDispatch, useAppSelector } from '@/store';
import { addXP, unlockAchievement, addBadge } from '@/features/gamification/store/gamificationSlice';
import {
  MEAL_XP_EVENTS,
  MEAL_ACHIEVEMENTS,
  MEAL_BADGES,
  MEAL_STREAK_MILESTONES,
  NUTRITION_THRESHOLDS,
  type MealXPEventKey,
  type MealAchievementKey,
  type MealBadgeKey,
} from '../constants/gamification';
import { Recipe, MealPlan } from '../types/meals';

interface MealStats {
  recipesCreated: number;
  totalRecipes: number;
  mealPlansCreated: number;
  mealCompletionStreak: number;
  pantryMaintenanceDays: number;
  healthyMealsPlanned: number;
  budgetStreakWeeks: number;
  shoppingListsCompleted: number;
}

/**
 * Custom hook for meal-related gamification features
 *
 * Handles:
 * - XP awarding for meal actions
 * - Achievement checking and unlocking
 * - Badge awarding
 * - Visual feedback (toasts)
 *
 * @example
 * const { awardXP, checkAchievements } = useMealGamification();
 *
 * // Award XP when user creates a recipe
 * awardXP('RECIPE_CREATED');
 *
 * // Check for new achievements
 * checkAchievements(mealStats);
 */
export const useMealGamification = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const currentUserId = useAppSelector((state) => state.auth?.user?.id || 'user-001');
  const userStats = useAppSelector((state) => state.gamification.userStats[currentUserId]);

  /**
   * Award XP for a meal-related event
   * Shows a toast notification with visual feedback
   */
  const awardXP = useCallback(
    (eventKey: MealXPEventKey, customAmount?: number) => {
      const event = MEAL_XP_EVENTS[eventKey];
      const xpAmount = customAmount || event.xp;

      dispatch(
        addXP({
          userId: currentUserId,
          xp: xpAmount,
          source: event.id,
        })
      );

      // Show visual feedback
      toast.show({
        title: `+${xpAmount} XP`,
        description: event.description,
        status: 'success',
        duration: 2000,
        placement: 'top',
        accessibilityLabel: `Earned ${xpAmount} experience points for ${event.description}`,
        accessibilityAnnouncement: `You earned ${xpAmount} experience points for ${event.description}`,
      });
    },
    [dispatch, currentUserId, toast]
  );

  /**
   * Award streak bonus XP based on consecutive days
   */
  const awardStreakBonus = useCallback(
    (streakDays: number) => {
      const milestone = MEAL_STREAK_MILESTONES.find((m) => m.days === streakDays);

      if (milestone) {
        dispatch(
          addXP({
            userId: currentUserId,
            xp: milestone.xpBonus,
            source: 'meal_streak_milestone',
          })
        );

        toast.show({
          title: `${milestone.name} Achieved!`,
          description: `Streak bonus: +${milestone.xpBonus} XP`,
          status: 'success',
          duration: 3000,
          placement: 'top',
          accessibilityLabel: `Achieved ${milestone.name}. Earned ${milestone.xpBonus} bonus experience points.`,
        });
      }
    },
    [dispatch, currentUserId, toast]
  );

  /**
   * Check if recipe qualifies for healthy meal bonus
   */
  const checkHealthyMeal = useCallback(
    (recipe: Recipe): boolean => {
      const { nutrition } = recipe;
      const threshold = NUTRITION_THRESHOLDS.HEALTHY_MEAL;

      return (
        nutrition.calories <= threshold.maxCalories &&
        nutrition.protein >= threshold.minProtein &&
        nutrition.sodium <= threshold.maxSodium &&
        nutrition.fiber >= threshold.minFiber
      );
    },
    []
  );

  /**
   * Check if meal plan is budget-conscious
   */
  const checkBudgetMeal = useCallback(
    (costPerServing: number): boolean => {
      return costPerServing <= NUTRITION_THRESHOLDS.BUDGET_MEAL.maxCostPerServing;
    },
    []
  );

  /**
   * Check and unlock achievements based on meal stats
   */
  const checkAchievements = useCallback(
    (stats: MealStats) => {
      Object.entries(MEAL_ACHIEVEMENTS).forEach(([key, achievement]) => {
        const achievementKey = key as MealAchievementKey;
        const isUnlocked = userStats?.achievements.includes(achievement.id);

        if (!isUnlocked && achievement.condition(stats)) {
          dispatch(
            unlockAchievement({
              userId: currentUserId,
              achievementId: achievement.id,
            })
          );

          // Award XP for achievement
          dispatch(
            addXP({
              userId: currentUserId,
              xp: achievement.xpReward,
              source: achievement.id,
            })
          );

          // Show achievement notification
          toast.show({
            title: `Achievement Unlocked!`,
            description: `${achievement.name}: ${achievement.description}`,
            status: 'success',
            duration: 4000,
            placement: 'top',
            accessibilityLabel: `Achievement unlocked: ${achievement.name}. ${achievement.description}. Earned ${achievement.xpReward} experience points.`,
          });
        }
      });
    },
    [dispatch, currentUserId, userStats, toast]
  );

  /**
   * Award a badge for specific accomplishments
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

        toast.show({
          title: `Badge Earned!`,
          description: `${badge.name}: ${badge.description}`,
          status: 'info',
          duration: 3000,
          placement: 'top',
          accessibilityLabel: `Badge earned: ${badge.name}. ${badge.description}`,
        });
      }
    },
    [dispatch, currentUserId, userStats, toast]
  );

  /**
   * Handle meal completion with XP and streak bonuses
   */
  const onMealCompleted = useCallback(
    (streakDays?: number) => {
      awardXP('RECIPE_COOKED');

      if (streakDays) {
        awardStreakBonus(streakDays);
      }
    },
    [awardXP, awardStreakBonus]
  );

  /**
   * Handle recipe creation with optional healthy/budget bonuses
   */
  const onRecipeCreated = useCallback(
    (recipe: Recipe, costPerServing?: number) => {
      awardXP('RECIPE_CREATED');

      // Bonus XP for healthy meals - award extra XP with custom amount
      if (checkHealthyMeal(recipe)) {
        awardXP('RECIPE_CREATED', 25); // Bonus 25 XP for healthy meals
      }

      // Bonus XP for budget-conscious meals
      if (costPerServing && checkBudgetMeal(costPerServing)) {
        awardXP('RECIPE_CREATED', 15); // Bonus 15 XP for budget meals
      }
    },
    [awardXP, checkHealthyMeal, checkBudgetMeal]
  );

  /**
   * Handle meal plan creation
   */
  const onMealPlanCreated = useCallback(() => {
    awardXP('MEAL_PLANNED');
  }, [awardXP]);

  /**
   * Handle weekly plan completion
   */
  const onWeeklyPlanCompleted = useCallback(() => {
    awardXP('WEEKLY_PLAN_COMPLETED');
  }, [awardXP]);

  /**
   * Handle shopping list generation
   */
  const onShoppingListGenerated = useCallback(() => {
    awardXP('GROCERY_LIST_GENERATED');
  }, [awardXP]);

  /**
   * Handle pantry item addition
   */
  const onPantryItemAdded = useCallback(() => {
    awardXP('PANTRY_ITEM_ADDED');
  }, [awardXP]);

  /**
   * Handle pantry update
   */
  const onPantryUpdated = useCallback(() => {
    awardXP('PANTRY_UPDATED');
  }, [awardXP]);

  /**
   * Handle recipe sharing
   */
  const onRecipeShared = useCallback(() => {
    awardXP('MEAL_SHARED');
  }, [awardXP]);

  return {
    // Core functions
    awardXP,
    awardStreakBonus,
    checkAchievements,
    awardBadge,

    // Utility functions
    checkHealthyMeal,
    checkBudgetMeal,

    // Event handlers
    onMealCompleted,
    onRecipeCreated,
    onMealPlanCreated,
    onWeeklyPlanCompleted,
    onShoppingListGenerated,
    onPantryItemAdded,
    onPantryUpdated,
    onRecipeShared,

    // Current user stats
    userStats,
  };
};
