# I18N Completion - Quick Reference Guide

## Current Status

- **Total Violations**: 1025 strings across 127 files
- **Target**: 0 violations (100% internationalized)
- **Languages**: English (en), Spanish (es), French (fr)
- **Existing Namespaces**: 19 configured, 3 new required

## Top Priority Files (Complete These First)

### Critical Impact (Do These in Week 1)

| File | Violations | Namespace | Priority |
|------|-----------|-----------|----------|
| `AnalyticsScreen.tsx` | 48 | analytics | HIGH |
| `ApprovalWorkflow.tsx` | 27 | budget | CRITICAL |
| `ChoresScreen.tsx` | 27 | missions | HIGH |
| `PerformanceDashboard.tsx` | 26 | debug | MEDIUM |
| `ParentalControlsManager.tsx` | 23 | budget | CRITICAL |
| `PredictiveAnalytics.tsx` | 20 | budget | HIGH |
| `ParentalControlsScreen.tsx` | 20 | chat | HIGH |
| `CalendarIntegrationsScreen.tsx` | 19 | calendar | HIGH |
| `CreateSharedWalletForm.tsx` | 19 | budget | CRITICAL |
| `ChatSettingsScreen.tsx` | 19 | chat | HIGH |

## Phase Summary (10 Phases)

| Phase | Focus Area | Files | Strings | Hours | Priority |
|-------|-----------|-------|---------|-------|----------|
| 1 | Setup & Infrastructure | 0 | 0 | 2-3 | CRITICAL |
| 2 | Budget Feature | 30 | 238 | 8-10 | HIGH |
| 3 | Calendar & Events | 17 | 168 | 6-7 | HIGH |
| 4 | Chat & Communication | 14 | 110 | 5-6 | HIGH |
| 5 | Analytics & Debug | 5 | 96 | 3-4 | MEDIUM |
| 6 | Gaming & Rewards | 18 | 109 | 4-5 | MEDIUM |
| 7 | Support & Settings | 11 | 65 | 3-4 | MEDIUM |
| 8 | Meals & Health | 3 | 19 | 2-3 | MEDIUM |
| 9 | UI Components | 13 | 68 | 3-4 | LOW |
| 10 | Remaining & Cleanup | 16 | 140 | 4-5 | LOW |
| **QA** | Final Testing | - | - | 8-10 | CRITICAL |
| **TOTAL** | | **127** | **1025** | **48-60** | |

## New Namespaces Required

Create these 9 files in Phase 1:

```
mobile/src/i18n/locales/en/help.json
mobile/src/i18n/locales/es/help.json
mobile/src/i18n/locales/fr/help.json
mobile/src/i18n/locales/en/notifications.json
mobile/src/i18n/locales/es/notifications.json
mobile/src/i18n/locales/fr/notifications.json
mobile/src/i18n/locales/en/debug.json
mobile/src/i18n/locales/es/debug.json
mobile/src/i18n/locales/fr/debug.json
```

## Violations by Feature Area

| Feature | Violations | Files | % of Total |
|---------|-----------|-------|-----------|
| Budget | 238 | 30 | 23% |
| Calendar | 168 | 17 | 16% |
| Chat | 110 | 14 | 11% |
| Other Screens | 101 | 11 | 10% |
| Arcade | 60 | 9 | 6% |
| Analytics | 52 | 2 | 5% |
| Gamification | 49 | 9 | 5% |
| Common Components | 40 | 7 | 4% |
| Debug Tools | 40 | 3 | 4% |
| Tasks | 38 | 2 | 4% |
| Help | 35 | 6 | 3% |
| UI Components | 28 | 6 | 3% |
| Settings | 26 | 4 | 3% |
| Meals | 19 | 3 | 2% |
| App Layout | 17 | 3 | 2% |
| Notifications | 4 | 1 | <1% |

## Quick Start Commands

```bash
cd mobile

# Check current violation count
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# Create new namespace files
touch src/i18n/locales/{en,es,fr}/help.json
touch src/i18n/locales/{en,es,fr}/notifications.json
touch src/i18n/locales/{en,es,fr}/debug.json

# Run type check
npm run type-check

# Run tests
npm test

# Test app
npm start
```

## Common Translation Patterns

### Basic Usage
```typescript
import { useI18n } from '@/i18n/hooks';

const { t } = useI18n();

// Simple
<Text>{t('budget:overview.title')}</Text>

// With fallback
<Text>{t('budget:overview.title', 'Budget Overview')}</Text>

// With variables
<Text>{t('budget:goal.remaining', { amount: '$500' })}</Text>

// Pluralization
<Text>{t('budget:transactions.count', { count: 5 })}</Text>
// Requires in JSON: "count": "{{count}} transactions", "count_one": "1 transaction"
```

