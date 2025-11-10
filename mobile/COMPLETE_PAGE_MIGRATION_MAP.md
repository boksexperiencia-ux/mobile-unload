# Complete Page Migration Map
## All 122 Web Pages → React Native Screens

This document maps every web page from `src/pages` to its destination in the React Native feature-based architecture.

---

## Migration Summary

| Category | Count | Status |
|----------|-------|--------|
| Budget & Finance | 21 | 🟡 Planned |
| Arcade & Games | 4 | 🟡 Planned |
| Meals & Shopping | 7 | 🟡 Planned |
| Health & Wellness | 5 | 🟡 Planned |
| Family & Social | 8 | 🟡 Planned |
| Activities & Events | 5 | 🟡 Planned |
| Missions & Tasks | 8 | 🟡 Planned |
| Chat & Communication | 4 | 🟡 Planned |
| Settings & Configuration | 15 | 🟡 Planned |
| Profile & User | 4 | 🟡 Planned |
| Home Management | 6 | 🟡 Planned |
| Integration & Sync | 5 | 🟡 Planned |
| Gamification & Rewards | 7 | 🟡 Planned |
| Calendar & Planning | 4 | 🟡 Planned |
| Debug & Utilities | 5 | 🟡 Planned |
| Root Level | 4 | 🟡 Planned |
| **TOTAL** | **122** | **0% Complete** |

---

## 1. BUDGET & FINANCE (21 pages)

### Feature: `src/features/budget`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 1 | `AddEditBudget.tsx` | `screens/AddEditBudgetScreen.tsx` | 🔴 HIGH | Core budget creation |
| 2 | `AddEditSubscription.tsx` | `screens/AddEditSubscriptionScreen.tsx` | 🔴 HIGH | Subscription management |
| 3 | `BudgetSettings.tsx` | `screens/BudgetSettingsScreen.tsx` | 🔴 HIGH | Budget preferences |
| 4 | `Summary.tsx` | `screens/SummaryScreen.tsx` | 🔴 HIGH | Budget overview dashboard |
| 5 | `BudgetOverview.tsx` | `screens/BudgetOverviewScreen.tsx` | 🔴 HIGH | Already exists, update |
| 6 | `BudgetHub.tsx` | `screens/BudgetHubScreen.tsx` | 🟡 MEDIUM | Budget central hub |
| 7 | `AlertsCenter.tsx` | `screens/AlertsCenterScreen.tsx` | 🟡 MEDIUM | Budget alerts |
| 8 | `ReportsCharts.tsx` | `screens/ReportsChartsScreen.tsx` | 🟡 MEDIUM | Analytics and charts |
| 9 | `GoalsEnvelopes.tsx` | `screens/GoalsEnvelopesScreen.tsx` | 🟡 MEDIUM | Envelope budgeting |
| 10 | `GoalsHistory.tsx` | `screens/GoalsHistoryScreen.tsx` | 🟡 MEDIUM | Goal tracking history |
| 11 | `SharedWallets.tsx` | `screens/SharedWalletsScreen.tsx` | 🟡 MEDIUM | Family shared wallets |
| 12 | `Transactions.tsx` | `screens/TransactionsScreen.tsx` | 🔴 HIGH | Transaction list |
| 13 | `budget/BudgetGoals.tsx` | `screens/BudgetGoalsScreen.tsx` | 🟡 MEDIUM | Already exists, update |
| 14 | `budget/BudgetRecommendations.tsx` | `screens/BudgetRecommendationsScreen.tsx` | 🟢 LOW | AI recommendations |
| 15 | `budget/BudgetTransactions.tsx` | `screens/BudgetTransactionsScreen.tsx` | 🟡 MEDIUM | Already exists, update |
| 16 | `BudgetGoalsPage.tsx` | Merge with BudgetGoalsScreen | 🟢 LOW | Duplicate |
| 17 | `BudgetRecommendationsPage.tsx` | Merge with BudgetRecommendationsScreen | 🟢 LOW | Duplicate |
| 18 | `BudgetTransactionsPage.tsx` | Merge with BudgetTransactionsScreen | 🟢 LOW | Duplicate |
| 19 | `CategoriesManager.tsx` | `components/CategoriesManager.tsx` | 🟡 MEDIUM | Reusable component |
| 20 | `GoalDetail.tsx` | `screens/GoalDetailScreen.tsx` | 🔴 HIGH | Goal details |
| 21 | `CreateEditGoal.tsx` | `screens/CreateEditGoalScreen.tsx` | 🔴 HIGH | Goal creation/editing |

