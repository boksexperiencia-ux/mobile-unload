# Internationalization (i18n) Documentation

## Overview

The NestQuest Mobile app uses **react-i18next** for internationalization, supporting three languages:
- **English (en)** - Default language
- **Spanish (es)**
- **French (fr)**

All user-facing strings are externalized to JSON translation files, organized by feature namespace.

## Translation Key Naming Conventions

### Pattern
```
namespace:section.subsection.key
```

### Rules
1. **Use camelCase** for keys (e.g., `createChannel`, `spendingLimit`)
2. **Use dots** for nesting (max 4 levels deep)
3. **Keep keys descriptive** but concise (max 50 characters)
4. **Group related keys** together under common sections
5. **Maintain consistency** across namespaces

### Examples
```typescript
// Good examples
t('budget:sharedWallet.approval.pending')
t('calendar:events.create.title')
t('chat:parentalControls.restrictions.title')
t('common:buttons.save')

// Bad examples
t('budget:sw_appr_pend')  // Too abbreviated
t('calendar:create_event_screen_title')  // Use dots, not underscores
t('chat:parental_controls_restrictions_title_text')  // Too long
```

## Namespace Organization

### Available Namespaces (22 total)

| Namespace | Purpose | Key Count |
|-----------|---------|-----------|
| `achievements` | Achievements, badges, streaks, XP tracking | 92 |
| `analytics` | Analytics dashboard, performance metrics | 65 |
| `arcade` | Arcade games, mini-games | 243 |
| `auth` | Authentication, login, signup | 52 |
| `budget` | Budget management, transactions, goals | 702 |
| `calendar` | Calendar, events, renewals, reminders | 429 |
| `chat` | Chat, messaging, channels | 304 |
| `common` | Common UI elements, buttons, errors | 155 |
| `dashboard` | Dashboard screens, widgets | 60 |
| `debug` | Debug tools, dev menu | 46 |
| `errors` | Error messages, error boundaries | 15 |
| `family` | Family management, members, roles | 193 |
| `health` | Health records, medications | 199 |
| `help` | Help center, FAQ, support | 49 |
| `meals` | Meal planning, recipes, pantry | 225 |
| `missions` | Tasks, chores, quests | 239 |
| `navigation` | Navigation labels, drawer items | 86 |
| `notifications` | Notification settings (empty - reserved) | 0 |
| `onboarding` | Onboarding, setup wizard | 160 |
| `profile` | User profiles, settings | 435 |
| `settings` | App settings, preferences | 601 |
| `store` | Reward store, purchases | 92 |

**Total Translation Keys: 4,442** (across all languages)

## Usage Examples

### Basic Translation

```typescript
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { t } = useI18n();
  
  return (
    <View>
      <Text>{t('budget:overview.title', 'Budget Overview')}</Text>
      <Button title={t('common:buttons.save', 'Save')} />
    </View>
  );
};
```

### Variable Interpolation

```typescript
// Translation file (en/budget.json)
{
  "greeting": "Hello {{name}}, you have {{count}} transactions"
}

// Usage
{t('budget:greeting', { name: 'John', count: 5 })}
// Output: "Hello John, you have 5 transactions"
```

### Pluralization

```typescript
// Translation file (en/budget.json)
{
  "items": "{{count}} items",
  "items_one": "1 item",
  "items_zero": "No items"
}

// Usage
{t('budget:items', { count: 0 })}  // "No items"
{t('budget:items', { count: 1 })}  // "1 item"
{t('budget:items', { count: 5 })}  // "5 items"
```

### Date Formatting

```typescript
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { i18n } = useI18n();
  
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat(i18n.language, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };
  
  return <Text>{formatDate(new Date())}</Text>;
};
```

### Currency Formatting

```typescript
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { i18n } = useI18n();
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language, {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  return <Text>{formatCurrency(1234.56)}</Text>;
};
```

### Language Switching

