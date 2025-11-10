# Migration Execution Plan - 58 Pages to Convert

Based on [PAGES_MISSING_FROM_FEATURES.md](./PAGES_MISSING_FROM_FEATURES.md), this is the step-by-step plan to migrate all missing pages to React Native.

---

## Executive Summary

**Total Pages to Migrate:** 58 unique pages
**Estimated Timeline:** 8-10 weeks (5-7 pages per week)
**New Features Needed:** 3 (monetization, activities, sync)
**Priority Levels:** 20 HIGH, 25 MEDIUM, 13 LOW

---

## Phase 0: Setup (Week 0 - Before Migration)

### Create New Feature Structures

#### 1. Create Monetization Feature
```bash
mkdir -p src/features/monetization/{screens,components,store,types,hooks,services}

# Create index files
cat > src/features/monetization/index.ts << 'EOF'
export * from './screens';
export * from './components';
export * from './store';
export * from './types';
EOF

cat > src/features/monetization/screens/index.ts << 'EOF'
// Monetization screens will be exported here
EOF

cat > src/features/monetization/types/index.ts << 'EOF'
export interface Subscription {
  id: string;
  planId: string;
  status: 'active' | 'trial' | 'paused' | 'cancelled';
  currentPrice: number;
  billingCycle: 'monthly' | 'annual';
  nextBillingDate: string;
}

export interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay' | 'google_pay';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
}
EOF
```

#### 2. Create Activities Feature
```bash
mkdir -p src/features/activities/{screens,components,store,types,hooks,services}

# Create index files
cat > src/features/activities/index.ts << 'EOF'
export * from './screens';
export * from './components';
export * from './store';
export * from './types';
EOF

cat > src/features/activities/types/index.ts << 'EOF'
export interface Activity {
  id: string;
  title: string;
  description: string;
  category: 'birthday' | 'tradition' | 'travel' | 'event';
  date: string;
  participants: string[];
  recurring?: boolean;
}

export interface Birthday {
  id: string;
  name: string;
  date: string;
  age?: number;
  reminder: boolean;
}

export interface Tradition {
  id: string;
  name: string;
  description: string;
  frequency: 'yearly' | 'monthly' | 'weekly';
  nextDate: string;
}
EOF
```

#### 3. Create Sync Feature
```bash
mkdir -p src/features/sync/{screens,components,store,types,hooks,services}

# Create index files
cat > src/features/sync/index.ts << 'EOF'
export * from './screens';
export * from './components';
export * from './store';
export * from './types';
EOF

cat > src/features/sync/types/index.ts << 'EOF'
export interface SyncStatus {
  lastSync: string;
  status: 'synced' | 'syncing' | 'error' | 'offline';
  pendingChanges: number;
}

export interface Integration {
  id: string;
  type: 'google_calendar' | 'apple_health' | 'google_fit';
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
}

export interface BackupData {
  version: string;
  timestamp: string;
  data: Record<string, any>;
}
EOF
```

#### 4. Update Root Store
```typescript
// src/store/index.ts - Add new reducers
import monetizationReducer from '@/features/monetization/store/monetizationSlice';
import activitiesReducer from '@/features/activities/store/activitiesSlice';
import syncReducer from '@/features/sync/store/syncSlice';

export const store = configureStore({
  reducer: {
    // ... existing reducers
    monetization: monetizationReducer,
    activities: activitiesReducer,
    sync: syncReducer,
  },
});
```

---

## Phase 1: HIGH Priority - Core Functionality (Weeks 1-4)

### Week 1: Budget Core (5 screens)

**Goal:** Essential budget management screens

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | AddEditBudget | `pages/AddEditBudget.tsx` | `features/budget/screens/AddEditBudgetScreen.tsx` | 6h |
| Tue | BudgetSettings | `pages/BudgetSettings.tsx` | `features/budget/screens/BudgetSettingsScreen.tsx` | 4h |
| Wed | Summary | `pages/Summary.tsx` | `features/budget/screens/SummaryScreen.tsx` | 5h |
| Thu | AlertsCenter | `pages/AlertsCenter.tsx` | `features/budget/screens/AlertsCenterScreen.tsx` | 4h |
| Fri | ReportsCharts | `pages/ReportsCharts.tsx` | `features/budget/screens/ReportsChartsScreen.tsx` | 5h |