**Route Mappings:**
- `app/(drawer)/budget/add-edit.tsx` → AddEditBudgetScreen
- `app/(drawer)/budget/settings.tsx` → BudgetSettingsScreen
- `app/(drawer)/budget/summary.tsx` → SummaryScreen
- `app/(drawer)/budget/[id].tsx` → GoalDetailScreen (dynamic)

**Redux Integration:**
- Update `features/budget/store/budgetSlice.ts` with new actions
- Add async thunks for API calls

---

## 2. SUBSCRIPTION & MONETIZATION (6 pages)

### Feature: `src/features/monetization` (NEW)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 22 | `subscription/Checkout.tsx` | `screens/CheckoutScreen.tsx` | 🔴 HIGH | Payment flow |
| 23 | `subscription/PlansAndPricing.tsx` | `screens/PlansAndPricingScreen.tsx` | 🔴 HIGH | Premium plans |
| 24 | `subscription/ManageSubscription.tsx` | `screens/ManageSubscriptionScreen.tsx` | 🔴 HIGH | Subscription management |
| 25 | `subscription/PaymentMethods.tsx` | `screens/PaymentMethodsScreen.tsx` | 🔴 HIGH | Payment methods |
| 26 | `subscription/BillingHistory.tsx` | `screens/BillingHistoryScreen.tsx` | 🟡 MEDIUM | Invoice history |
| 27 | `SubscriptionDetail.tsx` | `screens/SubscriptionDetailScreen.tsx` | 🟡 MEDIUM | Subscription details |
| 28 | `subscription/Success.tsx` | `screens/SuccessScreen.tsx` | 🟡 MEDIUM | Payment success |
| 29 | `subscription/Error.tsx` | `screens/ErrorScreen.tsx` | 🟡 MEDIUM | Payment error |

**Route Mappings:**
- `app/(drawer)/subscription/plans.tsx` → PlansAndPricingScreen
- `app/(drawer)/subscription/checkout.tsx` → CheckoutScreen
- `app/(modals)/payment-success.tsx` → SuccessScreen

**Dependencies:**
- Stripe or payment provider SDK
- In-app purchase libraries (expo-in-app-purchases)

---

## 3. ARCADE & GAMES (4 pages)

### Feature: `src/features/arcade`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 30 | `arcade/ClawQuest.tsx` | `screens/ClawQuestScreen.tsx` | 🟡 MEDIUM | Claw machine game |
| 31 | `arcade/FamilyFortune.tsx` | `screens/FamilyFortuneScreen.tsx` | 🟡 MEDIUM | Family Feud game |
| 32 | `arcade/QuestDice.tsx` | `screens/QuestDiceScreen.tsx` | 🟡 MEDIUM | Dice quest game |
| 33 | `arcade/SpinAndBuild.tsx` | `screens/SpinAndBuildScreen.tsx` | 🟡 MEDIUM | Spin wheel game |

**Route Mappings:**
- `app/(drawer)/arcade/claw-quest.tsx` → ClawQuestScreen
- `app/(drawer)/arcade/family-fortune.tsx` → FamilyFortuneScreen

**Dependencies:**
- `react-native-reanimated` (animations)
- `react-native-gesture-handler` (touch controls)
- `expo-haptics` (vibration feedback)
- `react-native-svg` (game graphics)

---

## 4. MEALS & SHOPPING (7 pages)

### Feature: `src/features/meals`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 34 | `ShoppingList.tsx` | `screens/ShoppingListScreen.tsx` | 🔴 HIGH | Shopping list |
| 35 | `GroceryList.tsx` | `screens/GroceryListScreen.tsx` | 🟡 MEDIUM | Grocery-specific list |
| 36 | `RecipeDetail.tsx` | `screens/RecipeDetailScreen.tsx` | 🔴 HIGH | Recipe details |
| 37 | `RecipeFavorites.tsx` | `screens/RecipeFavoritesScreen.tsx` | 🟡 MEDIUM | Favorite recipes |
| 38 | `RecipeFinder.tsx` | `screens/RecipeFinderScreen.tsx` | 🟡 MEDIUM | Recipe search |
| 39 | `MealPlanner.tsx` | `screens/MealPlannerScreen.tsx` | 🔴 HIGH | Meal planning |
| 40 | `Pantry.tsx` | `screens/PantryScreen.tsx` | 🟡 MEDIUM | Pantry inventory |

