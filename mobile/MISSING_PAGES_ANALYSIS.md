# Missing Pages Feature Mapping Analysis

This document maps 58 missing pages to their appropriate features based on the NestQuest architecture.

## Summary by Feature Category

| Feature | New Pages | Notes |
|---------|-----------|-------|
| **budget** | 16 | Comprehensive budget management expansion |
| **arcade** | 4 | New game screens |
| **health** | 4 | Health tracking expansion |
| **meals** | 4 | Recipe and shopping features |
| **family** | 3 | Family management expansion |
| **auth** | 3 | Authentication flows |
| **activities** (NEW) | 5 | New feature for family activities/events |
| **home** (NEW) | 6 | New feature for home management |
| **sync** (NEW) | 4 | New feature for integrations |
| **gamification** | 4 | Avatar and achievement expansion |
| **missions** | 3 | Helper tasks and routines |
| **settings** | 1 | Settings hub |
| **notifications** | 1 | Inbox |
| **onboarding** | 1 | Independent mode wizard |
| **debug** | 2 | Development tools |
| **root-level** | 3 | Error pages and placeholders |
| **unclear** | 1 | Needs clarification |

## Detailed Feature Mapping

---

## 1. BUDGET Feature (16 pages)
**Location:** `src/features/budget/screens/`

### Pages:
1. **AddEditBudget.tsx** - Create/edit budget screen
2. **AddEditSubscription.tsx** - Manage subscription entries
3. **AlertsCenter.tsx** - Budget alerts and notifications
4. **BillingHistory.tsx** - Payment history and invoices
5. **BudgetSettings.tsx** - Budget preferences and configuration
6. **Checkout.tsx** - Payment checkout flow
7. **GoalsEnvelopes.tsx** - Envelope budgeting system
8. **GoalsHistory.tsx** - Historical goal tracking
9. **ManageSubscription.tsx** - Subscription management
10. **PaymentMethods.tsx** - Saved payment methods
11. **PlansAndPricing.tsx** - Premium plans (monetization)
12. **ReportsCharts.tsx** - Budget analytics and reports
13. **SharedWallets.tsx** - Family shared budget pools
14. **SubscriptionDetail.tsx** - Individual subscription details
15. **Success.tsx** - Payment success confirmation
16. **Summary.tsx** - Budget summary dashboard

**Implementation Priority:** HIGH
**Dependencies:** Existing budget store, monetization service

---

## 2. ARCADE Feature (4 pages)
**Location:** `src/features/arcade/screens/`

### Pages:
1. **ClawQuest.tsx** - Claw machine mini-game
2. **FamilyFortune.tsx** - Family Feud-style game
3. **QuestDice.tsx** - Dice-based quest game
4. **SpinAndBuild.tsx** - Wheel-based building game

**Implementation Priority:** MEDIUM
**Dependencies:** Existing arcade store, gamification service

---

## 3. HEALTH Feature (4 pages)
**Location:** `src/features/health/screens/`

### Pages:
1. **HealthIntegrations.tsx** - Connect health apps (Apple Health, Google Fit)
2. **InsuranceInfo.tsx** - Family insurance information
3. **MedicineCabinet.tsx** - Medication inventory management
4. **MemberHealth.tsx** - Individual member health profile

**Implementation Priority:** MEDIUM
**Dependencies:** Existing health store

---

## 4. MEALS Feature (4 pages)
**Location:** `src/features/meals/screens/`

### Pages:
1. **RecipeDetail.tsx** - Individual recipe view
2. **RecipeFavorites.tsx** - Saved favorite recipes
3. **ShoppingList.tsx** - Grocery shopping list
4. **Pantry.tsx** - Pantry inventory management

**Implementation Priority:** HIGH (ShoppingList, RecipeDetail)
**Dependencies:** Existing meals store

---

## 5. FAMILY Feature (3 pages)
**Location:** `src/features/family/screens/`

### Pages:
1. **ChildsFriends.tsx** - Manage child's friend network
2. **FamilyDocuments.tsx** - Family document storage (CHECK: route exists)
3. **PetCare.tsx** - Pet information and care tracking

**Implementation Priority:** MEDIUM
**Dependencies:** Existing family store

---

## 6. AUTH Feature (3 pages)
**Location:** `src/features/auth/screens/`

