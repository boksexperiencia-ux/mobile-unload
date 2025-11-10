# 28 Auto-Converted Screens That Need Polishing

## Overview
These screens were auto-converted with the conversion script. They have 100% business logic preserved but need manual polish to be production-ready.

---

## Polishing Checklist (Per Screen)
- [ ] Fix TypeScript errors
- [ ] Add React/useState imports if missing
- [ ] Add ScrollView/KeyboardAvoidingView wrappers
- [ ] Convert remaining web elements (Select, Switch, TextArea)
- [ ] Fix event handlers (onChange → onChangeText)
- [ ] Add i18n translations (replace all hardcoded strings)
- [ ] Add NativeBase styling (remove placeholder styles)
- [ ] Add accessibility labels
- [ ] Add loading states
- [ ] Add error handling
- [ ] Test on iOS
- [ ] Test on Android
- [ ] Create app route
- [ ] Update feature index.ts

---

## HIGH Priority (19 screens) - Week 1-3

### Budget Feature (6 screens)
1. **BudgetSettingsScreen.tsx** (40KB - LARGE)
   - Location: `src/features/budget/screens/`
   - Complexity: High (many settings)
   - Estimated: 4-5 hours

2. **SummaryScreen.tsx** (18KB)
   - Location: `src/features/budget/screens/`
   - Complexity: Medium (dashboard)
   - Estimated: 3-4 hours

3. **AlertsCenterScreen.tsx** (29KB - LARGE)
   - Location: `src/features/budget/screens/`
   - Complexity: High (notifications)
   - Estimated: 4-5 hours

4. **ReportsChartsScreen.tsx** (23KB)
   - Location: `src/features/budget/screens/`
   - Complexity: High (charts)
   - Estimated: 5-6 hours
   - Note: May need react-native-chart-kit

5. **GoalsEnvelopesScreen.tsx** (35KB - VERY LARGE)
   - Location: `src/features/budget/screens/`
   - Complexity: Very High
   - Estimated: 6-7 hours

6. **GoalsHistoryScreen.tsx** (31KB - LARGE)
   - Location: `src/features/budget/screens/`
   - Complexity: High
   - Estimated: 5-6 hours

**Budget Total: 27-33 hours**

---

### Monetization Feature (6 screens)
1. **AddEditSubscriptionScreen.tsx** (28KB - LARGE)
   - Location: `src/features/monetization/screens/`
   - Complexity: High (complex form)
   - Estimated: 4-5 hours

2. **CheckoutScreen.tsx**
   - Location: `src/features/monetization/screens/`
   - Complexity: High (payment flow)
   - Estimated: 5-6 hours
   - Note: Critical for revenue

3. **ManageSubscriptionScreen.tsx**
   - Location: `src/features/monetization/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

4. **PaymentMethodsScreen.tsx**
   - Location: `src/features/monetization/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

5. **BillingHistoryScreen.tsx**
   - Location: `src/features/monetization/screens/`
   - Complexity: Medium (list view)
   - Estimated: 2-3 hours

6. **SubscriptionDetailScreen.tsx** (30KB - LARGE)
   - Location: `src/features/monetization/screens/`
   - Complexity: High
   - Estimated: 4-5 hours

**Monetization Total: 21-27 hours**

---

### Meals Feature (2 screens)
1. **RecipeDetailScreen.tsx** (23KB)
   - Location: `src/features/meals/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

2. **RecipeFavoritesScreen.tsx** (29KB - LARGE)
   - Location: `src/features/meals/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

**Meals Total: 6-8 hours**

---

### Missions Feature (5 screens)
1. **CreateHelperTaskScreen.tsx** (25KB)
   - Location: `src/features/missions/screens/`
   - Complexity: High (form)
   - Estimated: 4-5 hours

2. **HelperDashboardScreen.tsx** (35KB - VERY LARGE)
   - Location: `src/features/missions/screens/`
   - Complexity: Very High (dashboard)
   - Estimated: 6-7 hours

3. **TasksWithHelpersScreen.tsx** (42KB - LARGEST!)
   - Location: `src/features/missions/screens/`
   - Complexity: Very High
   - Estimated: 7-8 hours

