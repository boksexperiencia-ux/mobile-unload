/**
 * XP Events for meal-related actions
 * Each event defines how much XP is awarded for specific meal activities
 */
export const MEAL_XP_EVENTS = {
  RECIPE_CREATED: {
    id: 'meal_recipe_created',
    name: 'Recipe Created',
    xp: 50,
    description: 'Created a new recipe',
  },
  MEAL_PLANNED: {
    id: 'meal_planned',
    name: 'Meal Planned',
    xp: 30,
    description: 'Added a meal to the plan',
  },
  RECIPE_COOKED: {
    id: 'meal_recipe_cooked',
    name: 'Recipe Cooked',
    xp: 40,
    description: 'Cooked a recipe',
  },
  GROCERY_LIST_GENERATED: {
    id: 'meal_grocery_list_generated',
    name: 'Grocery List Generated',
    xp: 20,
    description: 'Generated shopping list from meal plan',
  },
  PANTRY_ITEM_ADDED: {
    id: 'meal_pantry_item_added',
    name: 'Pantry Item Added',
    xp: 10,
    description: 'Added item to pantry',
  },
  RECIPE_FAVORITED: {
    id: 'meal_recipe_favorited',
    name: 'Recipe Favorited',
    xp: 5,
    description: 'Favorited a recipe',
  },
  MEAL_SHARED: {
    id: 'meal_shared',
    name: 'Meal Shared',
    xp: 25,
    description: 'Shared a meal with family',
  },
  WEEKLY_PLAN_COMPLETED: {
    id: 'meal_weekly_plan_completed',
    name: 'Weekly Plan Completed',
    xp: 100,
    description: 'Completed all meals in a weekly plan',
  },
  RECIPE_REVIEWED: {
    id: 'meal_recipe_reviewed',
    name: 'Recipe Reviewed',
    xp: 15,
    description: 'Reviewed a recipe',
  },
  PANTRY_UPDATED: {
    id: 'meal_pantry_updated',
    name: 'Pantry Updated',
    xp: 10,
    description: 'Updated pantry inventory',
  },
} as const;

/**
 * Achievement Rarity Levels
 */
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

/**
 * Achievements for meal-related milestones
 */