**Total:** 24 hours (5 screens)

**Steps for each screen:**
1. Copy web file to mobile location
2. Convert imports (shadcn → NativeBase)
3. Convert UI components (Card → Box, etc.)
4. Convert navigation (useNavigate → router)
5. Add ScrollView/KeyboardAvoidingView
6. Add i18n keys
7. Test on iOS/Android
8. Create route in `app/(drawer)/budget/`

---

### Week 2: Monetization Setup (5 screens)

**Goal:** Critical subscription/payment flows

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | PlansAndPricing | `pages/subscription/PlansAndPricing.tsx` | `features/monetization/screens/PlansAndPricingScreen.tsx` | 5h |
| Tue | Checkout | `pages/subscription/Checkout.tsx` | `features/monetization/screens/CheckoutScreen.tsx` | 6h |
| Wed | ManageSubscription | `pages/subscription/ManageSubscription.tsx` | `features/monetization/screens/ManageSubscriptionScreen.tsx` | 5h |
| Thu | PaymentMethods | `pages/subscription/PaymentMethods.tsx` | `features/monetization/screens/PaymentMethodsScreen.tsx` | 4h |
| Fri | AddEditSubscription | `pages/AddEditSubscription.tsx` | `features/monetization/screens/AddEditSubscriptionScreen.tsx` | 4h |

**Total:** 24 hours (5 screens)

**Additional Setup:**
- Install payment SDK (Stripe or RevenueCat)
- Configure in-app purchases
- Set up subscription webhooks
- Add payment Redux slice

---

### Week 3: Meals & Shopping (5 screens)

**Goal:** Essential meal planning and shopping features

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | ShoppingList | `pages/ShoppingList.tsx` | `features/meals/screens/ShoppingListScreen.tsx` | 4h |
| Tue | RecipeDetail | `pages/RecipeDetail.tsx` | `features/meals/screens/RecipeDetailScreen.tsx` | 5h |
| Wed | RecipeFavorites | `pages/RecipeFavorites.tsx` | `features/meals/screens/RecipeFavoritesScreen.tsx` | 4h |
| Thu | Compare Pantry | `pages/Pantry.tsx` vs existing | Check if duplicate with PantryManagementScreen | 3h |
| Fri | Testing & Polish | - | Test all meal screens | 4h |

**Total:** 20 hours (4-5 screens)

**Note:** Verify if Pantry.tsx duplicates PantryManagementScreen before converting

---

### Week 4: Helper System (5 screens)

**Goal:** Helper/caregiver management

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | HelperDashboard | `pages/HelperDashboard.tsx` | `features/missions/screens/HelperDashboardScreen.tsx` | 6h |
| Tue | CreateHelperTask | `pages/CreateHelperTask.tsx` | `features/missions/screens/CreateHelperTaskScreen.tsx` | 5h |
| Wed | TasksWithHelpers | `pages/TasksWithHelpers.tsx` | `features/missions/screens/TasksWithHelpersScreen.tsx` | 5h |
| Thu | HelperLogin | `pages/HelperLogin.tsx` | `features/auth/screens/HelperLoginScreen.tsx` | 4h |
| Fri | Testing | - | Test helper workflows | 4h |

**Total:** 24 hours (4 screens)

---

## Phase 2: MEDIUM Priority - Enhanced Features (Weeks 5-7)

### Week 5: Integration & Sync (5 screens)

**Goal:** External integrations and data sync

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | GoogleCalendarIntegration | `pages/Settings/GoogleCalendarIntegration.tsx` | `features/sync/screens/GoogleCalendarIntegrationScreen.tsx` | 6h |
| Tue | AuthGoogleCalendarCallback | `pages/AuthGoogleCalendarCallback.tsx` | `features/sync/screens/AuthCallbackScreen.tsx` | 4h |
| Wed | BackupExport | `pages/Settings/BackupExport.tsx` | `features/sync/screens/BackupExportScreen.tsx` | 4h |
| Thu | ImportExport | `pages/ImportExport.tsx` | `features/sync/screens/ImportExportScreen.tsx` | 5h |
| Fri | OfflineSync | `pages/OfflineSync.tsx` | `features/sync/screens/OfflineSyncScreen.tsx` | 5h |

