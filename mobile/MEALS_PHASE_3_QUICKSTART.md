# Phase 3 Quick Start Guide

**Get started with gestures, animations, and haptics in 5 minutes**

## Installation

Phase 3 dependencies are already installed:

```bash
cd mobile
npm install  # Dependencies already added: expo-haptics, lottie-react-native
```

## 1. Add Swipe-to-Delete to Shopping List

**File:** `/mobile/src/features/meals/components/ShoppingList/SmartShoppingList.tsx`

```typescript
import { SwipeableRow } from '../Gestures';

// Wrap your list items
const renderItem = (item: ShoppingListItem) => (
  <SwipeableRow
    rightActions={[
      {
        icon: 'pencil',
        label: t('meals.edit'),
        color: '#ffffff',
        backgroundColor: theme.colors.primary,
        onPress: () => onEditItem(item),
      },
      {
        icon: 'trash',
        label: t('meals.delete'),
        color: '#ffffff',
        backgroundColor: theme.colors.error,
        onPress: () => onDeleteItem(item.id),
        hapticType: 'warning',
      },
    ]}
  >
    <ShoppingListItemCard item={item} />
  </SwipeableRow>
);
```

**Result:** Users can now swipe left to reveal edit/delete actions with haptic feedback.

---

## 2. Add Pull-to-Refresh to Meal Planner

**File:** `/mobile/app/(drawer)/meal-planner.tsx`

```typescript
import { PullToRefresh } from '@/features/meals/components/Gestures';

export default function MealPlannerScreen() {
  const handleRefresh = async () => {
    await dispatch(fetchMeals());
  };

  return (
    <PullToRefresh onRefresh={handleRefresh} title="Pull to refresh meals">
      <ScrollView>
        <MealCalendar meals={meals} />
      </ScrollView>
    </PullToRefresh>
  );
}
```

**Result:** Users can pull down to refresh meal data with visual and haptic feedback.

---

## 3. Replace Meal Calendar with Enhanced Version

**File:** `/mobile/app/(drawer)/meal-planner.tsx`

```typescript
// Before
import { MealCalendar } from '@/features/meals/components/MealCalendar';

// After
import { EnhancedMealCalendar } from '@/features/meals/components/MealCalendar/EnhancedMealCalendar';

<EnhancedMealCalendar
  meals={meals}
  startDate={startOfWeek}
  endDate={endOfWeek}
  onMealPress={handleMealPress}
  onDayPress={handleDayPress}
  onMealDelete={handleDelete}      // New: Swipe to delete
  onMealEdit={handleEdit}           // New: Swipe to edit
  onMealDuplicate={handleDuplicate} // New: Swipe to duplicate
  initialViewMode="week"            // New: Day/Week/Month views
  density="comfortable"             // New: Compact/Comfortable/Spacious
/>
```

**Result:** Beautiful calendar with:
- Gradient meal cards
- Nutritional badges
- Swipe actions
- Multiple view modes
- Smooth animations

---

## 4. Add Quick-Add FAB

**File:** `/mobile/app/(drawer)/meal-planner.tsx`

```typescript
import { QuickAddFAB } from '@/features/meals/components/QuickAdd/QuickAddFAB';

export default function MealPlannerScreen() {
  return (
    <View style={styles.container}>
      {/* Your existing content */}
      <EnhancedMealCalendar {...props} />

      {/* Add FAB at bottom */}
      <QuickAddFAB
        recentMeals={recentMeals}
        favoriteMeals={favoriteMeals}
        templates={mealTemplates}
        smartSuggestions={smartSuggestions}
        onMealSelect={handleQuickAdd}
        onTemplateSelect={handleTemplateApply}
        position="bottom-right"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative', // Important for FAB positioning
  },
});
```

**Result:** Floating action button with:
- Pulse animation
- Bottom sheet with tabs
- Recent meals carousel
- Smart suggestions
- One-tap meal addition

---

## 5. Add Animated Empty States

**File:** `/mobile/src/features/meals/screens/RecipeDiscoveryScreen.tsx`

```typescript
import { AnimatedEmptyState } from '@/features/meals/components/AnimatedEmptyStates';

export default function RecipeDiscoveryScreen() {
  if (isLoading) {
    return <AnimatedEmptyState type="loading" />;
  }

  if (recipes.length === 0) {
    return (
      <AnimatedEmptyState
        type="noRecipes"
        actionLabel="Discover Recipes"
        onAction={() => navigation.navigate('/recipes/discover')}
      />
    );
  }

  return <RecipeList recipes={recipes} />;
}
```

**Result:** Beautiful empty states with:
- Lottie animations (or fallback icons)
- Helpful messages
- Action buttons
- Reduced motion support

---

## 6. Add Loading Skeletons

**File:** `/mobile/src/features/meals/screens/RecipeDiscoveryScreen.tsx`

```typescript
import { RecipeCardSkeleton } from '@/features/meals/components/AnimatedEmptyStates';

export default function RecipeDiscoveryScreen() {
  if (isLoading) {
    return (
      <VStack space={2} p={4}>
        <RecipeCardSkeleton />
        <RecipeCardSkeleton />
        <RecipeCardSkeleton />
      </VStack>
    );
  }

  return <RecipeList recipes={recipes} />;
}
```