export const MEAL_ACHIEVEMENTS = {
  FIRST_RECIPE: {
    id: 'achievement_first_recipe',
    name: 'First Recipe',
    description: 'Create your first recipe',
    icon: 'chef-hat',
    xpReward: 50,
    rarity: 'common' as AchievementRarity,
    category: 'cooking',
    condition: (stats: any) => stats.recipesCreated >= 1,
    progress: (stats: any) => Math.min(stats.recipesCreated, 1),
    total: 1,
  },
  WEEK_WARRIOR: {
    id: 'achievement_week_warrior',
    name: 'Week Warrior',
    description: 'Plan 7 consecutive days of meals',
    icon: 'calendar-week',
    xpReward: 150,
    rarity: 'rare' as AchievementRarity,
    category: 'planning',
    condition: (stats: any) => stats.consecutivePlanningDays >= 7,
    progress: (stats: any) => Math.min(stats.consecutivePlanningDays, 7),
    total: 7,
  },
  CHEF_APPRENTICE: {
    id: 'achievement_chef_apprentice',
    name: 'Chef Apprentice',
    description: 'Cook 10 meals',
    icon: 'chef-hat',
    xpReward: 100,
    rarity: 'common' as AchievementRarity,
    category: 'cooking',
    condition: (stats: any) => stats.mealsCooked >= 10,
    progress: (stats: any) => Math.min(stats.mealsCooked, 10),
    total: 10,
  },
  MASTER_CHEF: {
    id: 'achievement_master_chef',
    name: 'Master Chef',
    description: 'Cook 100 meals',
    icon: 'crown',
    xpReward: 500,
    rarity: 'legendary' as AchievementRarity,
    category: 'cooking',
    condition: (stats: any) => stats.mealsCooked >= 100,
    progress: (stats: any) => Math.min(stats.mealsCooked, 100),
    total: 100,
  },
  MEAL_PREP_PRO: {
    id: 'achievement_meal_prep_pro',
    name: 'Meal Prep Pro',
    description: 'Plan 4 weeks in advance',
    icon: 'calendar-month',
    xpReward: 200,
    rarity: 'epic' as AchievementRarity,
    category: 'planning',
    condition: (stats: any) => stats.advancePlanningDays >= 28,
    progress: (stats: any) => Math.min(stats.advancePlanningDays, 28),
    total: 28,
  },
  GROCERY_GURU: {
    id: 'achievement_grocery_guru',
    name: 'Grocery Guru',
    description: 'Complete 20 shopping lists',
    icon: 'shopping-cart',
    xpReward: 150,
    rarity: 'rare' as AchievementRarity,
    category: 'organization',
    condition: (stats: any) => stats.shoppingListsCompleted >= 20,
    progress: (stats: any) => Math.min(stats.shoppingListsCompleted, 20),
    total: 20,
  },
  PANTRY_MASTER: {
    id: 'achievement_pantry_master',
    name: 'Pantry Master',
    description: 'Maintain 50+ pantry items',
    icon: 'archive',
    xpReward: 100,
    rarity: 'rare' as AchievementRarity,
    category: 'organization',
    condition: (stats: any) => stats.pantryItemsCount >= 50,
    progress: (stats: any) => Math.min(stats.pantryItemsCount, 50),
    total: 50,
  },
  RECIPE_COLLECTOR: {
    id: 'achievement_recipe_collector',
    name: 'Recipe Collector',
    description: 'Save 25 favorite recipes',
    icon: 'book-heart',
    xpReward: 150,
    rarity: 'rare' as AchievementRarity,
    category: 'collecting',
    condition: (stats: any) => stats.favoriteRecipes >= 25,
    progress: (stats: any) => Math.min(stats.favoriteRecipes, 25),
    total: 25,
  },
  FAMILY_FAVORITE: {
    id: 'achievement_family_favorite',
    name: 'Family Favorite',
    description: 'Have 5 recipes rated 5 stars',
    icon: 'star',
    xpReward: 200,
    rarity: 'epic' as AchievementRarity,
    category: 'quality',
    condition: (stats: any) => stats.fiveStarRecipes >= 5,
    progress: (stats: any) => Math.min(stats.fiveStarRecipes, 5),
    total: 5,
  },
  INTERNATIONAL_CHEF: {
    id: 'achievement_international_chef',
    name: 'International Chef',
    description: 'Cook recipes from 10+ cuisines',
    icon: 'globe',
    xpReward: 250,
    rarity: 'epic' as AchievementRarity,
    category: 'variety',
    condition: (stats: any) => stats.uniqueCuisines >= 10,
    progress: (stats: any) => Math.min(stats.uniqueCuisines, 10),
    total: 10,
  },
  HEALTH_NUT: {
    id: 'achievement_health_nut',
    name: 'Health Nut',
    description: 'Complete 30 nutritionally balanced meals',
    icon: 'heart-pulse',
    xpReward: 200,
    rarity: 'epic' as AchievementRarity,
    category: 'health',
    condition: (stats: any) => stats.healthyMealsCompleted >= 30,
    progress: (stats: any) => Math.min(stats.healthyMealsCompleted, 30),
    total: 30,
  },
  ZERO_WASTE: {
    id: 'achievement_zero_waste',
    name: 'Zero Waste',
    description: 'Use all pantry items before expiration 5 times',
    icon: 'leaf',
    xpReward: 300,
    rarity: 'legendary' as AchievementRarity,
    category: 'efficiency',
    condition: (stats: any) => stats.zeroWasteWeeks >= 5,
    progress: (stats: any) => Math.min(stats.zeroWasteWeeks, 5),
    total: 5,
  },
} as const;

/**
 * Badges for meal-related accomplishments
 */
export const MEAL_BADGES = {
  BREAKFAST_CHAMPION: {
    id: 'badge_breakfast_champion',
    name: 'Breakfast Champion',
    description: 'Completed 30 breakfasts',
    icon: 'food-croissant',
  },
  DINNER_HERO: {
    id: 'badge_dinner_hero',
    name: 'Dinner Hero',
    description: 'Completed 50 dinners',
    icon: 'food-steak',
  },
  MEAL_PREP_PRO: {
    id: 'badge_meal_prep_pro',
    name: 'Meal Prep Pro',
    description: 'Planned 4 weeks in advance',
    icon: 'calendar-month',
  },
  LEFTOVER_GURU: {
    id: 'badge_leftover_guru',
    name: 'Leftover Guru',
    description: 'Used leftovers in 10 meals',
    icon: 'food-takeout-box',
  },
  INTERNATIONAL_CHEF: {
    id: 'badge_international_chef',
    name: 'International Chef',
    description: 'Cooked recipes from 5 different cuisines',
    icon: 'earth',
  },
} as const;