```typescript
import { useI18n } from '@/i18n/hooks';

const LanguageSwitcher = () => {
  const { i18n } = useI18n();
  
  const changeLanguage = async (lang: 'en' | 'es' | 'fr') => {
    await i18n.changeLanguage(lang);
    // Language preference is automatically persisted to AsyncStorage
  };
  
  return (
    <View>
      <Button title="English" onPress={() => changeLanguage('en')} />
      <Button title="Español" onPress={() => changeLanguage('es')} />
      <Button title="Français" onPress={() => changeLanguage('fr')} />
    </View>
  );
};
```

## Adding New Translations

### Step 1: Identify the Namespace

Determine which namespace your translation belongs to:
- Budget-related? → `budget`
- Calendar/events? → `calendar`
- Chat/messaging? → `chat`
- Common UI elements? → `common`
- etc.

### Step 2: Add Keys to All Languages

Add the translation key to **all three language files**:

```bash
# Edit these files:
mobile/src/i18n/locales/en/[namespace].json
mobile/src/i18n/locales/es/[namespace].json
mobile/src/i18n/locales/fr/[namespace].json
```

Example:
```json
// en/budget.json
{
  "newFeature": {
    "title": "New Feature",
    "description": "This is a new feature"
  }
}

// es/budget.json
{
  "newFeature": {
    "title": "Nueva Función",
    "description": "Esta es una nueva función"
  }
}

// fr/budget.json
{
  "newFeature": {
    "title": "Nouvelle Fonctionnalité",
    "description": "Ceci est une nouvelle fonctionnalité"
  }
}
```

### Step 3: Use in Code

```typescript
import { useI18n } from '@/i18n/hooks';

const NewFeature = () => {
  const { t } = useI18n();
  
  return (
    <View>
      <Text>{t('budget:newFeature.title', 'New Feature')}</Text>
      <Text>{t('budget:newFeature.description', 'This is a new feature')}</Text>
    </View>
  );
};
```

### Step 4: Validate

Run the validation script to ensure consistency:

```bash
cd mobile
node scripts/validate-i18n-keys.js
```

## Translation File Structure

### Location
```
mobile/src/i18n/locales/
├── en/
│   ├── achievements.json
│   ├── analytics.json
│   ├── arcade.json
│   ├── auth.json
│   ├── budget.json
│   ├── calendar.json
│   ├── chat.json
│   ├── common.json
│   ├── dashboard.json
│   ├── debug.json
│   ├── errors.json
│   ├── family.json
│   ├── health.json
│   ├── help.json
│   ├── meals.json
│   ├── missions.json
│   ├── navigation.json
│   ├── notifications.json
│   ├── onboarding.json
│   ├── profile.json
│   ├── settings.json
│   └── store.json
├── es/ (same structure)
└── fr/ (same structure)
```

### JSON Structure

```json
{
  "section": {
    "title": "Section Title",
    "description": "Description text",
    "actions": {
      "save": "Save",
      "cancel": "Cancel",
      "delete": "Delete"
    },
    "messages": {
      "success": "Operation successful",
      "error": "Operation failed",
      "loading": "Loading..."
    },
    "withVariable": "Hello {{name}}!",
    "withCount": "{{count}} items",
    "withCount_one": "1 item",
    "withCount_zero": "No items"
  }
}
```

## Testing Translations

### Manual Testing Checklist

For each new translation:

1. **Test in all 3 languages**
   - Switch to English and verify text
   - Switch to Spanish and verify text
   - Switch to French and verify text

2. **Check layout**
   - Verify no text overflow
   - Verify no truncation
   - Test with French (typically 20-30% longer than English)

3. **Test dynamic content**
   - Verify variable interpolation works
   - Test pluralization with 0, 1, and many items
   - Test date/time formatting

4. **Test language switching**
   - Switch languages mid-session
   - Verify all visible text updates
   - Verify app state is maintained

