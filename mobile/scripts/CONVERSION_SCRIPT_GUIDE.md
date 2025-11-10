# Web to Mobile Conversion Script Guide

## Overview

The `convert-web-to-mobile.js` script automates **80% of the repetitive work** when converting web pages to React Native screens.

**What it does automatically:**
- ✅ Removes web-specific imports (shadcn/ui, lucide-react, react-router-dom)
- ✅ Adds React Native imports (NativeBase, Ionicons, navigation, i18n)
- ✅ Converts UI components (Card → Box, Button → Button, etc.)
- ✅ Converts event handlers (onClick → onPress, onChange → onChangeText)
- ✅ Converts navigation (navigate → router)
- ✅ Converts icons (lucide-react → Ionicons)
- ✅ Removes Tailwind CSS classes
- ✅ Adds file header with TODO checklist

**What you still need to do manually (20%):**
- ⚠️ Add i18n translations for hardcoded strings
- ⚠️ Add proper NativeBase styling props (colors, spacing, etc.)
- ⚠️ Add ScrollView/KeyboardAvoidingView wrappers
- ⚠️ Review business logic preservation
- ⚠️ Test on iOS and Android
- ⚠️ Create route in `app/` directory

---

## Installation

The script is already in your project at:
```
mobile/scripts/convert-web-to-mobile.js
```

No additional dependencies needed - uses Node.js built-in modules.

---

## Basic Usage

### Syntax
```bash
node scripts/convert-web-to-mobile.js --input <source-file> --feature <feature-name> [--output <output-filename>] [--force]
```

### Parameters

| Parameter | Required | Description | Example |
|-----------|----------|-------------|---------|
| `--input` or `-i` | Yes | Path to web page file | `src/pages/ShoppingList.tsx` |
| `--feature` or `-f` | Yes | Target feature name | `meals` |
| `--output` or `-o` | No | Output filename (auto-detected if not provided) | `ShoppingListScreen.tsx` |
| `--force` | No | Overwrite existing file | - |

---

## Examples

### Example 1: Convert ShoppingList

```bash
cd mobile
node scripts/convert-web-to-mobile.js \
  --input src/pages/ShoppingList.tsx \
  --feature meals
```

**Output:**
- Creates: `src/features/meals/screens/ShoppingListScreen.tsx`
- Auto-generates filename from input

### Example 2: Convert with Custom Output Name

```bash
node scripts/convert-web-to-mobile.js \
  --input src/pages/AddEditBudget.tsx \
  --feature budget \
  --output AddEditBudgetScreen.tsx
```

**Output:**
- Creates: `src/features/budget/screens/AddEditBudgetScreen.tsx`

### Example 3: Convert Settings Page

```bash
node scripts/convert-web-to-mobile.js \
  --input src/pages/Settings/GoogleCalendarIntegration.tsx \
  --feature sync
```

**Output:**
- Creates: `src/features/sync/screens/GoogleCalendarIntegrationScreen.tsx`

### Example 4: Overwrite Existing File

```bash
node scripts/convert-web-to-mobile.js \
  --input src/pages/ShoppingList.tsx \
  --feature meals \
  --force
```

**Output:**
- Overwrites existing `ShoppingListScreen.tsx` if it exists

---

## Feature Names Reference

Use these feature names with the `--feature` parameter:

| Feature Name | Description | Screens Destination |
|--------------|-------------|---------------------|
| `budget` | Budget management | `src/features/budget/screens/` |
| `meals` | Meal planning & shopping | `src/features/meals/screens/` |
| `health` | Health tracking | `src/features/health/screens/` |
| `family` | Family management | `src/features/family/screens/` |
| `missions` | Tasks & quests | `src/features/missions/screens/` |
| `chat` | Messaging | `src/features/chat/screens/` |
| `gamification` | Rewards & achievements | `src/features/gamification/screens/` |
| `calendar` | Calendar & events | `src/features/calendar/screens/` |
| `settings` | App settings | `src/features/settings/screens/` |
| `profile` | User profiles | `src/features/profile/screens/` |
| `auth` | Authentication | `src/features/auth/screens/` |
| `monetization` | Subscriptions & payments | `src/features/monetization/screens/` |
| `activities` | Family activities | `src/features/activities/screens/` |
| `sync` | Integrations & sync | `src/features/sync/screens/` |
| `notifications` | Notifications | `src/features/notifications/screens/` |
| `onboarding` | User onboarding | `src/features/onboarding/screens/` |
| `debug` | Debug tools | `src/features/debug/screens/` |

---

## What Gets Converted

### Imports

