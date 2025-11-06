# Phase 5: Quick Fix Guide for i18n Warnings

**Quick Reference Card** - Keep this open while fixing ESLint warnings

---

## 🚀 Quick Start Workflow

### 1. Identify Files with Warnings
```bash
# Get list of files with most warnings
npm run lint 2>&1 | grep "i18next/no-literal-string" | cut -d: -f1 | sort | uniq -c | sort -rn | head -20
```

### 2. Pick a File (Start with High Priority)
Priority order:
1. Authentication screens
2. Main tab screens (tasks, quests, store)
3. Feature screens (budget, meals, health)
4. Common components
5. Debug/test screens

### 3. See Warnings for Specific File
```bash
npx eslint src/path/to/file.tsx --format compact
```

---

## 📝 Pattern Library

### Pattern 1: Simple Text
```typescript
// ❌ Before
<Text>Welcome to NestQuest</Text>

// ✅ After
import { useI18n } from '@/i18n/hooks';
const { t } = useI18n();
<Text>{t('app:welcome', 'Welcome to NestQuest')}</Text>
```

### Pattern 2: Button Titles
```typescript
// ❌ Before
<Button title="Save Changes" />

// ✅ After
const { t } = useI18n();
<Button title={t('common:buttons.save')} />
```

### Pattern 3: Placeholder Text
```typescript
// ❌ Before
<TextInput placeholder="Enter your name" />

// ✅ After
const { t } = useI18n();
<TextInput placeholder={t('common:placeholders.name')} />
```

### Pattern 4: String with Variables
```typescript
// ❌ Before
<Text>Welcome, {userName}</Text>

// ✅ After
const { t } = useI18n();
<Text>{t('app:welcomeUser', { name: userName })}</Text>

// Translation file: "welcomeUser": "Welcome, {{name}}"
```

### Pattern 5: Pluralization
```typescript
// ❌ Before
<Text>{count} item{count !== 1 ? 's' : ''} remaining</Text>

// ✅ After
const { t } = useI18n();
<Text>{t('common:itemsRemaining', { count })}</Text>

// Translation file:
// "itemsRemaining": "{{count}} items remaining",
// "itemsRemaining_one": "1 item remaining",
// "itemsRemaining_zero": "No items remaining"
```

### Pattern 6: Conditional Text
```typescript
// ❌ Before
<Text>{isActive ? 'Active' : 'Inactive'}</Text>

// ✅ After
const { t } = useI18n();
<Text>{t(isActive ? 'common:status.active' : 'common:status.inactive')}</Text>
```

### Pattern 7: Alert/Dialog
```typescript
// ❌ Before
Alert.alert('Error', 'Something went wrong', [
  { text: 'OK', onPress: handleOK }
]);

// ✅ After
const { t } = useI18n();
Alert.alert(
  t('errors:title'),
  t('errors:somethingWrong'),
  [{ text: t('common:buttons.ok'), onPress: handleOK }]
);
```

### Pattern 8: Array/List Labels
```typescript
// ❌ Before
const options = ['Daily', 'Weekly', 'Monthly'];

// ✅ After
const { t } = useI18n();
const options = [
  t('common:frequency.daily'),
  t('common:frequency.weekly'),
  t('common:frequency.monthly')
];
```

### Pattern 9: Object with Labels
```typescript
// ❌ Before
const stats = [
  { label: 'Total', value: 100 },
  { label: 'Completed', value: 75 }
];

// ✅ After
const { t } = useI18n();
const stats = [
  { label: t('common:labels.total'), value: 100 },
  { label: t('common:labels.completed'), value: 75 }
];
```

### Pattern 10: Component Props
```typescript
// ❌ Before
<EmptyState
  title="No data"
  description="Add your first item"
  actionText="Add Item"
/>

// ✅ After
const { t } = useI18n();
<EmptyState
  title={t('common:emptyState.noData')}
  description={t('common:emptyState.addFirst')}
  actionText={t('common:buttons.add')}
/>
```

---

## 🎯 Namespace Selection Guide

| Content Type | Namespace | Example Keys |
|--------------|-----------|--------------|
| Generic buttons | `common` | `buttons.save`, `buttons.cancel` |
| Generic labels | `common` | `labels.total`, `labels.name` |
| Screen titles | `navigation` | `dashboard`, `settings` |
| Budget features | `budget` | `transactions.add`, `goals.create` |
| Meal planning | `meals` | `planner.title`, `recipes.search` |
| Health features | `health` | `records.view`, `medication.add` |
| Chat messages | `chat` | `messages.send`, `channels.create` |
| Tasks/Missions | `missions` | `create.title`, `detail.description` |
| Achievements | `achievements` | `badges.earned`, `progress.title` |
| Store/Rewards | `store` | `rewards.available`, `purchase.confirm` |
| Calendar | `calendar` | `events.add`, `reminders.set` |
| Family | `family` | `members.add`, `timeline.view` |
| Auth screens | `auth` | `signIn.title`, `signUp.prompt` |
| Settings | `settings` | `account.title`, `preferences.theme` |
| Error messages | `errors` | `network`, `validation` |

---

## 📋 Step-by-Step Checklist

For each file you're fixing:

### Setup (First Time Only)
- [ ] Import `useI18n` at the top
  ```typescript
  import { useI18n } from '@/i18n/hooks';
  ```