**Total:** 24 hours (5 screens)

**Additional Setup:**
- Configure OAuth with expo-auth-session
- Set up deep linking for callbacks
- Test Google Calendar API integration

---

### Week 6: Activities & Social (5 screens)

**Goal:** Family activities and events

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | Activities | `pages/Activities.tsx` | `features/activities/screens/ActivitiesScreen.tsx` | 4h |
| Tue | Birthdays | `pages/Birthdays.tsx` | `features/activities/screens/BirthdaysScreen.tsx` | 4h |
| Wed | Traditions | `pages/Traditions.tsx` | `features/activities/screens/TraditionsScreen.tsx` | 4h |
| Thu | TravelPlanner | `pages/TravelPlanner.tsx` | `features/activities/screens/TravelPlannerScreen.tsx` | 5h |
| Fri | Testing | - | Test activity features | 3h |

**Total:** 20 hours (4 screens)

---

### Week 7: Budget & Health Extensions (7 screens)

**Goal:** Additional budget and health features

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | GoalsEnvelopes | `pages/GoalsEnvelopes.tsx` | `features/budget/screens/GoalsEnvelopesScreen.tsx` | 5h |
| Tue | GoalsHistory | `pages/GoalsHistory.tsx` | `features/budget/screens/GoalsHistoryScreen.tsx` | 4h |
| Wed | GoalsDashboard | `pages/GoalsDashboard.tsx` | `features/gamification/screens/GoalsDashboardScreen.tsx` | 4h |
| Thu | MedicineCabinet | `pages/MedicineCabinet.tsx` | `features/health/screens/MedicineCabinetScreen.tsx` | 4h |
| Fri | MemberHealth | `pages/MemberHealth.tsx` | `features/health/screens/MemberHealthScreen.tsx` | 5h |

**Total:** 22 hours (5 screens)

**Remaining for next week:**
- Insurance.tsx (Health)
- BillingHistory.tsx (Monetization)

---

## Phase 3: MEDIUM-LOW Priority - Supplemental (Week 8)

### Week 8: Miscellaneous & Polish (7 screens)

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | Insurance | `pages/Insurance.tsx` | `features/health/screens/InsuranceScreen.tsx` | 4h |
| Mon | BillingHistory | `pages/subscription/BillingHistory.tsx` | `features/monetization/screens/BillingHistoryScreen.tsx` | 3h |
| Tue | SubscriptionDetail | `pages/SubscriptionDetail.tsx` | `features/monetization/screens/SubscriptionDetailScreen.tsx` | 4h |
| Wed | Inbox | `pages/Inbox.tsx` | `features/notifications/screens/InboxScreen.tsx` | 4h |
| Thu | JoinFamily | `pages/JoinFamily.tsx` | `features/auth/screens/JoinFamilyScreen.tsx` | 5h |
| Fri | Routines | `pages/Routines.tsx` | `features/missions/screens/RoutinesScreen.tsx` | 4h |

**Total:** 24 hours (6 screens)

---

## Phase 4: LOW Priority - Optional Features (Weeks 9-10)

### Week 9: Gamification & Family (5 screens)

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | AvatarStore | `pages/AvatarStore.tsx` | `features/gamification/screens/AvatarStoreScreen.tsx` | 5h |
| Tue | MilestoneCompletion | `pages/MilestoneCompletion.tsx` | `features/gamification/screens/MilestoneCompletionScreen.tsx` | 4h |
| Wed | ChildsFriends | `pages/ChildsFriends.tsx` | `features/family/screens/ChildsFriendsScreen.tsx` | 4h |
| Thu | PetCare | `pages/PetCare.tsx` | `features/family/screens/PetCareScreen.tsx` | 3h |
| Fri | Testing | - | Test gamification flows | 4h |

**Total:** 20 hours (4 screens)

---

### Week 10: Settings & Debug Tools (6 screens)

