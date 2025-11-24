# Meals Feature - Quick Start Guide for Developers

## 🎯 Overview
This guide helps developers quickly onboard to the NestQuest Meals feature implementation.

**Current Status:** 37% Complete → Target: 100% Production Ready
**Timeline:** 5 weeks (208 hours)
**Mock Data:** ✅ Full year available (52 meal plans, 50+ recipes)

---

## 📁 Project Structure

```
mobile/
├── app/(drawer)/                    # Route files
│   ├── meal-planner.tsx            # ⚠️ Placeholder - needs connection
│   ├── recipe-finder.tsx           # ⚠️ Placeholder - needs connection
│   ├── grocery-list.tsx            # ⚠️ Placeholder - needs connection
│   └── pantry.tsx                  # ❌ Needs creation
│
├── src/features/meals/
│   ├── components/                 # UI Components
│   │   ├── RecipeForm.tsx         # ✅ Exists
│   │   └── ...                    # ❌ Need: RecipeCard, MealCalendar, etc.
│   │
│   ├── screens/                   # Screen Components
│   │   ├── MealPlannerScreen.tsx  # ✅ Functional
│   │   ├── RecipeFinderScreen.tsx # ✅ Functional
│   │   ├── GroceryListScreen.tsx  # ✅ Functional
│   │   └── PantryManagementScreen.tsx # ✅ Functional
│   │
│   ├── services/                  # API & Data
│   │   ├── MealsApi.ts           # ✅ 100% Complete (all methods)
│   │   └── mockMealsData.ts      # ✅ Full year of data
│   │
│   ├── store/                     # Redux State
│   │   └── mealsSlice.ts         # ✅ 37 async thunks
│   │
│   ├── types/                     # TypeScript
│   │   └── meals.ts              # ✅ Complete types
│   │
│   ├── hooks/                     # Custom Hooks
│   │   └── ...                   # ❌ Need: useMealGamification, etc.
│   │
│   └── constants/                 # Constants
│       └── ...                   # ❌ Need: XP events, achievements
│
└── src/features/gamification/     # Existing System
    └── store/gamificationSlice.ts # Use addXP, achievements
```

---

## 🚀 Getting Started

### Prerequisites
```bash
cd mobile
npm install
```

### Key Commands
```bash
# Development
npm start              # Start Expo
npm run ios           # Run iOS simulator
npm run android       # Run Android emulator

# Testing
npm test              # Run tests
npm run type-check    # TypeScript validation

# Code Quality
npm run lint          # ESLint
npm run lint:fix      # Auto-fix
```

---

## 📚 Key Files & What They Do

### 1. **MealsApi.ts** - Your Data Source ✅
Location: `src/features/meals/services/MealsApi.ts`

**All methods work with mock data:**
```typescript
import { MealsApi } from '@/features/meals/services/MealsApi';

// Get recipes (with filters)
const recipes = await MealsApi.getRecipes({
  cuisine: ['Italian'],
  category: ['dinner'],
  maxPrepTime: 30
});

// Get meal plans for family
const mealPlans = await MealsApi.getMealPlans('family-001');

// Generate AI meal plan
const plan = await MealsApi.generateMealPlan(
  'family-001',
  new Date('2024-12-16'),
  new Date('2024-12-22')
);

// Get pantry items expiring soon
const expiring = await MealsApi.getExpiringItems('family-001', 7);
```

### 2. **mealsSlice.ts** - Redux State ✅
Location: `src/features/meals/store/mealsSlice.ts`

**37 async thunks available:**
```typescript
import { useAppDispatch, useAppSelector } from '@/store';
import {
  fetchRecipesThunk,
  fetchMealPlansThunk,
  createMealPlanThunk,
  markMealCompletedThunk
} from '@/features/meals/store/mealsSlice';

// In component:
const dispatch = useAppDispatch();
const recipes = useAppSelector(state => state.meals.recipes);

// Fetch data
useEffect(() => {
  dispatch(fetchRecipesThunk({ category: ['dinner'] }));
}, [dispatch]);
```

### 3. **mockMealsData.ts** - Test Data ✅
Location: `src/features/meals/services/mockMealsData.ts`

**What's available:**
- 50+ recipes (all cuisines, difficulties)
- 52 weekly meal plans (full year)
- Shopping lists with pricing
- Pantry items with expiration
- Family preferences
- AI meal suggestions

---

## 🎮 Gamification Integration

### Existing System (Use This!)
```typescript
// Location: src/features/gamification/store/gamificationSlice.ts

import { addXP, unlockAchievement } from '@/features/gamification/store/gamificationSlice';

// Award XP
dispatch(addXP({
  userId: 'user-001',
  xp: 25,
  source: 'meal_prepared'
}));

// Unlock achievement
dispatch(unlockAchievement({
  userId: 'user-001',
  achievementId: 'first_meal_plan'
}));
```