### Automated Testing

Run ESLint to check for hardcoded strings:

```bash
cd mobile
npm run lint
```

Look for `i18next/no-literal-string` violations.

Run validation script:

```bash
cd mobile
node scripts/validate-i18n-keys.js
```

### Integration Tests

```typescript
import { render } from '@testing-library/react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n/config';

describe('MyComponent', () => {
  it('should display text in English', () => {
    i18n.changeLanguage('en');
    const { getByText } = render(
      <I18nextProvider i18n={i18n}>
        <MyComponent />
      </I18nextProvider>
    );
    expect(getByText('Budget Overview')).toBeTruthy();
  });
  
  it('should display text in Spanish', async () => {
    await i18n.changeLanguage('es');
    const { getByText } = render(
      <I18nextProvider i18n={i18n}>
        <MyComponent />
      </I18nextProvider>
    );
    expect(getByText('Resumen del Presupuesto')).toBeTruthy();
  });
});
```

## Common Patterns

### Buttons and Actions

```json
{
  "buttons": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "add": "Add",
    "remove": "Remove",
    "confirm": "Confirm",
    "back": "Back",
    "next": "Next",
    "done": "Done"
  }
}
```

### Form Labels

```json
{
  "form": {
    "title": "Title",
    "description": "Description",
    "name": "Name",
    "email": "Email",
    "password": "Password",
    "confirmPassword": "Confirm Password",
    "required": "Required",
    "optional": "Optional"
  }
}
```

### Status Messages

```json
{
  "status": {
    "loading": "Loading...",
    "saving": "Saving...",
    "success": "Success!",
    "error": "Error occurred",
    "noData": "No data available",
    "empty": "Empty"
  }
}
```

### Validation Messages

```json
{
  "validation": {
    "required": "This field is required",
    "invalidEmail": "Invalid email address",
    "passwordTooShort": "Password must be at least 8 characters",
    "passwordMismatch": "Passwords do not match",
    "invalidFormat": "Invalid format"
  }
}
```

## Best Practices

### DO ✅

- Always provide fallback strings: `t('key', 'Fallback')`
- Use descriptive key names: `createChannel` not `cc`
- Group related keys together
- Test in all languages before committing
- Use `Intl` APIs for dates, times, and numbers
- Keep translations in sync across all languages

### DON'T ❌

- Don't hardcode strings in components
- Don't use underscores in keys (use camelCase)
- Don't nest more than 4 levels deep
- Don't forget fallback strings
- Don't use string concatenation for translations
- Don't mix languages in the same file

## Troubleshooting

### Translation Not Showing

1. Check if the key exists in the translation file
2. Verify the namespace is registered in `config.ts`
3. Check if fallback string is provided
4. Verify the language file is valid JSON
5. Check browser/app console for i18next warnings

### Missing Translation Warning

```
i18next::translator: missingKey en budget newKey
```

**Solution**: Add the key to all language files.

### Layout Issues with French

French text is typically 20-30% longer than English.

**Solutions**:
- Use flexible layouts (flex, wrap)
- Test with French text
- Avoid fixed widths
- Use `numberOfLines` prop for truncation if needed

### Language Not Persisting

**Solution**: Check AsyncStorage permissions and verify `i18n.changeLanguage()` is being called.

## Validation Script

Run the validation script to check for issues:

```bash
cd mobile
node scripts/validate-i18n-keys.js
```

**Output**:
- Lists all namespaces
- Checks for missing files
- Identifies missing keys
- Identifies extra keys
- Reports empty namespaces
- Provides summary of issues

## Resources

- [react-i18next Documentation](https://react.i18next.com/)
- [i18next Documentation](https://www.i18next.com/)
- [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)

## Support

For questions or issues with translations:
1. Check this documentation
2. Run the validation script
3. Check the design document: `.kiro/specs/i18n-string-translation/design.md`
4. Review existing translation files for examples