/**
 * Nutrition goals for gamification
 */
export const NUTRITION_THRESHOLDS = {
  HEALTHY_MEAL: {
    maxCalories: 600,
    minProtein: 15,
    maxSodium: 800,
    minFiber: 5,
  },
  BUDGET_MEAL: {
    maxCostPerServing: 5,
  },
} as const;

/**
 * Streak milestones for bonus rewards
 */
export const MEAL_STREAK_MILESTONES = [
  { days: 3, xpBonus: 25, name: '3-Day Streak', xpMultiplier: 1.2 },
  { days: 7, xpBonus: 75, name: 'Week Streak', xpMultiplier: 2.0 },
  { days: 14, xpBonus: 150, name: '2-Week Streak', xpMultiplier: 2.5 },
  { days: 30, xpBonus: 500, name: 'Month Streak', xpMultiplier: 3.0 },
  { days: 60, xpBonus: 1000, name: '2-Month Streak', xpMultiplier: 3.5 },
  { days: 90, xpBonus: 2000, name: '3-Month Streak', xpMultiplier: 4.0 },
  { days: 100, xpBonus: 3000, name: '100-Day Streak', xpMultiplier: 5.0 },
] as const;

/**
 * Streak Types
 */
export const STREAK_TYPES = {
  DAILY_PREP: {
    id: 'daily_prep_streak',
    name: 'Daily Prep Streak',
    description: 'Plan at least 1 meal per day',
    icon: 'calendar-today',
  },
  WEEKLY_COMPLETION: {
    id: 'weekly_completion_streak',
    name: 'Weekly Completion Streak',
    description: 'Complete all planned meals each week',
    icon: 'checkbox-marked-circle',
  },
  COOKING: {
    id: 'cooking_streak',
    name: 'Cooking Streak',
    description: 'Cook at least 1 meal per day',
    icon: 'chef-hat',
  },
  PANTRY_UPDATE: {
    id: 'pantry_update_streak',
    name: 'Pantry Update Streak',
    description: 'Update pantry weekly',
    icon: 'archive',
  },
  SHOPPING: {
    id: 'shopping_streak',
    name: 'Shopping Streak',
    description: 'Generate shopping list weekly',
    icon: 'cart',
  },
} as const;

/**
 * Competition Types
 */
export const COMPETITION_TYPES = {
  WEEKLY_COOKING: {
    id: 'weekly_cooking_challenge',
    name: 'Weekly Cooking Challenge',
    description: 'Who cooks the most meals this week?',
    icon: 'trophy',
    duration: 7, // days
    metric: 'mealsCooked',
    minParticipants: 2,
    maxParticipants: 10,
  },
  RECIPE_DISCOVERY: {
    id: 'recipe_discovery_race',
    name: 'Recipe Discovery Race',
    description: 'Who tries the most new recipes?',
    icon: 'compass',
    duration: 30, // days
    metric: 'newRecipesTried',
    minParticipants: 2,
    maxParticipants: 10,
  },
  HEALTHY_EATING: {
    id: 'healthy_eating_challenge',
    name: 'Healthy Eating Challenge',
    description: 'Most balanced meals in a month',
    icon: 'heart',
    duration: 30, // days
    metric: 'healthyMeals',
    minParticipants: 2,
    maxParticipants: 10,
  },
  MEAL_PREP_MARATHON: {
    id: 'meal_prep_marathon',
    name: 'Meal Prep Marathon',
    description: 'Plan most days in advance',
    icon: 'calendar-star',
    duration: 14, // days
    metric: 'advancePlanningDays',
    minParticipants: 2,
    maxParticipants: 10,
  },
} as const;

export type MealXPEventKey = keyof typeof MEAL_XP_EVENTS;
export type MealAchievementKey = keyof typeof MEAL_ACHIEVEMENTS;
export type MealBadgeKey = keyof typeof MEAL_BADGES;
export type StreakTypeKey = keyof typeof STREAK_TYPES;
export type CompetitionTypeKey = keyof typeof COMPETITION_TYPES;
