# Phase 6 i18n Implementation - Completion Guide

## ✅ COMPLETED WORK

### Phase 6A: Calendar Features (COMPLETE - 3 files)
- ✅ [CalendarScreen.tsx](src/screens/CalendarScreen.tsx)
- ✅ [CreateEventScreen.tsx](src/features/calendar/screens/CreateEventScreen.tsx)
- ✅ [ExportCalendarScreen.tsx](app/(drawer)/export-calendar.tsx)
- **Result:** 0 ESLint i18n warnings

### Phase 6B: Arcade & Leaderboard (COMPLETE - 6 files)
- ✅ [ArcadeRoomScreen.tsx](src/features/arcade/screens/ArcadeRoomScreen.tsx) (648 lines)
- ✅ [ArcadeWidget.tsx](src/components/dashboard/ArcadeWidget.tsx)
- ✅ [LeaderboardScreen.tsx](src/features/gamification/screens/LeaderboardScreen.tsx)
- ✅ [LeaderboardChart.tsx](src/features/gamification/components/LeaderboardChart.tsx)
- ✅ [LeaderboardList.tsx](src/features/gamification/components/LeaderboardList.tsx)
- ✅ [ArcadeRoomScreen.tsx](src/screens/ArcadeRoomScreen.tsx) (stub)
- **Namespace:** arcade.json (100+ keys, 3 languages)
- **Result:** 0 ESLint i18n warnings

### Phase 6C: Health Namespace Extended
- ✅ **Health namespace:** Extended with 25+ new keys
- ✅ [HealthDashboardScreen.tsx](src/features/health/screens/HealthDashboardScreen.tsx) - already had i18n
- **Keys added:** medication, emergencyContacts, frequency, errors sections
- **Translation parity:** English, Spanish, French

## 📊 CURRENT METRICS

- **Files Complete:** 29/100 (29%)
- **ESLint Warnings:** 1,572 (from 1,596 baseline)
- **Total Reduction:** -24 warnings
- **Namespaces:** 17 (arcade complete, health extended)
- **Translation Keys Added:** ~85 keys × 3 languages = ~255 translations

## 🎯 REMAINING WORK (~65-70 files)

### Phase 6C: Health & Wellness (4 files remaining)
**Priority:** HIGH - Medical/emergency features

Files to implement:
1. `src/features/health/screens/MedicationTrackerScreen.tsx` (200 lines)
2. `src/features/health/screens/EmergencyContactsScreen.tsx` (300 lines)
3. `src/features/health/screens/HealthRecordsScreen.tsx`
4. `src/components/dashboard/WellnessWidget.tsx`

**Keys needed:** Already available in health.json

**Implementation pattern:**
```typescript
import { useI18n } from '@/i18n/hooks';
const { t } = useI18n();

// Replace:
<Text>Delete Medication</Text>
// With:
<Text>{t('health:medication.deleteMedication')}</Text>

// Alerts:
Alert.alert(
  t('health:medication.deleteMedication'),
  t('health:medication.deleteConfirm'),
  [
    { text: t('common:buttons.cancel'), style: 'cancel' },
    { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
  ]
);
```

### Phase 6D: Missions & Goals (6-8 files)
**Priority:** HIGH - Core gamification features

Files:
- `src/app/(drawer)/quests.tsx`
- `src/features/missions/screens/QuestBoardScreen.tsx`
- `src/features/missions/screens/MissionDetailScreen.tsx`
- `src/features/missions/screens/CreateGoalScreen.tsx`
- `src/features/missions/screens/GoalDetailScreen.tsx`

**Action needed:**
1. Create `goals` namespace (~60 keys):
```json
{
  "goals": {
    "title": "Goals",
    "createGoal": "Create Goal",
    "editGoal": "Edit Goal",
    "deleteGoal": "Delete Goal",
    "viewGoals": "View Goals",
    "myGoals": "My Goals",
    "activeGoals": "Active Goals",
    "completedGoals": "Completed Goals",
    "goalProgress": "Progress",
    "setGoal": "Set Goal",
    "goalDetails": "Goal Details"
  }
}
```
2. Expand missions namespace (+50 keys)
3. Implement i18n in all screens

### Phase 6E: Settings & Admin (10-12 files)
**Priority:** HIGH - User-facing configuration

Files:
- `src/screens/SettingsScreen.tsx` (already has some i18n)
- `app/(drawer)/settings/*` screens
- Accessibility, Security, Parental Controls, Household screens

**Keys needed:** Expand settings.json

### Phase 6F: Budget & Financial (3-4 files)
**Priority:** MEDIUM - Budget features

Files:
- `src/features/budget/screens/BudgetHubScreen.tsx`
- Budget transaction screens
- Budget goal screens

**Keys:** Already have budget.json namespace

### Phase 6G: Navigation & Onboarding (5-7 files)
**Priority:** HIGH - First-time user experience