| Day | Screen | Source | Destination | Estimated Hours |
|-----|--------|--------|-------------|-----------------|
| Mon | HealthIntegrations | `pages/Settings/HealthIntegrations.tsx` | `features/settings/screens/HealthIntegrationsScreen.tsx` | 4h |
| Tue | IndependentModeWizard | `pages/Settings/IndependentModeWizard.tsx` | `features/onboarding/screens/IndependentModeWizardScreen.tsx` | 4h |
| Wed | ComponentShowcase | `pages/ComponentShowcase.tsx` | `features/debug/screens/ComponentShowcaseScreen.tsx` | 5h |
| Thu | ThemePlayground | `pages/ThemePlayground.tsx` | `features/debug/screens/ThemePlaygroundScreen.tsx` | 4h |
| Fri | Final Polish | - | Clean up, test all | 3h |

**Total:** 20 hours (4 screens)

---

## Optional: Home Management (If Needed)

### Home Management Screens (5 screens)

Only convert if this feature is actually needed:

| Screen | Source | Destination | Hours |
|--------|--------|-------------|-------|
| Bedroom | `pages/Bedroom.tsx` | `features/home/screens/BedroomScreen.tsx` | 3h |
| Kitchen | `pages/Kitchen.tsx` | `features/home/screens/KitchenScreen.tsx` | 3h |
| LivingRoom | `pages/LivingRoom.tsx` | `features/home/screens/LivingRoomScreen.tsx` | 3h |
| LostItems | `pages/LostItems.tsx` | `features/home/screens/LostItemsScreen.tsx` | 4h |
| MovePlanning | `pages/MovePlanning.tsx` | `features/home/screens/MovePlanningScreen.tsx` | 4h |

**Total:** 17 hours (5 screens) - OPTIONAL

---

## Components & Utilities

### Reusable Components (Not Screens)

These should be converted to components, not screens:

| File | Destination | Hours |
|------|-------------|-------|
| `CategoriesManager.tsx` | `components/budget/CategoriesManager.tsx` | 3h |
| `SearchFilter.tsx` | `components/common/SearchFilter.tsx` | 2h |
| `Placeholder.tsx` | `components/common/Placeholder.tsx` | 1h |
| `CalendarView.tsx` | `components/calendar/CalendarView.tsx` | 3h |

**Total:** 9 hours (4 components)

---

## Root Level Pages

### Special Pages

| File | Destination | Action | Hours |
|------|-------------|--------|-------|
| `NotFound.tsx` | `app/+not-found.tsx` | Convert | 2h |
| `subscription/Success.tsx` | `app/(modals)/payment-success.tsx` | Convert as modal | 2h |
| `subscription/Error.tsx` | `app/(modals)/payment-error.tsx` | Convert as modal | 2h |
| `Index_old.tsx` | - | DELETE | 0h |
| `RoutesPages.tsx` | - | Reference only | 0h |

**Total:** 6 hours (3 screens)

---

## Duplicate Resolution

### Pages to Verify & Merge (Week 0)

Before starting migration, check these for duplicates:

| Web Page | Existing Screen | Action |
|----------|-----------------|--------|
| `CreateQuest.tsx` | `CreateMissionScreen.tsx` | Compare, merge if same |
| `QuestDetail.tsx` | `MissionDetailScreen.tsx` | Compare, merge if same |
| `ChannelDetail.tsx` | `ChannelScreen.tsx` | Compare, merge if same |
| `ProfileEdit.tsx` | `EditProfileScreen.tsx` | Compare, merge if same |
| `Login.tsx` | `SignInScreen.tsx` | Compare, merge if same |

**Time needed:** 4 hours

---

## Timeline Summary

| Week | Phase | Screens | Focus | Hours |
|------|-------|---------|-------|-------|
| 0 | Setup | 0 | Create new features, verify duplicates | 8h |
| 1 | HIGH | 5 | Budget Core | 24h |
| 2 | HIGH | 5 | Monetization | 24h |
| 3 | HIGH | 4-5 | Meals & Shopping | 20h |
| 4 | HIGH | 4 | Helper System | 24h |
| 5 | MEDIUM | 5 | Integration & Sync | 24h |
| 6 | MEDIUM | 4 | Activities | 20h |
| 7 | MEDIUM | 5 | Budget & Health | 22h |
| 8 | MEDIUM | 6 | Miscellaneous | 24h |
| 9 | LOW | 4 | Gamification & Family | 20h |
| 10 | LOW | 4 | Settings & Debug | 20h |

**Total:** 10 weeks, ~230 hours, 46-50 screens

**Plus Optional:**
- Home Management: 5 screens, 17 hours
- Components: 4 components, 9 hours