**Route Mappings:**
- `app/(drawer)/meals/shopping-list.tsx` → ShoppingListScreen
- `app/(drawer)/meals/recipe/[id].tsx` → RecipeDetailScreen (dynamic)

**Note:** GroceryList might be merged with ShoppingList

---

## 5. HEALTH & WELLNESS (5 pages)

### Feature: `src/features/health`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 41 | `HealthRecords.tsx` | `screens/HealthRecordsScreen.tsx` | 🟡 MEDIUM | Health records |
| 42 | `MedicationTracker.tsx` | `screens/MedicationTrackerScreen.tsx` | 🟡 MEDIUM | Medication tracking |
| 43 | `MedicineCabinet.tsx` | `screens/MedicineCabinetScreen.tsx` | 🟡 MEDIUM | Medicine inventory |
| 44 | `MemberHealth.tsx` | `screens/MemberHealthScreen.tsx` | 🟡 MEDIUM | Member health profile |
| 45 | `Insurance.tsx` | `screens/InsuranceScreen.tsx` | 🟡 MEDIUM | Insurance information |
| 46 | `EmergencyContacts.tsx` | `screens/EmergencyContactsScreen.tsx` | 🟡 MEDIUM | Emergency contacts |

**Route Mappings:**
- `app/(drawer)/health/records.tsx` → HealthRecordsScreen
- `app/(drawer)/health/medication.tsx` → MedicationTrackerScreen

**Dependencies:**
- `expo-calendar` (medication reminders)
- `expo-notifications` (medication alerts)

---

## 6. FAMILY & SOCIAL (8 pages)

### Feature: `src/features/family`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 47 | `FamilyDocuments.tsx` | `screens/FamilyDocumentsScreen.tsx` | 🟡 MEDIUM | Document storage |
| 48 | `FamilyMemories.tsx` | `screens/FamilyMemoriesScreen.tsx` | 🟡 MEDIUM | Family memories |
| 49 | `ChildsFriends.tsx` | `screens/ChildsFriendsScreen.tsx` | 🟡 MEDIUM | Child's friend network |
| 50 | `PetCare.tsx` | `screens/PetCareScreen.tsx` | 🟢 LOW | Pet information |
| 51 | `LocationTracker.tsx` | `screens/LocationTrackerScreen.tsx` | 🟢 LOW | Family location (privacy!) |
| 52 | `Leaderboard.tsx` | `screens/LeaderboardScreen.tsx` | 🟡 MEDIUM | Family leaderboard |

**Route Mappings:**
- `app/(drawer)/family/documents.tsx` → FamilyDocumentsScreen
- `app/(drawer)/family/memories.tsx` → FamilyMemoriesScreen

**Dependencies:**
- `expo-document-picker` (document uploads)
- `expo-image-picker` (photo uploads)
- `expo-location` (location tracking - use with caution)

---

## 7. ACTIVITIES & EVENTS (5 pages)

### Feature: `src/features/activities` (NEW)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 53 | `Activities.tsx` | `screens/ActivitiesScreen.tsx` | 🟡 MEDIUM | Activities list |
| 54 | `Birthdays.tsx` | `screens/BirthdaysScreen.tsx` | 🟡 MEDIUM | Birthday tracker |
| 55 | `FamilyTimeline.tsx` | `screens/FamilyTimelineScreen.tsx` | 🟡 MEDIUM | Family timeline |
| 56 | `Traditions.tsx` | `screens/TraditionsScreen.tsx` | 🟡 MEDIUM | Family traditions |
| 57 | `TravelPlanner.tsx` | `screens/TravelPlannerScreen.tsx` | 🟡 MEDIUM | Travel planning |

**Route Mappings:**
- `app/(drawer)/activities/index.tsx` → ActivitiesScreen
- `app/(drawer)/activities/birthdays.tsx` → BirthdaysScreen

**Redux Integration:**
- Create new `features/activities/store/activitiesSlice.ts`

---

## 8. MISSIONS & TASKS (8 pages)

