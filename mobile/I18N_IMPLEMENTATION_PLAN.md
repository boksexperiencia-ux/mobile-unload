# NestQuest Mobile - i18n Implementation Plan

**Date:** 2025-11-05
**Status:** Planning Phase
**Priority:** P0 (Critical)

---

## Executive Summary

### Current State
- **Total Files Analyzed:** 173 files (76 app routes, 48 components, 49 screens)
- **Files with i18n:** 2 files (1.2%)
- **Files without i18n:** 171 files (98.8%)
- **Supported Languages:** English (en), Spanish (es), French (fr)
- **Infrastructure Quality:** Excellent (i18next, react-i18next, custom hooks)
- **Translation Coverage:** Poor and inconsistent

### Critical Issues Found
1. ❌ **Missing File:** `src/i18n/locales/fr/settings.json` does NOT exist (runtime error for French users)
2. ⚠️ **Namespace Registration:** Only 3 of 5 namespaces registered in config (missing: errors, settings)
3. ⚠️ **Translation Inconsistency:** French has MORE buttons than English in common.json
4. ⚠️ **Translation Gaps:** French navigation.json missing 30+ screen translations
5. ❌ **Hardcoded Strings:** 98.8% of UI text is hardcoded and not translatable

### Bottom Line
The app **cannot effectively support Spanish or French users** in its current state. This is a **P0 priority** requiring immediate action.

---

## Detailed Findings

### 1. Infrastructure Analysis

#### ✅ Strengths
- **i18next v23.x** properly configured with React Native integration
- **Custom hooks** provide type-safe translation access
- **AsyncStorage** persistence for language preferences
- **Formatting utilities** for numbers, currency, dates with Intl API
- **Language detector** with device locale fallback
- **TypeScript interfaces** define comprehensive translation structure

#### ❌ Weaknesses
```typescript
// src/i18n/config.ts - Line 60
ns: ['common', 'navigation', 'missions'],
// MISSING: 'errors', 'settings'
```

**Impact:** Translation files exist but aren't loaded, causing fallback to English.

### 2. Translation File Coverage

#### English (en) - Baseline Language
| File | Lines | Status | Issues |
|------|-------|--------|--------|
| common.json | 27 | ⚠️ Incomplete | Missing: buttons.finish, buttons.confirm, time section, several labels |
| navigation.json | 60 | ✅ Complete | Most comprehensive, 59 screen entries |
| missions.json | 99 | ✅ Complete | Well-structured |
| errors.json | 23 | ✅ Complete | Good coverage |
| settings.json | 49 | ✅ Good | Covers main settings features |

#### Spanish (es) - Generally Good Parity
| File | Lines | Status | Issues |
|------|-------|--------|--------|
| common.json | 27 | ✅ Matches EN | Good parity |
| navigation.json | 60 | ✅ Matches EN | Good parity |
| missions.json | 99 | ✅ Matches EN | Good parity |
| errors.json | 23 | ✅ Matches EN | Good parity |
| settings.json | 62 | ⚠️ More than EN | Has extra messages section |

#### French (fr) - CRITICAL Issues
| File | Lines | Status | Issues |
|------|-------|--------|--------|
| common.json | 54 | ⚠️ More than EN | Has MORE buttons than English! Inconsistent |
| navigation.json | 30 | ❌ Incomplete | Missing 30+ screen translations |
| missions.json | 99 | ✅ Matches EN | Good parity |
| errors.json | 23 | ✅ Matches EN | Good parity |
| settings.json | 0 | ❌ **MISSING** | **FILE DOES NOT EXIST** - Runtime error! |

### 3. Implementation Status by Directory

#### app/ (Routes) - 76 files, 1 with i18n (1.3%)

**✅ Files with i18n:**
- `app/(drawer)/(tabs)/dashboard.tsx` - PARTIAL implementation (StatsCard still hardcoded)