---

## Conversion Workflow Per Screen

### Standard Process (2-6 hours per screen)

1. **Copy File** (5 min)
   ```bash
   cp src/pages/[PageName].tsx src/features/[feature]/screens/[PageName]Screen.tsx
   ```

2. **Convert Imports** (10 min)
   - Replace shadcn/ui imports with NativeBase
   - Replace lucide-react with Ionicons
   - Add useI18n hook

3. **Convert Components** (30-60 min)
   - Card → Box
   - Button → Button (adjust props)
   - Input → Input (onChange → onChangeText)
   - Dialog → Modal
   - etc.

4. **Add Mobile Wrappers** (15 min)
   - Add ScrollView
   - Add KeyboardAvoidingView (for forms)
   - Add SafeAreaView if needed

5. **Add i18n** (30 min)
   - Replace hardcoded strings
   - Add translation keys
   - Add translations for en, es, fr

6. **Convert Navigation** (10 min)
   - useNavigate → router
   - Update all navigation calls

7. **Create Route** (10 min)
   ```bash
   # Create route file
   echo "export { default } from '@/features/[feature]/screens/[Screen]';" > app/(drawer)/[route].tsx
   ```

8. **Test** (60-90 min)
   - Test on iOS simulator
   - Test on Android emulator
   - Fix any issues
   - Test with different screen sizes

9. **Code Review** (30 min)
   - Self-review
   - Check for hardcoded strings
   - Verify types
   - Check for any web-specific code

---

## Quality Checklist

### Per Screen Checklist

- [ ] All shadcn components converted to NativeBase
- [ ] All hardcoded strings replaced with i18n
- [ ] Translations added for en, es, fr
- [ ] Navigation converted to Expo Router
- [ ] ScrollView added if content is long
- [ ] KeyboardAvoidingView added for forms
- [ ] All business logic preserved from web version
- [ ] No web-specific code (window, document, etc.)
- [ ] Works on iOS simulator
- [ ] Works on Android emulator
- [ ] Route created in app/
- [ ] Feature index.ts updated
- [ ] Types moved to feature types/
- [ ] Redux integration if needed
- [ ] No TypeScript errors
- [ ] No console errors

---

## Risk Management

### Potential Blockers

1. **Payment Integration Complexity**
   - **Risk:** Stripe/RevenueCat integration more complex than expected
   - **Mitigation:** Start Week 2 with SDK research; allocate buffer time

2. **OAuth Callback Handling**
   - **Risk:** Deep linking issues with Google Calendar OAuth
   - **Mitigation:** Test early; use expo-auth-session documentation

3. **Chart/Graph Libraries**
   - **Risk:** Web charts don't work on mobile (ReportsCharts)
   - **Mitigation:** Use react-native-chart-kit or Victory Native

4. **Game Animations**
   - **Risk:** Arcade games already done, but might need enhancement
   - **Mitigation:** Already completed, skip or enhance only if needed

---

## Success Metrics

### Track Progress

- [ ] Week 1: 5 budget screens completed ✅
- [ ] Week 2: 5 monetization screens completed ✅
- [ ] Week 3: 4-5 meal screens completed ✅
- [ ] Week 4: 4 helper screens completed ✅
- [ ] Week 5: 5 sync screens completed ✅
- [ ] Week 6: 4 activity screens completed ✅
- [ ] Week 7: 5 budget/health screens completed ✅
- [ ] Week 8: 6 misc screens completed ✅
- [ ] Week 9: 4 gamification screens completed ✅
- [ ] Week 10: 4 settings/debug screens completed ✅

**Final Goal:** All 46-50 screens migrated, 3 new features created, 100% i18n coverage

---

## Next Steps

1. **Week 0 Actions:**
   - [ ] Create 3 new feature folders (monetization, activities, sync)
   - [ ] Set up Redux slices for new features
   - [ ] Verify duplicate pages
   - [ ] Set up i18n namespaces

2. **Start Week 1:**
   - [ ] Begin with AddEditBudget.tsx
   - [ ] Follow conversion workflow
   - [ ] Track time and adjust estimates

3. **Daily Standup Questions:**
   - What screen did I complete yesterday?
   - What screen am I working on today?
   - Any blockers?

Ready to start? Begin with Week 0 setup! 🚀
