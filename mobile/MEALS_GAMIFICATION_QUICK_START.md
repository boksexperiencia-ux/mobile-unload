# Meals Gamification - Quick Start Guide

## Quick Reference for Developers

### 1. Award XP on Any Meal Action

```typescript
import { useEnhancedMealGamification } from '@/features/meals/hooks/useEnhancedMealGamification';

const MyComponent = () => {
  const { onRecipeCreated, xpNotification } = useEnhancedMealGamification();

  const handleAction = async () => {
    // Your action logic
    await saveRecipe(recipe);

    // Award XP
    onRecipeCreated(recipe);
  };

  return (
    <>
      {/* Your UI */}
      <XPNotification {...xpNotification} />
    </>
  );
};
```

### 2. Show Achievement Progress

```typescript
const { getAchievementProgress } = useEnhancedMealGamification();

const progress = getAchievementProgress('FIRST_RECIPE');
// Returns: { progress: 0, total: 1, percentage: 0, isUnlocked: false }

<AchievementCard
  achievement={MEAL_ACHIEVEMENTS.FIRST_RECIPE}
  progress={progress.progress}
  total={progress.total}
  isUnlocked={progress.isUnlocked}
/>
```

### 3. Update Streaks

```typescript
const { updateStreak, getStreakInfo } = useEnhancedMealGamification();

// Update when user completes action
updateStreak('DAILY_PREP');

// Get current streak info
const streakInfo = getStreakInfo('DAILY_PREP');

<StreakIndicator
  days={streakInfo.current}
  longest={streakInfo.longest}
  isActive={streakInfo.isActive}
/>
```

### 4. Display Progress Dashboard

```typescript
import { MealProgressDashboard } from '@/features/meals/components';

// Just render it
<MealProgressDashboard />
```

### 5. Show Competitions

```typescript
import { FamilyCompetitionsScreen } from '@/features/meals/components';

<FamilyCompetitionsScreen />
```

---

## Available Event Handlers

```typescript
const {
  onRecipeCreated,       // +50 XP
  onMealPlanned,         // +30 XP
  onRecipeCooked,        // +40 XP
  onGroceryListGenerated, // +20 XP
  onPantryItemAdded,     // +10 XP
  onRecipeFavorited,     // +5 XP
  onMealShared,          // +25 XP
  onWeeklyPlanCompleted, // +100 XP
  onRecipeReviewed,      // +15 XP
  onPantryUpdated,       // +10 XP
} = useEnhancedMealGamification();
```

---

## Achievement Keys

```typescript
type AchievementKey =
  | 'FIRST_RECIPE'
  | 'WEEK_WARRIOR'
  | 'CHEF_APPRENTICE'
  | 'MASTER_CHEF'
  | 'MEAL_PREP_PRO'
  | 'GROCERY_GURU'
  | 'PANTRY_MASTER'
  | 'RECIPE_COLLECTOR'
  | 'FAMILY_FAVORITE'
  | 'INTERNATIONAL_CHEF'
  | 'HEALTH_NUT'
  | 'ZERO_WASTE';
```

---

## Streak Types

```typescript
type StreakType =
  | 'DAILY_PREP'         // Plan 1 meal/day
  | 'WEEKLY_COMPLETION'  // Complete all meals/week
  | 'COOKING'            // Cook 1 meal/day
  | 'PANTRY_UPDATE'      // Update pantry weekly
  | 'SHOPPING';          // Generate list weekly
```

---

## Competition Types

```typescript
type CompetitionType =
  | 'WEEKLY_COOKING'     // Most meals cooked (7 days)
  | 'RECIPE_DISCOVERY'   // Most new recipes (30 days)
  | 'HEALTHY_EATING'     // Most balanced meals (30 days)
  | 'MEAL_PREP_MARATHON';// Most advance planning (14 days)
```

---

## Common Patterns

### Check Multiple Achievements After Action

```typescript
const { checkAchievements, mealStats } = useEnhancedMealGamification();

useEffect(() => {
  if (mealStats) {
    checkAchievements(mealStats);
  }
}, [mealStats, checkAchievements]);
```