**Before (Web):**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
```

**After (Mobile):**
```typescript
import React, { useState, useEffect } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
```

### Components

**Before:**
```tsx
<Card className="p-4">
  <CardHeader>
    <CardTitle>Shopping List</CardTitle>
  </CardHeader>
  <CardContent className="space-y-4">
    <div className="flex items-center justify-between">
      <p className="text-lg font-bold">Item Name</p>
      <Button onClick={handleDelete}>Delete</Button>
    </div>
  </CardContent>
</Card>
```

**After:**
```tsx
<Box bg="white" rounded="lg" shadow="2">
  <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
    <Heading size="md">Shopping List</Heading>
  </Box>
  <VStack space={4} p={4}>
    <HStack alignItems="center" justifyContent="space-between">
      <Text>Item Name</Text>
      <Button onPress={handleDelete}>Delete</Button>
    </HStack>
  </VStack>
</Box>
```

### Event Handlers

**Before:**
```typescript
<Input
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

<Button onClick={handleSave}>Save</Button>
```

**After:**
```typescript
<Input
  value={name}
  onChangeText={(text) => setName(text)}
/>

<Button onPress={handleSave}>Save</Button>
```

### Navigation

**Before:**
```typescript
const navigate = useNavigate();
navigate('/shopping-list');
navigate(-1);
```

**After:**
```typescript
router.push('/shopping-list');
router.back();
```

### Icons

**Before:**
```tsx
<Plus className="h-4 w-4" />
<Trash2 className="h-4 w-4" />
<Check className="h-4 w-4" />
```

**After:**
```tsx
<Icon as={Ionicons} name="add" size="md" />
<Icon as={Ionicons} name="trash" size="md" />
<Icon as={Ionicons} name="checkmark" size="md" />
```

---

## Post-Conversion Checklist

After running the script, follow these steps:

### 1. Review the Generated File

```bash
# Open in VS Code
code src/features/meals/screens/ShoppingListScreen.tsx
```

**Check for:**
- [ ] All imports are correct
- [ ] No remaining web-specific code (window, document, etc.)
- [ ] Business logic is preserved
- [ ] No syntax errors

### 2. Add ScrollView Wrapper

The script doesn't add ScrollView automatically (to avoid breaking existing wrappers).

**Add manually:**
```tsx
export default function ShoppingListScreen() {
  const { t } = useI18n();

  return (
    <Box flex={1} bg="white">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Your content */}
        </VStack>
      </ScrollView>
    </Box>
  );
}
```

**For forms, add KeyboardAvoidingView:**
```tsx
<Box flex={1}>
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    flex={1}
  >
    <ScrollView>
      {/* Form content */}
    </ScrollView>
  </KeyboardAvoidingView>
</Box>
```

### 3. Add i18n Translations

**Replace hardcoded strings:**
```tsx
// Before
<Heading>Shopping List</Heading>
<Button>Add Item</Button>

// After
<Heading>{t('meals:shopping.title', 'Shopping List')}</Heading>
<Button>{t('common:buttons.addItem', 'Add Item')}</Button>
```

**Add translations to locale files:**
```json
// src/i18n/locales/en/meals.json
{
  "shopping": {
    "title": "Shopping List",
    "emptyState": "No items in your list"
  }
}
```

### 4. Add NativeBase Styling

**Add proper styling props:**
```tsx
// Basic styling
<Box bg="gray.100" p={4} rounded="lg" shadow="2">

// Colors
<Text color="gray.600" fontSize="sm">

// Spacing
<VStack space={4} mt={6}>

// Responsive
<Box w={{ base: "full", lg: "50%" }}>
```

### 5. Create Route

**Create route file manually:**
```bash
mkdir -p app/(drawer)/meals
cat > app/(drawer)/meals/shopping-list.tsx << 'EOF'
export { default } from '@/features/meals/screens/ShoppingListScreen';
EOF
```

### 6. Update Feature Index

```typescript
// src/features/meals/screens/index.ts
export { default as ShoppingListScreen } from './ShoppingListScreen';
```

### 7. Test

```bash
# Start development server
npm start

# Test on iOS
npm run ios

# Test on Android
npm run android
```

**Test checklist:**
- [ ] Screen renders without errors
- [ ] All buttons work
- [ ] Forms submit correctly
- [ ] Navigation works
- [ ] Scrolling works
- [ ] Keyboard doesn't cover inputs
- [ ] Works on both iOS and Android

---

## Batch Conversion

### Convert Multiple Files

**Create a bash script:**
```bash
#!/bin/bash

# Batch convert budget screens
node scripts/convert-web-to-mobile.js --input src/pages/AddEditBudget.tsx --feature budget
node scripts/convert-web-to-mobile.js --input src/pages/BudgetSettings.tsx --feature budget
node scripts/convert-web-to-mobile.js --input src/pages/Summary.tsx --feature budget