### Pages:
1. **AuthGoogleCalendarCallback.tsx** - OAuth callback handler
2. **HelperLogin.tsx** - Helper/caregiver login flow
3. **JoinFamily.tsx** - Join existing family flow

**Implementation Priority:** HIGH (AuthGoogleCalendarCallback, JoinFamily)
**Dependencies:** Existing auth store

---

## 7. ACTIVITIES Feature (NEW - 5 pages)
**Location:** `src/features/activities/`

This is a NEW feature for managing family activities and special events.

### Structure:
```
features/activities/
├── screens/
│   ├── ActivitiesAddEdit.tsx
│   ├── Birthdays.tsx
│   ├── FamilyTimeline.tsx
│   ├── Traditions.tsx
│   └── TravelPlanner.tsx
├── components/
├── store/
│   └── activitiesSlice.ts
├── types/
│   └── index.ts
├── hooks/
└── services/
```

### Pages:
1. **ActivitiesAddEdit.tsx** - Create/edit family activities
2. **Birthdays.tsx** - Birthday tracker and reminders
3. **FamilyTimeline.tsx** - Visual family history timeline
4. **Traditions.tsx** - Family traditions and annual events
5. **TravelPlanner.tsx** - Family trip planning

**Implementation Priority:** MEDIUM
**Dependencies:** Calendar feature integration

---

## 8. HOME Feature (NEW - 6 pages)
**Location:** `src/features/home/`

This is a NEW feature for home management and organization.

### Structure:
```
features/home/
├── screens/
│   ├── Bedroom.tsx
│   ├── Kitchen.tsx
│   ├── LivingRoom.tsx
│   ├── LostItems.tsx
│   ├── MovePlanning.tsx
│   └── Pantry.tsx (NOTE: Could also go in meals)
├── components/
├── store/
│   └── homeSlice.ts
├── types/
├── hooks/
└── services/
```

### Pages:
1. **Bedroom.tsx** - Bedroom organization and inventory
2. **Kitchen.tsx** - Kitchen inventory and management
3. **LivingRoom.tsx** - Living room organization
4. **LostItems.tsx** - Lost item tracker
5. **MovePlanning.tsx** - Moving/relocation planner
6. **Pantry.tsx** - Could be in meals OR home feature

**Implementation Priority:** LOW
**Dependencies:** None

**NOTE:** This might be overkill. Consider combining with a simpler "home inventory" feature or merging with family feature.

---

## 9. SYNC Feature (NEW - 4 pages)
**Location:** `src/features/sync/`

This is a NEW feature for external integrations and data sync.

### Structure:
```
features/sync/
├── screens/
│   ├── BackupExport.tsx
│   ├── GoogleCalendarIntegration.tsx
│   ├── ImportExport.tsx
│   └── OfflineSync.tsx
├── components/
├── store/
│   └── syncSlice.ts
├── types/
└── services/
```

### Pages:
1. **BackupExport.tsx** - Backup and export data
2. **GoogleCalendarIntegration.tsx** - Sync with Google Calendar
3. **ImportExport.tsx** - General import/export tools
4. **OfflineSync.tsx** - Offline sync status and management

**Implementation Priority:** MEDIUM (GoogleCalendarIntegration HIGH)
**Dependencies:** Existing sync service in services/

**NOTE:** These could also go in settings feature as integration screens.

---

## 10. GAMIFICATION Feature (4 pages)
**Location:** `src/features/gamification/screens/`

### Pages:
1. **AvatarStore.tsx** - Purchase avatar items with points
2. **GoalsDashboard.tsx** - Achievement goals dashboard
3. **MilestoneCompletion.tsx** - Milestone celebration screen
4. **World.tsx** - Virtual world/map (UNCLEAR - needs clarification)

**Implementation Priority:** MEDIUM
**Dependencies:** Existing gamification store

---

## 11. MISSIONS Feature (3 pages)
**Location:** `src/features/missions/screens/`

### Pages:
1. **CreateHelperTask.tsx** - Create tasks for helpers/caregivers
2. **HelperDashboard.tsx** - Dashboard for helper users
3. **TasksWithHelpers.tsx** - Tasks assigned to helpers
4. **RoutinesPage.tsx** - Daily/weekly routines (could also be calendar)

**Implementation Priority:** HIGH (if helper feature is priority)
**Dependencies:** Existing missions store

---

## 12. SETTINGS Feature (1 page)
**Location:** `src/features/settings/screens/`