### File Updates Pattern
```typescript
// BEFORE (hardcoded)
<Text style={styles.title}>Budget Overview</Text>

// AFTER (internationalized)
import { useI18n } from '@/i18n/hooks';

const { t } = useI18n();
// ...
<Text style={styles.title}>{t('budget:overview.title', 'Budget Overview')}</Text>
```

### Translation File Pattern
```json
{
  "section": {
    "title": "Section Title",
    "description": "Description text",
    "action": "Action Button",
    "withVariable": "Hello {{name}}!",
    "plural": "{{count}} items",
    "plural_one": "1 item",
    "plural_zero": "No items"
  }
}
```

## Quality Checks (Run After Each Phase)

```bash
# 1. Lint check
npm run lint

# 2. Type check
npm run type-check

# 3. Run tests
npm test

# 4. Count remaining violations
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# 5. Verify namespaces exist
ls src/i18n/locales/en/ | wc -l  # Should increase as you add namespaces
ls src/i18n/locales/es/ | wc -l  # Should match en
ls src/i18n/locales/fr/ | wc -l  # Should match en
```

## Testing Checklist (Per Phase)

- [ ] Build succeeds: `npm run type-check`
- [ ] No lint errors: `npm run lint`
- [ ] Tests pass: `npm test`
- [ ] App runs: `npm start`
- [ ] Test in English (default)
- [ ] Test in Spanish (Settings → Language → Español)
- [ ] Test in French (Settings → Language → Français)
- [ ] Test language switching mid-session
- [ ] Check layout with French (longest text)
- [ ] Verify no text overflow or truncation
- [ ] Test pluralization (0, 1, many)
- [ ] Test variable interpolation
- [ ] Test date/time formatting
- [ ] Test currency formatting (if applicable)

## Translation Workflow

### For Each File:

1. **Open file** to migrate
2. **Import i18n hook**:
   ```typescript
   import { useI18n } from '@/i18n/hooks';
   ```
3. **Add hook in component**:
   ```typescript
   const { t } = useI18n();
   ```
4. **Identify hardcoded strings** (look for lint warnings)
5. **Create translation keys** in appropriate namespace JSON files (en, es, fr)
6. **Replace hardcoded strings** with `t()` calls
7. **Test in all 3 languages**
8. **Verify lint warnings reduced**
9. **Commit changes** with clear message

### Example Commit Message:
```
feat(i18n): Add translations for Budget Shared Wallet components

- Translated ApprovalWorkflow.tsx (27 strings)
- Translated ParentalControlsManager.tsx (23 strings)
- Added sharedWallet section to budget.json (en, es, fr)
- Reduced i18next violations by 50

Part of Phase 2 - Budget Feature internationalization
```

## Namespace → Feature Mapping

| Namespace | Use For |
|-----------|---------|
| common | Buttons, labels, errors, sync, media |
| navigation | Screen titles, tab labels |
| dashboard | Dashboard widgets, metrics |
| auth | Login, signup, biometric |
| onboarding | Onboarding flow |
| budget | Budget, transactions, goals, shared wallet |
| calendar | Events, reminders, renewals, calendar views |
| chat | Messages, channels, parental controls, media |
| missions | Tasks, quests, chores |
| achievements | Achievements, streaks, XP |
| store | Rewards store, reward details |
| meals | Recipes, meal planner, pantry, grocery |
| health | Health records, medication, emergency |
| arcade | Games (Claw Quest, Quest Dice, etc.) |
| family | Family members, documents, timeline |
| settings | App settings, preferences, controls |
| analytics | Analytics, performance, feedback |
| errors | Error messages |
| **help** | **NEW** - Help center, FAQ, guides |
| **notifications** | **NEW** - Notification settings, alerts |
| **debug** | **NEW** - Performance dashboard, debug tools |

## Timeline Options

### Option 1: Solo Developer (Part-Time)
- **Duration**: 6-8 weeks
- **Effort**: ~10 hours/week
- **Strategy**: Sequential phases, one at a time

### Option 2: Solo Developer (Full-Time)
- **Duration**: 3-4 weeks
- **Effort**: ~40 hours/week
- **Strategy**: Sprint-based, focus on high-impact first

### Option 3: Team of 3 Developers
- **Duration**: 3 weeks
- **Effort**: ~20 hours/week per developer
- **Strategy**: Parallel phases by feature area
  - Dev 1: Budget + Calendar (Phases 2-3)
  - Dev 2: Chat + Gaming (Phases 4, 6)
  - Dev 3: Analytics + Settings (Phases 5, 7)