Files:
- Onboarding flow screens
- Navigation helper screens

**Action needed:** Expand onboarding.json

### Phase 6H: Miscellaneous (8-10 files)
**Priority:** MEDIUM

Files:
- `src/screens/StoreScreen.tsx`
- `src/screens/CalendarScreen.tsx` (if not complete)
- Various utility screens

### Phase 6I: Dashboard Widgets (15-20 files)
**Priority:** HIGH - High visibility to users

Files in `src/components/dashboard/`:
- TasksWidget.tsx
- RewardsWidget.tsx
- FamilyWidget.tsx
- BudgetWidget.tsx
- CalendarWidget.tsx
- WellnessWidget.tsx
- + 10-15 more widgets

**Pattern:** Most widgets need 3-10 string replacements each

## 🚀 IMPLEMENTATION STRATEGY

### Quick Win Approach (Recommended)

**Week 1: High-Priority Screens (Days 1-3)**
1. Complete Phase 6C health screens (4 files) - 2-3 hours
2. Phase 6E settings screens (10 files) - 3-4 hours
3. Phase 6G onboarding (5 files) - 2 hours

**Week 1: Core Features (Days 4-5)**
4. Phase 6D missions/goals (create namespace + 6 files) - 4-5 hours
5. Phase 6F budget screens (3 files) - 2 hours

**Week 2: Remaining Work (Days 6-10)**
6. Phase 6I dashboard widgets (15-20 files) - 5-6 hours
7. Phase 6H miscellaneous (8 files) - 3 hours
8. Final testing and cleanup - 2 hours

**Total estimated effort:** 23-30 hours

### Batch Implementation Tips

1. **Group by namespace:** Implement all files using the same namespace together
2. **Use find/replace:** For common patterns like "Cancel" → `t('common:buttons.cancel')`
3. **Test incrementally:** Run `npm run lint` after each phase
4. **Verify translations:** Check all 3 languages (en, es, fr) have keys

## 📋 IMPLEMENTATION CHECKLIST PER FILE

For each file:
- [ ] Read the file to understand string usage
- [ ] Add `import { useI18n } from '@/i18n/hooks';`
- [ ] Add `const { t } = useI18n();` in component
- [ ] Replace all hardcoded strings with `t('namespace:key')`
- [ ] Handle Alert dialogs (use t() for all text)
- [ ] Handle dynamic strings (use interpolation: `t('key', { var: value })`)
- [ ] Verify the file has 0 ESLint i18next warnings
- [ ] Test in UI if possible

## 🔧 USEFUL COMMANDS

```bash
# Check current warnings
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# Find files with warnings
npm run lint 2>&1 | grep "i18next/no-literal-string" | cut -d: -f1 | sort -u

# Check a specific file
npx eslint src/path/to/file.tsx

# Type check
npm run type-check
```

## 📝 EXAMPLE IMPLEMENTATIONS

### Simple Screen (Health Dashboard - DONE)
```typescript
import { useI18n } from '@/i18n/hooks';

export default function HealthDashboardScreen() {
  const { t } = useI18n();

  return (
    <Text>{t('health:dashboard.title')}</Text>
  );
}
```

### Complex Screen with Alerts (Medication Tracker - IN PROGRESS)
```typescript
const handleDelete = () => {
  Alert.alert(
    t('health:medication.deleteMedication'),
    t('health:medication.deleteConfirm'),
    [
      { text: t('common:buttons.cancel'), style: 'cancel' },
      { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
    ]
  );
};
```

### Dynamic Strings with Interpolation
```typescript
// In translation file:
"refillBy": "Refill by {{date}}"

// In component:
{t('health:medication.refillBy', {
  date: new Date(medication.refillReminder).toLocaleDateString()
})}
```

### Conditional Translations
```typescript
{medication.frequency.type === 'daily' && t('health:frequency.daily')}
{medication.frequency.type === 'weekly' && t('health:frequency.weekly')}
```

## 🎯 SUCCESS CRITERIA

- [ ] All 100 target files implemented
- [ ] ESLint i18next warnings reduced to < 100 (from 1,596)
- [ ] All translations have parity across en, es, fr
- [ ] TypeScript compilation passes
- [ ] No runtime errors in critical flows
- [ ] Documentation complete

## 📚 REFERENCES

- **i18n Config:** `src/i18n/config.ts`
- **Translation Files:** `src/i18n/locales/{en,es,fr}/`
- **Custom Hook:** `src/i18n/hooks.ts`
- **Project Docs:** `CLAUDE.md` (i18n section)
- **Master Plan:** `I18N_PHASE_6_MASTER_PLAN.md`

---

**Last Updated:** Phase 6B complete, 29/100 files done (29%)
**Next Priority:** Complete Phase 6C health screens (4 files, ~2-3 hours)
