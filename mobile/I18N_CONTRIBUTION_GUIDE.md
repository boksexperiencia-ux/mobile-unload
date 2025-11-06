# NestQuest Mobile - i18n Contribution Guide

**Version:** 1.0
**Last Updated:** 2025-11-05
**Status:** Active

---

## Table of Contents

1. [Introduction](#introduction)
2. [Quick Start](#quick-start)
3. [Adding Translations](#adding-translations)
4. [Creating New Namespaces](#creating-new-namespaces)
5. [Best Practices](#best-practices)
6. [Common Patterns](#common-patterns)
7. [Testing Your Changes](#testing-your-changes)
8. [Troubleshooting](#troubleshooting)
9. [Review Checklist](#review-checklist)

---

## Introduction

This guide helps contributors add or update translations in the NestQuest mobile application. Our i18n implementation uses **i18next** with **react-i18next** and supports three languages:

- 🇺🇸 **English (en)** - Baseline language
- 🇪🇸 **Spanish (es)** - Full translation
- 🇫🇷 **French (fr)** - Full translation

### Goals

- ✅ **100% translation coverage** across all features
- ✅ **Consistent terminology** across the app
- ✅ **Cultural appropriateness** for each language
- ✅ **No hardcoded strings** in code

---

## Quick Start

### Prerequisites

- Node.js and npm installed
- Development environment set up
- Access to the mobile codebase

### Setup

```bash
cd mobile
npm install
npm start
```

### File Locations

```
mobile/src/i18n/
├── config.ts                      # i18n configuration
├── hooks.ts                       # Custom hooks
├── types.ts                       # TypeScript types
├── utils.ts                       # Utility functions
└── locales/
    ├── en/                        # English translations
    │   ├── common.json
    │   ├── budget.json
    │   ├── meals.json
    │   ├── health.json
    │   ├── chat.json
    │   └── ...
    ├── es/                        # Spanish translations
    │   └── ... (same structure)
    └── fr/                        # French translations
        └── ... (same structure)
```

---

## Adding Translations

### Step 1: Identify the Correct Namespace

Choose the appropriate namespace for your translations:

| Namespace | Purpose | Examples |
|-----------|---------|----------|
| `common` | Shared UI elements | Buttons, labels, common errors |
| `navigation` | Screen titles, tabs | "Dashboard", "Settings" |
| `budget` | Budget management | Transactions, goals, categories |
| `meals` | Meal planning | Recipes, shopping lists |
| `health` | Health tracking | Records, medication |
| `chat` | Messaging | Channels, messages |
| `missions` | Tasks & quests | Task types, rewards |
| `achievements` | Achievement system | Badges, milestones |
| `settings` | App settings | Preferences, account |
| `auth` | Authentication | Sign in, sign up |
| `errors` | Error messages | Validation, network errors |

### Step 2: Add English Translation

1. Open the appropriate namespace file in `mobile/src/i18n/locales/en/[namespace].json`
2. Add your translation key with descriptive nesting:

```json
{
  "section": {
    "subsection": {
      "key": "Your English text here"
    }
  }
}
```

**Example:**

```json
{
  "transactions": {
    "add": "Add Transaction",
    "edit": "Edit Transaction",
    "delete": "Delete Transaction",
    "confirmDelete": "Are you sure you want to delete this transaction?",
    "deleteSuccess": "Transaction deleted successfully",
    "deleteError": "Failed to delete transaction"
  }
}
```

### Step 3: Add Spanish Translation

1. Open `mobile/src/i18n/locales/es/[namespace].json`
2. Add the **exact same key structure** with Spanish text:

```json
{
  "transactions": {
    "add": "Agregar Transacción",
    "edit": "Editar Transacción",
    "delete": "Eliminar Transacción",
    "confirmDelete": "¿Estás seguro de que quieres eliminar esta transacción?",
    "deleteSuccess": "Transacción eliminada exitosamente",
    "deleteError": "Error al eliminar la transacción"
  }
}
```

### Step 4: Add French Translation

1. Open `mobile/src/i18n/locales/fr/[namespace].json`
2. Add the **exact same key structure** with French text:

```json
{
  "transactions": {
    "add": "Ajouter Transaction",
    "edit": "Modifier Transaction",
    "delete": "Supprimer Transaction",
    "confirmDelete": "Êtes-vous sûr de vouloir supprimer cette transaction ?",
    "deleteSuccess": "Transaction supprimée avec succès",
    "deleteError": "Échec de la suppression de la transaction"
  }
}
```

### Step 5: Use in Component

```typescript
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { t } = useI18n();

  return (
    <>
      <Button title={t('budget:transactions.add')} />
      <Button title={t('budget:transactions.edit')} />
      <Button title={t('budget:transactions.delete')} />
    </>
  );
};
```

---

## Creating New Namespaces

When adding a major new feature, you may need to create a new namespace.

### Step 1: Create Translation Files

Create three files with identical structure:

```bash
# English
touch mobile/src/i18n/locales/en/myfeature.json

# Spanish
touch mobile/src/i18n/locales/es/myfeature.json

# French
touch mobile/src/i18n/locales/fr/myfeature.json
```

### Step 2: Add Initial Content

**en/myfeature.json:**
```json
{
  "title": "My Feature",
  "description": "Feature description",
  "actions": {
    "create": "Create",
    "edit": "Edit",
    "delete": "Delete"
  }
}
```

**es/myfeature.json:**
```json
{
  "title": "Mi Función",
  "description": "Descripción de la función",
  "actions": {
    "create": "Crear",
    "edit": "Editar",
    "delete": "Eliminar"
  }
}
```

**fr/myfeature.json:**
```json
{
  "title": "Ma Fonctionnalité",
  "description": "Description de la fonctionnalité",
  "actions": {
    "create": "Créer",
    "edit": "Modifier",
    "delete": "Supprimer"
  }
}
```

### Step 3: Register in Config

Edit `mobile/src/i18n/config.ts`:

```typescript
// 1. Import the translation files
import enMyFeature from './locales/en/myfeature.json';
import esMyFeature from './locales/es/myfeature.json';
import frMyFeature from './locales/fr/myfeature.json';

// 2. Add to resources
const resources = {
  en: {
    // ... existing namespaces
    myfeature: enMyFeature,
  },
  es: {
    // ... existing namespaces
    myfeature: esMyFeature,
  },
  fr: {
    // ... existing namespaces
    myfeature: frMyFeature,
  },
};

// 3. Add to namespace array
.init({
  // ...
  ns: [
    'common',
    'navigation',
    // ... existing namespaces
    'myfeature',  // Add here
  ],
  // ...
})
```

### Step 4: Use in Components

```typescript
const { t } = useI18n();
<Text>{t('myfeature:title')}</Text>
```

---

## Best Practices

### Key Naming Conventions

```typescript
// ✅ GOOD: Descriptive, hierarchical
"budget:transactions.confirmDelete"
"meals:planner.emptyStateDescription"
"health:medication.doseRemaining"

// ❌ BAD: Vague, flat
"delete"
"message"
"text1"
```

### Translation Guidelines

**1. Be Concise**
```json
// ✅ GOOD
"save": "Save"

// ❌ BAD
"save": "Please click this button to save your changes"
```

**2. Use Title Case for Buttons/Titles (English)**
```json
// ✅ GOOD
"createAccount": "Create Account"

// ❌ BAD
"createAccount": "create account"
```

**3. Use Sentence Case for Descriptions**
```json
// ✅ GOOD
"description": "Track your spending and savings goals"

// ❌ BAD
"description": "Track Your Spending And Savings Goals"
```

**4. Maintain Consistent Tone**
```json
// ✅ GOOD: Friendly, helpful
"emptyState": "No transactions yet. Add your first one to get started!"

// ❌ BAD: Overly formal
"emptyState": "The system has detected zero transactions in the database."
```

### Variable Interpolation

Always use double curly braces for variables:

```json
{
  "welcome": "Welcome, {{name}}!",
  "itemsCount": "You have {{count}} items",
  "confirmDelete": "Delete '{{itemName}}'?"
}
```

Usage:
```typescript
t('welcome', { name: userName })
t('itemsCount', { count: items.length })
t('confirmDelete', { itemName: 'Budget Goal' })
```

### Pluralization

Use i18next pluralization format:

```json
{
  "daysRemaining": "{{count}} days remaining",
  "daysRemaining_one": "1 day remaining",
  "daysRemaining_zero": "Due today"
}
```

Usage:
```typescript
t('daysRemaining', { count: days })
// count = 0: "Due today"
// count = 1: "1 day remaining"
// count = 5: "5 days remaining"
```

### Special Characters

- **Quotes**: Use escaped quotes `\"` when needed
- **Apostrophes**: Use directly in strings
- **Line Breaks**: Avoid in JSON; handle in components

```json
{
  "quote": "She said, \"Hello!\"",
  "apostrophe": "It's working great",
  "multiline": "First line. Second line."
}
```

---

## Common Patterns

### Buttons

```json
{
  "buttons": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "confirm": "Confirm",
    "back": "Back",
    "next": "Next",
    "finish": "Finish"
  }
}
```

### Empty States

```json
{
  "emptyState": {
    "title": "No items yet",
    "description": "Create your first item to get started",
    "action": "Create Item"
  }
}
```

### Error Messages

```json
{
  "errors": {
    "network": "Network error. Please try again.",
    "validation": "Please enter a valid {{fieldName}}",
    "required": "This field is required",
    "loadFailed": "Failed to load data",
    "saveFailed": "Failed to save changes"
  }
}
```

### Success Messages

```json
{
  "success": {
    "saved": "Saved successfully",
    "deleted": "Deleted successfully",
    "created": "{{itemType}} created successfully"
  }
}
```

### Confirmation Dialogs

```json
{
  "confirm": {
    "delete": {
      "title": "Delete {{itemType}}",
      "message": "Are you sure you want to delete '{{itemName}}'?",
      "confirm": "Delete",
      "cancel": "Cancel"
    }
  }
}
```

---

## Testing Your Changes

### 1. Test in English

```bash
npm start
```

- Navigate to your feature
- Verify all text appears correctly
- Check for layout issues

### 2. Test in Spanish

1. Go to Settings → Language
2. Select **Español**
3. Navigate to your feature
4. Verify translations appear
5. Check for layout issues (Spanish can be 20% longer)

### 3. Test in French

1. Go to Settings → Language
2. Select **Français**
3. Navigate to your feature
4. Verify translations appear
5. Check for layout issues (French is typically longest, ~30% longer than English)

### 4. Run ESLint

```bash
cd mobile
npm run lint
```

- Fix any `i18next/no-literal-string` warnings
- Ensure no hardcoded strings remain

### 5. Run Type Check

```bash
npm run type-check
```

- Verify TypeScript compilation succeeds
- Fix any type errors

---

## Troubleshooting

### Problem: Translation doesn't appear

**Solutions:**
1. Check if the key exists in all 3 language files
2. Verify the namespace is registered in `config.ts`
3. Clear the cache: `npm run clear:cache`
4. Restart the dev server
5. Check for typos in the translation key

### Problem: Text shows as `[missing "en.budget.title" translation]`

**Solutions:**
1. The key doesn't exist in the translation file
2. The namespace isn't loaded
3. Check your key path (namespace:section.key)

### Problem: ESLint warns about hardcoded strings

**Solution:**
Replace hardcoded text with translation keys:

```typescript
// ❌ Before
<Text>Welcome</Text>

// ✅ After
const { t } = useI18n();
<Text>{t('auth:welcome')}</Text>
```

### Problem: Pluralization doesn't work

**Solutions:**
1. Ensure you're passing `{ count }` parameter
2. Check translation file has `_one` and `_zero` variants
3. Verify i18next config has `compatibilityJSON: 'v3'`

###Problem: Layout breaks with French translations

**Solutions:**
1. Use `flexWrap` in styles
2. Use `numberOfLines` with ellipsis
3. Shorten French translation if possible
4. Test with longest translation first

---

## Review Checklist

Before submitting your contribution:

### Translation Quality
- [ ] All 3 languages have identical key structures
- [ ] No typos or grammatical errors
- [ ] Consistent terminology with existing translations
- [ ] Appropriate tone and formality level
- [ ] Variables use correct syntax: `{{variableName}}`
- [ ] Pluralization forms are correct

### Technical Requirements
- [ ] Namespace registered in `config.ts` (if new)
- [ ] ESLint passes (`npm run lint`)
- [ ] TypeScript compiles (`npm run type-check`)
- [ ] No hardcoded strings in code
- [ ] Translation keys use namespace prefix

### Testing
- [ ] Tested in English
- [ ] Tested in Spanish
- [ ] Tested in French
- [ ] Layout works with longest text (French)
- [ ] Pluralization works correctly
- [ ] Variables interpolate correctly
- [ ] Language switching works

### Documentation
- [ ] Updated this guide if adding new patterns
- [ ] Commented complex translation logic
- [ ] Updated CLAUDE.md if adding new namespace

---

## Translation Services

For professional translations, consider:

- **Spanish**: Native speaker review recommended
- **French**: Native speaker review recommended
- **Tools**:
  - [DeepL](https://www.deepl.com/) - High-quality machine translation
  - [Lokalise](https://lokalise.com/) - Translation management platform
  - [Crowdin](https://crowdin.com/) - Community translation platform

---

## Getting Help

### Resources

- **Implementation Plan**: `mobile/I18N_IMPLEMENTATION_PLAN.md`
- **Testing Checklist**: `mobile/I18N_TESTING_CHECKLIST.md`
- **CLAUDE.md**: Comprehensive i18n section with best practices
- **i18next Docs**: https://www.i18next.com/
- **react-i18next Docs**: https://react.i18next.com/

### Contact

- **Questions**: Open an issue or discussion on GitHub
- **Translation Review**: Request from native Spanish/French speakers on the team
- **Code Review**: Follow standard PR process

---

## Examples

### Example 1: Simple Screen Translation

**Before:**
```typescript
export const WelcomeScreen = () => {
  return (
    <View>
      <Text>Welcome to NestQuest</Text>
      <Text>Manage your family's life</Text>
      <Button title="Get Started" />
    </View>
  );
};
```

**After:**
```typescript
import { useI18n } from '@/i18n/hooks';

export const WelcomeScreen = () => {
  const { t } = useI18n();

  return (
    <View>
      <Text>{t('onboarding:welcome.title')}</Text>
      <Text>{t('onboarding:welcome.subtitle')}</Text>
      <Button title={t('onboarding:welcome.getStarted')} />
    </View>
  );
};
```

**Translation files:**
```json
// en/onboarding.json
{
  "welcome": {
    "title": "Welcome to NestQuest",
    "subtitle": "Manage your family's life",
    "getStarted": "Get Started"
  }
}

// es/onboarding.json
{
  "welcome": {
    "title": "Bienvenido a NestQuest",
    "subtitle": "Gestiona la vida de tu familia",
    "getStarted": "Comenzar"
  }
}

// fr/onboarding.json
{
  "welcome": {
    "title": "Bienvenue sur NestQuest",
    "subtitle": "Gérez la vie de votre famille",
    "getStarted": "Commencer"
  }
}
```

### Example 2: Pluralization

**Translation files:**
```json
// en/common.json
{
  "itemsRemaining": "{{count}} items remaining",
  "itemsRemaining_one": "1 item remaining",
  "itemsRemaining_zero": "No items remaining"
}

// es/common.json
{
  "itemsRemaining": "{{count}} artículos restantes",
  "itemsRemaining_one": "1 artículo restante",
  "itemsRemaining_zero": "No quedan artículos"
}

// fr/common.json
{
  "itemsRemaining": "{{count}} articles restants",
  "itemsRemaining_one": "1 article restant",
  "itemsRemaining_zero": "Aucun article restant"
}
```

**Usage:**
```typescript
const { t } = useI18n();
<Text>{t('common:itemsRemaining', { count: items.length })}</Text>
```

---

**Thank you for contributing to NestQuest's internationalization!** 🌍

Your efforts help make the app accessible to families worldwide. If you have questions or suggestions for improving this guide, please open an issue or submit a PR.

---

**Version**: 1.0
**Last Updated**: 2025-11-05
**Maintainers**: NestQuest Mobile Team