### What You Need to Create
```typescript
// 1. Create: src/features/meals/hooks/useMealGamification.ts
export const useMealGamification = () => {
  const dispatch = useAppDispatch();

  const awardMealXP = (eventType: string, userId: string) => {
    const xp = MEAL_XP_EVENTS[eventType];
    dispatch(addXP({ userId, xp, source: `meal_${eventType}` }));
  };

  return { awardMealXP };
};

// 2. Create: src/features/meals/constants/mealXPEvents.ts
export const MEAL_XP_EVENTS = {
  MEAL_PREPARED: 25,
  WEEK_PLANNED: 50,
  RECIPE_TRIED: 30,
  // ... more events
};

// 3. Use it:
const { awardMealXP } = useMealGamification();
awardMealXP('MEAL_PREPARED', userId);
```

---

## 🔌 Connecting Screens to Routes

### Current Problem
```typescript
// app/(drawer)/meal-planner.tsx - PLACEHOLDER
export default function MealPlannerRoute() {
  return <Text>Meal Planner - Coming Soon</Text>;  // ❌ Not functional
}
```

### Solution (Week 1, Ticket MEAL-001)
```typescript
// app/(drawer)/meal-planner.tsx - CONNECTED
import MealPlannerScreen from '@/features/meals/screens/MealPlannerScreen';
import { Stack } from 'expo-router';

export default function MealPlannerRoute() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Meal Planner',
          headerShown: true
        }}
      />
      <MealPlannerScreen />  // ✅ Functional
    </>
  );
}
```

**Apply this pattern to:**
- `recipe-finder.tsx`
- `grocery-list.tsx`
- Create new `pantry.tsx`

---

## 🎨 Component Patterns

### RecipeCard Component (Need to Create)
```typescript
// src/features/meals/components/RecipeCard.tsx
import { Pressable, Box, Image, Text, Badge } from 'native-base';

export const RecipeCard = ({ recipe, onPress }: RecipeCardProps) => {
  return (
    <Pressable onPress={() => onPress(recipe.id)}>
      <Box borderRadius="lg" overflow="hidden" shadow={2}>
        <Image source={{ uri: recipe.imageUrl }} h={200} />
        <VStack p={4} space={2}>
          <Text fontSize="lg" fontWeight="bold">{recipe.title}</Text>
          <HStack space={2}>
            <Badge>{recipe.difficulty}</Badge>
            <Badge>{recipe.cuisine}</Badge>
          </HStack>
          <Text>⏱️ {recipe.prepTime + recipe.cookTime} min</Text>
          <Text>🔥 {recipe.nutrition.calories} cal</Text>
        </VStack>
      </Box>
    </Pressable>
  );
};
```

### EmptyState Component (Need to Create)
```typescript
// src/features/meals/components/EmptyStates.tsx
export const EmptyMealPlan = ({ onCreatePlan }: Props) => {
  return (
    <VStack space={4} alignItems="center" py={12}>
      <Text fontSize="6xl">🍽️</Text>
      <Text fontSize="xl" fontWeight="bold">No Meal Plan Yet</Text>
      <Text color="gray.500">Start planning delicious meals</Text>
      <Button onPress={onCreatePlan}>Create Meal Plan</Button>
    </VStack>
  );
};
```

---

## 🧪 Testing Your Work

### Manual Testing Checklist
```bash
# 1. Start app
npm start

# 2. Navigate to Meal Planner
# - Open drawer
# - Tap "Meal Planner"
# - Should see actual screen (not placeholder)

# 3. Test data loading
# - Verify recipes load
# - Check meal plans display
# - Ensure shopping list appears

# 4. Test interactions
# - Tap recipe card → detail view
# - Mark meal complete → XP awarded
# - Generate shopping list → items appear

# 5. Test gestures (Week 3)
# - Swipe meal card
# - Drag to reorder
# - Pull to refresh
```

### Automated Testing
```typescript
// src/features/meals/__tests__/mealsSlice.test.ts
describe('mealsSlice', () => {
  it('should fetch recipes successfully', async () => {
    const mockRecipes = [{ id: '1', title: 'Pancakes' }];
    MealsApi.getRecipes = jest.fn().mockResolvedValue(mockRecipes);

    const dispatch = jest.fn();
    await fetchRecipesThunk()(dispatch, () => ({}), undefined);

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: fetchRecipesThunk.fulfilled.type,
        payload: mockRecipes,
      })
    );
  });
});
```

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot find module '@/features/meals/...'"
**Solution:**
```typescript
// Make sure path alias is configured in:
// - tsconfig.json
// - babel.config.js

// Use correct import:
import { MealsApi } from '@/features/meals/services/MealsApi';  // ✅
import { MealsApi } from '../services/MealsApi';                // ❌
```