- [ ] Add hook to component
  ```typescript
  const { t } = useI18n();
  ```

### For Each Hardcoded String
- [ ] Identify the string
- [ ] Determine appropriate namespace
- [ ] Create a descriptive key name
- [ ] Add to English translation file
- [ ] Add to Spanish translation file
- [ ] Add to French translation file
- [ ] Replace string with `t()` call
- [ ] Add fallback string if important

### Verification
- [ ] Run ESLint on file: `npx eslint src/path/to/file.tsx`
- [ ] Verify no i18next warnings remain
- [ ] Run type check: `npm run type-check`
- [ ] Test in app (load the screen)
- [ ] Switch to Spanish - verify translation appears
- [ ] Switch to French - verify translation appears

---

## 🔧 Common Translation Keys (Already Exist)

### Buttons (common:buttons)
```
save, cancel, delete, edit, create, confirm, back, next, finish,
submit, add, remove, close, done, ok, yes, no, skip, continue
```

### Labels (common:labels)
```
name, email, password, phone, address, date, time, description,
category, status, priority, total, completed, pending, active
```

### Status (common:status)
```
active, inactive, pending, completed, inProgress, failed,
success, cancelled, draft
```

### Time (common:time)
```
today, yesterday, tomorrow, thisWeek, lastWeek, thisMonth,
lastMonth, thisYear, lastYear
```

### Errors (errors namespace)
```
network, validation, required, invalidEmail, invalidPhone,
loadFailed, saveFailed, deleteFailed, uploadFailed
```

---

## 🎨 Translation File Locations

```bash
# English
mobile/src/i18n/locales/en/[namespace].json

# Spanish
mobile/src/i18n/locales/es/[namespace].json

# French
mobile/src/i18n/locales/fr/[namespace].json
```

### Available Namespaces
```
common, navigation, dashboard, auth, onboarding, budget,
meals, health, chat, missions, achievements, store,
calendar, family, settings, errors, arcade
```

---

## ⚡ Speed Tips

### Tip 1: Batch Similar Strings
Fix all buttons in a file at once, then all labels, then all errors.

### Tip 2: Use Existing Keys
Check `common.json` first - many generic strings already have translations.

### Tip 3: Copy-Paste Structure
For Spanish and French, use DeepL to translate, then verify:
```bash
# English: "Save Changes"
# Spanish: "Guardar Cambios"
# French: "Enregistrer les Modifications"
```

### Tip 4: Test As You Go
Don't fix 100 strings then test. Fix 10-20, test, then continue.

### Tip 5: Use Find & Replace
If same string appears multiple times in file, use VSCode find & replace.

---

## 🚨 Edge Cases

### Case 1: Technical Terms
Keep technical terms in English:
```typescript
// Keep as-is (technical)
<Text>API Error</Text>
<Text>Redux Store</Text>

// But translate user-facing parts
<Text>{t('errors:apiError')}</Text> // "API Error" in English, but still i18n key
```

### Case 2: Brand Names
Keep brand names as-is:
```typescript
<Text>NestQuest</Text>  // Keep as-is
```

### Case 3: Icons/Emojis
Emojis don't need translation:
```typescript
<Text>🎉</Text>  // Keep as-is
```

### Case 4: Numbers/Math
Numbers don't need translation:
```typescript
<Text>42</Text>  // Keep as-is
<Text>{count}</Text>  // Keep as-is
```

### Case 5: Debug/Development
Low priority for debug screens:
```typescript
// Debug components can stay English temporarily
console.log('Debug message');  // Low priority
```

---

## 📊 Progress Tracking

### Daily Goal
Fix 50-100 warnings per day (1-2 hours work).

### Check Progress
```bash
# Count remaining warnings
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# Track daily
echo "$(date): $(npm run lint 2>&1 | grep -c 'i18next/no-literal-string') warnings remaining" >> progress.log
```

### Celebrate Milestones
- 1,000 → 750 warnings (25% done)
- 750 → 500 warnings (50% done)
- 500 → 250 warnings (75% done)
- 250 → 100 warnings (90% done)
- 100 → 50 warnings (95% done)
- 50 → 0 warnings (100% done!) 🎉

---

## 🆘 When Stuck

1. **Check examples:** Look at `StoreScreen.tsx` or `LanguageSelector.tsx`
2. **Review guide:** See I18N_CONTRIBUTION_GUIDE.md
3. **Ask for help:** Create an issue with specific question
4. **Skip for now:** Mark with TODO comment, come back later

---

## 🎯 Today's Goal Template

```markdown
## Today's Goal: [Date]

**Target:** Fix warnings in [component/feature]
**Starting Count:** [number] warnings
**Ending Count:** [number] warnings
**Warnings Fixed:** [number]
**Time Spent:** [hours]

### Files Fixed:
- [ ] src/path/to/file1.tsx (10 warnings)
- [ ] src/path/to/file2.tsx (15 warnings)
- [ ] src/path/to/file3.tsx (8 warnings)

### Issues Found:
- [Any issues discovered]

### Notes:
- [Any learnings or observations]
```

---

**Quick Win:** Start with [app/(auth)/sign-up.tsx](mobile/app/(auth)/sign-up.tsx) - high impact, user-facing screen!

---

**Last Updated:** 2025-11-06
**Version:** 1.0