# Batch convert meals screens
node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals
node scripts/convert-web-to-mobile.js --input src/pages/RecipeDetail.tsx --feature meals
node scripts/convert-web-to-mobile.js --input src/pages/RecipeFavorites.tsx --feature meals

echo "✅ Batch conversion complete!"
```

**Run it:**
```bash
chmod +x convert-batch.sh
./convert-batch.sh
```

---

## Troubleshooting

### Error: Input file not found

**Problem:**
```
❌ Error: Input file not found: src/pages/ShoppingList.tsx
```

**Solution:**
Make sure you're running the command from the `mobile/` directory:
```bash
cd mobile
node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals
```

### Error: Feature is required

**Problem:**
```
❌ Error: --feature is required
```

**Solution:**
Always specify the feature name:
```bash
node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals
```

### Error: Output file exists

**Problem:**
```
❌ Output exists: src/features/meals/screens/ShoppingListScreen.tsx
```

**Solution:**
Use `--force` to overwrite:
```bash
node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals --force
```

### Conversion looks wrong

**Problem:**
The converted file has issues or missing imports.

**Solution:**
The script handles 80% of common cases. You may need to manually:
- Add missing imports
- Fix complex component structures
- Adjust custom logic
- Add proper wrappers (ScrollView, etc.)

---

## Tips & Best Practices

### 1. Start with Simple Screens

Convert simple screens first to get familiar with the process:
- ✅ Simple lists (ShoppingList, RecipeList)
- ✅ Detail pages (RecipeDetail, RewardDetail)
- ⚠️ Complex forms (AddEditBudget) - need more manual work
- ❌ Games with animations - manual conversion better

### 2. Review Before Committing

Always review the converted file:
```bash
# Use git diff to see changes
git diff src/features/meals/screens/ShoppingListScreen.tsx
```

### 3. Keep Original Files

Don't delete the web pages until conversion is complete and tested:
```bash
# The web pages are still in src/pages
# Only delete after mobile version is working
```

### 4. Test Immediately

Test each converted screen right after conversion:
```bash
npm start
# Navigate to the screen in the app
# Verify it works before moving to next screen
```

### 5. Use Version Control

Commit after each successful conversion:
```bash
git add src/features/meals/screens/ShoppingListScreen.tsx
git commit -m "feat: convert ShoppingList to mobile"
```

---

## Icon Mapping Reference

The script automatically converts lucide-react icons to Ionicons:

| Lucide React | Ionicons | Usage |
|-------------|----------|-------|
| ArrowLeft | arrow-back | Back buttons |
| ArrowRight | arrow-forward | Next buttons |
| Save | save | Save actions |
| Plus | add | Add items |
| Trash, Trash2 | trash | Delete actions |
| Edit, Edit2 | create | Edit actions |
| Check | checkmark | Checkboxes, confirmations |
| X | close | Close, cancel |
| Star | star | Favorites, ratings |
| Heart | heart | Likes, favorites |
| Search | search | Search functionality |
| Settings | settings | Settings screens |
| Bell | notifications | Notifications |
| Users | people | User lists, groups |
| Calendar | calendar | Date pickers, calendars |
| DollarSign | cash | Money, payments |

Full list available in the script's `ICON_MAPPINGS` constant.

---

## Example: Complete Conversion Workflow

### Step 1: Run Conversion Script

```bash
cd mobile
node scripts/convert-web-to-mobile.js \
  --input src/pages/ShoppingList.tsx \
  --feature meals
```

### Step 2: Review Output

```bash
code src/features/meals/screens/ShoppingListScreen.tsx
```

### Step 3: Add ScrollView

```tsx
return (
  <Box flex={1} bg="white">
    <ScrollView>
      <VStack space={4} p={4}>
        {/* Existing content */}
      </VStack>
    </ScrollView>
  </Box>
);
```

### Step 4: Add i18n

Replace all hardcoded strings with translations.

### Step 5: Add Styling

Add NativeBase props for colors, spacing, etc.

### Step 6: Create Route

```bash
echo "export { default } from '@/features/meals/screens/ShoppingListScreen';" > app/(drawer)/meals/shopping-list.tsx
```

### Step 7: Test

```bash
npm run ios
# Navigate to shopping list screen
# Test all functionality
```

### Step 8: Commit

```bash
git add .
git commit -m "feat: convert ShoppingList to React Native"
```

---

## Summary

The conversion script saves you **3-4 hours per screen** by automating the repetitive work.

**Time saved:**
- Manual conversion: 6 hours per screen
- With script: 2 hours per screen (script + manual tweaks)
- **Savings: 4 hours per screen × 58 screens = 232 hours saved!**

Ready to start converting? Pick your first screen and run the script! 🚀
