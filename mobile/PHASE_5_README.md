# Phase 5: Production Readiness - Quick Start

This README provides a quick reference for Phase 5 implementation of the NestQuest Meals feature.

---

## What's Been Completed ✅

### 1. Internationalization (i18n)
- **3 complete translation files** with 300+ keys each (English, Spanish, French)
- **900+ total translations** covering all UI text
- **Pluralization and interpolation** support
- **Location:** `/mobile/src/i18n/locales/{en,es,fr}/meals.json`

### 2. Offline Infrastructure
- **OfflineStorage service** for caching and sync queue management
- **SyncService** for network monitoring and auto-sync
- **OfflineBanner component** for UI feedback
- **Location:** `/mobile/src/features/meals/services/` and `/mobile/src/features/meals/components/`

### 3. Testing Foundation
- **mealsSlice unit tests** with 25+ test cases
- **Test utilities and patterns** established
- **Location:** `/mobile/src/features/meals/__tests__/unit/`

### 4. Documentation
- **Comprehensive implementation guide** (PHASE_5_IMPLEMENTATION_GUIDE.md)
- **Detailed summary document** (PHASE_5_IMPLEMENTATION_SUMMARY.md)
- **This quick start guide** (PHASE_5_README.md)

---

## What's Remaining 🔄

### High Priority (Do First)
1. **Update components with i18n** (~30 files)
   - Replace hardcoded strings with `t()` calls
   - Test language switching

2. **Complete unit tests** (6 files)
   - mealStatsSlice.test.ts
   - useMealGamification.test.ts
   - useEnhancedMealGamification.test.ts
   - offlineStorage.test.ts
   - syncService.test.ts

3. **Integrate offline support** into Redux actions
   - Add offline caching to fetch operations
   - Add sync queue to write operations

### Medium Priority (Do Next)
4. **Component tests** (6 files)
   - MealCalendar, RecipeCard, SmartShoppingList
   - MealAchievementsScreen, MealProgressDashboard, OfflineBanner

5. **Integration tests** (4 workflows)
   - Recipe search and filter
   - Meal planning end-to-end
   - Shopping list generation
   - Achievement unlocking

### Lower Priority (Do Last)
6. **E2E tests** (5 scenarios)
   - Create and view meal plan
   - Search and favorite recipes
   - Generate shopping list
   - Earn XP and unlock achievements
   - Offline mode functionality

7. **Performance optimization**
   - Memoization (React.memo, useCallback, useMemo)
   - List virtualization (FlatList)
   - Image optimization (expo-image)
   - Lazy loading

---

## Quick Start Guide

### 1. Using i18n in Components

```typescript
import { useTranslation } from 'react-i18next';

const MyComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box>
      {/* Simple translation */}
      <Text>{t('meals.achievements.title')}</Text>

      {/* With interpolation */}
      <Text>{t('meals.xp.earned', { amount: 50 })}</Text>

      {/* With pluralization */}
      <Text>{t('meals.recipes.count', { count: recipes.length })}</Text>
    </Box>
  );
};
```

### 2. Using Offline Support

```typescript
import { OfflineStorage } from '@/features/meals/services/offlineStorage';
import { SyncService } from '@/features/meals/services/syncService';

// Initialize sync service (in app root)
useEffect(() => {
  SyncService.initialize();
  return () => SyncService.shutdown();
}, []);

// Add offline banner to screens
import { OfflineBanner } from '@/features/meals/components/OfflineBanner';

const MyScreen = () => (
  <Box flex={1}>
    <OfflineBanner />
    {/* Rest of screen */}
  </Box>
);

// Queue offline changes
const handleCreate = async (recipe: Recipe) => {
  // Update local cache optimistically
  await OfflineStorage.cacheRecipe(recipe);

  // Add to sync queue
  await OfflineStorage.addToSyncQueue({
    type: 'create',
    entity: 'recipe',
    data: recipe,
  });
};
```

### 3. Writing Unit Tests

```typescript
import { configureStore } from '@reduxjs/toolkit';
import mealsReducer, { fetchRecipes } from '../store/mealsSlice';

describe('mealsSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: { meals: mealsReducer },
    });
  });

  it('should fetch recipes successfully', () => {
    const mockRecipes = [{ id: '1', name: 'Pasta' }];
    store.dispatch(fetchRecipes.fulfilled(mockRecipes, '', undefined));

    const state = store.getState().meals;
    expect(state.recipes).toEqual(mockRecipes);
  });
});
```

### 4. Writing Component Tests

```typescript
import { render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { configureStore } from '@reduxjs/toolkit';

const renderWithProviders = (component) => {
  const store = configureStore({ reducer: {} });
  const inset = { frame: { x: 0, y: 0 }, insets: { top: 0 } };

  return render(
    <Provider store={store}>
      <NativeBaseProvider initialWindowMetrics={inset}>
        {component}
      </NativeBaseProvider>
    </Provider>
  );
};

describe('MyComponent', () => {
  it('should render', () => {
    const { getByText } = renderWithProviders(<MyComponent />);
    expect(getByText('Expected Text')).toBeTruthy();
  });
});
```