### Pages:
1. **SettingsHub.tsx** - Main settings hub/overview

**Implementation Priority:** LOW (likely redundant with existing SettingsScreen)

---

## 13. NOTIFICATIONS Feature (1 page)
**Location:** `src/features/notifications/screens/`

### Pages:
1. **Inbox.tsx** - Notification inbox/message center

**Implementation Priority:** MEDIUM
**Dependencies:** Existing notifications store

---

## 14. ONBOARDING Feature (1 page)
**Location:** `src/features/onboarding/screens/`

### Pages:
1. **IndependentModeWizard.tsx** - Setup wizard for independent users

**Implementation Priority:** MEDIUM

---

## 15. DEBUG Feature (2 pages)
**Location:** `src/features/debug/screens/`

### Pages:
1. **ComponentShowcase.tsx** - Design system showcase
2. **ThemePlayground.tsx** - Theme testing tool
3. **ThemeTest.tsx** - Theme unit testing (might be duplicate)

**Implementation Priority:** LOW (dev tools)

---

## 16. ROOT LEVEL (3 pages)
**Location:** `app/` or `src/screens/`

### Pages:
1. **ErrorPage.tsx** - Global error boundary page
2. **NotFound.tsx** - 404 page for invalid routes
3. **Placeholder.tsx** - Generic placeholder component

**Location:** `app/_error.tsx`, `app/+not-found.tsx`, `src/components/common/Placeholder.tsx`

---

## 17. SHARED COMPONENTS (2 pages)
**Location:** `src/components/`

### Pages:
1. **SearchFilter.tsx** - Reusable search/filter component
2. **CategoriesManager.tsx** - Category management UI (could be in multiple features)

**Location:** `src/components/common/`

---

## 18. DEPRECATED (1 page)

### Pages:
1. **Index_old.tsx** - Delete this, legacy file

---

## 19. UNCLEAR / NEEDS CLARIFICATION (1 page)

### Pages:
1. **World.tsx** - Purpose unclear. Could be:
   - Gamification virtual world
   - Family world map
   - Quest world/universe
   - **Recommendation:** Ask stakeholders for clarification

---

## Implementation Recommendations

### Phase 1 - Critical (Week 1-2)
1. Budget expansion (AddEditBudget, BudgetSettings, Summary)
2. Meals (RecipeDetail, ShoppingList)
3. Auth (JoinFamily, AuthGoogleCalendarCallback)
4. Root level (ErrorPage, NotFound)

### Phase 2 - High Priority (Week 3-4)
1. Budget monetization (PlansAndPricing, Checkout, PaymentMethods)
2. Missions helpers (CreateHelperTask, HelperDashboard)
3. Sync (GoogleCalendarIntegration)
4. Gamification (AvatarStore, MilestoneCompletion)

### Phase 3 - Medium Priority (Week 5-8)
1. Activities feature (all screens)
2. Health expansion (HealthIntegrations, InsuranceInfo)
3. Arcade games (all screens)
4. Notifications (Inbox)

### Phase 4 - Low Priority (Week 9+)
1. Home feature (if needed)
2. Debug tools
3. Nice-to-have features

---

## New Features to Create

### Recommended NEW Features:

1. **activities** - Family activities and special events (5 screens)
   - Priority: MEDIUM
   - Dependencies: Calendar

2. **sync** - External integrations (4 screens)
   - Priority: MEDIUM
   - Dependencies: Existing sync service
   - Alternative: Could be part of settings

3. **home** - Home management (6 screens)
   - Priority: LOW
   - Alternative: Consider skipping or simplifying

---

## Decision Matrix

| Screen | Existing Feature | New Feature | Priority | Notes |
|--------|-----------------|-------------|----------|-------|
| Pantry | meals OR home | - | MEDIUM | Duplicate with meals? |
| LocationTracker | family | - | LOW | Privacy concerns |
| RoutinesPage | missions OR calendar | - | MEDIUM | Overlap with existing |
| GoalsDashboard | budget OR gamification | - | MEDIUM | Clarify purpose |
| CategoriesManager | shared | - | LOW | Used in multiple features |
| World | gamification | - | LOW | Needs clarification |

---

## Next Steps

1. **Review and approve** this feature mapping
2. **Create placeholder screens** with basic routing
3. **Set up new feature folders** (activities, sync, home if approved)
4. **Prioritize implementation** based on product roadmap
5. **Create tickets** for each screen implementation