### Issue: "Redux state not updating"
**Solution:**
```typescript
// Use typed hooks:
import { useAppDispatch, useAppSelector } from '@/store';  // ✅

const dispatch = useAppDispatch();  // ✅ Typed
const recipes = useAppSelector(state => state.meals.recipes);  // ✅ Typed

// NOT:
import { useDispatch, useSelector } from 'react-redux';  // ❌ Untyped
```

### Issue: "Navigation not working"
**Solution:**
```typescript
// Use navigation utilities:
import { router } from '@/utils/navigation';  // ✅

router.push('/recipe/[id]', { id: recipeId });  // ✅

// NOT:
import { useNavigation } from '@react-navigation/native';  // ❌
```

### Issue: "Gamification XP not awarding"
**Solution:**
```typescript
// Import from gamification slice:
import { addXP } from '@/features/gamification/store/gamificationSlice';  // ✅

dispatch(addXP({ userId, xp: 25, source: 'meal_prepared' }));

// Check Redux DevTools to verify action dispatched
```

---

## 📖 Documentation References

### Internal Docs
- [CLAUDE.md](./CLAUDE.md) - Project overview and conventions
- [MEALS_IMPLEMENTATION_PLAN.md](./MEALS_IMPLEMENTATION_PLAN.md) - Full implementation plan
- [MEALS_MOCK_DATA_SUMMARY.md](./MEALS_MOCK_DATA_SUMMARY.md) - Mock data details

### External Docs
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [NativeBase](https://docs.nativebase.io/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)

---

## 💡 Pro Tips

### 1. **Use Mock Data Liberally**
```typescript
// Don't wait for backend - full year of data ready!
const mealPlans = await MealsApi.getMealPlans('family-001');  // 52 weeks!
const recipes = await MealsApi.getRecipes();  // 50+ recipes!
```

### 2. **Redux DevTools**
```typescript
// Install Redux DevTools extension for Chrome
// Monitor all actions and state changes
// Time-travel debugging available
```

### 3. **Hot Reload**
```typescript
// Make changes and see instantly
// No need to restart app
// Cmd+D (iOS) or Cmd+M (Android) for dev menu
```

### 4. **TypeScript IntelliSense**
```typescript
// VS Code shows all available methods
MealsApi.  // <-- Autocomplete shows all methods!
```

### 5. **Console Logging**
```typescript
// Use console.log liberally during development
console.log('Recipe:', recipe);
console.log('Meal Plan:', mealPlan);

// Check Metro bundler terminal for logs
```

---

## ⚡ Week 1 Quick Wins Checklist

### Day 1-2: Route Connections (MEAL-001)
- [ ] Modify `meal-planner.tsx` - connect MealPlannerScreen
- [ ] Modify `recipe-finder.tsx` - connect RecipeFinderScreen
- [ ] Modify `grocery-list.tsx` - connect GroceryListScreen
- [ ] Test navigation to all 3 screens
- [ ] Verify data loads in each screen

### Day 3: Pantry Route (MEAL-002)
- [ ] Create `pantry.tsx` route file
- [ ] Connect PantryManagementScreen
- [ ] Add to drawer menu
- [ ] Test navigation and data loading

### Day 4-5: Gamification (MEAL-003)
- [ ] Create `useMealGamification.ts` hook
- [ ] Define `MEAL_XP_EVENTS` constant
- [ ] Define `MEAL_ACHIEVEMENTS` constant
- [ ] Integrate with existing gamification
- [ ] Test XP awards on meal completion

**By end of Week 1:**
✅ All screens accessible via navigation
✅ Mock data displaying correctly
✅ Basic gamification working

---

## 📞 Need Help?

### Resources
1. Check [MEALS_IMPLEMENTATION_PLAN.md](./MEALS_IMPLEMENTATION_PLAN.md) for detailed specs
2. Review [MEALS_MOCK_DATA_SUMMARY.md](./MEALS_MOCK_DATA_SUMMARY.md) for data structure
3. Look at existing screens for patterns
4. Ask team for code review

### Common Questions

**Q: Where do I start?**
A: Week 1, Ticket MEAL-001. Connect the placeholder routes.

**Q: How do I get mock data?**
A: Use `MealsApi` - all methods return realistic data.

**Q: Where's the gamification system?**
A: `src/features/gamification/store/gamificationSlice.ts`

**Q: How do I test my changes?**
A: Run `npm start`, navigate to your screen, verify behavior.

**Q: What if I break something?**
A: Run `npm run type-check` to find TypeScript errors.

---

**Good luck! You've got this! 🚀**

*Last Updated: 2024-11-14*
*Version: 1.0*
*Next Review: Before Week 1 Sprint*