**❌ Files without i18n (sample):**
- `app/(auth)/sign-in.tsx` - "Welcome to NestQuest", "Sign in to continue"
- `app/(auth)/sign-up.tsx` - Hardcoded strings
- `app/(drawer)/(tabs)/quests.tsx` - "Quest board interface will be implemented here"
- `app/(drawer)/(tabs)/achievements.tsx` - "Achievements interface will be implemented here"
- `app/(drawer)/(tabs)/store.tsx` - All UI text hardcoded
- `app/(drawer)/missions/index.tsx` - All mission UI text hardcoded
- `app/(drawer)/calendar/index.tsx` - Calendar text hardcoded
- `app/(drawer)/budget/overview.tsx` - Budget labels hardcoded
- `app/(drawer)/settings/index.tsx` - Settings labels hardcoded

#### src/components/ - 48 files, 1 with i18n (2.1%)

**✅ Files with i18n:**
- `src/components/LanguageSelector.tsx` - COMPLETE implementation (good example)

**❌ Files without i18n (examples):**
- `src/components/dashboard/BudgetWidget.tsx`:
  ```typescript
  <Text>Budget Overview</Text>
  <Text>Monthly Budget</Text>
  <Text>Spent This Month</Text>
  <Text>Remaining</Text>
  ```
- `src/components/dashboard/TasksWidget.tsx`:
  ```typescript
  <Text>Tasks</Text>
  <Text>Completed Today</Text>
  <Text>XP Earned</Text>
  <Text>{inProgress} task{inProgress !== 1 ? 's' : ''} in progress</Text>
  ```
- `src/components/common/EmptyState.tsx` - Receives hardcoded props
- `src/components/ui/Button.tsx` - Label text hardcoded
- `src/components/forms/` - All form labels hardcoded

#### src/screens/ - 49 files, 0 with i18n (0%)

**❌ All files without i18n (examples):**
- `src/screens/SettingsScreen.tsx`:
  ```typescript
  <Text>Appearance</Text>
  <Text>Theme</Text>
  <Text>Language</Text>
  <Text>Notifications</Text>
  ```
- `src/screens/BudgetHubScreen.tsx` - No i18n implementation
- All other screens have hardcoded strings

### 4. Examples of Hardcoded Strings by Category

#### Authentication
```typescript
// app/(auth)/sign-in.tsx
<Text style={styles.title}>Welcome to NestQuest</Text>
<Text style={styles.subtitle}>Sign in to continue</Text>

// SHOULD BE:
const { t } = useI18n();
<Text style={styles.title}>{t('auth.welcome')}</Text>
<Text style={styles.subtitle}>{t('auth.signInPrompt')}</Text>
```

#### Dashboard Widgets
```typescript
// src/components/dashboard/BudgetWidget.tsx
<Text>Budget Overview</Text>
<Text>Monthly Budget</Text>

// SHOULD BE:
const { t } = useI18n();
<Text>{t('budget.overview')}</Text>
<Text>{t('budget.monthlyBudget')}</Text>
```

#### Settings
```typescript
// src/screens/SettingsScreen.tsx
<Text>Appearance</Text>
<SettingItem title="Theme" subtitle={`Currently using ${getThemeDisplayName(theme)} theme`} />

// SHOULD BE:
const { t } = useI18n();
<Text>{t('settings.sections.appearance')}</Text>
<SettingItem
  title={t('settings.sections.theme')}
  subtitle={t('settings.currentTheme', { theme: getThemeDisplayName(theme) })}
/>
```

#### Empty States
```typescript
// Parent components passing hardcoded props
<EmptyState
  title="No tasks yet"
  description="Create your first task to get started"
  actionText="Create Task"
/>

// SHOULD BE:
const { t } = useI18n();
<EmptyState
  title={t('tasks.emptyState.title')}
  description={t('tasks.emptyState.description')}
  actionText={t('common.buttons.create', { item: t('tasks.singular') })}
/>
```

### 5. Good Example (Reference)

**src/components/LanguageSelector.tsx** - Proper i18n implementation:

```typescript
import { useI18n } from '../i18n/hooks';
import { SupportedLanguage } from '../i18n/types';

export function LanguageSelector({
  style,
  showFlags = true,
  showNativeNames = true,
}: LanguageSelectorProps) {
  const { currentLanguage, changeLanguage, supportedLanguages, t } = useI18n();

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>
        {t('common.labels.language', 'Language')}
      </Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={currentLanguage}
          onValueChange={(value: SupportedLanguage) => changeLanguage(value)}
        >
          {supportedLanguages.map(language => (
            <Picker.Item
              key={language.code}
              label={`${showFlags ? `${language.flag} ` : ''}${
                showNativeNames ? language.nativeName : language.name
              }`}
              value={language.code}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
}
```