4. **RoutinesScreen.tsx** (9KB)
   - Location: `src/features/missions/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

5. **HelperLoginScreen.tsx** (15KB)
   - Location: `src/features/auth/screens/`
   - Complexity: Medium (auth form)
   - Estimated: 3-4 hours

**Missions Total: 23-28 hours**

---

### Sync Feature (2 screens)
1. **GoogleCalendarIntegrationScreen.tsx** (11KB)
   - Location: `src/features/sync/screens/`
   - Complexity: Medium (OAuth)
   - Estimated: 3-4 hours

2. **BackupExportScreen.tsx** (12KB)
   - Location: `src/features/sync/screens/`
   - Complexity: Medium
   - Estimated: 2-3 hours

**Sync Total: 5-7 hours**

---

## MEDIUM Priority (9 screens) - Week 4-5

### Health Feature (3 screens)
1. **MedicineCabinetScreen.tsx** (15KB)
   - Location: `src/features/health/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

2. **MemberHealthScreen.tsx** (31KB - LARGE)
   - Location: `src/features/health/screens/`
   - Complexity: High
   - Estimated: 5-6 hours

3. **InsuranceScreen.tsx** (12KB)
   - Location: `src/features/health/screens/`
   - Complexity: Medium
   - Estimated: 2-3 hours

**Health Total: 10-13 hours**

---

### Family Feature (2 screens)
1. **ChildsFriendsScreen.tsx** (7KB)
   - Location: `src/features/family/screens/`
   - Complexity: Low-Medium
   - Estimated: 2-3 hours

2. **PetCareScreen.tsx** (17KB)
   - Location: `src/features/family/screens/`
   - Complexity: Medium
   - Estimated: 3-4 hours

**Family Total: 5-7 hours**

---

### Gamification Feature (2 screens)
1. **AvatarStoreScreen.tsx** (21KB)
   - Location: `src/features/gamification/screens/`
   - Complexity: High (store UI)
   - Estimated: 4-5 hours

2. **MilestoneCompletionScreen.tsx** (21KB)
   - Location: `src/features/gamification/screens/`
   - Complexity: High (animations)
   - Estimated: 4-5 hours

**Gamification Total: 8-10 hours**

---

### Renewal Feature (2 screens - just converted)
1. **RenewalsCalendarScreen.tsx** (21KB)
   - Location: `src/features/renewal/screens/`
   - Complexity: High (calendar UI)
   - Estimated: 5-6 hours

2. **GoalsDashboardScreen.tsx** (13KB)
   - Location: `src/features/gamification/screens/`
   - Complexity: Medium (dashboard)
   - Estimated: 4-5 hours

**New Screens Total: 9-11 hours**

---

## Summary by Priority

| Priority | Screens | Estimated Hours | Features |
|----------|---------|----------------|----------|
| HIGH | 19 | 82-103 hours | Budget, Monetization, Meals, Missions, Sync |
| MEDIUM | 9 | 32-41 hours | Health, Family, Gamification, New screens |
| **TOTAL** | **28** | **114-144 hours** | **All features** |

---

## Recommended Batch Approach

### Batch 1: Quick Wins (Week 1)
Start with smaller, simpler screens to build momentum:
1. BillingHistoryScreen (2-3h)
2. BackupExportScreen (2-3h)
3. ChildsFriendsScreen (2-3h)
4. RoutinesScreen (3-4h)
5. InsuranceScreen (2-3h)

**Total: 11-16 hours, 5 screens ✅**

### Batch 2: Critical Business Screens (Week 2)
Focus on revenue and core features:
1. CheckoutScreen (5-6h) - CRITICAL FOR REVENUE
2. ManageSubscriptionScreen (3-4h)
3. PaymentMethodsScreen (3-4h)
4. SummaryScreen (3-4h)
5. RecipeDetailScreen (3-4h)

**Total: 17-22 hours, 5 screens ✅**

### Batch 3: Complex Dashboards (Week 3)
Tackle the big screens:
1. HelperDashboardScreen (6-7h)
2. TasksWithHelpersScreen (7-8h)
3. BudgetSettingsScreen (4-5h)
4. AlertsCenterScreen (4-5h)