### Show Achievement Unlock Modal

```typescript
const { achievementModal, setAchievementModal } = useEnhancedMealGamification();

{achievementModal.achievement && (
  <AchievementUnlockModal
    isOpen={achievementModal.visible}
    onClose={() => setAchievementModal({ visible: false, achievement: null })}
    achievement={achievementModal.achievement}
  />
)}
```

### Award Custom XP Amount

```typescript
const { awardXP } = useEnhancedMealGamification();

// Award custom amount
awardXP('RECIPE_CREATED', 100, true); // 100 XP instead of default 50
```

### Get All User Stats

```typescript
const { mealStats, streaks, userStats } = useEnhancedMealGamification();

console.log({
  mealsCooked: mealStats?.mealsCooked,
  currentStreak: streaks.DAILY_PREP?.currentStreak,
  totalXP: userStats?.totalXP,
});
```

---

## Styling Tips

### Rarity Colors

```typescript
const RARITY_COLORS = {
  common: 'gray',
  rare: 'blue',
  epic: 'purple',
  legendary: 'orange',
};
```

### Streak Colors

```typescript
const getStreakColor = (days: number) => {
  if (days >= 100) return 'purple.500';
  if (days >= 30) return 'orange.500';
  if (days >= 7) return 'red.500';
  return 'yellow.500';
};
```

---

## Performance Best Practices

1. **Memoize Expensive Calculations**
```typescript
const progress = useMemo(() =>
  getAchievementProgress('MASTER_CHEF'),
  [mealStats]
);
```

2. **Debounce Stat Updates**
```typescript
const debouncedUpdate = useMemo(
  () => debounce(updateStats, 1000),
  []
);
```

3. **Use React.memo for Lists**
```typescript
const AchievementCard = React.memo(({ achievement }) => {
  // ...
});
```

---

## Troubleshooting

### XP not showing?
- Check `xpNotification.visible` is true
- Ensure XPNotification component is rendered
- Verify Redux store is connected

### Achievements not unlocking?
- Check `mealStats` is not null
- Verify achievement conditions in constants
- Call `checkAchievements(mealStats)` after stat updates

### Streaks not incrementing?
- Ensure `updateStreak(type)` is called on action
- Check date logic in streak calculation
- Verify streak type is initialized

### Charts not displaying?
- Ensure data arrays have values
- Check bar chart height prop
- Verify color props are valid NativeBase colors

---

## Testing Checklist

- [ ] XP notifications appear on all actions
- [ ] Achievements unlock at correct thresholds
- [ ] Streaks increment on consecutive days
- [ ] Streak freezes work correctly
- [ ] Progress dashboard shows accurate data
- [ ] Competitions create and update properly
- [ ] All text uses i18n
- [ ] Haptics work on iOS and Android
- [ ] Animations maintain 60fps
- [ ] Offline mode works correctly

---

## File Locations

**Components:**
```
/src/features/meals/components/
  - XPNotification.tsx
  - AchievementCard.tsx
  - AchievementUnlockModal.tsx
  - MealAchievementsScreen.tsx
  - StreakIndicator.tsx
  - MealStreaksScreen.tsx
  - MealProgressDashboard.tsx
  - FamilyCompetitionsScreen.tsx
```

**Hooks:**
```
/src/features/meals/hooks/
  - useEnhancedMealGamification.ts
```

**State:**
```
/src/features/meals/store/
  - mealStatsSlice.ts
```

**Types:**
```
/src/features/meals/types/
  - gamification.ts
```

**Constants:**
```
/src/features/meals/constants/
  - gamification.ts
```

---

## Support

For questions or issues:
1. Check the main documentation: `MEALS_PHASE_4_GAMIFICATION.md`
2. Review the implementation summary: `PHASE_4_IMPLEMENTATION_SUMMARY.md`
3. Examine the hook implementation: `useEnhancedMealGamification.ts`
4. Review Redux slice: `mealStatsSlice.ts`

---

**Version:** 1.0.0
**Last Updated:** 2025-11-14