**Key Patterns:**
1. ✅ Import `useI18n` hook
2. ✅ Destructure `t` function
3. ✅ Use translation keys with fallback: `t('key', 'Fallback')`
4. ✅ No hardcoded user-facing strings

---

## Implementation Plan

### Phase 0: Critical Fixes (Week 1) - 4 hours

**Priority:** P0 - Must be completed immediately to prevent runtime errors

#### Tasks:
1. **Create Missing French Settings File** (30 min)
   - Create `src/i18n/locales/fr/settings.json`
   - Translate all keys from English version
   - Test French language switch

2. **Register Missing Namespaces** (15 min)
   - Update `src/i18n/config.ts` line 60:
     ```typescript
     ns: ['common', 'navigation', 'missions', 'errors', 'settings'],
     ```

3. **Complete English common.json** (1 hour)
   - Add missing button keys: finish, confirm, retry, refresh, add, remove, upload, download, share
   - Add time section per TypeScript interface
   - Add missing labels

4. **Standardize French Translation Files** (2 hours)
   - Update `fr/common.json` to match English structure (remove extra buttons)
   - Complete `fr/navigation.json` with missing 30+ screen translations
   - Verify parity with English across all files

**Deliverables:**
- All translation files exist and are loadable
- No runtime errors when switching languages
- Baseline translation coverage for all existing namespaces

### Phase 1: Foundation & Quick Wins (Week 2-3) - 16 hours

**Priority:** P0 - Core components that appear on every screen

#### Tasks:
1. **Implement i18n in Common Components** (8 hours)
   - EmptyState.tsx - Update props to accept translation keys
   - Button.tsx - Accept translation key instead of string
   - Card.tsx - Translate title/subtitle props
   - Form components - All labels and placeholders
   - Error/Success message components

2. **Implement i18n in Dashboard Widgets** (4 hours)
   - BudgetWidget.tsx - Budget labels
   - TasksWidget.tsx - Task labels
   - UpcomingEventsWidget.tsx - Event labels
   - FamilyActivityWidget.tsx - Activity labels
   - StreakWidget.tsx - Streak text

3. **Create Translation Keys** (2 hours)
   - Add keys to `common.json` for all common components
   - Add keys to appropriate namespaces for widgets
   - Translate to Spanish and French

4. **Update Dashboard Screen** (2 hours)
   - Complete i18n for `app/(drawer)/(tabs)/dashboard.tsx`
   - Fix StatsCard hardcoded strings
   - Test language switching

**Deliverables:**
- Dashboard fully translated
- Common components reusable with i18n
- Foundation for other screens

### Phase 2: Authentication & Core Flows (Week 3-4) - 12 hours

**Priority:** P1 - User-facing flows that are used by all users

#### Tasks:
1. **Authentication Screens** (4 hours)
   - sign-in.tsx
   - sign-up.tsx
   - forgot-password.tsx
   - Create `auth.json` namespace for all 3 languages

2. **Settings Screens** (4 hours)
   - SettingsScreen.tsx (main settings)
   - Accessibility settings
   - Security settings
   - Parental controls
   - Use existing `settings.json` translations

3. **Onboarding Flow** (4 hours)
   - All onboarding screens
   - Tutorial/walkthrough text
   - Create `onboarding.json` namespace

**Deliverables:**
- Complete auth flow translated
- Settings fully translated
- Onboarding experience translated

### Phase 3: Tab Screens & Major Features (Week 4-6) - 24 hours

**Priority:** P1 - Primary user-facing features

#### Tasks:
1. **Tasks/Missions Tab** (6 hours)
   - quests.tsx
   - tasks screen
   - mission detail screens
   - Use existing `missions.json` + expand

2. **Achievements Tab** (4 hours)
   - achievements.tsx
   - achievement detail screens
   - Create `achievements.json` namespace

3. **Store Tab** (4 hours)
   - store.tsx
   - reward redemption screens
   - Create `store.json` namespace