**Total: 21-25 hours, 4 screens ✅**

### Batch 4: Advanced Features (Week 4)
Charts, animations, stores:
1. ReportsChartsScreen (5-6h)
2. GoalsEnvelopesScreen (6-7h)
3. GoalsHistoryScreen (5-6h)
4. AvatarStoreScreen (4-5h)
5. MilestoneCompletionScreen (4-5h)

**Total: 24-29 hours, 5 screens ✅**

### Batch 5: Remaining Screens (Week 5)
Finish the rest:
1. AddEditSubscriptionScreen (4-5h)
2. SubscriptionDetailScreen (4-5h)
3. RecipeFavoritesScreen (3-4h)
4. CreateHelperTaskScreen (4-5h)
5. GoogleCalendarIntegrationScreen (3-4h)
6. MedicineCabinetScreen (3-4h)
7. MemberHealthScreen (5-6h)
8. PetCareScreen (3-4h)
9. RenewalsCalendarScreen (5-6h)

**Total: 34-43 hours, 9 screens ✅**

---

## Polishing Workflow (Per Screen)

### Step 1: Setup (5 min)
```bash
# Open screen file
code src/features/[feature]/screens/[ScreenName].tsx

# Run type check to see errors
npm run type-check | grep [ScreenName]
```

### Step 2: Fix Imports (10 min)
- Add missing React imports
- Add missing NativeBase components
- Add missing hooks (useI18n, useNavigation, etc.)
- Remove any web-only imports

### Step 3: Add Wrappers (10 min)
- Wrap in ScrollView
- Add KeyboardAvoidingView for forms
- Add SafeAreaView if needed

### Step 4: Convert Components (30-60 min)
- Replace remaining web elements:
  - `<Select>` → NativeBase `<Select>`
  - `<Switch>` → NativeBase `<Switch>`
  - `<TextArea>` → NativeBase `<TextArea>`
  - `<Dialog>` → NativeBase `<Modal>`
- Fix event handlers
- Add proper styling

### Step 5: Add i18n (30-60 min)
- Identify all hardcoded strings
- Create translation keys
- Add to en/es/fr JSON files
- Replace strings with t() calls

### Step 6: Add Styling (30-60 min)
- Use NativeBase props (bg, p, m, rounded, shadow)
- Add responsive sizing
- Add proper spacing
- Add color scheme

### Step 7: Add Accessibility (15-30 min)
- Add accessibilityLabel to all interactive elements
- Add accessibilityHint where helpful
- Test with screen reader

### Step 8: Test (30 min)
- Test on iOS simulator
- Test on Android emulator
- Verify business logic works
- Check for console errors

### Step 9: Create Route (15 min)
- Create file in app/(drawer)/
- Add navigation
- Test route works

### Step 10: Document (10 min)
- Update feature README
- Mark as DONE in tracking doc

**Total per screen: 3-6 hours** (depending on complexity)

---

## Next Steps

1. **Run type-check** to see all TypeScript errors
2. **Start with Batch 1** (Quick Wins)
3. **Use existing polished screens as templates**:
   - AddEditBudgetScreen
   - ShoppingListScreen
   - PlansAndPricingScreen
4. **Work in batches** for efficiency
5. **Test as you go** rather than at the end

---

## Tools & Resources

### Templates:
- [AddEditBudgetScreen.tsx](src/features/budget/screens/AddEditBudgetScreen.tsx) - Form example
- [ShoppingListScreen.tsx](src/features/meals/screens/ShoppingListScreen.tsx) - List example
- [PlansAndPricingScreen.tsx](src/features/monetization/screens/PlansAndPricingScreen.tsx) - Complex UI example

### Commands:
```bash
npm run type-check              # Check TypeScript errors
npm run lint                    # Check for hardcoded strings
npm test [ScreenName]          # Run tests
npm run ios                     # Test on iOS
npm run android                 # Test on Android
```

### Agents:
- Use `mobile-design-system-dev` agent for polish work
- Use `typescript-error-resolver` for type errors
- Use `mobile-ux-gamification-expert` for gamification screens

---

**Ready to start polishing? Let's begin with Batch 1 (Quick Wins)!** 🚀
