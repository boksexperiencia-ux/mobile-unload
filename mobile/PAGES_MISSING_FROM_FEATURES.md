# Pages Missing from Features (Need Conversion)

Pages that exist in `src/pages` but DON'T have a corresponding screen in `src/features/*/screens/`

---

## BUDGET Feature - Missing: 11 pages

**Location:** Should go to `src/features/budget/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `AddEditBudget.tsx` | ❌ MISSING | Core budget creation/editing |
| 2 | `BudgetSettings.tsx` | ❌ MISSING | Budget preferences |
| 3 | `Summary.tsx` | ❌ MISSING | Budget summary dashboard |
| 4 | `AlertsCenter.tsx` | ❌ MISSING | Budget alerts center |
| 5 | `GoalsEnvelopes.tsx` | ❌ MISSING | Envelope budgeting system |
| 6 | `GoalsHistory.tsx` | ❌ MISSING | Historical goal tracking |
| 7 | `CategoriesManager.tsx` | ❌ MISSING | Category management (could be component) |
| 8 | `CreateEditGoal.tsx` | ❌ MISSING | Similar to CreateGoalScreen? Check if duplicate |
| 9 | `GoalsDashboard.tsx` | ❌ MISSING | Goals overview dashboard |
| 10 | `ReportsCharts.tsx` | ❌ MISSING | Budget analytics/reports |
| 11 | `BudgetHub.tsx` | ✅ EXISTS | Already have BudgetHubScreen |

**Already Exist:**
- ✅ BudgetGoalsScreen
- ✅ BudgetOverviewScreen
- ✅ BudgetHubScreen
- ✅ CreateGoalScreen
- ✅ GoalDetailScreen
- ✅ TransactionsScreen
- ✅ AddTransactionScreen

---

## MONETIZATION/SUBSCRIPTION Feature - Missing: 8 pages

**Location:** Need NEW feature `src/features/monetization/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `AddEditSubscription.tsx` | ❌ MISSING | Manage subscriptions |
| 2 | `subscription/Checkout.tsx` | ❌ MISSING | Payment checkout |
| 3 | `subscription/PlansAndPricing.tsx` | ❌ MISSING | Premium plans |
| 4 | `subscription/ManageSubscription.tsx` | ❌ MISSING | Subscription management |
| 5 | `subscription/PaymentMethods.tsx` | ❌ MISSING | Payment methods |
| 6 | `subscription/BillingHistory.tsx` | ❌ MISSING | Invoice history |
| 7 | `SubscriptionDetail.tsx` | ❌ MISSING | Subscription details |
| 8 | `subscription/Success.tsx` | ❌ MISSING | Payment success |
| 9 | `subscription/Error.tsx` | ❌ MISSING | Payment error |

**This is a NEW feature - needs to be created!**

---

## MEALS Feature - Missing: 5 pages

**Location:** Should go to `src/features/meals/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `ShoppingList.tsx` | ❌ MISSING | Shopping list |
| 2 | `RecipeDetail.tsx` | ❌ MISSING | Recipe details |
| 3 | `RecipeFavorites.tsx` | ❌ MISSING | Favorite recipes |
| 4 | `Pantry.tsx` | ❌ MISSING | Pantry inventory (may duplicate PantryManagementScreen?) |

**Already Exist:**
- ✅ GroceryListScreen (similar to ShoppingList?)
- ✅ MealPlannerScreen
- ✅ PantryManagementScreen
- ✅ RecipeFinderScreen

---

## HEALTH Feature - Missing: 3 pages

**Location:** Should go to `src/features/health/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `MedicineCabinet.tsx` | ❌ MISSING | Medicine inventory |
| 2 | `MemberHealth.tsx` | ❌ MISSING | Member health profile |
| 3 | `Insurance.tsx` | ❌ MISSING | Insurance information |

**Already Exist:**
- ✅ HealthRecordsScreen
- ✅ MedicationTrackerScreen
- ✅ EmergencyContactsScreen
- ✅ HealthDashboardScreen

---

## FAMILY Feature - Missing: 2 pages

**Location:** Should go to `src/features/family/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `ChildsFriends.tsx` | ❌ MISSING | Child's friend network |
| 2 | `PetCare.tsx` | ❌ MISSING | Pet information |

**Already Exist:**
- ✅ FamilyDocumentsScreen
- ✅ FamilyMemoriesScreen
- ✅ FamilyTimelineScreen
- ✅ FamilyMemberProfileScreen
- ✅ LocationTrackerScreen

---

## ACTIVITIES Feature - Missing: 4 pages

**Location:** Need NEW feature `src/features/activities/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `Activities.tsx` | ❌ MISSING | Activities list |
| 2 | `Birthdays.tsx` | ❌ MISSING | Birthday tracker |
| 3 | `Traditions.tsx` | ❌ MISSING | Family traditions |
| 4 | `TravelPlanner.tsx` | ❌ MISSING | Travel planning |

**This is a NEW feature - needs to be created!**

---

## MISSIONS Feature - Missing: 6 pages