### Feature: `src/features/missions`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 58 | `Tasks.tsx` | `screens/TasksScreen.tsx` | 🔴 HIGH | Tasks list (already exists?) |
| 59 | `Chores.tsx` | `screens/ChoresScreen.tsx` | 🔴 HIGH | Already exists, update |
| 60 | `ChoresPage.tsx` | Merge with ChoresScreen | 🟢 LOW | Duplicate |
| 61 | `CreateQuest.tsx` | `screens/CreateQuestScreen.tsx` | 🟡 MEDIUM | Quest creation |
| 62 | `QuestDetail.tsx` | `screens/QuestDetailScreen.tsx` | 🟡 MEDIUM | Quest details |
| 63 | `CreateHelperTask.tsx` | `screens/CreateHelperTaskScreen.tsx` | 🟡 MEDIUM | Helper task creation |
| 64 | `HelperDashboard.tsx` | `screens/HelperDashboardScreen.tsx` | 🟡 MEDIUM | Helper dashboard |
| 65 | `TasksWithHelpers.tsx` | `screens/TasksWithHelpersScreen.tsx` | 🟡 MEDIUM | Helper tasks view |
| 66 | `Routines.tsx` | `screens/RoutinesScreen.tsx` | 🟡 MEDIUM | Daily routines |
| 67 | `MissionDetailPage.tsx` | `screens/MissionDetailScreen.tsx` | 🟡 MEDIUM | Mission details |
| 68 | `QuestBoardPage.tsx` | `screens/QuestBoardScreen.tsx` | 🟡 MEDIUM | Already exists, update |

**Route Mappings:**
- `app/(drawer)/missions/create.tsx` → CreateQuestScreen
- `app/(drawer)/missions/[id].tsx` → QuestDetailScreen (dynamic)
- `app/(drawer)/missions/helper-dashboard.tsx` → HelperDashboardScreen

---

## 9. CHAT & COMMUNICATION (4 pages)

### Feature: `src/features/chat`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 69 | `ChatDashboard.tsx` | `screens/ChatDashboardScreen.tsx` | 🔴 HIGH | Chat overview |
| 70 | `ChannelDetail.tsx` | `screens/ChannelDetailScreen.tsx` | 🔴 HIGH | Channel messages |
| 71 | `ChatSettings.tsx` | `screens/ChatSettingsScreen.tsx` | 🟡 MEDIUM | Chat preferences |
| 72 | `Inbox.tsx` | `screens/InboxScreen.tsx` | 🟡 MEDIUM | Message inbox |

**Route Mappings:**
- `app/(drawer)/chat/index.tsx` → ChatDashboardScreen
- `app/(drawer)/chat/[id].tsx` → ChannelDetailScreen (dynamic)

**Dependencies:**
- WebSocket or real-time messaging library
- Push notifications for new messages

---

## 10. SETTINGS & CONFIGURATION (15 pages)

### Feature: `src/features/settings`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 73 | `Settings.tsx` | `screens/SettingsScreen.tsx` | 🔴 HIGH | Main settings (already exists) |
| 74 | `Settings/SettingsHub.tsx` | Merge with SettingsScreen | 🟢 LOW | Duplicate |
| 75 | `Settings/AccessibilitySettings.tsx` | `screens/AccessibilitySettingsScreen.tsx` | 🟡 MEDIUM | Accessibility |
| 76 | `Settings/SecuritySettings.tsx` | `screens/SecuritySettingsScreen.tsx` | 🟡 MEDIUM | Security settings |
| 77 | `Settings/ParentalControls.tsx` | `screens/ParentalControlsScreen.tsx` | 🟡 MEDIUM | Parental controls |
| 78 | `Settings/NotificationSettings.tsx` | `screens/NotificationSettingsScreen.tsx` | 🟡 MEDIUM | Notifications |
| 79 | `Settings/HouseholdSettings.tsx` | `screens/HouseholdSettingsScreen.tsx` | 🟡 MEDIUM | Household config |
| 80 | `Settings/FeatureFlags.tsx` | `screens/FeatureFlagsScreen.tsx` | 🟢 LOW | Debug/dev feature |
| 81 | `Settings/HealthIntegrations.tsx` | Move to health feature | 🟡 MEDIUM | Health app integrations |
| 82 | `Settings/IndependentModeWizard.tsx` | Move to onboarding | 🟡 MEDIUM | Onboarding flow |
| 83 | `Settings/UserProfile.tsx` | Move to profile feature | 🟡 MEDIUM | User profile settings |

**Route Mappings:**
- All settings screens in `app/(drawer)/settings/`

---

