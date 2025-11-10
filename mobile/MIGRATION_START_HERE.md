# Web to React Native Migration - START HERE 🚀

Welcome to the comprehensive migration guide for converting 122 web pages from `src/pages` to React Native screens.

---

## 📚 Documentation Overview

This migration is documented across multiple files:

### 1. **[WEB_TO_MOBILE_MIGRATION_PLAN.md](./WEB_TO_MOBILE_MIGRATION_PLAN.md)**
   - **Purpose:** Overall migration strategy and methodology
   - **Contains:**
     - Tech stack comparison (web vs mobile)
     - Component mapping strategy
     - Navigation migration patterns
     - State management conversion (useState → Redux Toolkit)
     - i18n integration
     - Mobile-specific considerations
     - Migration checklist template
     - Testing strategy
   - **Read first:** Yes, start here to understand the approach

### 2. **[UI_COMPONENT_MAPPING_GUIDE.md](./UI_COMPONENT_MAPPING_GUIDE.md)**
   - **Purpose:** Exact code examples for component conversion
   - **Contains:**
     - shadcn/ui → NativeBase mappings
     - Tailwind CSS → NativeBase props
     - Icon library migration (lucide-react → Ionicons)
     - Complete code examples for every component type
     - Quick reference table
   - **Use when:** Converting UI code

### 3. **[COMPLETE_PAGE_MIGRATION_MAP.md](./COMPLETE_PAGE_MIGRATION_MAP.md)**
   - **Purpose:** Comprehensive mapping of all 122 pages
   - **Contains:**
     - Every page's source and destination
     - Feature organization
     - Priority levels (HIGH/MEDIUM/LOW)
     - Route mappings
     - Dependencies needed
     - Migration checklist per screen
   - **Use when:** Planning which screen to migrate next

### 4. **[MISSING_PAGES_ANALYSIS.md](./MISSING_PAGES_ANALYSIS.md)**
   - **Purpose:** Original analysis of missing pages
   - **Contains:**
     - Feature categorization
     - Decision matrix
     - Implementation phases
     - New features needed
   - **Use when:** Understanding the big picture

---

## 🎯 Quick Start Guide

### Step 1: Understand the Scope
- **Total pages to migrate:** 122
- **Existing features:** 15 (budget, meals, health, etc.)
- **New features needed:** 3-4 (activities, sync, home management)
- **Estimated timeline:** 10-12 weeks

### Step 2: Review the Documentation
1. Read [WEB_TO_MOBILE_MIGRATION_PLAN.md](./WEB_TO_MOBILE_MIGRATION_PLAN.md) to understand the strategy
2. Review [UI_COMPONENT_MAPPING_GUIDE.md](./UI_COMPONENT_MAPPING_GUIDE.md) for code examples
3. Check [COMPLETE_PAGE_MIGRATION_MAP.md](./COMPLETE_PAGE_MIGRATION_MAP.md) for your screen's location

### Step 3: Set Up Your Environment

```bash
cd mobile

# Install dependencies (if not already done)
npm install

# Required for migration
npm install react-native-reanimated react-native-gesture-handler
npm install expo-haptics expo-auth-session
npm install @react-native-community/datetimepicker

# Run the app
npm start
```

### Step 4: Choose a Screen to Migrate

**Recommended starting order:**

1. **Week 1: Budget Core (5 screens)**
   - AddEditBudget
   - BudgetSettings
   - Summary
   - BudgetOverview (update existing)
   - Transactions

2. **Week 2: Shopping & Lists (4 screens)**
   - ShoppingList
   - RecipeDetail
   - MealPlanner
   - Pantry

3. **Week 3: Monetization (4 screens)**
   - PlansAndPricing
   - Checkout
   - ManageSubscription
   - PaymentMethods

4. **Week 4: Chat & Communication (4 screens)**
   - ChatDashboard
   - ChannelDetail
   - ChatSettings
   - Inbox

---

## 📝 Migration Process

### For Each Screen:

#### 1. Create Feature Structure (if new feature)
```bash
# Example for new "activities" feature
mkdir -p src/features/activities/{screens,components,store,types,hooks,services}
touch src/features/activities/screens/index.ts
touch src/features/activities/store/activitiesSlice.ts
touch src/features/activities/types/index.ts
touch src/features/activities/index.ts
```

#### 2. Create Screen File
```bash
# Example: Migrating AddEditBudget.tsx
touch src/features/budget/screens/AddEditBudgetScreen.tsx
```

#### 3. Copy Template from Migration Plan

Use the screen template from [WEB_TO_MOBILE_MIGRATION_PLAN.md](./WEB_TO_MOBILE_MIGRATION_PLAN.md#basic-screen-template)

#### 4. Convert Components

Refer to [UI_COMPONENT_MAPPING_GUIDE.md](./UI_COMPONENT_MAPPING_GUIDE.md) for exact conversions:

```typescript
// WEB
<Card className="border-2 bg-white/10">
  <CardHeader>
    <CardTitle>Budget Details</CardTitle>
  </CardHeader>
  <CardContent>
    {/* content */}
  </CardContent>
</Card>

// MOBILE
<Box borderWidth={2} bg="white:alpha.10" rounded="lg">
  <Box p={4} borderBottomWidth={1}>
    <Heading size="md">Budget Details</Heading>
  </Box>
  <VStack space={4} p={4}>
    {/* content */}
  </VStack>
</Box>
```

#### 5. Add i18n

```typescript
// Add translations to src/i18n/locales/en/budget.json
{
  "create": {
    "title": "Create Budget",
    "subtitle": "Set up your family budget"
  }
}

// Use in component
const { t } = useI18n();
<Heading>{t('budget:create.title', 'Create Budget')}</Heading>
```

#### 6. Add Redux (if needed)

```typescript
// src/features/budget/store/budgetSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    updateBudgetData: (state, action) => {
      state.budgetData = { ...state.budgetData, ...action.payload };
    }
  }
});

// In component
import { useAppDispatch, useAppSelector } from '@/store';
const dispatch = useAppDispatch();
dispatch(updateBudgetData({ name: 'Groceries' }));
```

#### 7. Create Route

```bash
# Create route file
touch app/(drawer)/budget/add-edit.tsx
```

```typescript
// app/(drawer)/budget/add-edit.tsx
import AddEditBudgetScreen from '@/features/budget/screens/AddEditBudgetScreen';

export default AddEditBudgetScreen;
```

#### 8. Test

```bash
# Run tests
npm test src/features/budget/screens/__tests__/AddEditBudgetScreen.test.tsx

# Test on device
npm run ios
npm run android
```

---

## 🛠️ Common Conversion Patterns

### Pattern 1: Forms

**Web:**
```tsx
<Input
  value={name}
  onChange={(e) => setName(e.target.value)}
/>
```

**Mobile:**
```tsx
<Input
  value={name}
  onChangeText={setName}
/>
```

### Pattern 2: Navigation

**Web:**
```tsx
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/budget/goals');
```

**Mobile:**
```tsx
import { router } from '@/utils/navigation';
router.push('/budget/goals');
```

### Pattern 3: Modals

**Web:**
```tsx
<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>Content</DialogContent>
</Dialog>
```

**Mobile:**
```tsx
const [showModal, setShowModal] = useState(false);

<Button onPress={() => setShowModal(true)}>Open</Button>

<Modal isOpen={showModal} onClose={() => setShowModal(false)}>
  <Modal.Content>Content</Modal.Content>
</Modal>
```

### Pattern 4: Lists

**Web:**
```tsx
<div className="space-y-4">
  {items.map(item => (
    <Card key={item.id}>{item.name}</Card>
  ))}
</div>
```

**Mobile:**
```tsx
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <Box mb={4}>{item.name}</Box>
  )}
/>
```

---

## 🎨 Key Differences to Remember

| Aspect | Web | Mobile |
|--------|-----|--------|
| **Container** | `<div>` | `<Box>` or `<View>` |
| **Scrolling** | Automatic | Must wrap in `<ScrollView>` |
| **Click handler** | `onClick` | `onPress` |
| **Text input** | `onChange` | `onChangeText` |
| **Styling** | Tailwind classes | NativeBase props |
| **Images** | `<img src="">` | `<Image source={{ uri: '' }}>` |
| **Keyboard** | Handled by browser | Need `KeyboardAvoidingView` |
| **Safe areas** | Not needed | Use `SafeAreaView` |

---

## ✅ Migration Checklist

Use this checklist for each screen:

```markdown
### [Screen Name]

**Setup:**
- [ ] Create screen file in feature folder
- [ ] Create route in app/
- [ ] Add i18n namespace (if new)

**Conversion:**
- [ ] Convert all UI components (shadcn → NativeBase)
- [ ] Convert all icons (lucide-react → Ionicons)
- [ ] Replace hardcoded strings with i18n
- [ ] Add translations (en, es, fr)
- [ ] Convert navigation (useNavigate → router)
- [ ] Convert state (useState → Redux if shared)
- [ ] Convert styling (Tailwind → NativeBase props)

**Mobile-Specific:**
- [ ] Add ScrollView wrapper (if needed)
- [ ] Add KeyboardAvoidingView (for forms)
- [ ] Add SafeAreaView (if needed)
- [ ] Test touch targets (min 44x44 points)
- [ ] Test on small screens

**Testing:**
- [ ] Write unit tests
- [ ] Test on iOS simulator
- [ ] Test on Android emulator
- [ ] Test on real device (if possible)

**Documentation:**
- [ ] Update feature index.ts
- [ ] Add JSDoc comments
- [ ] Update COMPLETE_PAGE_MIGRATION_MAP.md status
```

---

## 🚨 Common Pitfalls

### 1. Forgetting ScrollView
```tsx
// ❌ BAD: Content might be cut off
<Box flex={1}>
  <VStack space={4}>
    {/* Long content */}
  </VStack>
</Box>

// ✅ GOOD: Content is scrollable
<ScrollView>
  <VStack space={4} p={4}>
    {/* Long content */}
  </VStack>
</ScrollView>
```

### 2. Not Using KeyboardAvoidingView
```tsx
// ❌ BAD: Keyboard covers inputs
<Box>
  <Input placeholder="Email" />
  <Input placeholder="Password" />
</Box>

// ✅ GOOD: Content moves above keyboard
<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  flex={1}
>
  <Input placeholder="Email" />
  <Input placeholder="Password" />
</KeyboardAvoidingView>
```

### 3. Hardcoded Strings
```tsx
// ❌ BAD
<Heading>Create Budget</Heading>

// ✅ GOOD
const { t } = useI18n();
<Heading>{t('budget:create.title', 'Create Budget')}</Heading>
```

### 4. Using onClick instead of onPress
```tsx
// ❌ BAD
<Button onClick={handleSave}>Save</Button>

// ✅ GOOD
<Button onPress={handleSave}>Save</Button>
```

---

## 📊 Track Your Progress

Update [COMPLETE_PAGE_MIGRATION_MAP.md](./COMPLETE_PAGE_MIGRATION_MAP.md) as you complete screens:

```markdown
| 1 | `AddEditBudget.tsx` | `screens/AddEditBudgetScreen.tsx` | ✅ DONE | Migrated on 2024-01-15 |
```

---

## 🆘 Getting Help

### Resources:
- **NativeBase Docs:** https://docs.nativebase.io/
- **Expo Router Docs:** https://docs.expo.dev/routing/introduction/
- **React Native Docs:** https://reactnative.dev/docs/getting-started
- **i18next Docs:** https://www.i18next.com/

### Questions:
- Check the migration docs first
- Review existing migrated screens for patterns
- Ask in team Slack/Discord
- Create GitHub issue for blockers

---

## 🎉 Let's Get Started!

Pick a HIGH priority screen from [COMPLETE_PAGE_MIGRATION_MAP.md](./COMPLETE_PAGE_MIGRATION_MAP.md) and start migrating!

**Recommended first screen:** `AddEditBudget.tsx` → `AddEditBudgetScreen.tsx`

This screen has:
- Complex form inputs ✅
- Multiple components ✅
- State management ✅
- Good learning opportunity ✅

Good luck! 🚀