**Location:** Should go to `src/features/missions/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `CreateQuest.tsx` | ❌ MISSING | Quest creation (may duplicate CreateMissionScreen?) |
| 2 | `QuestDetail.tsx` | ❌ MISSING | Quest details (may duplicate MissionDetailScreen?) |
| 3 | `CreateHelperTask.tsx` | ❌ MISSING | Helper task creation |
| 4 | `HelperDashboard.tsx` | ❌ MISSING | Helper dashboard |
| 5 | `TasksWithHelpers.tsx` | ❌ MISSING | Helper tasks view |
| 6 | `Routines.tsx` | ❌ MISSING | Daily routines |

**Already Exist:**
- ✅ ChoresScreen
- ✅ TasksScreen
- ✅ QuestBoardScreen
- ✅ MissionBoardScreen
- ✅ MissionDetailScreen
- ✅ CreateMissionScreen

---

## CHAT Feature - Missing: 2 pages

**Location:** Should go to `src/features/chat/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `ChannelDetail.tsx` | ❌ MISSING | Channel messages (may duplicate ChannelScreen?) |
| 2 | `Inbox.tsx` | ❌ MISSING | Message inbox |

**Already Exist:**
- ✅ ChatDashboardScreen
- ✅ ChannelScreen
- ✅ ChannelListScreen
- ✅ ChatScreen
- ✅ ChatSettingsScreen
- ✅ CreateChannelScreen

---

## SYNC/INTEGRATIONS Feature - Missing: 4 pages

**Location:** Need NEW feature `src/features/sync/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `Settings/GoogleCalendarIntegration.tsx` | ❌ MISSING | Google Calendar sync |
| 2 | `Settings/BackupExport.tsx` | ❌ MISSING | Data backup |
| 3 | `ImportExport.tsx` | ❌ MISSING | Data import/export |
| 4 | `OfflineSync.tsx` | ❌ MISSING | Offline sync status |
| 5 | `AuthGoogleCalendarCallback.tsx` | ❌ MISSING | OAuth callback |

**This is a NEW feature - needs to be created!**

---

## SETTINGS Feature - Missing: 2 pages

**Location:** Should go to `src/features/settings/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `Settings/SettingsHub.tsx` | ❌ MISSING | Settings hub (may duplicate SettingsScreen?) |
| 2 | `Settings/HealthIntegrations.tsx` | ❌ MISSING | Health app integrations |
| 3 | `Settings/IndependentModeWizard.tsx` | ❌ MISSING | Independent mode setup |

**Already Exist:**
- ✅ SettingsScreen
- ✅ AccessibilitySettingsScreen
- ✅ SecuritySettingsScreen
- ✅ NotificationSettingsScreen
- ✅ HouseholdSettingsScreen
- ✅ ParentalControlSettingsScreen

---

## GAMIFICATION Feature - Missing: 3 pages

**Location:** Should go to `src/features/gamification/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `AvatarStore.tsx` | ❌ MISSING | Avatar shop |
| 2 | `MilestoneCompletion.tsx` | ❌ MISSING | Celebration screen |
| 3 | `World.tsx` | ❌ MISSING | Virtual world (clarify purpose) |

**Already Exist:**
- ✅ AchievementsScreen
- ✅ GoalsScreen
- ✅ LeaderboardScreen
- ✅ RewardDetailScreen
- ✅ StoreScreen

---

## CALENDAR Feature - Missing: 2 pages

**Location:** Should go to `src/features/calendar/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `CalendarView.tsx` | ❌ MISSING | Calendar view component |
| 2 | `RenewalsCalendar.tsx` | ❌ MISSING | Renewal calendar (move to renewal?) |
| 3 | `RenewalsDashboard.tsx` | ❌ MISSING | Renewals dashboard (move to renewal?) |

**Already Exist:**
- ✅ CalendarScreen
- ✅ CreateEventScreen
- ✅ ExportCalendarScreen
- ✅ RemindersScreen

**Note:** Renewals screens already exist in renewal feature

---

## AUTH Feature - Missing: 3 pages

**Location:** Should go to `src/features/auth/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `Login.tsx` | ❌ MISSING | Login screen (may duplicate SignInScreen?) |
| 2 | `JoinFamily.tsx` | ❌ MISSING | Join family flow |
| 3 | `HelperLogin.tsx` | ❌ MISSING | Helper login |

**Already Exist:**
- ✅ SignInScreen
- ✅ SignUpScreen
- ✅ OnboardingScreen

---

## PROFILE Feature - Missing: 1 page

**Location:** Should go to `src/features/profile/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `ProfileEdit.tsx` | ❌ MISSING | Edit profile (may duplicate EditProfileScreen?) |
| 2 | `Settings/UserProfile.tsx` | ❌ MISSING | User profile settings (may duplicate UserProfileScreen?) |

**Already Exist:**
- ✅ ProfileScreen
- ✅ EditProfileScreen
- ✅ UserProfileScreen
- ✅ ProfileHistoryScreen
- ✅ StatsScreen

---

## HOME MANAGEMENT Feature - Missing: 5 pages