4. **Calendar Feature** (6 hours)
   - calendar/index.tsx
   - event creation/editing
   - Create `calendar.json` namespace

5. **Family Management** (4 hours)
   - family screens
   - member management
   - Create `family.json` namespace

**Deliverables:**
- All tab screens fully translated
- Major features accessible to non-English users
- New namespaces created and registered

### Phase 4: Secondary Features (Week 6-7) - 18 hours

**Priority:** P2 - Important but less frequently used features

#### Tasks:
1. **Budget Management** (6 hours)
   - budget/overview.tsx
   - transaction screens
   - budget goals
   - Create `budget.json` namespace

2. **Meal Planning** (4 hours)
   - meal planner screens
   - recipe screens
   - grocery lists
   - Create `meals.json` namespace

3. **Health Tracking** (4 hours)
   - health records screens
   - medication tracker
   - Create `health.json` namespace

4. **Chat Feature** (4 hours)
   - chat screens
   - message UI
   - Create `chat.json` namespace

**Deliverables:**
- All major features translated
- App fully usable in all 3 languages

### Phase 5: Polish & Quality Assurance (Week 7-8) - 4 hours

**Priority:** P2 - Ensuring quality and catching edge cases

#### Tasks:
1. **Testing & Validation** (2 hours)
   - Test all screens in Spanish
   - Test all screens in French
   - Check for layout issues with longer text
   - Verify right-to-left support (if needed)

2. **ESLint Rule Setup** (1 hour)
   - Install `eslint-plugin-i18next`
   - Configure to catch hardcoded strings
   - Run on codebase and fix any missed strings

3. **Documentation** (1 hour)
   - Update CLAUDE.md with i18n best practices
   - Create i18n contribution guide
   - Document translation workflow

**Deliverables:**
- Comprehensive testing completed
- Automated checks prevent future hardcoded strings
- Documentation for maintainers

---

## Effort Estimation

| Phase | Priority | Estimated Hours | Deliverables |
|-------|----------|----------------|--------------|
| Phase 0: Critical Fixes | P0 | 4 hours | Fix runtime errors, baseline translations |
| Phase 1: Foundation | P0 | 16 hours | Dashboard + common components |
| Phase 2: Core Flows | P1 | 12 hours | Auth, settings, onboarding |
| Phase 3: Major Features | P1 | 24 hours | All tabs, calendar, family |
| Phase 4: Secondary Features | P2 | 18 hours | Budget, meals, health, chat |
| Phase 5: Polish & QA | P2 | 4 hours | Testing, ESLint, docs |
| **TOTAL** | | **78 hours** | Fully translated app |

**Timeline:** 7-8 weeks with dedicated developer (10 hours/week)

---

## Translation Keys to Create

### New Namespaces Needed

1. **auth.json** (3 languages)
   ```json
   {
     "welcome": "Welcome to NestQuest",
     "signIn": {
       "title": "Sign In",
       "prompt": "Sign in to continue",
       "email": "Email",
       "password": "Password",
       "forgotPassword": "Forgot password?",
       "submit": "Sign In"
     },
     "signUp": {
       "title": "Create Account",
       "prompt": "Join NestQuest today"
     }
   }
   ```

2. **budget.json** (3 languages)
3. **calendar.json** (3 languages)
4. **family.json** (3 languages)
5. **achievements.json** (3 languages)
6. **store.json** (3 languages)
7. **meals.json** (3 languages)
8. **health.json** (3 languages)
9. **chat.json** (3 languages)
10. **onboarding.json** (3 languages)

### Updates to Existing Files

**common.json** - Add:
- Additional button keys (finish, confirm, retry, refresh, add, remove, upload, download, share)
- Time section (today, yesterday, tomorrow, thisWeek, lastWeek, etc.)
- Status labels (loading, success, error, warning)
- Empty state messages

**missions.json** - Verify coverage for:
- Mission creation flow
- Mission completion messages
- Mission types and categories

---

## Anti-Patterns to Avoid

### ❌ Don't Do This:
```typescript
// Hardcoded strings
<Text>Welcome to NestQuest</Text>

// String concatenation
<Text>{count} task{count !== 1 ? 's' : ''} remaining</Text>

// Inline conditionals with text
<Text>{isComplete ? 'Completed' : 'In Progress'}</Text>

// Props with hardcoded strings
<Button title="Save Changes" />
```

