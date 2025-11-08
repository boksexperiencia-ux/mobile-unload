# I18N String Translation - Design Document

## Overview

This design document outlines the systematic approach for translating all 1,025 hardcoded strings across 127 files in the NestQuest Mobile application. The work is organized into 10 phases, starting with infrastructure setup and progressing through feature areas by priority and impact.

The design leverages the existing i18n infrastructure (react-i18next) and extends it with 3 new namespaces while maintaining backward compatibility with existing translations.

## Architecture

### High-Level Translation Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Source Code (TSX/TS)                      │
│              (Contains hardcoded strings)                    │
└───────────────┬─────────────────────────────────────────────┘
                │
                │ Phase-by-phase translation
                ▼
┌─────────────────────────────────────────────────────────────┐
│              Updated Source Code (TSX/TS)                    │
│         (Uses t() function with translation keys)            │
└───────────────┬─────────────────────────────────────────────┘
                │
                │ Runtime lookup
                ▼
┌─────────────────────────────────────────────────────────────┐
│           Translation Files (JSON)                           │
│     mobile/src/i18n/locales/{en,es,fr}/*.json               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ English  │  │ Spanish  │  │  French  │                  │
│  │  (en)    │  │  (es)    │  │  (fr)    │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└───────────────┬─────────────────────────────────────────────┘
                │
                │ User sees
                ▼
┌─────────────────────────────────────────────────────────────┐
│              Translated UI                                   │
│        (Text in user's selected language)                    │
└─────────────────────────────────────────────────────────────┘
```

### Existing i18n Infrastructure

The app already has a working i18n system:

**Configuration**: `mobile/src/i18n/config.ts`
- Initializes i18next with react-i18next
- Registers 19 existing namespaces
- Supports 3 languages: en, es, fr
- Uses AsyncStorage for language persistence

**Custom Hooks**: `mobile/src/i18n/hooks.ts`
- `useI18n()`: Main hook for translations
- `useNamespaceTranslation()`: Namespace-specific hook
- `useLanguageChange()`: Language switching

**Existing Namespaces** (19):
- common, navigation, dashboard, auth, onboarding
- budget, calendar, chat, missions, achievements
- store, meals, health, arcade, family
- settings, analytics, errors

**New Namespaces Required** (3):
- help, notifications, debug

## Components and Interfaces

### 1. Translation Workflow Per File

Each file follows this standard workflow:

```typescript
// BEFORE: Hardcoded string
<Text style={styles.title}>Budget Overview</Text>

// AFTER: Translated string
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { t } = useI18n();
  
  return (
    <Text style={styles.title}>
      {t('budget:overview.title', 'Budget Overview')}
    </Text>
  );
};
```

### 2. Translation Key Structure

**Pattern**: `namespace:section.subsection.key`

**Examples**:
- `budget:sharedWallet.approval.pending`
- `calendar:events.create.title`
- `chat:parentalControls.restrictions.title`
- `common:buttons.save`

**Rules**:
1. Use camelCase for keys
2. Use dots for nesting (max 4 levels deep)
3. Keep keys descriptive but concise (max 50 chars)
4. Group related keys together
5. Maintain consistent naming across namespaces

### 3. Translation File Structure

Each namespace has 3 JSON files (one per language):

```
mobile/src/i18n/locales/
├── en/
│   ├── budget.json
│   ├── calendar.json
│   ├── help.json (NEW)
│   └── ...
├── es/
│   ├── budget.json
│   ├── calendar.json
│   ├── help.json (NEW)
│   └── ...
└── fr/
    ├── budget.json
    ├── calendar.json
    ├── help.json (NEW)
    └── ...
```

**JSON Structure Example**:

```json
{
  "section": {
    "title": "Section Title",
    "description": "Description text",
    "actions": {
      "save": "Save",
      "cancel": "Cancel"
    },
    "messages": {
      "success": "Operation successful",
      "error": "Operation failed"
    },
    "withVariable": "Hello {{name}}!",
    "withCount": "{{count}} items",
    "withCount_one": "1 item",
    "withCount_zero": "No items"
  }
}
```

### 4. Special Translation Patterns

#### Variable Interpolation

```typescript
// Translation key
{
  "greeting": "Hello {{name}}, you have {{count}} messages"
}

// Usage
t('namespace:greeting', { name: 'John', count: 5 })
// Output: "Hello John, you have 5 messages"
```

#### Pluralization

```typescript
// Translation keys
{
  "items": "{{count}} items",
  "items_one": "1 item",
  "items_zero": "No items"
}

// Usage
t('namespace:items', { count: 0 })  // "No items"
t('namespace:items', { count: 1 })  // "1 item"
t('namespace:items', { count: 5 })  // "5 items"
```

#### Date/Time Formatting

```typescript
// Use Intl.DateTimeFormat for locale-aware formatting
const formatDate = (date: Date, locale: string) => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
};

// Usage
const { i18n } = useI18n();
const formattedDate = formatDate(new Date(), i18n.language);
```

#### Currency Formatting

```typescript
// Use Intl.NumberFormat for currency
const formatCurrency = (amount: number, locale: string, currency: string) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Usage
const { i18n } = useI18n();
const formattedAmount = formatCurrency(1234.56, i18n.language, 'USD');
```

## Data Models

### Translation Phase Model

```typescript
interface TranslationPhase {
  id: number;
  name: string;
  description: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedHours: {
    min: number;
    max: number;
  };
  files: FileToTranslate[];
  namespaces: string[];
  dependencies: number[]; // Phase IDs that must complete first
  completionCriteria: string[];
}

interface FileToTranslate {
  path: string;
  violationCount: number;
  namespace: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedMinutes: number;
}
```

### Translation Key Model

```typescript
interface TranslationKey {
  key: string; // Full key path (e.g., "budget:overview.title")
  namespace: string;
  section: string;
  translations: {
    en: string;
    es: string;
    fr: string;
  };
  hasInterpolation: boolean;
  hasPluralization: boolean;
  context?: string; // Optional context for translators
}
```

### Phase Progress Model

```typescript
interface PhaseProgress {
  phaseId: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  filesCompleted: number;
  totalFiles: number;
  stringsTranslated: number;
  totalStrings: number;
  startedAt?: Date;
  completedAt?: Date;
  blockers: string[];
  notes: string[];
}
```

## Phase-by-Phase Design

### Phase 1: Setup & Infrastructure (CRITICAL)

**Goal**: Prepare the i18n system for all subsequent work

**Tasks**:
1. Create 9 new namespace files (help, notifications, debug × 3 languages)
2. Initialize each file with empty JSON object `{}`
3. Update `mobile/src/i18n/config.ts`:
   - Import new namespace files
   - Add to resources object
   - Add to ns array
4. Delete unnecessary backup file: `health_backup.json`
5. Verify app builds and language switcher works

**Deliverables**:
- 9 new JSON files created
- config.ts updated
- App builds successfully
- All 22 namespaces registered

**Validation**:
```bash
# Verify namespace count
ls mobile/src/i18n/locales/en/ | wc -l  # Should be 22
ls mobile/src/i18n/locales/es/ | wc -l  # Should be 22
ls mobile/src/i18n/locales/fr/ | wc -l  # Should be 22

# Verify app builds
cd mobile && npm run type-check
```

### Phase 2: Budget Feature (HIGH PRIORITY)

**Goal**: Translate all budget-related screens and components (238 strings, 30 files)

**Approach**:
1. Group files by sub-feature:
   - Shared Wallet (112 strings, 6 files)
   - AI Recommendations (36 strings, 5 files)
   - Transaction Management (32 strings, 4 files)
   - Dashboard & Goals (28 strings, 8 files)
   - Screens (30 strings, 7 files)

2. For each file:
   - Import `useI18n` hook
   - Add `const { t } = useI18n();`
   - Identify all hardcoded strings
   - Create translation keys in budget.json (en, es, fr)
   - Replace strings with `t()` calls
   - Test in all 3 languages

**Translation Key Structure for Budget**:

```json
{
  "sharedWallet": {
    "title": "Shared Wallet",
    "create": "Create Shared Wallet",
    "approval": {
      "pending": "Pending Approval",
      "approved": "Approved",
      "rejected": "Rejected",
      "requestApproval": "Request Approval"
    },
    "parentalControls": {
      "title": "Parental Controls",
      "spendingLimit": "Spending Limit",
      "requireApproval": "Require Approval for Purchases"
    },
    "expenseSplit": {
      "title": "Split Expense",
      "splitEqually": "Split Equally",
      "customSplit": "Custom Split",
      "percentage": "{{percentage}}%"
    }
  },
  "aiRecommendations": {
    "title": "AI Recommendations",
    "predictive": {
      "forecast": "Spending Forecast",
      "trend": "Trend Analysis",
      "nextMonth": "Next Month Prediction"
    },
    "insights": {
      "title": "Spending Insights",
      "suggestion": "Suggestion",
      "potentialSavings": "Potential Savings: {{amount}}"
    }
  },
  "transactions": {
    "bulkImport": {
      "title": "Bulk Import",
      "selectFile": "Select File",
      "importing": "Importing...",
      "success": "{{count}} transactions imported",
      "success_one": "1 transaction imported"
    },
    "filters": {
      "title": "Filters",
      "dateRange": "Date Range",
      "category": "Category",
      "type": "Transaction Type",
      "apply": "Apply Filters",
      "clear": "Clear Filters"
    }
  }
}
```

**Testing Checklist**:
- [ ] All budget screens display correctly in en, es, fr
- [ ] Currency formatting uses locale (e.g., $1,234.56 vs 1.234,56 €)
- [ ] Date formatting uses locale
- [ ] Form validation messages translated
- [ ] No text overflow with French (longest text)
- [ ] Approval workflows work in all languages

### Phase 3: Calendar Feature (HIGH PRIORITY)

**Goal**: Translate all calendar and event features (168 strings, 17 files)

**Approach**:
1. Group files by sub-feature:
   - Calendar Screens (65 strings, 8 files)
   - Event Components (73 strings, 9 files)

2. Focus on date/time formatting:
   - Use `Intl.DateTimeFormat` for all dates
   - Test timezone handling
   - Verify calendar views (day, week, month) work in all languages

**Translation Key Structure for Calendar**:

```json
{
  "integrations": {
    "title": "Calendar Integrations",
    "googleCalendar": "Google Calendar",
    "appleCalendar": "Apple Calendar",
    "sync": "Sync Calendar",
    "lastSync": "Last synced {{time}}"
  },
  "renewals": {
    "title": "Renewals",
    "detail": "Renewal Details",
    "alerts": "Renewal Alerts",
    "upcoming": "Upcoming Renewals",
    "frequency": {
      "monthly": "Monthly",
      "yearly": "Yearly",
      "weekly": "Weekly",
      "daily": "Daily"
    },
    "nextDue": "Next due: {{date}}"
  },
  "export": {
    "title": "Export Calendar",
    "format": "Export Format",
    "dateRange": "Date Range",
    "exporting": "Exporting...",
    "success": "Calendar exported successfully"
  },
  "events": {
    "create": {
      "title": "Create Event",
      "eventTitle": "Event Title",
      "description": "Description",
      "startTime": "Start Time",
      "endTime": "End Time",
      "location": "Location",
      "save": "Save Event"
    },
    "invitations": {
      "title": "Event Invitations",
      "pending": "Pending Invitations",
      "accept": "Accept",
      "decline": "Decline",
      "maybe": "Maybe"
    }
  }
}
```

**Testing Checklist**:
- [ ] Date/time displays use correct locale format
- [ ] Calendar views (day/week/month) translated
- [ ] Event creation/edit forms work in all languages
- [ ] Timezone handling correct
- [ ] Reminder notifications use correct language

### Phase 4: Chat Feature (HIGH PRIORITY)

**Goal**: Translate all chat and communication features (110 strings, 14 files)

**Approach**:
1. Group files by sub-feature:
   - Chat Screens (61 strings, 6 files)
   - Channel Components (18 strings, 3 files)
   - Media Components (20 strings, 3 files)
   - Message Components (11 strings, 3 files)

2. Special considerations:
   - Real-time message updates must use correct language
   - Media upload/download progress messages
   - Parental control warnings

**Translation Key Structure for Chat**:

```json
{
  "parentalControls": {
    "title": "Parental Controls",
    "monitoring": "Monitoring",
    "restrictions": "Restrictions",
    "approvedContacts": "Approved Contacts",
    "contentFilters": "Content Filters",
    "timeRestrictions": "Time Restrictions"
  },
  "settings": {
    "title": "Chat Settings",
    "notifications": "Chat Notifications",
    "privacy": "Privacy Settings",
    "blockedUsers": "Blocked Users",
    "messageHistory": "Message History"
  },
  "channels": {
    "create": {
      "title": "Create Channel",
      "channelName": "Channel Name",
      "selectMembers": "Select Members",
      "creating": "Creating channel..."
    },
    "list": {
      "title": "Channels",
      "noChannels": "No channels yet",
      "createFirst": "Create your first channel"
    }
  },
  "media": {
    "filePicker": {
      "title": "Select File",
      "chooseFile": "Choose File",
      "uploading": "Uploading...",
      "uploadProgress": "{{percent}}% uploaded"
    },
    "imagePicker": {
      "title": "Select Image",
      "takePhoto": "Take Photo",
      "chooseFromLibrary": "Choose from Library"
    }
  }
}
```

**Testing Checklist**:
- [ ] Real-time messages display in correct language
- [ ] Media upload/download messages translated
- [ ] Parental control warnings translated
- [ ] Chat settings persist across language changes
- [ ] Emoji and special characters work in all languages

### Phases 5-10: Remaining Features

Following the same pattern as Phases 2-4, each subsequent phase:

1. **Phase 5**: Analytics & Debug (96 strings, 5 files)
2. **Phase 6**: Gaming & Rewards (109 strings, 18 files)
3. **Phase 7**: Support & Settings (65 strings, 11 files)
4. **Phase 8**: Meals & Health (19 strings, 3 files)
5. **Phase 9**: UI Components (68 strings, 13 files)
6. **Phase 10**: Remaining Screens (140 strings, 16 files)

Each phase follows the same workflow:
- Group files by sub-feature
- Create translation keys
- Update source files
- Test in all languages
- Verify no regressions
- Commit changes

## Error Handling

### Missing Translation Keys

**Strategy**: Always provide fallback strings

```typescript
// Good: With fallback
{t('budget:overview.title', 'Budget Overview')}

// Bad: No fallback
{t('budget:overview.title')}
```

**Behavior**:
- If key missing: Show fallback string
- If fallback missing: Show key path
- Log warning in development mode

### Translation File Errors

**Scenarios**:
1. Malformed JSON
2. Missing language file
3. Inconsistent keys across languages

**Handling**:
- Validate JSON syntax during build
- Fail build if critical namespace missing
- Warn if keys don't match across languages
- Provide validation script to check consistency

### Runtime Language Switching

**Considerations**:
- Update all visible text immediately
- Maintain component state
- Re-render affected components
- Persist selection to AsyncStorage

**Implementation**:
```typescript
const changeLanguage = async (language: SupportedLanguage) => {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem('userLanguage', language);
  // i18next automatically triggers re-render
};
```

## Testing Strategy

### Unit Testing

**Test Translation Keys**:
```typescript
describe('Translation Keys', () => {
  it('should have all required keys in all languages', () => {
    const enKeys = Object.keys(enTranslations.budget);
    const esKeys = Object.keys(esTranslations.budget);
    const frKeys = Object.keys(frTranslations.budget);
    
    expect(esKeys).toEqual(enKeys);
    expect(frKeys).toEqual(enKeys);
  });
  
  it('should handle interpolation correctly', () => {
    const result = t('budget:greeting', { name: 'John' });
    expect(result).toBe('Hello John!');
  });
  
  it('should handle pluralization correctly', () => {
    expect(t('budget:items', { count: 0 })).toBe('No items');
    expect(t('budget:items', { count: 1 })).toBe('1 item');
    expect(t('budget:items', { count: 5 })).toBe('5 items');
  });
});
```

### Integration Testing

**Test Language Switching**:
```typescript
describe('Language Switching', () => {
  it('should update UI when language changes', async () => {
    const { getByText } = render(<BudgetScreen />);
    
    // Default English
    expect(getByText('Budget Overview')).toBeTruthy();
    
    // Switch to Spanish
    await changeLanguage('es');
    expect(getByText('Resumen del Presupuesto')).toBeTruthy();
    
    // Switch to French
    await changeLanguage('fr');
    expect(getByText('Aperçu du Budget')).toBeTruthy();
  });
});
```

### Visual Testing

**Manual Testing Checklist** (per phase):
1. Test each screen in all 3 languages
2. Verify layout with longest text (French)
3. Check for text overflow or truncation
4. Test on both iOS and Android
5. Verify responsive layouts
6. Test with different font sizes (accessibility)

### Performance Testing

**Metrics to Monitor**:
- Bundle size impact (translation files)
- Language switching speed
- Memory usage with all languages loaded
- Initial load time

**Targets**:
- Bundle size increase: < 100KB
- Language switch: < 100ms
- Memory increase: < 10MB
- No impact on initial load

## Performance Considerations

### Bundle Size Optimization

**Current Approach**: Load all languages at startup
- Acceptable for 3 languages
- Total translation file size: ~50-75KB

**Future Optimization** (if needed):
- Lazy load less-used namespaces
- Load only selected language
- Use dynamic imports for translations

### Caching Strategy

**AsyncStorage**:
- Cache selected language
- Cache recently used translations
- Clear cache on app update

**Memory**:
- Keep all translations in memory (small size)
- No need for LRU cache with current size

### Rendering Performance

**Optimization**:
- Use React.memo for translated components
- Avoid unnecessary re-renders on language change
- Batch translation updates

## Security Considerations

### Translation Content

**Validation**:
- Sanitize user-provided content before translation
- Escape HTML/special characters
- Validate interpolation variables

**Privacy**:
- Don't log sensitive translated content
- Sanitize examples in documentation
- Exclude PII from translation files

### File Access

**Protection**:
- Translation files are read-only at runtime
- Validate JSON structure during build
- Prevent injection attacks through interpolation

## Deployment Strategy

### Phased Rollout

**Approach**:
1. Complete Phase 1 (infrastructure)
2. Deploy and verify
3. Complete Phases 2-4 (high priority)
4. Deploy and gather feedback
5. Complete Phases 5-10 (remaining)
6. Final deployment

**Rollback Plan**:
- Each phase is a separate commit
- Tag releases for easy rollback
- Keep feature flags for gradual rollout (optional)

### CI/CD Integration

**Build Checks**:
```yaml
# .github/workflows/i18n-check.yml
- name: Validate translations
  run: npm run validate:i18n

- name: Check for hardcoded strings
  run: |
    VIOLATIONS=$(npm run lint | grep -c "i18next/no-literal-string" || echo "0")
    if [ "$VIOLATIONS" -gt "0" ]; then
      echo "Found $VIOLATIONS i18n violations"
      exit 1
    fi
```

### Monitoring

**Metrics to Track**:
- Translation coverage (% of strings translated)
- ESLint violation count
- Language usage statistics
- Translation errors in production

## Future Enhancements

### Additional Languages

**Process for Adding New Language**:
1. Create new locale directory (e.g., `de/` for German)
2. Copy all JSON files from `en/`
3. Translate all strings
4. Update config.ts to include new language
5. Test thoroughly

### Professional Translation

**Workflow**:
1. Export all English strings to CSV/JSON
2. Send to professional translation service
3. Import translated strings
4. Review and validate
5. Deploy

### Translation Management Platform

**Options**:
- Crowdin
- Lokalise
- Phrase

**Benefits**:
- Collaborative translation
- Version control for translations
- Context for translators
- Automated sync with codebase

### AI-Assisted Translation

**Future Tool**:
- Use LLM to suggest translation keys
- Auto-generate initial translations
- Detect similar strings for reuse
- Validate translation quality