## 11. INTEGRATION & SYNC (5 pages)

### Feature: `src/features/sync` (NEW)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 84 | `Settings/GoogleCalendarIntegration.tsx` | `screens/GoogleCalendarIntegrationScreen.tsx` | 🔴 HIGH | Google Calendar sync |
| 85 | `Settings/BackupExport.tsx` | `screens/BackupExportScreen.tsx` | 🟡 MEDIUM | Data backup |
| 86 | `ImportExport.tsx` | `screens/ImportExportScreen.tsx` | 🟡 MEDIUM | Data import/export |
| 87 | `OfflineSync.tsx` | `screens/OfflineSyncScreen.tsx` | 🟡 MEDIUM | Offline sync status |
| 88 | `AuthGoogleCalendarCallback.tsx` | `screens/AuthGoogleCalendarCallbackScreen.tsx` | 🔴 HIGH | OAuth callback |

**Route Mappings:**
- `app/(drawer)/sync/google-calendar.tsx` → GoogleCalendarIntegrationScreen
- `app/auth/google-calendar-callback.tsx` → AuthGoogleCalendarCallbackScreen

**Dependencies:**
- `expo-auth-session` (OAuth)
- `expo-calendar` (calendar access)
- Deep linking configuration

---

## 12. GAMIFICATION & REWARDS (7 pages)

### Feature: `src/features/gamification`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 89 | `AchievementsAndLevelsPage.tsx` | `screens/AchievementsScreen.tsx` | 🟡 MEDIUM | Achievements (already exists?) |
| 90 | `AvatarStore.tsx` | `screens/AvatarStoreScreen.tsx` | 🟡 MEDIUM | Avatar shop |
| 91 | `RewardDetail.tsx` | `screens/RewardDetailScreen.tsx` | 🟡 MEDIUM | Reward details |
| 92 | `Store.tsx` | `screens/StoreScreen.tsx` | 🟡 MEDIUM | Rewards store (already exists?) |
| 93 | `MilestoneCompletion.tsx` | `screens/MilestoneCompletionScreen.tsx` | 🟡 MEDIUM | Celebration screen |
| 94 | `GoalsDashboard.tsx` | `screens/GoalsDashboardScreen.tsx` | 🟡 MEDIUM | Goals overview |
| 95 | `World.tsx` | `screens/WorldScreen.tsx` | 🟢 LOW | Virtual world (clarify purpose) |

**Route Mappings:**
- `app/(drawer)/rewards/store.tsx` → AvatarStoreScreen
- `app/(modals)/milestone-completion.tsx` → MilestoneCompletionScreen (modal)

---

## 13. CALENDAR & PLANNING (4 pages)

### Feature: `src/features/calendar`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 96 | `Calendar.tsx` | `screens/CalendarScreen.tsx` | 🔴 HIGH | Already exists, update |
| 97 | `CalendarView.tsx` | Component or merge | 🟢 LOW | Calendar component |
| 98 | `RenewalsCalendar.tsx` | Move to budget/renewal | 🟡 MEDIUM | Renewal calendar |
| 99 | `RenewalsDashboard.tsx` | Move to budget/renewal | 🟡 MEDIUM | Renewals overview |

**Note:** Renewal screens might belong in budget feature

---

## 14. PROFILE & USER (4 pages)

### Feature: `src/features/profile` (NEW or existing)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 100 | `Profile.tsx` | `screens/ProfileScreen.tsx` | 🔴 HIGH | User profile (already exists?) |
| 101 | `ProfileEdit.tsx` | `screens/ProfileEditScreen.tsx` | 🔴 HIGH | Edit profile |
| 102 | `Login.tsx` | Move to auth feature | 🔴 HIGH | Login screen |
| 103 | `JoinFamily.tsx` | Move to auth feature | 🔴 HIGH | Join family flow |
| 104 | `HelperLogin.tsx` | Move to auth feature | 🟡 MEDIUM | Helper login |

**Route Mappings:**
- `app/(drawer)/profile/index.tsx` → ProfileScreen
- `app/(drawer)/profile/edit.tsx` → ProfileEditScreen
- `app/(auth)/login.tsx` → LoginScreen (already exists?)

---

## 15. HOME MANAGEMENT (6 pages)