## Success Criteria

### Phase Complete When:
- All files updated with t() calls
- Translation keys added to all 3 languages
- Lint violations reduced by expected amount
- QA checklist passed
- Committed to git

### Project Complete When:
- **0** i18next/no-literal-string violations
- **22** namespaces in each language (en, es, fr)
- App builds successfully
- All tests pass
- Manual testing passed in all 3 languages
- Performance acceptable
- Documentation updated

## Risk Warnings

### High-Risk Areas (Test Carefully)

1. **Date/Time Formatting**
   - Use `Intl.DateTimeFormat` for locale-aware dates
   - Test timezone handling

2. **Currency Formatting**
   - Use `Intl.NumberFormat` for currency
   - Verify calculations remain correct

3. **Pluralization**
   - French has different plural rules (0-1 singular, 2+ plural)
   - Always test with 0, 1, and many

4. **Long Text in French**
   - French text typically 20-30% longer than English
   - Test for text overflow and truncation

5. **Form Validation**
   - Ensure error messages are translated
   - Test validation in all languages

## Pro Tips

1. **Always provide fallbacks**: `t('key', 'Fallback Text')`
2. **Keep keys descriptive**: `budget.sharedWallet.approval.pending`
3. **Group related keys**: Use nested objects in JSON
4. **Test as you go**: Don't wait until the end
5. **Commit frequently**: One phase per commit
6. **Use consistent naming**: camelCase for keys
7. **Max nesting depth**: 4 levels deep
8. **Document context**: Add comments for ambiguous translations
9. **Review translations**: Have native speakers review
10. **Monitor bundle size**: Keep translation files reasonable

## Automation Scripts (To Create)

Consider creating these helper scripts:

1. `scripts/extract-i18n-strings.js` - Extract hardcoded strings
2. `scripts/generate-translation-template.js` - Generate es/fr from en
3. `scripts/validate-i18n.js` - Validate translation consistency
4. `scripts/batch-update-i18n.js` - Batch replace strings
5. `scripts/count-violations.sh` - Count remaining violations

## Resources

- **Main Plan**: `I18N_COMPLETION_PLAN.md` (detailed 10-phase plan)
- **Implementation Plan**: `I18N_IMPLEMENTATION_PLAN.md` (original plan)
- **Testing Checklist**: `I18N_TESTING_CHECKLIST.md`
- **Contribution Guide**: `I18N_CONTRIBUTION_GUIDE.md`
- **i18n Config**: `src/i18n/config.ts`
- **Custom Hooks**: `src/i18n/hooks.ts`
- **Translation Files**: `src/i18n/locales/{en,es,fr}/`
- **i18next Docs**: https://www.i18next.com/
- **react-i18next Docs**: https://react.i18next.com/

## Quick Wins (Easy Strings to Start With)

Start with these simple files to build momentum:

1. `app/_layout.tsx` (1 violation) - Easy win!
2. `RecipeFinderScreen.tsx` (1 violation) - Quick
3. `StoreScreen.tsx` (1 violation) - Simple
4. `ArcadeRoomScreen.tsx` (1 violation) - Fast
5. `ProgressChart.tsx` (1 violation) - Done!
6. `VideoPlayer.tsx` (2 violations) - Easy
7. `app/(drawer)/(tabs)/screens.tsx` (2 violations) - Quick

These 7 files = 9 violations in < 30 minutes!

## Need Help?

1. **Lint errors**: Check ESLint plugin configuration
2. **Translation missing**: Verify namespace registered in config.ts
3. **Wrong language showing**: Check AsyncStorage for saved preference
4. **Layout issues**: Test with French (longest text)
5. **Pluralization not working**: Check JSON structure (use `_one`, `_zero` suffixes)
6. **Build errors**: Run `npm run type-check` for details

## Next Steps

1. Review `I18N_COMPLETION_PLAN.md` for full details
2. Complete Phase 1 (Setup) first - CRITICAL
3. Choose your execution strategy (solo vs team)
4. Start with high-impact phases (Budget, Calendar, Chat)
5. Test frequently in all 3 languages
6. Commit after each phase completion
7. Track progress in GitHub issues/project board

---

**Remember**: The goal is 0 violations. Every string counts. Test in all 3 languages. You've got this!

---

**Last Updated**: 2025-11-06
**Total Violations**: 1025
**Target**: 0
**Estimated Time**: 48-60 hours
**Status**: READY TO BEGIN