**Result:** Shimmer loading skeletons while data loads.

---

## 7. Add Haptic Feedback to Actions

**File:** Anywhere in your meals feature

```typescript
import { successHaptic, warningHaptic, errorHaptic } from '@/features/meals/utils/haptics';

const handleAddMeal = async () => {
  try {
    await dispatch(addMeal(meal));
    successHaptic(); // Trigger success vibration
    toast.show({ title: 'Meal added!' });
  } catch (error) {
    errorHaptic(); // Trigger error vibration
    toast.show({ title: 'Failed to add meal' });
  }
};

const handleDeleteMeal = () => {
  warningHaptic(); // Trigger warning vibration
  Alert.alert('Delete meal?', 'This cannot be undone', [
    { text: 'Cancel' },
    { text: 'Delete', onPress: () => dispatch(deleteMeal(id)) },
  ]);
};
```

**Result:** Tactile feedback enhances user experience.

---

## 8. Add Long Press Menu

**File:** `/mobile/src/features/meals/components/RecipeCard.tsx`

```typescript
import { LongPressMenu } from '@/features/meals/components/Gestures';

const RecipeCard = ({ recipe }) => {
  const actions = [
    { label: 'View Details', icon: 'eye', onPress: () => handleView(recipe) },
    { label: 'Add to Favorites', icon: 'heart', onPress: () => handleFavorite(recipe) },
    { label: 'Share', icon: 'share', onPress: () => handleShare(recipe) },
    { label: 'Delete', icon: 'trash', onPress: () => handleDelete(recipe), destructive: true },
  ];

  return (
    <LongPressMenu actions={actions} longPressDuration={500}>
      <Box style={styles.card}>
        {/* Recipe card content */}
      </Box>
    </LongPressMenu>
  );
};
```

**Result:** Long press reveals context menu with actions.

---

## Common Patterns

### Pattern 1: List with Swipe & Pull-to-Refresh

```typescript
<PullToRefresh onRefresh={handleRefresh}>
  <FlatList
    data={items}
    renderItem={({ item }) => (
      <SwipeableRow rightActions={swipeActions}>
        <ItemCard item={item} />
      </SwipeableRow>
    )}
  />
</PullToRefresh>
```

### Pattern 2: Loading → Empty → Content

```typescript
if (isLoading) return <RecipeCardSkeleton />;
if (items.length === 0) return <AnimatedEmptyState type="noRecipes" />;
return <RecipeList recipes={items} />;
```

### Pattern 3: Action with Haptic + Toast

```typescript
const handleAction = async () => {
  mediumHaptic();
  try {
    await performAction();
    successHaptic();
    toast.show({ title: 'Success!' });
  } catch (error) {
    errorHaptic();
    toast.show({ title: 'Failed!' });
  }
};
```

---

## Accessibility Quick Checks

1. **Enable Reduced Motion:**
   - iOS: Settings → Accessibility → Motion → Reduce Motion
   - Android: Settings → Accessibility → Remove animations

2. **Test with Screen Reader:**
   - iOS: Enable VoiceOver
   - Android: Enable TalkBack

3. **Verify:**
   - [ ] All animations disabled when reduced motion on
   - [ ] All haptics disabled when reduced motion on
   - [ ] Alternative buttons visible for gestures
   - [ ] Screen reader announces actions correctly

---

## Pro Tips

1. **Always provide alternatives to gestures:**
   ```typescript
   <LongPressMenu
     actions={actions}
     showMenuButton={true}  // Shows "..." button
   />
   ```

2. **Use correct haptic types:**
   - Light: Toggle, check
   - Medium: Add, complete
   - Heavy: Delete
   - Success: Confirmation
   - Warning: Destructive action
   - Error: Validation failure

3. **Respect reduced motion:**
   - All components automatically detect it
   - No additional code needed
   - Test with it enabled

4. **Keep animations short:**
   - Fade: 200-300ms
   - Slide: 250-350ms
   - Spring: Let Reanimated decide

5. **Haptics are subtle:**
   - Don't overuse (only meaningful interactions)
   - Always pair with visual feedback
   - Never rely on haptics alone

---

## Troubleshooting

**Haptics not working:**
- Check device settings (haptics enabled)
- Test on real device (not simulator)
- Verify reduced motion is off

**Animations not smooth:**
- Use `useNativeDriver: true`
- Avoid state updates during animation
- Use Reanimated for complex animations

**Gestures conflict with scroll:**
- Adjust swipe threshold
- Use `friction` prop in Swipeable
- Test on real device

**Empty states not showing:**
- Check conditional rendering
- Verify data is actually empty
- Check console for errors

---

## Next Steps

1. Add gestures to all list screens
2. Replace old calendar with enhanced version
3. Add pull-to-refresh everywhere
4. Replace empty states with animated versions
5. Add haptics to all user actions
6. Test with accessibility features enabled

**Estimated time:** 2-4 hours for full integration

---

**Happy coding!** 🎉

For detailed documentation, see [MEALS_PHASE_3_IMPLEMENTATION.md](./MEALS_PHASE_3_IMPLEMENTATION.md)