### ✅ Do This Instead:
```typescript
// Use translation hook
const { t } = useI18n();
<Text>{t('app.welcome')}</Text>

// Use pluralization
<Text>{t('tasks.remaining', { count })}</Text>

// Use translation keys for conditionals
<Text>{t(isComplete ? 'status.completed' : 'status.inProgress')}</Text>

// Pass translation keys as props
<Button title={t('common.buttons.save')} />
```

---

## Testing Checklist

### Per Screen/Component:
- [ ] Import `useI18n` hook
- [ ] Replace all hardcoded strings with `t()` calls
- [ ] Add translation keys to appropriate namespace
- [ ] Translate to Spanish
- [ ] Translate to French
- [ ] Test language switching works
- [ ] Verify layout accommodates longer text
- [ ] Check pluralization works correctly

### Overall:
- [ ] All screens tested in English
- [ ] All screens tested in Spanish
- [ ] All screens tested in French
- [ ] No runtime errors when switching languages
- [ ] No missing translation warnings
- [ ] ESLint rule catches new hardcoded strings
- [ ] Documentation updated

---

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| Layout breaks with longer translations | High | Medium | Test with French (typically longest), add responsive styling |
| Missing translations cause fallback to English | Medium | High | Comprehensive testing, use fallback strings |
| Developer adds new hardcoded strings | Medium | High | ESLint rule, code review checklist |
| Translation quality issues | Medium | Medium | Professional translation review for final release |
| Performance impact from translation loading | Low | Low | i18next is optimized, namespace lazy loading |

---

## Success Metrics

### Completion Criteria:
- ✅ 0 hardcoded user-facing strings
- ✅ All 173 files use i18n where applicable
- ✅ 100% translation coverage for English
- ✅ 100% translation coverage for Spanish
- ✅ 100% translation coverage for French
- ✅ No runtime errors when switching languages
- ✅ ESLint rule prevents new hardcoded strings

### Quality Metrics:
- User can switch languages and use 100% of app features
- No English text appears when using Spanish/French
- Layout remains functional with all translations
- Translation keys follow consistent naming convention

---

## Resources & References

### Files to Reference:
- ✅ Good Example: `src/components/LanguageSelector.tsx`
- Configuration: `src/i18n/config.ts`
- Custom Hooks: `src/i18n/hooks.ts`
- TypeScript Types: `src/i18n/types.ts`

### Documentation:
- [i18next Documentation](https://www.i18next.com/)
- [react-i18next Documentation](https://react.i18next.com/)
- Project: `CLAUDE.md` section on "Internationalization (i18n)"

### Tools:
- Translation Management: Consider using [Lokalise](https://lokalise.com/) or [Crowdin](https://crowdin.com/)
- ESLint Plugin: `eslint-plugin-i18next`

---

## Next Steps

1. **Immediate (This Week):**
   - Complete Phase 0 (Critical Fixes) - 4 hours
   - Set up project tracking (Jira/Linear/GitHub Issues)
   - Assign developer(s) to project

2. **Short Term (Weeks 2-4):**
   - Execute Phase 1 & 2 (Foundation + Core Flows) - 28 hours
   - Conduct mid-project review
   - Adjust timeline if needed

3. **Long Term (Weeks 5-8):**
   - Complete Phase 3-5 (All Features + QA) - 46 hours
   - Professional translation review (optional)
   - Release beta to Spanish/French users for feedback

---

## Conclusion

The NestQuest mobile app has excellent i18n infrastructure but critically lacks implementation. With 98.8% of files containing hardcoded strings, the app is essentially English-only despite supporting 3 languages.

**Recommended Action:** Treat this as a P0 priority bug blocking international users. Allocate 78 hours over 7-8 weeks to achieve 100% i18n coverage.

**Expected Outcome:** A truly multilingual app that provides equal experience to English, Spanish, and French users.

---

**Document Version:** 1.0
**Last Updated:** 2025-11-05
**Author:** Analysis by Claude Code
**Contact:** See project maintainers
