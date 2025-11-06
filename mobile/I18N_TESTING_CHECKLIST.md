# NestQuest Mobile - i18n Testing Checklist

**Date Created:** 2025-11-05
**Phase:** Phase 5 - Polish & QA
**Status:** Active

---

## Overview

This document provides a comprehensive checklist for testing internationalization (i18n) implementation across the NestQuest mobile application. Use this checklist to ensure all translations are working correctly and the app provides a consistent experience across all supported languages.

## Supported Languages

- 🇺🇸 **English (en)** - Baseline language
- 🇪🇸 **Spanish (es)** - Full translation
- 🇫🇷 **French (fr)** - Full translation

---

## Pre-Testing Setup

### Environment Verification
- [ ] Verify mobile dev server is running (`npm start`)
- [ ] Clear app cache if needed (`npm run clear:cache`)
- [ ] Ensure latest code is deployed to test device/simulator
- [ ] Verify i18n config is properly initialized

### Language Switching
- [ ] Navigate to Settings → Language
- [ ] Verify all 3 languages appear in the language picker
- [ ] Verify current language is highlighted
- [ ] Test switching between languages (should persist on app restart)

---

## Phase 4 Features Testing

### 1. Budget Management 💰

#### BudgetWidget (Dashboard)
- [ ] **English**: Verify "Budget Overview", "Monthly Budget", "Spent This Month", "Remaining" appear correctly
- [ ] **Spanish**: Verify translations for "Presupuesto Mensual", "Gastado Este Mes", "Restante"
- [ ] **French**: Verify translations for "Budget Mensuel", "Dépensé Ce Mois", "Restant"
- [ ] Test layout: Longer text (especially French) doesn't break widget layout
- [ ] Verify currency amounts ($2,500, etc.) display correctly in all languages

#### BudgetHubScreen
- [ ] **English**: "Budget Hub", "Manage your family finances"
- [ ] **Spanish**: "Centro de Presupuesto", "Gestiona las finanzas de tu familia"
- [ ] **French**: "Centre Budgétaire", "Gérez les finances de votre famille"
- [ ] Test all 3 cards: Monthly Overview, Recent Transactions, Budget Goals
- [ ] Verify card descriptions translate correctly

#### Budget Namespace Coverage
- [ ] Transactions: Add, Edit, Delete dialogs
- [ ] Goals: Create, Edit, Delete confirmations
- [ ] Categories: All category names translated
- [ ] Error messages: Network errors, validation errors
- [ ] Success messages: Transaction added, Goal created, etc.

---

### 2. Meal Planning 🍽️

#### MealPlannerScreen
- [ ] **Toggle Buttons**: "Active Plans" / "All Plans" translations
  - Spanish: "Planes Activos" / "Todos los Planes"
  - French: "Plans Actifs" / "Tous les Plans"
- [ ] **Quick Actions**: "Create Plan", "Generate Plan", "Find Recipes"
  - Test all buttons display translated text
- [ ] **Empty State**:
  - English: "No active meal plans", "Create your first meal plan..."
  - Spanish: "No hay planes de comidas activos"
  - French: "Aucun plan de repas actif"

#### Meal Plan Cards
- [ ] **Active Badge**: "Active" / "Activo" / "Actif"
- [ ] **Date Range**: Verify dates format correctly for each locale
- [ ] **Days Remaining**: Test pluralization
  - `{{count}} days left` (English)
  - `{{count}} días restantes` (Spanish)
  - `{{count}} jours restants` (French)
  - Special cases: "1 day left", "Ends today", "Expired"
- [ ] **Progress**: "{{completed}}/{{total}} meals completed"
- [ ] **Shopping List**: "{{count}} items in shopping list"
- [ ] **Meal Types**: Breakfast, Lunch, Dinner, Snack translations

#### Alert Dialogs
- [ ] **Delete Confirmation**: "Are you sure you want to delete '{{planTitle}}'?"
  - Spanish: "¿Estás seguro de que quieres eliminar '{{planTitle}}'?"
  - French: "Êtes-vous sûr de vouloir supprimer '{{planTitle}}' ?"
- [ ] **Error Alerts**: "Failed to delete meal plan"

---

### 3. Health Tracking 🏥

#### HealthDashboardScreen
- [ ] **Header**: "Health Dashboard" / "Panel de Salud" / "Tableau de Bord Santé"
- [ ] **Subtitle**: "Monitor your family's health and wellness"
  - Spanish: "Monitorea la salud y bienestar de tu familia"
  - French: "Surveillez la santé et le bien-être de votre famille"
- [ ] **Health Overview Card**: All text translated

#### Health Namespace Coverage
- [ ] Records: Health records, medication tracker
- [ ] Reminders: Medication reminders, refill notifications
- [ ] Emergency Contacts: Contact management
- [ ] Frequency Options: Daily, Weekly, Monthly, etc. (all languages)
- [ ] Record Types: Check-up, Vaccination, Prescription, etc.

---

### 4. Chat Feature 💬

#### ChatScreen
- [ ] **Message Input**: Placeholder text translates
- [ ] **Attachment Picker**: Alert dialog with "Photo", "File", "Cancel"
  - Spanish: "Foto", "Archivo", "Cancelar"
  - French: "Photo", "Fichier", "Annuler"