**Location:** Need NEW feature `src/features/home/screens/` (OPTIONAL)

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `Bedroom.tsx` | ❌ MISSING | Room organization |
| 2 | `Kitchen.tsx` | ❌ MISSING | Kitchen inventory |
| 3 | `LivingRoom.tsx` | ❌ MISSING | Living room |
| 4 | `LostItems.tsx` | ❌ MISSING | Lost item tracker |
| 5 | `MovePlanning.tsx` | ❌ MISSING | Moving planner |

**This is a NEW feature - may not be necessary**

---

## DEBUG/UTILITIES Feature - Missing: 2 pages

**Location:** Should go to `src/features/debug/screens/`

| # | Web Page | Status | Notes |
|---|----------|--------|-------|
| 1 | `ComponentShowcase.tsx` | ❌ MISSING | Design system showcase |
| 2 | `ThemePlayground.tsx` | ❌ MISSING | Theme testing |
| 3 | `ThemeTest.tsx` | ❌ MISSING | Theme testing (duplicate?) |
| 4 | `SearchFilter.tsx` | ❌ MISSING | Search component (should be component, not screen) |

**Already Exist:**
- ✅ FeatureFlagsScreen
- ✅ RoutesScreen

---

## ARCADE Feature - Missing: 0 pages ✅

All arcade game pages already have corresponding screens:
- ✅ ClawQuestGameScreen
- ✅ FamilyFortuneGameScreen
- ✅ QuestDiceGameScreen
- ✅ SpinAndBuildGameScreen
- ✅ ArcadeRoomScreen

---

## ROOT LEVEL & MISC - Missing: 5 pages

| # | Web Page | Destination | Status | Notes |
|---|----------|-------------|--------|-------|
| 1 | `NotFound.tsx` | `app/+not-found.tsx` | ❌ MISSING | 404 page |
| 2 | `Placeholder.tsx` | `src/components/common/` | ❌ MISSING | Component, not screen |
| 3 | `Index_old.tsx` | **DELETE** | ❌ | Legacy file |
| 4 | `RoutesPages.tsx` | **DELETE/Reference** | ❌ | Route definitions |

---

## DUPLICATE/UNCLEAR (Need Review)

These pages might be duplicates of existing screens:

| Web Page | Possible Duplicate | Action Needed |
|----------|-------------------|---------------|
| `Chores.tsx` | ChoresScreen exists | ✅ Check if same |
| `ChoresPage.tsx` | ChoresScreen exists | ✅ Likely duplicate |
| `MissionDetailPage.tsx` | MissionDetailScreen exists | ✅ Likely duplicate |
| `QuestBoardPage.tsx` | QuestBoardScreen exists | ✅ Likely duplicate |
| `BudgetGoalsPage.tsx` | BudgetGoalsScreen exists | ✅ Likely duplicate |
| `BudgetTransactionsPage.tsx` | TransactionsScreen exists | ✅ Likely duplicate |
| `BudgetRecommendationsPage.tsx` | AIRecommendationsScreen exists | ✅ Likely duplicate |
| `Home.tsx` | HomeScreen exists | ✅ Likely duplicate |
| `HomeDashboard.tsx` | HomeDashboardScreen exists | ✅ Likely duplicate |
| `Calendar.tsx` | CalendarScreen exists | ✅ Likely duplicate |
| `Notifications.tsx` | NotificationsScreen exists | ✅ Likely duplicate |
| `Help.tsx` | HelpScreen exists | ✅ Likely duplicate |
| `Store.tsx` | StoreScreen exists | ✅ Likely duplicate |
| `Tasks.tsx` | TasksScreen exists | ✅ Likely duplicate |
| `Leaderboard.tsx` | LeaderboardScreen exists | ✅ Likely duplicate |
| `Settings.tsx` | SettingsScreen exists | ✅ Likely duplicate |
| `Profile.tsx` | ProfileScreen exists | ✅ Likely duplicate |

---

## Summary

### Pages That NEED Conversion: ~58 unique pages

**By Priority:**

#### 🔴 HIGH Priority (Convert First) - 20 pages
1. AddEditBudget
2. BudgetSettings
3. Summary
4. AddEditSubscription
5. Checkout
6. PlansAndPricing
7. ManageSubscription
8. PaymentMethods
9. ShoppingList
10. RecipeDetail
11. Inbox
12. CreateHelperTask
13. HelperDashboard
14. TasksWithHelpers
15. JoinFamily
16. AuthGoogleCalendarCallback
17. GoogleCalendarIntegration
18. AlertsCenter
19. ReportsCharts
20. ImportExport

#### 🟡 MEDIUM Priority - 25 pages
21-45. (All the other feature-specific screens)

#### 🟢 LOW Priority - 13 pages
46-58. (Home management, debug tools, etc.)

---

## Next Steps

1. **Verify duplicates** - Compare page content with existing screens
2. **Create NEW features:**
   - `src/features/monetization/`
   - `src/features/activities/`
   - `src/features/sync/`
3. **Start converting HIGH priority pages** using conversion approach
4. **Delete legacy files** (Index_old.tsx, etc.)

