# Phase 1: Screen Migration Plan

## Overview
- **Total screens in src/screens/**: 49
- **Features with screens directories**: 14
- **Estimated effort**: 16 hours
- **Priority**: CRITICAL

## Migration Strategy

### 1. DUPLICATES TO REMOVE (Delete from src/screens/)
These screens already exist in features with identical or better implementations:

| Screen in src/screens/ | Exists in Feature | Action |
|------------------------|-------------------|--------|
| AchievementsScreen.tsx | gamification/screens/ | ✓ Compare & delete |
| ArcadeRoomScreen.tsx | arcade/screens/ | ✓ Compare & delete |
| ChatScreen.tsx | chat/screens/ | ✓ Compare & delete |
| MealPlannerScreen.tsx | meals/screens/ | ✓ Compare & delete |
| MissionDetailScreen.tsx | missions/screens/ | ✓ Compare & delete |
| NotificationsScreen.tsx | notifications/screens/ | ✓ Compare & delete |
| StoreScreen.tsx | gamification/screens/ | ✓ Compare & delete |
| AccessibilitySettingsScreen.tsx | settings/screens/ | ✓ Compare & delete |
| SecuritySettingsScreen.tsx | settings/screens/ | ✓ Compare & delete |
| AnalyticsScreen.tsx | analytics/screens/ | ✓ Compare & delete |
| BudgetGoalsScreen.tsx | budget/screens/ | ✓ Compare & delete |
| BudgetHubScreen.tsx | budget/screens/ | ✓ Compare & delete |
| CreateEventScreen.tsx | calendar/screens/ | ✓ Compare & delete |
| CreateGoalScreen.tsx | gamification/screens/ | ✓ Compare & delete |
| ParentalControlsScreen.tsx | chat/screens/ | ✓ Compare & delete |
| NotificationSettingsScreen.tsx | notifications/screens/ | ✓ Compare & delete |

**Count: 16 duplicates to remove**

---

### 2. SCREENS TO MOVE (src/screens/ → src/features/)

#### Budget Feature (11 screens)
Move to: `src/features/budget/screens/`

- [ ] BudgetOverviewScreen.tsx
- [ ] BudgetRecommendationsScreen.tsx
- [ ] BudgetTransactionsScreen.tsx
- [ ] RenewalAlertsScreen.tsx
- [ ] RenewalBudgetScreen.tsx
- [ ] RenewalDetailScreen.tsx
- [ ] RenewalOnboardingScreen.tsx
- [ ] RenewalSettingsScreen.tsx
- [ ] RenewalsScreen.tsx

#### Calendar Feature (3 screens)
Move to: `src/features/calendar/screens/`

- [ ] CalendarScreen.tsx
- [ ] ExportCalendarScreen.tsx
- [ ] RemindersScreen.tsx

#### Chat Feature (2 screens)
Move to: `src/features/chat/screens/`

- [ ] ChannelScreen.tsx
- [ ] CreateChannelScreen.tsx

#### Missions Feature (4 screens)
Move to: `src/features/missions/screens/`

- [ ] ChoresScreen.tsx
- [ ] CreateQuestScreen.tsx
- [ ] QuestBoardScreen.tsx (may duplicate MissionBoardScreen)
- [ ] TasksScreen.tsx

#### Gamification Feature (3 screens)
Move to: `src/features/gamification/screens/`

- [ ] GoalDetailScreen.tsx
- [ ] GoalsScreen.tsx
- [ ] RewardDetailScreen.tsx

#### Settings Feature (3 screens)
Move to: `src/features/settings/screens/`

- [ ] FeatureFlagsScreen.tsx
- [ ] HouseholdSettingsScreen.tsx
- [ ] SettingsScreen.tsx

#### Notifications Feature (2 screens)
Move to: `src/features/notifications/screens/`

- [ ] NotificationAnalyticsScreen.tsx
- [ ] NotificationTestScreen.tsx

#### Auth Feature (2 screens)
Move to: `src/features/auth/screens/`

- [ ] ProfileScreen.tsx
- [ ] UserProfileScreen.tsx

#### Onboarding Feature (1 screen)
Move to: `src/features/onboarding/screens/`

- [ ] SetupWizardScreen.tsx

---

### 3. COMMON/SHARED SCREENS (Create new location)
Move to: `src/screens/` (keep) OR create `src/features/app/screens/`

Decision needed for:
- [ ] HomeScreen.tsx
- [ ] HomeDashboardScreen.tsx
- [ ] SimpleDashboardScreen.tsx
- [ ] RoutesScreen.tsx (debug screen?)

**Recommendation**: Create `src/features/app/screens/` for app-level screens

---

## Implementation Order

### Step 1: Identify and Remove Duplicates (2 hours)
1. Compare duplicate screens side-by-side
2. Verify feature version is more complete
3. Update imports pointing to src/screens versions
4. Delete src/screens versions

### Step 2: Move Budget Screens (3 hours)
- 11 screens + update all imports
- High impact area with many screens

### Step 3: Move Settings Screens (2 hours)
- 3 screens + update all imports

### Step 4: Move Missions/Gamification Screens (3 hours)
- 7 screens total + update all imports

### Step 5: Move Remaining Feature Screens (4 hours)
- Calendar, Chat, Notifications, Auth, Onboarding
- 13 screens total + update all imports

### Step 6: Handle Common Screens (2 hours)
- Create app feature if needed
- Move dashboard screens
- Update route mappings

---

## Import Update Pattern

When moving a screen, update all files that import it:

**Before:**
```typescript
import BudgetHubScreen from '@/screens/BudgetHubScreen';
// or
import BudgetHubScreen from '../../screens/BudgetHubScreen';
```

**After:**
```typescript
import BudgetHubScreen from '@/features/budget/screens/BudgetHubScreen';
// or use feature barrel export
import { BudgetHubScreen } from '@/features/budget';
```

---

## Files That Will Need Import Updates

Search for these patterns:
- `from '@/screens/`
- `from '../screens/`
- `from '../../screens/`
- `from '../../../screens/`

Commands to find imports:
```bash
grep -r "from '@/screens/" src/
grep -r "from.*screens/" src/ | grep -v "features.*screens"
grep -r "from '@/screens/" app/
```

---

## Verification Checklist

After each migration batch:
- [ ] Run `npm run type-check` (must pass)
- [ ] Run `npm run lint` (must pass)
- [ ] Search for broken imports: `grep -r "from '@/screens/" src/`
- [ ] Test navigation to moved screens
- [ ] Verify no duplicate exports

---

## Risk Mitigation

1. **Create git branch**: `git checkout -b phase-1-screen-consolidation`
2. **Commit frequently**: After each feature migration
3. **Test incrementally**: Don't move all at once
4. **Keep backups**: Tag current state before starting

---

## Success Metrics

- ✅ 0 files remaining in `src/screens/` (or only common screens)
- ✅ All screens organized by feature
- ✅ Type-check passes
- ✅ No broken imports
- ✅ Navigation works correctly

---

## Next Steps After Screen Migration

1. Update route constants in `src/config/routes.ts`
2. Update barrel exports in feature `index.ts` files
3. Update CLAUDE.md documentation
4. Clean up any unused imports