#### Message Options
- [ ] **Long Press Menu**: "Copy", "React", "Reply", "Edit", "Delete", "Cancel"
  - All options translate correctly
- [ ] **Reaction Picker**: "Add Reaction" title translates
- [ ] **Error Messages**: "Failed to send message", "Failed to upload"

#### Chat Namespace Coverage
- [ ] Channels: Create, Edit, Delete
- [ ] Messages: Send, Edit, Delete confirmations
- [ ] Typing Indicators: "{{user}} is typing..."
- [ ] Search: Search messages, No results found
- [ ] Settings: All settings options translated

---

## General Testing Categories

### Layout & Visual Testing
- [ ] **Text Overflow**: No text gets cut off with longer translations (especially French)
- [ ] **Button Sizing**: Buttons accommodate longer text without breaking
- [ ] **Card Layouts**: Cards maintain proper spacing with translated content
- [ ] **Modal Dialogs**: Alert dialogs display properly with translated text
- [ ] **Navigation**: Tab labels and drawer items translate correctly

### Pluralization Testing
- [ ] Test with count = 0 (e.g., "No items", "0 días")
- [ ] Test with count = 1 (e.g., "1 item", "1 día")
- [ ] Test with count > 1 (e.g., "5 items", "5 días")
- [ ] Verify plural forms are grammatically correct in Spanish and French

### Interpolation Testing
- [ ] Variables display correctly (e.g., `{{count}}`, `{{name}}`, `{{date}}`)
- [ ] Dynamic content updates when language changes
- [ ] Currency formats respect locale conventions (if applicable)
- [ ] Date formats respect locale conventions (if applicable)

### Fallback Testing
- [ ] Test with missing translation key (should show fallback text)
- [ ] Test with missing namespace (should gracefully degrade)
- [ ] Test with network offline (cached translations should work)

---

## Edge Cases & Error Scenarios

### Error Messages
- [ ] **Network Errors**: "Network error. Please try again."
  - Spanish: "Error de red. Por favor intenta de nuevo."
  - French: "Erreur réseau. Veuillez réessayer."
- [ ] **Validation Errors**: "This field is required"
- [ ] **Delete Errors**: "Failed to delete {{item}}"
- [ ] **Upload Errors**: "Failed to upload. Please try again."

### Empty States
- [ ] All empty states have translated text
- [ ] Empty state icons display correctly
- [ ] Call-to-action buttons in empty states translate

### Success Messages
- [ ] Toast/snackbar messages translate
- [ ] Confirmation messages translate
- [ ] Success indicators display correctly

---

## Performance Testing

### Language Switching
- [ ] Language switch is immediate (< 100ms)
- [ ] No flicker or flash of untranslated content
- [ ] State persists across app restarts
- [ ] No memory leaks when switching repeatedly

### Load Testing
- [ ] All namespaces load correctly on app start
- [ ] Translation files are cached appropriately
- [ ] No lag when navigating to new screens with translations

---

## Accessibility Testing

### Screen Readers
- [ ] Translated text is accessible to screen readers
- [ ] accessibilityLabel props translate where needed
- [ ] Buttons have translated accessibility hints

### Voice Control
- [ ] Voice control commands work with translated text
- [ ] Button labels are recognizable in all languages

---

## Regression Testing

After any code changes, verify:
- [ ] No hardcoded strings have been re-introduced
- [ ] ESLint i18next rules are passing
- [ ] TypeScript compilation succeeds
- [ ] All existing translations still work
- [ ] New features have translations for all 3 languages

---

## Device Testing

### iOS
- [ ] Test on iPhone (various sizes)
- [ ] Test on iPad
- [ ] Verify locale detection works correctly
- [ ] Verify system language override works

### Android
- [ ] Test on various Android devices
- [ ] Test on different Android versions
- [ ] Verify locale detection works correctly
- [ ] Verify system language override works

---

## Sign-Off

### Tested By: _________________
### Date: _________________
### Language Tested: [ ] English  [ ] Spanish  [ ] French
### Issues Found: _________________
### Status: [ ] Pass  [ ] Fail  [ ] Blocked

---

## Known Issues

Document any known issues here:

1. _Issue description_
   - **Language**: English / Spanish / French
   - **Screen**: _Screen name_
   - **Severity**: High / Medium / Low
   - **Status**: Open / In Progress / Resolved

---

## Next Steps After Testing

1. **If issues found**: Create bug tickets with screenshots
2. **If layout issues**: Work with design team to adjust
3. **If missing translations**: Update translation files
4. **If ESLint errors**: Fix hardcoded strings
5. **Final approval**: Get stakeholder sign-off for each language

---

## Resources

- **Translation Files**: `mobile/src/i18n/locales/{en,es,fr}/`
- **i18n Config**: `mobile/src/i18n/config.ts`
- **ESLint Config**: `mobile/.eslintrc.js`
- **Implementation Plan**: `mobile/I18N_IMPLEMENTATION_PLAN.md`
- **Contribution Guide**: `mobile/I18N_CONTRIBUTION_GUIDE.md`

---

**Last Updated**: 2025-11-05
**Version**: 1.0
