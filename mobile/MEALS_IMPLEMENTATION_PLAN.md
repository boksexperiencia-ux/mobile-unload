# Meals Feature - Complete Implementation Plan
*Generated with Claude Opus - Analysis Date: 2024-11-14*

## Executive Summary

**Current State:** 37% Complete
- ✅ Data Model: 90/100 (Excellent Redux architecture)
- ✅ Mock API: 100/100 (Full year of data)
- ⚠️ UI Components: 30/100 (Placeholder screens)
- ⚠️ UX/Gamification: 2/100 (No integration)

**Target State:** 100% Production-Ready
**Timeline:** 5.2 weeks (208 hours)
**Team Recommendation:** 2 developers (1 frontend + 1 UX specialist)

---

## 📋 Table of Contents
1. [Phase 1: Foundation (Week 1)](#phase-1-foundation)
2. [Phase 2: Core Features (Week 2)](#phase-2-core-features)
3. [Phase 3: Enhanced UX (Week 3)](#phase-3-enhanced-ux)
4. [Phase 4: Gamification (Week 4)](#phase-4-gamification)
5. [Phase 5: Production (Week 5)](#phase-5-production)
6. [JIRA Tickets](#jira-tickets)
7. [Success Metrics](#success-metrics)

---

# Phase 1: Foundation (Week 1)
**Duration:** 40 hours | **Priority:** P0 | **Risk:** Low

## Quick Wins to Establish Basic Functionality

### 1.1 Connect Route Placeholders to Screens
**Effort:** 8 hours | **Story Points:** 5

**Files to Modify:**
```
mobile/app/(drawer)/meal-planner.tsx
mobile/app/(drawer)/recipe-finder.tsx
mobile/app/(drawer)/grocery-list.tsx
```

**Implementation:**
```typescript
// Before (Placeholder):
export default function MealPlannerRoute() {
  return <Text>Meal Planner - Coming Soon</Text>;
}

// After (Connected):
import MealPlannerScreen from '@/features/meals/screens/MealPlannerScreen';

export default function MealPlannerRoute() {
  return <MealPlannerScreen />;
}
```

**Tasks:**
- [ ] Replace placeholder content with screen imports
- [ ] Connect Redux state via Provider
- [ ] Add navigation prop handling
- [ ] Implement loading states
- [ ] Add error boundaries

**Acceptance Criteria:**
- ✓ All routes display actual meal screens
- ✓ Redux state properly connected
- ✓ Navigation between screens functional
- ✓ Loading and error states visible

---

### 1.2 Create Pantry Management Route
**Effort:** 4 hours | **Story Points:** 2

**Files to Create:**
```
mobile/app/(drawer)/pantry.tsx
```

**Implementation:**
```typescript
import PantryManagementScreen from '@/features/meals/screens/PantryManagementScreen';
import { Stack } from 'expo-router';

export default function PantryRoute() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Pantry',
          headerShown: true
        }}
      />
      <PantryManagementScreen />
    </>
  );
}
```

**Tasks:**
- [ ] Create route file following drawer pattern
- [ ] Connect PantryManagementScreen
- [ ] Add to drawer navigation menu
- [ ] Configure navigation params

---

### 1.3 Basic Gamification Hooks
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/hooks/useMealGamification.ts
mobile/src/features/meals/constants/mealXPEvents.ts
mobile/src/features/meals/constants/mealAchievements.ts
```

**Implementation:**
```typescript
// useMealGamification.ts
import { useAppDispatch } from '@/store';
import { addXP } from '@/features/gamification/store/gamificationSlice';
import { MEAL_XP_EVENTS } from '../constants/mealXPEvents';

export const useMealGamification = () => {
  const dispatch = useAppDispatch();

  const awardMealXP = (eventType: keyof typeof MEAL_XP_EVENTS, userId: string) => {
    const xp = MEAL_XP_EVENTS[eventType];
    dispatch(addXP({
      userId,
      xp,
      source: `meal_${eventType}`
    }));
  };

  const onMealCompleted = (mealId: string, userId: string) => {
    awardMealXP('MEAL_PREPARED', userId);
    // Check for achievements
    // Update streaks
  };

  const onWeekPlanned = (userId: string) => {
    awardMealXP('WEEK_PLANNED', userId);
  };

  return {
    awardMealXP,
    onMealCompleted,
    onWeekPlanned
  };
};
```

```typescript
// mealXPEvents.ts
export const MEAL_XP_EVENTS = {
  MEAL_PLANNED: 10,
  MEAL_PREPARED: 25,
  RECIPE_TRIED: 30,
  WEEK_PLANNED: 50,
  GROCERY_COMPLETED: 20,
  PANTRY_ORGANIZED: 15,
  HEALTHY_MEAL: 35,
  FAMILY_MEAL: 40,
  BUDGET_MEAL: 30,
  NEW_RECIPE: 35,
} as const;
```

**Tasks:**
- [ ] Create gamification hook
- [ ] Define XP events constant
- [ ] Integrate with existing gamification system
- [ ] Add XP award logic to meal actions
- [ ] Create achievement checking logic

---

### 1.4 Navigation Flow & Deep Linking
**Effort:** 8 hours | **Story Points:** 5

**Files to Modify:**
```
mobile/src/utils/navigation.ts
mobile/src/config/routes.ts
```

**Implementation:**
```typescript
// Add to routes.ts
export const MEALS_ROUTES = {
  MEAL_PLANNER: '/meal-planner',
  RECIPE_FINDER: '/recipe-finder',
  RECIPE_DETAIL: '/recipe/[id]',
  GROCERY_LIST: '/grocery-list',
  PANTRY: '/pantry',
} as const;

// Navigation helpers
export const navigateToRecipe = (router: Router, recipeId: string) => {
  router.push({
    pathname: '/recipe/[id]',
    params: { id: recipeId }
  });
};
```

---

### 1.5 Empty States & Loading Components
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/components/EmptyStates.tsx
mobile/src/features/meals/components/LoadingStates.tsx
mobile/src/features/meals/components/MealsSkeleton.tsx
```

**Implementation:**
```typescript
// EmptyStates.tsx
import { Box, VStack, Text, Button } from 'native-base';

export const EmptyMealPlan = ({ onCreatePlan }: { onCreatePlan: () => void }) => {
  return (
    <VStack space={4} alignItems="center" py={12}>
      <Text fontSize="6xl">🍽️</Text>
      <Text fontSize="xl" fontWeight="bold">No Meal Plan Yet</Text>
      <Text color="gray.500" textAlign="center">
        Start planning delicious meals for your family
      </Text>
      <Button onPress={onCreatePlan} colorScheme="primary">
        Create Meal Plan
      </Button>
    </VStack>
  );
};

export const EmptyRecipes = () => { /* ... */ };
export const EmptyGroceryList = () => { /* ... */ };
export const EmptyPantry = () => { /* ... */ };
```

---

### 1.6 Mock Data Integration Verification
**Effort:** 4 hours | **Story Points:** 2

**Tasks:**
- [ ] Connect all screens to MealsApi
- [ ] Verify data flow from Redux
- [ ] Test all CRUD operations
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Test with year of mock data

---

## Phase 1 Summary
- **Total Hours:** 40
- **Total Story Points:** 24
- **Deliverables:**
  - 4 functional route connections
  - Basic gamification integration
  - Navigation system
  - Empty/loading states
  - Verified data flow

---

# Phase 2: Core Features (Week 2)
**Duration:** 48 hours | **Priority:** P0-P1 | **Risk:** Medium

## Complete Primary Meal Planning Workflows

### 2.1 Meal Planning Calendar View
**Effort:** 12 hours | **Story Points:** 8

**Files to Create:**
```
mobile/src/features/meals/components/MealCalendar.tsx
mobile/src/features/meals/components/MealDayView.tsx
mobile/src/features/meals/components/MealWeekView.tsx
mobile/src/features/meals/components/MealSlot.tsx
```

**Implementation:**
```typescript
// MealCalendar.tsx
import { Calendar } from 'react-native-calendars';
import { useMealPlans } from '../hooks/useMealPlans';

export const MealCalendar = () => {
  const { activeMealPlan, meals } = useMealPlans();

  const markedDates = meals.reduce((acc, meal) => {
    const dateKey = format(meal.date, 'yyyy-MM-dd');
    acc[dateKey] = {
      marked: true,
      dotColor: getMealTypeColor(meal.mealType),
    };
    return acc;
  }, {});

  return (
    <Calendar
      markedDates={markedDates}
      onDayPress={handleDayPress}
      theme={calendarTheme}
    />
  );
};
```

**Features:**
- Visual calendar with meal indicators
- Drag-and-drop meal assignment
- Quick meal swap functionality
- Nutritional summary per day
- Week/month view toggle

**Dependencies:**
- react-native-calendars
- react-native-gesture-handler (for drag-drop)

---

### 2.2 Recipe Discovery & Search
**Effort:** 10 hours | **Story Points:** 8

**Files to Create:**
```
mobile/src/features/meals/components/RecipeCard.tsx
mobile/src/features/meals/components/RecipeFilters.tsx
mobile/src/features/meals/components/RecipeSearchBar.tsx
mobile/src/features/meals/components/RecipeCategories.tsx
```

**Implementation:**
```typescript
// RecipeCard.tsx
export const RecipeCard = ({ recipe, onPress }: RecipeCardProps) => {
  const { toggleFavorite } = useRecipes();

  return (
    <Pressable onPress={() => onPress(recipe.id)}>
      <Box borderRadius="lg" overflow="hidden" shadow={2}>
        <Image
          source={{ uri: recipe.imageUrl }}
          alt={recipe.title}
          h={200}
        />
        <VStack p={4} space={2}>
          <HStack justifyContent="space-between">
            <Text fontSize="lg" fontWeight="bold">
              {recipe.title}
            </Text>
            <IconButton
              icon={<Icon as={MaterialIcons} name={recipe.isFavorite ? 'favorite' : 'favorite-border'} />}
              onPress={() => toggleFavorite(recipe.id)}
            />
          </HStack>

          <HStack space={2}>
            <Badge>{recipe.difficulty}</Badge>
            <Badge>{recipe.cuisine}</Badge>
          </HStack>

          <HStack space={4}>
            <Text fontSize="sm" color="gray.500">
              ⏱️ {recipe.prepTime + recipe.cookTime} min
            </Text>
            <Text fontSize="sm" color="gray.500">
              🔥 {recipe.nutrition.calories} cal
            </Text>
          </HStack>
        </VStack>
      </Box>
    </Pressable>
  );
};
```

**Features:**
- Advanced filtering UI
- Search with debouncing
- Recipe categories
- Favorite toggle
- Recipe ratings display
- Dietary badges

---

### 2.3 Smart Shopping List
**Effort:** 10 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/components/ShoppingListItem.tsx
mobile/src/features/meals/components/AisleGrouping.tsx
mobile/src/features/meals/components/ShoppingListHeader.tsx
mobile/src/features/meals/hooks/useShoppingList.ts
```

**Implementation:**
```typescript
// useShoppingList.ts
export const useShoppingList = (mealPlanId: string) => {
  const dispatch = useAppDispatch();
  const shoppingList = useAppSelector(state => selectShoppingList(state, mealPlanId));

  const generateFromMealPlan = async () => {
    dispatch(generateShoppingListThunk(mealPlanId));
  };

  const toggleItem = (itemId: string) => {
    dispatch(updateShoppingListItem({
      id: itemId,
      isPurchased: !item.isPurchased
    }));
  };

  const groupByAisle = () => {
    return shoppingList.reduce((acc, item) => {
      const aisle = AISLE_CATEGORIES[item.category] || 'Other';
      if (!acc[aisle]) acc[aisle] = [];
      acc[aisle].push(item);
      return acc;
    }, {});
  };

  return {
    shoppingList,
    generateFromMealPlan,
    toggleItem,
    groupByAisle
  };
};
```

**Features:**
- Auto-generation from meal plans
- Aisle-based grouping
- Quantity consolidation
- Check-off with animations
- Price tracking
- Share functionality

---

### 2.4 Pantry Inventory Management
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/components/PantryItem.tsx
mobile/src/features/meals/components/ExpirationAlerts.tsx
mobile/src/features/meals/components/AddPantryItemModal.tsx
mobile/src/features/meals/hooks/usePantry.ts
```

**Features:**
- Item tracking with quantities
- Expiration date monitoring
- Low stock alerts
- Barcode scanning placeholder
- Category organization
- Quick add from shopping list

---

### 2.5 Recipe Detail View
**Effort:** 8 hours | **Story Points:** 8

**Files to Create:**
```
mobile/src/features/meals/screens/RecipeDetailScreen.tsx
mobile/app/(drawer)/recipe/[id].tsx
mobile/src/features/meals/components/IngredientsList.tsx
mobile/src/features/meals/components/InstructionSteps.tsx
mobile/src/features/meals/components/NutritionFacts.tsx
```

**Implementation:**
```typescript
// RecipeDetailScreen.tsx
export const RecipeDetailScreen = ({ recipeId }: { recipeId: string }) => {
  const recipe = useAppSelector(state => selectRecipeById(state, recipeId));
  const { addToMealPlan } = useMealPlans();
  const { awardMealXP } = useMealGamification();

  const handleAddToMealPlan = () => {
    // Show date picker modal
    // Add recipe to selected date
    awardMealXP('MEAL_PLANNED', userId);
  };

  return (
    <ScrollView>
      <Image source={{ uri: recipe.imageUrl }} h={300} />

      <VStack p={4} space={4}>
        <Heading>{recipe.title}</Heading>
        <Text color="gray.600">{recipe.description}</Text>

        <HStack space={4}>
          <StatBox icon="⏱️" label="Prep" value={`${recipe.prepTime}m`} />
          <StatBox icon="🍳" label="Cook" value={`${recipe.cookTime}m`} />
          <StatBox icon="👥" label="Serves" value={recipe.servings} />
        </HStack>

        <Divider />

        <IngredientsList ingredients={recipe.ingredients} />

        <Divider />

        <InstructionSteps instructions={recipe.instructions} />

        <Divider />

        <NutritionFacts nutrition={recipe.nutrition} />

        <Button onPress={handleAddToMealPlan} size="lg">
          Add to Meal Plan
        </Button>
      </VStack>
    </ScrollView>
  );
};
```

---

## Phase 2 Summary
- **Total Hours:** 48
- **Total Story Points:** 34
- **Deliverables:**
  - Visual meal calendar
  - Recipe discovery system
  - Smart shopping list
  - Pantry management
  - Recipe detail views

---

# Phase 3: Enhanced UX (Week 3)
**Duration:** 40 hours | **Priority:** P1-P2 | **Risk:** Medium

## Mobile-First Interactions and Polish

### 3.1 Gesture-Based Interactions
**Effort:** 12 hours | **Story Points:** 8

**Gestures to Implement:**
1. **Swipe to Delete** - Meals, shopping items
2. **Drag to Reorder** - Shopping list, pantry items
3. **Pull to Refresh** - All list screens
4. **Long Press** - Quick actions menu
5. **Swipe Actions** - Left: Favorite, Right: Complete

**Implementation:**
```typescript
// Swipeable meal card
import { Swipeable } from 'react-native-gesture-handler';

export const SwipeableMealCard = ({ meal, onDelete, onComplete }: Props) => {
  const renderRightActions = () => (
    <Pressable onPress={() => onComplete(meal.id)} bg="green.500">
      <Center w={20} h="full">
        <Icon as={MaterialIcons} name="check" color="white" size="xl" />
      </Center>
    </Pressable>
  );

  const renderLeftActions = () => (
    <Pressable onPress={() => onDelete(meal.id)} bg="red.500">
      <Center w={20} h="full">
        <Icon as={MaterialIcons} name="delete" color="white" size="xl" />
      </Center>
    </Pressable>
  );

  return (
    <Swipeable
      renderRightActions={renderRightActions}
      renderLeftActions={renderLeftActions}
    >
      <MealCard meal={meal} />
    </Swipeable>
  );
};
```

**Libraries Needed:**
- react-native-gesture-handler
- react-native-reanimated

---

### 3.2 Visual Meal Calendar
**Effort:** 10 hours | **Story Points:** 5

**Features:**
- Month/week/day views
- Meal type color coding
- Visual indicators for completed meals
- Nutritional badges
- Smooth transitions

**Color Coding:**
```typescript
const MEAL_TYPE_COLORS = {
  breakfast: '#FFB84D', // Orange
  lunch: '#4DA6FF',     // Blue
  dinner: '#9966FF',    // Purple
  snack: '#66CC66',     // Green
};
```

---

### 3.3 Quick-Add Patterns
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/components/QuickAddMeal.tsx
mobile/src/features/meals/components/RecentMeals.tsx
mobile/src/features/meals/components/FavoriteMeals.tsx
mobile/src/features/meals/components/MealTemplates.tsx
```

**Implementation:**
```typescript
// QuickAddMeal.tsx
export const QuickAddMeal = () => {
  return (
    <VStack space={4}>
      <Heading size="sm">Quick Add</Heading>

      {/* Recent Meals */}
      <HStack space={2}>
        <QuickMealButton
          label="Yesterday's Dinner"
          onPress={() => repeatMeal(yesterdayDinner)}
        />
        <QuickMealButton
          label="Last Week's Breakfast"
          onPress={() => repeatMeal(lastWeekBreakfast)}
        />
      </HStack>

      {/* Favorites Carousel */}
      <FavoriteMealsCarousel />

      {/* Smart Suggestions */}
      <SmartSuggestions />
    </VStack>
  );
};
```

---

### 3.4 Animated Empty States
**Effort:** 6 hours | **Story Points:** 3

**Files to Create:**
```
mobile/src/features/meals/components/animations/EmptyMealPlan.json
mobile/src/features/meals/components/animations/EmptyRecipes.json
mobile/src/features/meals/components/animations/EmptyGrocery.json
```

**Implementation:**
```typescript
import LottieView from 'lottie-react-native';

export const EmptyStateAnimation = ({
  animation,
  title,
  description,
  action
}: Props) => {
  return (
    <VStack space={6} alignItems="center" py={12}>
      <LottieView
        source={animation}
        autoPlay
        loop
        style={{ width: 200, height: 200 }}
      />
      <VStack space={2} alignItems="center">
        <Text fontSize="xl" fontWeight="bold">{title}</Text>
        <Text color="gray.500" textAlign="center">{description}</Text>
      </VStack>
      {action && <Button {...action} />}
    </VStack>
  );
};
```

**Libraries Needed:**
- lottie-react-native

---

### 3.5 Haptic Feedback Integration
**Effort:** 4 hours | **Story Points:** 2

**Implementation:**
```typescript
import * as Haptics from 'expo-haptics';

export const useHapticFeedback = () => {
  const success = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const warning = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const error = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const light = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return { success, warning, error, light };
};

// Usage:
const { success } = useHapticFeedback();
success(); // When meal is completed
```

---

## Phase 3 Summary
- **Total Hours:** 40
- **Total Story Points:** 23
- **Deliverables:**
  - Gesture-based interactions
  - Visual calendar enhancements
  - Quick-add patterns
  - Animated empty states
  - Haptic feedback

---

# Phase 4: Gamification & Engagement (Week 4)
**Duration:** 44 hours | **Priority:** P1 | **Risk:** Low

## Deep Gamification Integration

### 4.1 XP System Integration
**Effort:** 10 hours | **Story Points:** 5

**XP Events Table:**

| Event | XP Reward | Trigger |
|-------|-----------|---------|
| Plan Single Meal | 10 | Add meal to calendar |
| Complete Meal | 25 | Mark meal as prepared |
| Try New Recipe | 30 | First time cooking recipe |
| Plan Full Week | 50 | All 21 meals planned |
| Complete Shopping | 20 | All items checked off |
| Organize Pantry | 15 | Add/update pantry items |
| Cook Healthy Meal | 35 | Low-cal, balanced nutrition |
| Family Dinner | 40 | Everyone eats together |
| Budget Meal | 30 | Meal under budget |
| Recipe Discovery | 20 | Browse 10+ recipes |

**Implementation:**
```typescript
// Integrate into meal completion
const handleMealComplete = async (mealId: string) => {
  await dispatch(markMealCompletedThunk(mealId));

  // Award XP
  const { awardMealXP } = useMealGamification();
  awardMealXP('MEAL_PREPARED', userId);

  // Show XP toast
  showToast({
    title: '+25 XP',
    description: 'Meal completed!',
    status: 'success',
  });

  // Check for achievements
  checkMealAchievements(userId);
};
```

---

### 4.2 Achievement System
**Effort:** 12 hours | **Story Points:** 8

**Files to Create:**
```
mobile/src/features/meals/constants/mealAchievements.ts
mobile/src/features/meals/services/achievementChecker.ts
mobile/src/features/meals/components/AchievementUnlockModal.tsx
```

**Achievement Definitions:**
```typescript
export const MEAL_ACHIEVEMENTS = [
  {
    id: 'first_meal_plan',
    title: 'Meal Planning Novice',
    description: 'Create your first meal plan',
    icon: '🍽️',
    category: 'meals',
    xpReward: 100,
    ticketReward: 25,
    requirement: {
      type: 'meal_plans_created',
      count: 1,
    },
  },
  {
    id: 'week_streak',
    title: 'Consistent Chef',
    description: 'Plan meals for 7 days straight',
    icon: '👨‍🍳',
    category: 'meals',
    xpReward: 250,
    ticketReward: 50,
    requirement: {
      type: 'meal_streak',
      days: 7,
    },
  },
  {
    id: 'recipe_explorer',
    title: 'Recipe Explorer',
    description: 'Try 15 new recipes',
    icon: '📖',
    category: 'meals',
    xpReward: 300,
    ticketReward: 75,
    requirement: {
      type: 'recipes_tried',
      count: 15,
    },
  },
  {
    id: 'healthy_eater',
    title: 'Healthy Eater',
    description: 'Complete 20 healthy meals',
    icon: '🥗',
    category: 'meals',
    xpReward: 350,
    ticketReward: 80,
    requirement: {
      type: 'healthy_meals',
      count: 20,
    },
  },
  {
    id: 'budget_master',
    title: 'Budget Master',
    description: 'Stay under budget for 4 weeks',
    icon: '💰',
    category: 'meals',
    xpReward: 400,
    ticketReward: 100,
    requirement: {
      type: 'budget_weeks',
      count: 4,
    },
  },
  {
    id: 'meal_prep_pro',
    title: 'Meal Prep Pro',
    description: 'Plan and complete 50 meals',
    icon: '⭐',
    category: 'meals',
    xpReward: 500,
    ticketReward: 150,
    requirement: {
      type: 'meals_completed',
      count: 50,
    },
  },
  {
    id: 'zero_waste',
    title: 'Zero Waste Warrior',
    description: 'No expired items for a month',
    icon: '♻️',
    category: 'meals',
    xpReward: 300,
    ticketReward: 75,
    requirement: {
      type: 'zero_waste_days',
      count: 30,
    },
  },
  {
    id: 'family_chef',
    title: 'Family Chef',
    description: 'Cook 30 family meals together',
    icon: '👨‍👩‍👧‍👦',
    category: 'meals',
    xpReward: 450,
    ticketReward: 120,
    requirement: {
      type: 'family_meals',
      count: 30,
    },
  },
  {
    id: 'world_cuisine',
    title: 'World Cuisine Explorer',
    description: 'Try recipes from 10 different cuisines',
    icon: '🌍',
    category: 'meals',
    xpReward: 350,
    ticketReward: 90,
    requirement: {
      type: 'cuisines_tried',
      count: 10,
    },
  },
  {
    id: 'meal_planner_legend',
    title: 'Meal Planner Legend',
    description: 'Maintain a 90-day meal streak',
    icon: '🏆',
    category: 'meals',
    xpReward: 1000,
    ticketReward: 500,
    requirement: {
      type: 'meal_streak',
      days: 90,
    },
  },
];
```

**Achievement Checker Service:**
```typescript
export class MealAchievementChecker {
  static async checkAchievements(userId: string, stats: UserMealStats) {
    const unlockedAchievements: string[] = [];

    for (const achievement of MEAL_ACHIEVEMENTS) {
      const isUnlocked = await this.checkRequirement(achievement.requirement, stats);

      if (isUnlocked && !stats.unlockedAchievements.includes(achievement.id)) {
        await this.unlockAchievement(userId, achievement);
        unlockedAchievements.push(achievement.id);
      }
    }

    return unlockedAchievements;
  }

  private static checkRequirement(requirement: Requirement, stats: UserMealStats): boolean {
    switch (requirement.type) {
      case 'meal_plans_created':
        return stats.mealPlansCreated >= requirement.count;
      case 'meal_streak':
        return stats.currentStreak >= requirement.days;
      case 'recipes_tried':
        return stats.recipesTriedCount >= requirement.count;
      // ... more checks
    }
  }

  private static async unlockAchievement(userId: string, achievement: Achievement) {
    // Award XP
    await store.dispatch(addXP({ userId, xp: achievement.xpReward }));

    // Award tickets
    await store.dispatch(addTickets({ userId, tickets: achievement.ticketReward }));

    // Show unlock modal
    showAchievementUnlockModal(achievement);

    // Send notification
    sendNotification({
      title: 'Achievement Unlocked!',
      body: achievement.title,
    });
  }
}
```

---

### 4.3 Meal Streaks & Challenges
**Effort:** 10 hours | **Story Points:** 5

**Streak Types:**
1. **Daily Meal Prep Streak** - Prepare at least one meal per day
2. **Weekly Planning Streak** - Plan full week in advance
3. **Healthy Eating Streak** - Cook healthy meals consecutively
4. **Budget Streak** - Stay under weekly budget

**Implementation:**
```typescript
export const useMealStreaks = () => {
  const streaks = useAppSelector(selectMealStreaks);

  const updateStreak = async (streakType: StreakType) => {
    const today = new Date();
    const lastActivity = streaks[streakType].lastActivityDate;

    const daysSince = differenceInDays(today, lastActivity);

    if (daysSince === 1) {
      // Continue streak
      dispatch(incrementStreak({ type: streakType }));
    } else if (daysSince > 1) {
      // Break streak
      dispatch(resetStreak({ type: streakType }));
    }

    // Check for streak milestones
    checkStreakMilestones(streakType, streaks[streakType].current);
  };

  return { streaks, updateStreak };
};
```

**Streak Milestones:**
- 7 days: 🔥 Badge + 100 XP
- 14 days: ⚡ Badge + 200 XP
- 30 days: 💎 Badge + 500 XP
- 90 days: 👑 Badge + 1000 XP

---

### 4.4 Progress Tracking & Stats
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/features/meals/components/MealStats.tsx
mobile/src/features/meals/components/ProgressDashboard.tsx
mobile/src/features/meals/components/StatsCard.tsx
mobile/src/features/meals/screens/MealAnalyticsScreen.tsx
```

**Stats to Track:**
```typescript
export interface UserMealStats {
  // Planning Stats
  mealPlansCreated: number;
  mealsPlanned: number;
  mealsCompleted: number;
  completionRate: number;

  // Recipe Stats
  recipesTriedCount: number;
  favoriteRecipesCount: number;
  cuisinesTried: string[];

  // Health Stats
  avgCaloriesPerMeal: number;
  healthyMealsCount: number;

  // Budget Stats
  avgCostPerMeal: number;
  totalSaved: number;
  budgetWeeksCount: number;

  // Waste Stats
  itemsExpired: number;
  wasteReductionRate: number;

  // Streaks
  currentStreak: number;
  longestStreak: number;

  // Achievements
  unlockedAchievements: string[];
  totalXPEarned: number;
}
```

---

### 4.5 Family Competitions
**Effort:** 4 hours | **Story Points:** 3

**Competition Types:**
1. **Cooking Race** - Who can complete most meals this week
2. **Recipe Master** - Try most new recipes
3. **Healthy Eating** - Cook healthiest meals
4. **Budget Challenge** - Stay under budget

**Implementation:**
```typescript
export const FamilyCookingCompetition = () => {
  const competition = useCurrentCompetition();
  const leaderboard = useCompetitionLeaderboard(competition.id);

  return (
    <Box>
      <Heading>{competition.title}</Heading>
      <Text>{competition.description}</Text>

      <VStack space={2} mt={4}>
        {leaderboard.map((entry, index) => (
          <HStack
            key={entry.userId}
            justifyContent="space-between"
            p={3}
            bg={index === 0 ? 'gold.100' : 'white'}
            borderRadius="md"
          >
            <HStack space={3}>
              <Text fontSize="xl">{getMedalEmoji(index)}</Text>
              <Avatar source={{ uri: entry.user.avatar }} />
              <Text fontWeight="bold">{entry.user.name}</Text>
            </HStack>
            <Text fontWeight="bold" color="primary.500">
              {entry.score} points
            </Text>
          </HStack>
        ))}
      </VStack>
    </Box>
  );
};
```

---

## Phase 4 Summary
- **Total Hours:** 44
- **Total Story Points:** 26
- **Deliverables:**
  - Full XP integration (10 events)
  - 10+ achievements
  - 4 streak types
  - Progress dashboard
  - Family competitions

---

# Phase 5: Production Ready (Week 5)
**Duration:** 36 hours | **Priority:** P0-P2 | **Risk:** Low

## Testing, i18n, and Optimization

### 5.1 Internationalization (i18n)
**Effort:** 8 hours | **Story Points:** 5

**Files to Create:**
```
mobile/src/i18n/locales/en/meals.json
mobile/src/i18n/locales/es/meals.json
mobile/src/i18n/locales/fr/meals.json
```

**English (meals.json):**
```json
{
  "meals": {
    "planner": {
      "title": "Meal Planner",
      "createPlan": "Create Meal Plan",
      "weekView": "Week View",
      "monthView": "Month View",
      "noPlan": "No meal plan yet",
      "planDescription": "Start planning delicious meals for your family"
    },
    "recipes": {
      "title": "Recipe Finder",
      "search": "Search recipes",
      "filters": "Filters",
      "difficulty": {
        "easy": "Easy",
        "medium": "Medium",
        "hard": "Hard"
      },
      "category": {
        "breakfast": "Breakfast",
        "lunch": "Lunch",
        "dinner": "Dinner",
        "snack": "Snack",
        "dessert": "Dessert"
      }
    },
    "grocery": {
      "title": "Grocery List",
      "generate": "Generate from Meal Plan",
      "empty": "No items in your list",
      "addItem": "Add Item",
      "completed": "Completed",
      "pending": "Pending"
    },
    "pantry": {
      "title": "Pantry",
      "lowStock": "Low Stock",
      "expiringSoon": "Expiring Soon",
      "addItem": "Add Pantry Item"
    },
    "xp": {
      "mealPlanned": "Meal Planned!",
      "mealPrepared": "Meal Prepared!",
      "weekPlanned": "Full Week Planned!"
    },
    "achievements": {
      "unlocked": "Achievement Unlocked!",
      "viewAll": "View All Achievements"
    }
  }
}
```

**Spanish (meals.json):**
```json
{
  "meals": {
    "planner": {
      "title": "Planificador de Comidas",
      "createPlan": "Crear Plan de Comidas",
      "weekView": "Vista Semanal",
      "monthView": "Vista Mensual",
      "noPlan": "Aún no hay plan de comidas",
      "planDescription": "Comienza a planificar deliciosas comidas para tu familia"
    },
    "recipes": {
      "title": "Buscador de Recetas",
      "search": "Buscar recetas",
      "filters": "Filtros",
      "difficulty": {
        "easy": "Fácil",
        "medium": "Medio",
        "hard": "Difícil"
      }
    }
    // ... more translations
  }
}
```

**Implementation:**
```typescript
// Replace all hardcoded strings
import { useTranslation } from 'react-i18next';

export const MealPlannerScreen = () => {
  const { t } = useTranslation();

  return (
    <VStack>
      <Heading>{t('meals.planner.title')}</Heading>
      <Button>{t('meals.planner.createPlan')}</Button>
    </VStack>
  );
};
```

---

### 5.2 Testing Suite
**Effort:** 12 hours | **Story Points:** 8

**Test Files to Create:**
```
mobile/src/features/meals/__tests__/mealsSlice.test.ts
mobile/src/features/meals/__tests__/MealsApi.test.ts
mobile/src/features/meals/__tests__/useMealGamification.test.ts
mobile/src/features/meals/__tests__/components/RecipeCard.test.tsx
mobile/src/features/meals/__tests__/screens/MealPlannerScreen.test.tsx
mobile/e2e/mealPlanning.e2e.ts
```

**Unit Test Example:**
```typescript
// mealsSlice.test.ts
import { mealsReducer, fetchRecipesThunk } from '../store/mealsSlice';
import { MealsApi } from '../services/MealsApi';

jest.mock('../services/MealsApi');

describe('mealsSlice', () => {
  describe('fetchRecipesThunk', () => {
    it('should fetch recipes successfully', async () => {
      const mockRecipes = [
        { id: '1', title: 'Pancakes' },
        { id: '2', title: 'Tacos' },
      ];

      (MealsApi.getRecipes as jest.Mock).mockResolvedValue(mockRecipes);

      const dispatch = jest.fn();
      const thunk = fetchRecipesThunk();

      await thunk(dispatch, () => ({}), undefined);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: fetchRecipesThunk.fulfilled.type,
          payload: mockRecipes,
        })
      );
    });
  });
});
```

**Component Test Example:**
```typescript
// RecipeCard.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { RecipeCard } from '../components/RecipeCard';

describe('RecipeCard', () => {
  const mockRecipe = {
    id: '1',
    title: 'Spaghetti Carbonara',
    difficulty: 'medium',
    prepTime: 10,
    cookTime: 20,
  };

  it('should render recipe details', () => {
    const { getByText } = render(<RecipeCard recipe={mockRecipe} />);

    expect(getByText('Spaghetti Carbonara')).toBeTruthy();
    expect(getByText('medium')).toBeTruthy();
  });

  it('should call onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <RecipeCard recipe={mockRecipe} onPress={onPress} />
    );

    fireEvent.press(getByTestId('recipe-card'));
    expect(onPress).toHaveBeenCalledWith('1');
  });
});
```

**E2E Test Example:**
```typescript
// mealPlanning.e2e.ts
describe('Meal Planning Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should complete meal planning workflow', async () => {
    // Navigate to meal planner
    await element(by.id('drawer-toggle')).tap();
    await element(by.text('Meal Planner')).tap();

    // Create new meal plan
    await element(by.id('create-meal-plan')).tap();
    await element(by.id('plan-title-input')).typeText('This Week');

    // Select date range
    await element(by.id('start-date-picker')).tap();
    await element(by.text('15')).tap();

    // Add a meal
    await element(by.id('add-meal-button')).tap();
    await element(by.text('Breakfast')).tap();
    await element(by.text('Pancakes')).tap();

    // Save plan
    await element(by.id('save-plan')).tap();

    // Verify plan created
    await expect(element(by.text('This Week'))).toBeVisible();
  });
});
```

**Coverage Goals:**
- Unit tests: 80% coverage
- Integration tests: Key workflows
- E2E tests: Critical user journeys

---

### 5.3 Offline Support
**Effort:** 8 hours | **Story Points:** 5

**Implementation:**
```typescript
// Configure Redux Persist for meals
import { persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mealsPersistConfig = {
  key: 'meals',
  storage: AsyncStorage,
  whitelist: [
    'recipes',
    'mealPlans',
    'shoppingLists',
    'pantryItems',
    'favoriteRecipes',
  ],
  blacklist: [
    'loading',
    'error',
  ],
};

export const persistedMealsReducer = persistReducer(
  mealsPersistConfig,
  mealsReducer
);
```

**Offline Queue:**
```typescript
// Queue mutations when offline
export const offlineMealsMiddleware: Middleware = store => next => action => {
  const isOnline = store.getState().network.isOnline;

  if (!isOnline && isMutationAction(action)) {
    // Queue action for later
    store.dispatch(queueOfflineAction(action));

    // Execute optimistically
    return next(action);
  }

  return next(action);
};

// Sync when back online
export const syncOfflineQueue = async () => {
  const queue = await getOfflineQueue();

  for (const action of queue) {
    try {
      await store.dispatch(action);
      await removeFromQueue(action.id);
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
};
```

---

### 5.4 Performance Optimization
**Effort:** 8 hours | **Story Points:** 5

**Optimizations:**

1. **Lazy Loading:**
```typescript
// Lazy load heavy screens
const RecipeDetailScreen = lazy(() =>
  import('../screens/RecipeDetailScreen')
);

const MealPlannerScreen = lazy(() =>
  import('../screens/MealPlannerScreen')
);
```

2. **Virtualized Lists:**
```typescript
// Use FlatList for large recipe lists
<FlatList
  data={recipes}
  renderItem={({ item }) => <RecipeCard recipe={item} />}
  keyExtractor={item => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
  initialNumToRender={10}
/>
```

3. **Image Optimization:**
```typescript
// Use optimized image loading
import FastImage from 'react-native-fast-image';

<FastImage
  source={{ uri: recipe.imageUrl }}
  style={{ width: 200, height: 200 }}
  resizeMode={FastImage.resizeMode.cover}
/>
```

4. **Memoization:**
```typescript
// Memoize expensive selectors
export const selectFilteredRecipes = createSelector(
  [selectRecipes, selectFilters],
  (recipes, filters) => {
    return recipes.filter(recipe =>
      matchesFilters(recipe, filters)
    );
  }
);

// Memoize components
export const RecipeCard = memo(({ recipe }: Props) => {
  // Component implementation
}, (prevProps, nextProps) =>
  prevProps.recipe.id === nextProps.recipe.id
);
```

5. **Bundle Size:**
```bash
# Analyze bundle
npx react-native-bundle-visualizer

# Remove unused code
# Tree-shake dependencies
# Use dynamic imports
```

---

## Phase 5 Summary
- **Total Hours:** 36
- **Total Story Points:** 23
- **Deliverables:**
  - i18n for 3 languages
  - Comprehensive test suite
  - Offline support
  - Performance optimizations

---

# JIRA Tickets

## Epic Structure
```
EPIC: NestQuest Meals Feature Complete Implementation
├── MEAL-PHASE1: Foundation (Week 1)
│   ├── MEAL-001: Connect Route Placeholders
│   ├── MEAL-002: Create Pantry Route
│   ├── MEAL-003: Gamification Hooks
│   ├── MEAL-004: Navigation Flow
│   ├── MEAL-005: Empty States
│   └── MEAL-006: Data Integration Verification
├── MEAL-PHASE2: Core Features (Week 2)
│   ├── MEAL-007: Meal Calendar
│   ├── MEAL-008: Recipe Discovery
│   ├── MEAL-009: Shopping List
│   ├── MEAL-010: Pantry Management
│   └── MEAL-011: Recipe Detail View
├── MEAL-PHASE3: Enhanced UX (Week 3)
│   ├── MEAL-012: Gesture Interactions
│   ├── MEAL-013: Visual Calendar
│   ├── MEAL-014: Quick-Add Patterns
│   ├── MEAL-015: Animated Empty States
│   └── MEAL-016: Haptic Feedback
├── MEAL-PHASE4: Gamification (Week 4)
│   ├── MEAL-017: XP Integration
│   ├── MEAL-018: Achievement System
│   ├── MEAL-019: Meal Streaks
│   ├── MEAL-020: Progress Dashboard
│   └── MEAL-021: Family Competitions
└── MEAL-PHASE5: Production (Week 5)
    ├── MEAL-022: Internationalization
    ├── MEAL-023: Testing Suite
    ├── MEAL-024: Offline Support
    └── MEAL-025: Performance Optimization
```

---

## Detailed Tickets

### **MEAL-001: Connect Route Placeholders to Screens**

**Epic:** MEAL-PHASE1
**Story Points:** 5
**Priority:** P0 (Critical)
**Assignee:** Frontend Developer
**Sprint:** Week 1

**Description:**
Replace placeholder content in meal routes with actual screen components and establish proper navigation flow.

**Acceptance Criteria:**
- [ ] `/app/(drawer)/meal-planner.tsx` renders `MealPlannerScreen`
- [ ] `/app/(drawer)/recipe-finder.tsx` renders `RecipeFinderScreen`
- [ ] `/app/(drawer)/grocery-list.tsx` renders `GroceryListScreen`
- [ ] Redux state properly connected via hooks
- [ ] Navigation between screens works seamlessly
- [ ] Loading states display during data fetch
- [ ] Error boundaries catch and display errors

**Technical Notes:**
- Modify 3 route files in `/app/(drawer)/`
- Import screens from `/src/features/meals/screens/`
- Use `useAppSelector` and `useAppDispatch` for Redux
- Add `<Stack.Screen>` configuration
- Implement error boundary wrapper

**Files Modified:**
- `mobile/app/(drawer)/meal-planner.tsx`
- `mobile/app/(drawer)/recipe-finder.tsx`
- `mobile/app/(drawer)/grocery-list.tsx`

**Testing:**
- Navigate to each screen via drawer
- Verify data loads correctly
- Test error scenarios
- Verify navigation back/forward

**Dependencies:** None

---

### **MEAL-002: Create Pantry Management Route**

**Epic:** MEAL-PHASE1
**Story Points:** 2
**Priority:** P0
**Assignee:** Frontend Developer
**Sprint:** Week 1

**Description:**
Create new route for pantry management screen and add to drawer navigation.

**Acceptance Criteria:**
- [ ] New route file created at `/app/(drawer)/pantry.tsx`
- [ ] `PantryManagementScreen` properly connected
- [ ] Route added to drawer navigation menu
- [ ] Navigation params configured for item selection
- [ ] Screen displays in drawer menu with icon

**Technical Notes:**
- Follow existing drawer route patterns
- Add icon from MaterialIcons
- Configure route options (title, headerShown)

**Files Created:**
- `mobile/app/(drawer)/pantry.tsx`

**Files Modified:**
- Drawer navigation configuration

**Testing:**
- Access pantry via drawer menu
- Verify screen renders
- Test navigation params

---

### **MEAL-003: Implement Basic Gamification Hooks**

**Epic:** MEAL-PHASE1
**Story Points:** 5
**Priority:** P1
**Assignee:** Frontend Developer
**Sprint:** Week 1

**Description:**
Create custom hook for meal gamification that integrates with existing XP and achievement systems.

**Acceptance Criteria:**
- [ ] `useMealGamification` hook created
- [ ] XP events constant defined (10 events)
- [ ] Achievement constants defined
- [ ] Integration with `gamificationSlice`
- [ ] XP awards trigger on meal actions
- [ ] Visual feedback (toast) on XP gain
- [ ] Achievement checking logic implemented

**Technical Notes:**
- Create `/src/features/meals/hooks/useMealGamification.ts`
- Define `MEAL_XP_EVENTS` constant
- Import and use existing `addXP` action
- Use `useToast` for notifications

**Files Created:**
- `mobile/src/features/meals/hooks/useMealGamification.ts`
- `mobile/src/features/meals/constants/mealXPEvents.ts`
- `mobile/src/features/meals/constants/mealAchievements.ts`

**Dependencies:**
- Existing gamification system

**Testing:**
- Complete a meal, verify XP awarded
- Plan week, verify 50 XP awarded
- Check toast notifications appear

---

### **MEAL-007: Build Meal Calendar Component**

**Epic:** MEAL-PHASE2
**Story Points:** 8
**Priority:** P0
**Assignee:** Frontend Developer
**Sprint:** Week 2

**Description:**
Create visual meal calendar with drag-and-drop functionality for meal planning.

**Acceptance Criteria:**
- [ ] Calendar displays current month with meal indicators
- [ ] Drag-and-drop works for meal assignment
- [ ] Week/month view toggle functional
- [ ] Nutritional summary displayed per day
- [ ] Color coding by meal type (breakfast/lunch/dinner)
- [ ] Smooth animations for interactions

**Technical Notes:**
- Use `react-native-calendars` library
- Implement gesture handlers for drag-drop
- Connect to `mealPlans` Redux state
- Calculate daily nutrition totals

**Files Created:**
- `mobile/src/features/meals/components/MealCalendar.tsx`
- `mobile/src/features/meals/components/MealDayView.tsx`
- `mobile/src/features/meals/components/MealWeekView.tsx`
- `mobile/src/features/meals/components/MealSlot.tsx`

**Dependencies:**
- react-native-calendars
- react-native-gesture-handler

**Testing:**
- Navigate calendar between months
- Drag meal to different day
- Toggle week/month views
- Verify nutrition calculations

---

### **MEAL-008: Enhance Recipe Discovery**

**Epic:** MEAL-PHASE2
**Story Points:** 8
**Priority:** P1
**Assignee:** Frontend Developer
**Sprint:** Week 2

**Description:**
Build comprehensive recipe discovery system with search, filters, and categories.

**Acceptance Criteria:**
- [ ] Search bar with autocomplete
- [ ] Filter by cuisine, difficulty, time, calories
- [ ] Recipe categories displayed as chips
- [ ] Favorite toggle works on each card
- [ ] Recipe ratings visible
- [ ] Search is debounced (300ms)
- [ ] Results update reactively

**Technical Notes:**
- Enhance `RecipeFinderScreen`
- Create `RecipeCard`, `RecipeFilters` components
- Use `MealsApi.searchRecipes()` method
- Implement search debouncing with `useDebounce`

**Files Created:**
- `mobile/src/features/meals/components/RecipeCard.tsx`
- `mobile/src/features/meals/components/RecipeFilters.tsx`
- `mobile/src/features/meals/components/RecipeSearchBar.tsx`
- `mobile/src/features/meals/components/RecipeCategories.tsx`

**Files Modified:**
- `mobile/src/features/meals/screens/RecipeFinderScreen.tsx`

**Testing:**
- Search for "pasta", verify results
- Apply filters, verify filtering works
- Toggle favorite, verify state update
- Test performance with 50+ recipes

---

### **MEAL-017: Integrate XP System**

**Epic:** MEAL-PHASE4
**Story Points:** 5
**Priority:** P0
**Assignee:** Frontend Developer
**Sprint:** Week 4

**Description:**
Fully integrate XP rewards across all meal-related actions.

**Acceptance Criteria:**
- [ ] XP awarded for all 10 meal events
- [ ] XP events properly tracked in Redux
- [ ] Visual feedback on XP gain (toast + animation)
- [ ] XP integrates with user stats
- [ ] XP displayed in profile

**Technical Notes:**
- Use `useMealGamification` hook
- Call `awardMealXP()` on all relevant actions
- Show animated "+X XP" toast
- Update user total XP in profile

**Events to Implement:**
- MEAL_PLANNED (10 XP)
- MEAL_PREPARED (25 XP)
- RECIPE_TRIED (30 XP)
- WEEK_PLANNED (50 XP)
- GROCERY_COMPLETED (20 XP)
- PANTRY_ORGANIZED (15 XP)
- HEALTHY_MEAL (35 XP)
- FAMILY_MEAL (40 XP)
- BUDGET_MEAL (30 XP)
- NEW_RECIPE (35 XP)

**Testing:**
- Trigger each event, verify XP awarded
- Check total XP in profile
- Verify animations play

---

### **MEAL-018: Implement Meal Achievement System**

**Epic:** MEAL-PHASE4
**Story Points:** 8
**Priority:** P1
**Assignee:** Frontend Developer
**Sprint:** Week 4

**Description:**
Create comprehensive achievement system for meal-related milestones.

**Acceptance Criteria:**
- [ ] 10+ achievements defined
- [ ] Achievement unlock logic works
- [ ] Progress tracked accurately
- [ ] Unlock modal displays with animation
- [ ] Achievements visible in profile
- [ ] Notifications sent on unlock

**Technical Notes:**
- Create `mealAchievements.ts` with definitions
- Implement `MealAchievementChecker` service
- Add unlock modal component
- Integrate with existing achievements system

**Achievements:**
1. First Meal Plan (100 XP)
2. Consistent Chef - 7 day streak (250 XP)
3. Recipe Explorer - 15 recipes (300 XP)
4. Healthy Eater - 20 healthy meals (350 XP)
5. Budget Master - 4 weeks under budget (400 XP)
6. Meal Prep Pro - 50 meals (500 XP)
7. Zero Waste - 30 days (300 XP)
8. Family Chef - 30 family meals (450 XP)
9. World Cuisine - 10 cuisines (350 XP)
10. Legend - 90 day streak (1000 XP)

**Files Created:**
- `mobile/src/features/meals/constants/mealAchievements.ts`
- `mobile/src/features/meals/services/achievementChecker.ts`
- `mobile/src/features/meals/components/AchievementUnlockModal.tsx`

**Testing:**
- Manually trigger achievement requirements
- Verify unlock modal appears
- Check achievement shows in profile
- Verify XP + tickets awarded

---

### **MEAL-022: Add Internationalization**

**Epic:** MEAL-PHASE5
**Story Points:** 5
**Priority:** P1
**Assignee:** Frontend Developer
**Sprint:** Week 5

**Description:**
Add i18n support for meals feature in English, Spanish, and French.

**Acceptance Criteria:**
- [ ] All hardcoded strings replaced with `t()` calls
- [ ] Translation files created for en, es, fr
- [ ] Date/number formatting localized
- [ ] App language switch works
- [ ] No missing translation warnings

**Technical Notes:**
- Create `meals.json` for each locale
- Use `useTranslation` hook
- Replace all `<Text>` strings
- Test with each language

**Translation Keys:**
- meals.planner.*
- meals.recipes.*
- meals.grocery.*
- meals.pantry.*
- meals.xp.*
- meals.achievements.*

**Files Created:**
- `mobile/src/i18n/locales/en/meals.json`
- `mobile/src/i18n/locales/es/meals.json`
- `mobile/src/i18n/locales/fr/meals.json`

**Testing:**
- Switch to Spanish, verify translations
- Switch to French, verify translations
- Check all screens for missing keys

---

### **MEAL-023: Create Comprehensive Test Suite**

**Epic:** MEAL-PHASE5
**Story Points:** 8
**Priority:** P0
**Assignee:** QA + Frontend Developer
**Sprint:** Week 5

**Description:**
Create full test coverage for meals feature including unit, integration, and E2E tests.

**Acceptance Criteria:**
- [ ] Unit tests for Redux slices (80% coverage)
- [ ] Unit tests for services/hooks (80% coverage)
- [ ] Component tests for major components
- [ ] Integration tests for workflows
- [ ] E2E tests for critical paths
- [ ] All tests pass in CI

**Test Scenarios:**

**Unit Tests:**
- `mealsSlice.test.ts` - Redux actions/reducers
- `MealsApi.test.ts` - API methods
- `useMealGamification.test.ts` - Gamification hook

**Component Tests:**
- `RecipeCard.test.tsx`
- `MealCalendar.test.tsx`
- `ShoppingListItem.test.tsx`

**Integration Tests:**
- Meal planning workflow
- Recipe to meal plan flow
- Shopping list generation

**E2E Tests:**
- Complete meal planning journey
- Recipe discovery to detail
- Shopping list creation to completion

**Files Created:**
- `mobile/src/features/meals/__tests__/` (directory with all test files)
- `mobile/e2e/mealPlanning.e2e.ts`

**Testing:**
- Run `npm test` - all pass
- Run `npm run test:coverage` - 70%+ coverage
- Run `npm run e2e:test:ios` - all pass

---

### **MEAL-024: Implement Offline Support**

**Epic:** MEAL-PHASE5
**Story Points:** 5
**Priority:** P2
**Assignee:** Frontend Developer
**Sprint:** Week 5

**Description:**
Add offline functionality for viewing and editing meals without internet.

**Acceptance Criteria:**
- [ ] Recipes viewable offline
- [ ] Meal plans editable offline
- [ ] Changes sync when online
- [ ] Conflict resolution works
- [ ] Offline indicator displays
- [ ] Queue shows pending actions

**Technical Notes:**
- Configure Redux Persist for meals
- Implement offline middleware
- Create sync queue
- Add network status monitoring

**Files Modified:**
- `mobile/src/store/index.ts` (add persist config)
- `mobile/src/features/meals/store/mealsSlice.ts`

**Files Created:**
- `mobile/src/features/meals/middleware/offlineMiddleware.ts`
- `mobile/src/features/meals/services/syncService.ts`

**Testing:**
- Turn off wifi, browse recipes
- Edit meal plan offline
- Turn on wifi, verify sync
- Create conflict, verify resolution

---

### **MEAL-025: Performance Optimization**

**Epic:** MEAL-PHASE5
**Story Points:** 5
**Priority:** P2
**Assignee:** Frontend Developer
**Sprint:** Week 5

**Description:**
Optimize meals feature for fast load times and smooth interactions.

**Acceptance Criteria:**
- [ ] Screen load time < 2 seconds
- [ ] Virtualized lists for recipes
- [ ] Images lazy loaded
- [ ] No frame drops on scroll
- [ ] Bundle size reduced

**Optimizations:**
1. Lazy load screens
2. Use FlatList virtualization
3. Implement FastImage
4. Memoize selectors
5. Reduce re-renders

**Technical Notes:**
- Use React.lazy for screens
- Configure FlatList props
- Add FastImage for recipe images
- Use createSelector from Reselect
- Wrap components in React.memo

**Files Modified:**
- All screen files (add lazy loading)
- All list components (use FlatList)
- RecipeCard (add memo)

**Testing:**
- Measure load times with profiler
- Test with 50+ recipes
- Monitor frame rate during scroll
- Check bundle size

---

# Success Metrics

## Completion Criteria

### Functional Requirements ✓
- [ ] All 4 meal screens functional and connected
- [ ] Full CRUD operations for meal plans
- [ ] Full CRUD operations for recipes
- [ ] Shopping list generation and management
- [ ] Pantry tracking with alerts
- [ ] Recipe discovery with search/filter
- [ ] Gamification fully integrated

### Quality Requirements ✓
- [ ] 70% test coverage achieved
- [ ] All TypeScript errors resolved
- [ ] i18n support for 3 languages
- [ ] Offline functionality working
- [ ] Performance targets met

### User Experience ✓
- [ ] Mobile gestures implemented
- [ ] Visual feedback on all actions
- [ ] Loading states for async operations
- [ ] Empty states with helpful messaging
- [ ] Error handling with user-friendly messages

---

## Key Performance Indicators (KPIs)

### Development Metrics
| Metric | Target | Measurement |
|--------|--------|-------------|
| Feature Completion | 100% | All tickets done |
| Code Coverage | 70%+ | Jest coverage report |
| TypeScript Errors | 0 | `tsc --noEmit` |
| Performance | <2s load | React Profiler |
| Bundle Size | <500KB | Bundle analyzer |

### User Engagement Metrics
| Metric | Target | How to Measure |
|--------|--------|----------------|
| Daily Active Users | 60%+ | Analytics tracking |
| Meal Plans Created | 3/week avg | Redux analytics |
| Recipes Viewed | 10/session | View event tracking |
| Shopping Lists Generated | 1/week | Generation events |
| XP from Meals | 30% of total | XP source tracking |

### Quality Metrics
| Metric | Target | How to Measure |
|--------|--------|----------------|
| Crash Rate | <0.1% | Crash reporting |
| Bug Count | <5 P0 bugs | JIRA tickets |
| User Satisfaction | 4.5+/5 | In-app surveys |
| Feature Adoption | 70%+ | Usage analytics |

---

## Risk Management

### Identified Risks

**1. Performance with Large Datasets**
- **Risk:** App becomes slow with 50+ recipes and year of meal plans
- **Probability:** Medium
- **Impact:** High
- **Mitigation:**
  - Implement virtualized lists (FlatList)
  - Add pagination for recipes
  - Lazy load images
  - Use memoization for expensive calculations

**2. Complex Drag-and-Drop on Different Devices**
- **Risk:** Drag-and-drop doesn't work well on all Android devices
- **Probability:** Medium
- **Impact:** Medium
- **Mitigation:**
  - Provide alternative long-press menu
  - Test on multiple devices
  - Add fallback UI for incompatible devices

**3. Offline Sync Conflicts**
- **Risk:** Data conflicts when multiple users edit offline
- **Probability:** Low
- **Impact:** Medium
- **Mitigation:**
  - Implement last-write-wins strategy
  - Show conflict resolution UI
  - Allow manual conflict resolution

**4. i18n for Recipe Content**
- **Risk:** Recipe names and ingredients hard to translate
- **Probability:** High
- **Impact:** Low
- **Mitigation:**
  - Start with UI-only translation
  - Defer content translation to later phase
  - Use English as fallback

**5. Integration with Existing Gamification**
- **Risk:** XP/achievement system conflicts with other features
- **Probability:** Low
- **Impact:** High
- **Mitigation:**
  - Review gamification architecture first
  - Coordinate with team on XP values
  - Test thoroughly in integration

---

## Timeline & Resource Allocation

### Weekly Breakdown

**Week 1: Foundation** (40 hours)
- Developer 1: Route connections (16h)
- Developer 1: Gamification hooks (16h)
- Developer 1: Navigation + Empty states (8h)

**Week 2: Core Features** (48 hours)
- Developer 1: Meal Calendar (12h)
- Developer 2: Recipe Discovery (10h)
- Developer 1: Shopping List (10h)
- Developer 2: Pantry + Recipe Detail (16h)

**Week 3: Enhanced UX** (40 hours)
- Developer 2: Gestures (12h)
- Developer 1: Visual Calendar (10h)
- Developer 2: Quick-add (8h)
- Developer 1: Animations + Haptics (10h)

**Week 4: Gamification** (44 hours)
- Developer 1: XP Integration (10h)
- Developer 1: Achievements (12h)
- Developer 2: Streaks (10h)
- Developer 2: Stats + Competitions (12h)

**Week 5: Production** (36 hours)
- Developer 2: i18n (8h)
- QA + Developer 1: Testing (12h)
- Developer 1: Offline (8h)
- Developer 2: Performance (8h)

**Total:** 208 hours over 5.2 weeks

### Team Recommendation
- **2 Frontend Developers** (React Native experts)
- **1 QA Engineer** (Week 5 for testing)
- **1 UX Designer** (Part-time for review)

---

## Dependencies & Prerequisites

### Technical Dependencies
- ✅ Redux architecture in place
- ✅ Mock data API complete
- ✅ Gamification system exists
- ✅ Navigation setup complete
- ✅ i18n infrastructure ready

### External Dependencies
- react-native-calendars
- react-native-gesture-handler
- react-native-reanimated
- lottie-react-native
- react-native-fast-image

### Team Dependencies
- Gamification team for XP value coordination
- Design team for final UI review
- Backend team for eventual API integration
- QA team for testing support

---

## Definition of Done

A ticket is considered "Done" when:

- [ ] Code written and follows style guide
- [ ] TypeScript types correct, no errors
- [ ] Unit tests written and passing
- [ ] Component tested manually
- [ ] Code reviewed and approved
- [ ] i18n keys added for all text
- [ ] Accessibility considerations met
- [ ] Performance acceptable (<2s load)
- [ ] Works on iOS and Android
- [ ] Documentation updated (if needed)
- [ ] Merged to main branch
- [ ] QA tested (for major features)

---

## Post-Launch Plan

### Phase 6: Enhancements (Future)
- Voice input for adding meals
- Barcode scanning for pantry
- Recipe import from popular sites
- Meal photo upload
- Nutrition goal tracking
- Integration with fitness features
- AI meal recommendations
- Shopping integration with stores
- Recipe video tutorials

### Monitoring & Iteration
- Monitor crash reports weekly
- Track engagement metrics daily
- Gather user feedback via surveys
- A/B test gamification values
- Iterate based on data

---

**Document Version:** 1.0
**Created:** 2024-11-14
**Author:** Claude Opus
**Status:** Ready for Implementation
**Next Review:** Before Week 1 Sprint
