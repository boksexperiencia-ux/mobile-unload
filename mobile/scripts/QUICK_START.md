# Quick Start - Convert Your First Screen in 5 Minutes

## TL;DR

```bash
cd mobile
node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals
```

Then manually:
1. Add ScrollView wrapper
2. Add i18n translations
3. Add NativeBase styling
4. Test

---

## Step-by-Step First Conversion

### 1. Pick a Simple Screen (Recommended: ShoppingList)

```bash
cd mobile
node scripts/convert-web-to-mobile.js \
  --input src/pages/ShoppingList.tsx \
  --feature meals
```

**Output:**
```
✅ Written to: src/features/meals/screens/ShoppingListScreen.tsx
```

### 2. Open the File

```bash
code src/features/meals/screens/ShoppingListScreen.tsx
```

### 3. Add ScrollView (2 minutes)

Find the `return (` statement and wrap content:

```tsx
export default function ShoppingListScreen() {
  const { t } = useI18n();
  // ... all your existing state and logic ...

  return (
    <Box flex={1} bg="white">
      <ScrollView>
        <VStack space={6} p={4}>
          {/* ALL YOUR EXISTING CONTENT GOES HERE */}
        </VStack>
      </ScrollView>
    </Box>
  );
}
```

### 4. Replace Hardcoded Strings (10 minutes)

Find and replace:

```tsx
// Find: "Shopping List"
// Replace with: {t('meals:shopping.title', 'Shopping List')}

// Find: "Add Item"
// Replace with: {t('common:buttons.addItem', 'Add Item')}

// Find: "Total Items"
// Replace with: {t('meals:shopping.totalItems', 'Total Items')}
```

### 5. Add Basic Styling (5 minutes)

Add NativeBase props:

```tsx
// Before
<Box>

// After
<Box bg="white" p={4} rounded="lg" shadow="2">

// Before
<Text>

// After
<Text fontSize="md" color="gray.700">
```

### 6. Create Route (1 minute)

```bash
mkdir -p app/(drawer)/meals
cat > app/(drawer)/meals/shopping-list.tsx << 'EOF'
export { default } from '@/features/meals/screens/ShoppingListScreen';
EOF
```

### 7. Test (5 minutes)

```bash
npm start
# Press 'i' for iOS or 'a' for Android
# Navigate to Meals → Shopping List
# Test all functionality
```

### 8. Commit

```bash
git add .
git commit -m "feat: convert ShoppingList to React Native"
```

---

## Common Commands

### Basic Conversion
```bash
node scripts/convert-web-to-mobile.js --input src/pages/[Page].tsx --feature [feature]
```

### With Custom Output
```bash
node scripts/convert-web-to-mobile.js -i src/pages/[Page].tsx -f [feature] -o [FileName]Screen.tsx
```

### Overwrite Existing
```bash
node scripts/convert-web-to-mobile.js -i src/pages/[Page].tsx -f [feature] --force
```

---

## Week 1 Conversion Plan

Day 1:
```bash
node scripts/convert-web-to-mobile.js -i src/pages/AddEditBudget.tsx -f budget
```

Day 2:
```bash
node scripts/convert-web-to-mobile.js -i src/pages/BudgetSettings.tsx -f budget
```

Day 3:
```bash
node scripts/convert-web-to-mobile.js -i src/pages/Summary.tsx -f budget
```

Day 4:
```bash
node scripts/convert-web-to-mobile.js -i src/pages/AlertsCenter.tsx -f budget
```

Day 5:
```bash
node scripts/convert-web-to-mobile.js -i src/pages/ReportsCharts.tsx -f budget
```

---

## Checklist Template

For each screen:

**Conversion:**
- [ ] Run conversion script
- [ ] File created successfully
- [ ] No errors in output

**Manual Steps:**
- [ ] Add ScrollView wrapper
- [ ] Add KeyboardAvoidingView (if form)
- [ ] Replace all hardcoded strings with t()
- [ ] Add NativeBase styling props
- [ ] Create route in app/

**Testing:**
- [ ] Screen renders without errors
- [ ] All buttons work
- [ ] Forms submit correctly
- [ ] Navigation works
- [ ] Scrolling works
- [ ] Works on iOS
- [ ] Works on Android

**Finish:**
- [ ] Git commit
- [ ] Mark as done in MIGRATION_EXECUTION_PLAN.md

---

## Time Estimate

Per screen:
- Script run: 10 seconds
- Add wrappers: 2 minutes
- Add i18n: 10 minutes
- Add styling: 5 minutes
- Create route: 1 minute
- Test: 5 minutes
- **Total: ~25 minutes for simple screens**

Complex screens (forms, charts): 1-2 hours

---

## Need Help?

1. Check [CONVERSION_SCRIPT_GUIDE.md](./CONVERSION_SCRIPT_GUIDE.md) for details
2. Check [UI_COMPONENT_MAPPING_GUIDE.md](../UI_COMPONENT_MAPPING_GUIDE.md) for component conversions
3. Check [WEB_TO_MOBILE_MIGRATION_PLAN.md](../WEB_TO_MOBILE_MIGRATION_PLAN.md) for strategy

---

Ready? Start with ShoppingList - it's the easiest! 🚀