---

## Testing Commands

```bash
# Run all meals tests
npm test features/meals

# Run with coverage
npm test features/meals --coverage

# Watch mode
npm test features/meals --watch

# E2E tests
npm run e2e:build:ios
npm run e2e:test:ios

# Type check
npm run type-check

# Lint
npm run lint
```

---

## Key Files Reference

### i18n
- `/mobile/src/i18n/locales/en/meals.json` - English translations
- `/mobile/src/i18n/locales/es/meals.json` - Spanish translations
- `/mobile/src/i18n/locales/fr/meals.json` - French translations

### Offline Support
- `/mobile/src/features/meals/services/offlineStorage.ts` - Storage service
- `/mobile/src/features/meals/services/syncService.ts` - Sync service
- `/mobile/src/features/meals/components/OfflineBanner.tsx` - UI component

### Tests
- `/mobile/src/features/meals/__tests__/unit/mealsSlice.test.ts` - Example unit test
- `/mobile/src/features/meals/__tests__/` - Test directory

### Documentation
- `/mobile/PHASE_5_IMPLEMENTATION_GUIDE.md` - Detailed guide
- `/mobile/PHASE_5_IMPLEMENTATION_SUMMARY.md` - Summary and status
- `/mobile/PHASE_5_README.md` - This file

---

## Translation Keys Structure

```json
{
  "meals": {
    "screens": { /* Screen titles */ },
    "achievements": { /* Achievement UI */ },
    "streaks": { /* Streak tracking */ },
    "progress": { /* Dashboard metrics */ },
    "competitions": { /* Family competitions */ },
    "xp": { /* XP notifications */ },
    "recipes": { /* Recipe management */ },
    "mealPlans": { /* Meal planning */ },
    "shopping": { /* Shopping lists */ },
    "pantry": { /* Pantry management */ },
    "calendar": { /* Calendar views */ },
    "preferences": { /* User preferences */ },
    "validation": { /* Form validation */ },
    "errors": { /* Error messages */ },
    "offline": { /* Offline mode */ },
    "notifications": { /* Push notifications */ },
    "accessibility": { /* Screen reader labels */ }
  }
}
```

---

## Success Metrics

### Coverage Targets
- **Redux slices:** 80%
- **Hooks/services:** 80%
- **Components:** 70%
- **Overall:** 70% minimum

### Performance Targets
- **Load time:** < 2 seconds
- **Frame rate:** 60fps sustained
- **Memory:** < 150MB
- **Bundle size:** < 500KB

---

## Common Patterns

### i18n with Pluralization
```typescript
// Translation file
"item": "{{count}} item",
"item_plural": "{{count}} items"

// Usage
t('meals.shopping.item', { count: 1 })  // "1 item"
t('meals.shopping.item', { count: 5 })  // "5 items"
```

### Memoization
```typescript
// Memoize component
const MyComponent = memo(({ data }) => { ... });

// Memoize callback
const handlePress = useCallback(() => { ... }, [deps]);

// Memoize value
const value = useMemo(() => expensiveCalc(), [deps]);
```

### Virtualized Lists
```typescript
<FlatList
  data={items}
  renderItem={({ item }) => <ItemCard item={item} />}
  keyExtractor={(item) => item.id}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
  initialNumToRender={10}
  windowSize={5}
  removeClippedSubviews={true}
/>
```

---

## Troubleshooting

### i18n not working
- Check i18n is initialized in app root
- Verify translation keys exist in JSON files
- Check for typos in key paths
- Ensure `useTranslation()` is called in component

### Tests failing
- Check mock setup is correct
- Verify NativeBaseProvider is provided
- Ensure Redux store is configured
- Check async operations are awaited

### Offline sync issues
- Verify NetInfo is installed: `npm install @react-native-community/netinfo`
- Check SyncService is initialized
- Verify network permissions in app.json
- Check AsyncStorage permissions

### Performance issues
- Profile with React DevTools
- Check for unnecessary re-renders
- Verify lists are virtualized
- Check image sizes and caching

---

## Next Steps

1. **Read** PHASE_5_IMPLEMENTATION_GUIDE.md for detailed instructions
2. **Start** with high-priority i18n component updates
3. **Write** remaining unit tests
4. **Implement** performance optimizations
5. **Validate** all success criteria
6. **Test** on real devices
7. **Document** any issues or improvements

---

## Support

For questions or issues:
1. Check PHASE_5_IMPLEMENTATION_GUIDE.md
2. Review PHASE_5_IMPLEMENTATION_SUMMARY.md
3. Refer to existing test examples
4. Check NestQuest documentation

---

**Last Updated:** November 14, 2025
**Version:** 1.0
**Status:** In Progress