### Feature: `src/features/home` (NEW - OPTIONAL)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 105 | `Bedroom.tsx` | `screens/BedroomScreen.tsx` | 🟢 LOW | Room organization |
| 106 | `Kitchen.tsx` | `screens/KitchenScreen.tsx` | 🟢 LOW | Kitchen inventory |
| 107 | `LivingRoom.tsx` | `screens/LivingRoomScreen.tsx` | 🟢 LOW | Living room |
| 108 | `LostItems.tsx` | `screens/LostItemsScreen.tsx` | 🟢 LOW | Lost item tracker |
| 109 | `MovePlanning.tsx` | `screens/MovePlanningScreen.tsx` | 🟢 LOW | Moving planner |

**Note:** Consider if this feature is necessary or can be simplified

---

## 16. DEBUG & UTILITIES (5 pages)

### Feature: `src/features/debug`

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 110 | `ComponentShowcase.tsx` | `screens/ComponentShowcaseScreen.tsx` | 🟢 LOW | Design system showcase |
| 111 | `ThemePlayground.tsx` | `screens/ThemePlaygroundScreen.tsx` | 🟢 LOW | Theme testing |
| 112 | `ThemeTest.tsx` | Merge with ThemePlayground | 🟢 LOW | Duplicate |
| 113 | `SearchFilter.tsx` | `components/common/SearchFilter.tsx` | 🟡 MEDIUM | Reusable component |
| 114 | `Placeholder.tsx` | `components/common/Placeholder.tsx` | 🟢 LOW | Placeholder component |

**Route Mappings:**
- `app/(drawer)/_debug/showcase.tsx` → ComponentShowcaseScreen (dev only)

---

## 17. ROOT LEVEL & MISC (8 pages)

| # | Web Page | Mobile Screen | Priority | Notes |
|---|----------|---------------|----------|-------|
| 115 | `NotFound.tsx` | `app/+not-found.tsx` | 🔴 HIGH | 404 page |
| 116 | `Home.tsx` | `app/(drawer)/home.tsx` | 🔴 HIGH | Home screen (already exists?) |
| 117 | `HomeDashboard.tsx` | Merge with HomeScreen | 🟡 MEDIUM | Dashboard |
| 118 | `Index.tsx` | `app/index.tsx` | 🔴 HIGH | Entry point (already exists) |
| 119 | `Index_old.tsx` | **DELETE** | ❌ | Legacy file |
| 120 | `Notifications.tsx` | Move to notifications feature | 🟡 MEDIUM | Notifications screen |
| 121 | `Help.tsx` | Move to help feature | 🟡 MEDIUM | Help & support |
| 122 | `RoutesPages.tsx` | **DELETE or reference only** | ❌ | Route definitions |

---

## Summary by Priority

### 🔴 HIGH PRIORITY (38 screens) - Week 1-4
Core functionality, user-facing features, critical flows

### 🟡 MEDIUM PRIORITY (54 screens) - Week 5-8
Important features, enhancing UX, secondary flows

### 🟢 LOW PRIORITY (26 screens) - Week 9-12
Nice-to-have features, debug tools, optional functionality

### ❌ DELETE (4 files)
Legacy or duplicate files to be removed

---

## Migration Checklist Template

For each screen migration:

```markdown
### [ScreenName]

- [ ] Create screen file in feature folder
- [ ] Convert UI components (shadcn → NativeBase)
- [ ] Replace hardcoded strings with i18n
- [ ] Add translations (en, es, fr)
- [ ] Convert navigation (React Router → Expo Router)
- [ ] Add Redux state management
- [ ] Convert styling (Tailwind → NativeBase)
- [ ] Add mobile-specific wrappers (ScrollView, KeyboardAvoidingView)
- [ ] Create/update route in app/
- [ ] Write unit tests
- [ ] Test on iOS
- [ ] Test on Android
- [ ] Code review
- [ ] Merge to main
```

---

## Next Steps

1. **Review and approve** this mapping
2. **Prioritize** which features to migrate first based on product needs
3. **Start with HIGH priority** screens (38 total)
4. **Create feature slices** for new features (activities, sync, monetization)
5. **Set up i18n keys** for all namespaces
6. **Begin migration** following the templates in WEB_TO_MOBILE_MIGRATION_PLAN.md

---

## Progress Tracking

Create a tracking spreadsheet or GitHub project to monitor:
- Screens migrated per week
- Features completed
- Tests written
- Bugs found and fixed
- Performance metrics

**Target velocity:** 10-12 screens per week
**Estimated completion:** 10-12 weeks for all screens

