# Web to React Native Migration Plan

## Overview

This document outlines the comprehensive migration strategy for converting 122 web pages from `src/pages` to React Native screens in the feature-based architecture.

## Analysis Summary

### Current Web Tech Stack
- **UI Library**: shadcn/ui (React web components)
- **Icons**: lucide-react
- **Routing**: React Router (useNavigate, Link)
- **Styling**: Tailwind CSS utility classes
- **Theming**: Custom ThemeContext
- **State**: Local useState (no Redux yet)
- **Types**: Centralized in @/types

### Target Mobile Tech Stack
- **UI Library**: NativeBase (React Native components)
- **Icons**: lucide-react-native / Ionicons / Native icons
- **Routing**: Expo Router (file-based)
- **Styling**: NativeBase props + sx prop
- **Theming**: NativeBase theme + ThemeProvider
- **State**: Redux Toolkit with slices
- **i18n**: i18next with react-i18next
- **Types**: TypeScript with feature-based types

---

## Migration Strategy

### Phase 1: Component Mapping

#### shadcn/ui → NativeBase Mapping

| Web (shadcn/ui) | React Native (NativeBase) | Notes |
|----------------|---------------------------|-------|
| `<Card>` | `<Box>` with `bg`, `borderRadius`, `shadow` | Use `bg="white"`, `rounded="lg"`, `shadow="2"` |
| `<CardHeader>` | `<Box>` with `p={4}`, `borderBottomWidth={1}` | |
| `<CardTitle>` | `<Heading size="md">` | |
| `<CardContent>` | `<Box p={4}>` | |
| `<Button>` | `<Button>` | Direct mapping, props differ |
| `<Input>` | `<Input>` | Direct mapping |
| `<Label>` | `<FormControl.Label>` | Wrap in `<FormControl>` |
| `<Select>` | `<Select>` | NativeBase has similar API |
| `<Switch>` | `<Switch>` | Direct mapping |
| `<Textarea>` | `<TextArea>` | Direct mapping |
| `<Badge>` | `<Badge>` | Direct mapping |
| `<Avatar>` | `<Avatar>` | Direct mapping |
| `<Progress>` | `<Progress>` | Direct mapping |
| `<Dialog>` | `<Modal>` or `<ActionSheet>` | Use Modal for dialogs |
| `<AlertDialog>` | `<AlertDialog>` | NativeBase has this |
| `<Tabs>` | Custom tab component or react-native-tab-view | |
| `<Separator>` | `<Divider>` | |
| `<RadioGroup>` | `<Radio.Group>` | |

#### Tailwind CSS → NativeBase Props

| Tailwind | NativeBase | Example |
|----------|-----------|---------|
| `className="p-4"` | `p={4}` | Padding |
| `className="mt-2"` | `mt={2}` | Margin top |
| `className="flex"` | `flex={1}` or `<Flex>` | |
| `className="flex-col"` | `<VStack>` | Vertical stack |
| `className="flex-row"` | `<HStack>` | Horizontal stack |
| `className="gap-4"` | `space={4}` | |
| `className="bg-blue-500"` | `bg="blue.500"` | |
| `className="text-white"` | `color="white"` | |
| `className="font-bold"` | `fontWeight="bold"` | |
| `className="text-2xl"` | `fontSize="2xl"` | |
| `className="rounded-lg"` | `rounded="lg"` | |
| `className="shadow-md"` | `shadow="2"` | |
| `className="border-2"` | `borderWidth={2}` | |
| `className="w-full"` | `width="full"` | |

#### Icons Migration

```typescript
// Web
import { ArrowLeft, Save, Users } from 'lucide-react';

// React Native - Option 1: lucide-react-native
import { ArrowLeft, Save, Users } from 'lucide-react-native';

// React Native - Option 2: Ionicons (recommended for mobile)
import { Ionicons } from '@expo/vector-icons';
<Ionicons name="arrow-back" size={24} color="white" />
```

**Recommended**: Use Ionicons for core UI icons, custom icons for brand-specific.

---

### Phase 2: Navigation Migration

#### React Router → Expo Router

```typescript
// WEB: React Router
import { useNavigate, Link } from 'react-router-dom';

const navigate = useNavigate();
navigate('/budget/goals');

<Link to="/settings">Settings</Link>
<button onClick={() => window.history.back()}>Back</button>

// MOBILE: Expo Router
import { router, Link } from 'expo-router';
// Or use the navigation utility
import { router } from '@/utils/navigation';

router.push('/budget/goals');

<Link href="/settings">Settings</Link>
<Button onPress={() => router.back()}>Back</Button>
```

#### Dynamic Routes

```typescript
// WEB
navigate(`/goal/${goalId}`);

// MOBILE (Expo Router)
router.push({ pathname: '/budget/[id]', params: { id: goalId } });
// Or
router.push(`/budget/${goalId}`);
```

---

### Phase 3: State Management Migration

#### Convert to Redux Toolkit

```typescript
// WEB: Local useState
const [budgetData, setBudgetData] = useState<BudgetData>({
  name: '',
  amount: 0,
  // ...
});

// MOBILE: Redux Toolkit
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectBudgetData,
  updateBudgetData
} from '@/features/budget/store/budgetSlice';

const dispatch = useAppDispatch();
const budgetData = useAppSelector(selectBudgetData);

dispatch(updateBudgetData({ name: 'Groceries', amount: 500 }));
```

#### Redux Slice Pattern

```typescript
// src/features/budget/store/budgetSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface BudgetState {
  budgetData: BudgetData | null;
  budgets: Budget[];
  loading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  budgetData: null,
  budgets: [],
  loading: false,
  error: null,
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    updateBudgetData: (state, action: PayloadAction<Partial<BudgetData>>) => {
      state.budgetData = { ...state.budgetData, ...action.payload };
    },
    // ... more reducers
  },
});

export const { updateBudgetData } = budgetSlice.actions;
export const selectBudgetData = (state: RootState) => state.budget.budgetData;
export default budgetSlice.reducer;
```

---

### Phase 4: i18n Integration

#### Add Translations

```typescript
// WEB: Hardcoded strings
<h1>Create Budget</h1>
<p>Set up your family budget with magical controls</p>
<Button>Save Budget</Button>

// MOBILE: i18n
import { useI18n } from '@/i18n/hooks';

const { t } = useI18n();

<Heading>{t('budget:create.title', 'Create Budget')}</Heading>
<Text>{t('budget:create.subtitle', 'Set up your family budget')}</Text>
<Button>{t('common:buttons.save', 'Save')}</Button>
```

#### Translation Files

```json
// src/i18n/locales/en/budget.json
{
  "create": {
    "title": "Create Budget",
    "subtitle": "Set up your family budget with magical controls",
    "budgetDetails": "Budget Details",
    "budgetName": "Budget Name",
    "amount": "Amount",
    "period": "Period",
    "category": "Category"
  },
  "quickAmounts": {
    "title": "Quick Amounts"
  }
}
```

---

### Phase 5: Layout & Styling Migration

#### Web Gradients → React Native

```typescript
// WEB: Tailwind gradient
<div className="bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600">

// MOBILE: NativeBase linearGradient
import { Box } from 'native-base';
import { LinearGradient } from 'expo-linear-gradient';

<Box
  as={LinearGradient}
  colors={['violet.600', 'purple.600', 'pink.600']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
>
```

#### Responsive Layouts

```typescript
// WEB: Tailwind responsive
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

// MOBILE: NativeBase responsive or manual
<VStack space={6} w="full">
  {/* Mobile: Stack vertically */}
  <Box>...</Box>
  <Box>...</Box>
</VStack>

// OR with responsive values
<HStack
  space={6}
  flexDirection={{ base: 'column', lg: 'row' }}
>
```

---

## Screen-by-Screen Migration Map

### Budget Feature (16 screens)

#### 1. AddEditBudget.tsx → AddEditBudgetScreen.tsx

**Location**: `src/features/budget/screens/AddEditBudgetScreen.tsx`

**Key Changes**:
- Convert Card → Box with NativeBase styling
- Convert Select → NativeBase Select
- Convert Dialog → Modal
- Add Redux for budget state
- Add i18n for all strings
- Use expo-router navigation
- Convert Tailwind gradients to LinearGradient

**Redux Slice**: `budgetSlice.ts` (add budget CRUD operations)

**i18n Namespace**: `budget.json`

**Routes**:
- Create route: `app/(drawer)/budget/add-edit.tsx`
- Or modal: `app/(modals)/budget-add-edit.tsx`

---

#### 2. AddEditSubscription.tsx → AddEditSubscriptionScreen.tsx

**Location**: `src/features/budget/screens/AddEditSubscriptionScreen.tsx`

**Key Changes**:
- Similar to AddEditBudget
- Add subscription-specific Redux state
- Date picker: use `@react-native-community/datetimepicker`
- Category icons migration

---

#### 3. BudgetSettings.tsx → BudgetSettingsScreen.tsx

**Location**: `src/features/budget/screens/BudgetSettingsScreen.tsx`

**Key Changes**:
- Convert Switch components
- Use AsyncStorage for local settings
- Integrate with Redux settings slice

---

### Arcade Feature (4 screens)

#### 1. ClawQuest.tsx → ClawQuestScreen.tsx

**Location**: `src/features/arcade/screens/ClawQuestScreen.tsx`

**Key Changes**:
- **CRITICAL**: Game mechanics need react-native-reanimated
- Convert CSS animations → Animated or Reanimated
- Keyboard controls → TouchableOpacity buttons (mobile-first)
- Canvas/game area → use react-native-svg or custom View
- Add haptic feedback: `expo-haptics`
- Redux for game state and rewards

**Dependencies**:
- `react-native-reanimated`
- `react-native-gesture-handler`
- `expo-haptics`
- `react-native-svg`

---

### Settings Subdirectory (11 screens)

#### Settings/GoogleCalendarIntegration.tsx → GoogleCalendarIntegrationScreen.tsx

**Location**: `src/features/sync/screens/GoogleCalendarIntegrationScreen.tsx`

**Key Changes**:
- OAuth flow: use `expo-auth-session`
- Calendar permissions: `expo-calendar`
- Deep linking for callback
- Redux for sync state

---

## Component Conversion Template

### Basic Screen Template

```typescript
import React, { useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  FormControl,
  Select,
  useTheme
} from 'native-base';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { useAppDispatch, useAppSelector } from '@/store';
import { Ionicons } from '@expo/vector-icons';

/**
 * [ScreenName]
 * Migrated from src/pages/[PageName].tsx
 * [Description]
 */
export default function [ScreenName]() {
  const { t } = useI18n();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  // Redux selectors
  const data = useAppSelector(selectData);

  // Local state (if needed)
  const [localState, setLocalState] = React.useState();

  useEffect(() => {
    // Initialize
  }, []);

  const handleSave = () => {
    // Dispatch Redux action
    dispatch(saveAction(data));
    router.back();
  };

  return (
    <Box
      flex={1}
      as={LinearGradient}
      colors={['violet.600', 'purple.600', 'pink.600']}
      p={4}
    >
      {/* Header */}
      <HStack alignItems="center" justifyContent="space-between" mb={6}>
        <HStack space={4} alignItems="center">
          <Button
            variant="outline"
            onPress={() => router.back()}
            leftIcon={<Ionicons name="arrow-back" size={20} color="white" />}
          >
            {t('common:buttons.back', 'Back')}
          </Button>
          <Heading color="white" size="xl">
            {t('budget:create.title', 'Create Budget')}
          </Heading>
        </HStack>

        <Button
          onPress={handleSave}
          leftIcon={<Ionicons name="save" size={20} color="white" />}
        >
          {t('common:buttons.save', 'Save')}
        </Button>
      </HStack>

      {/* Content */}
      <VStack space={6}>
        {/* Form fields */}
        <FormControl>
          <FormControl.Label>
            {t('budget:create.budgetName', 'Budget Name')}
          </FormControl.Label>
          <Input
            placeholder={t('budget:create.namePlaceholder', 'e.g., Family Groceries')}
          />
        </FormControl>
      </VStack>
    </Box>
  );
}
```

---

## Migration Checklist per Screen

- [ ] Create screen file in appropriate feature folder
- [ ] Convert all UI components (shadcn → NativeBase)
- [ ] Convert all icons (lucide-react → Ionicons or lucide-react-native)
- [ ] Replace all hardcoded strings with i18n
- [ ] Add i18n translations (en, es, fr)
- [ ] Convert navigation (React Router → Expo Router)
- [ ] Convert state management (useState → Redux if shared)
- [ ] Convert styling (Tailwind → NativeBase props)
- [ ] Add TypeScript types to feature types folder
- [ ] Handle mobile-specific patterns (ScrollView, KeyboardAvoidingView)
- [ ] Add route in `app/(drawer)/` or `app/(modals)/`
- [ ] Update feature index.ts to export screen
- [ ] Write unit tests
- [ ] Test on iOS and Android
- [ ] Document any API endpoints needed

---

## Critical Mobile-Specific Considerations

### 1. ScrollView Wrapper

Always wrap content in ScrollView for long pages:

```typescript
import { ScrollView } from 'react-native';

<ScrollView>
  <VStack space={6} p={4}>
    {/* Content */}
  </VStack>
</ScrollView>
```

### 2. KeyboardAvoidingView

For forms with inputs:

```typescript
import { KeyboardAvoidingView, Platform } from 'react-native';

<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  flex={1}
>
  {/* Form content */}
</KeyboardAvoidingView>
```

### 3. Safe Area

Use SafeAreaView for notched devices:

```typescript
import { SafeAreaView } from 'react-native-safe-area-context';

<SafeAreaView edges={['top']} style={{ flex: 1 }}>
  {/* Content */}
</SafeAreaView>
```

### 4. Touchable Components

Replace web `onClick` with mobile `onPress`:

```typescript
// Web
<div onClick={handleClick}>Click me</div>

// Mobile
<TouchableOpacity onPress={handleClick}>
  <Text>Click me</Text>
</TouchableOpacity>

// Or use Button
<Button onPress={handleClick}>Click me</Button>
```

### 5. Modals

Use React Native Modal API:

```typescript
import { Modal as RNModal } from 'react-native';
import { Modal } from 'native-base';

<Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
  <Modal.Content>
    <Modal.CloseButton />
    <Modal.Header>Title</Modal.Header>
    <Modal.Body>
      {/* Content */}
    </Modal.Body>
  </Modal.Content>
</Modal>
```

---

## Dependency Installation

### Required Packages

```bash
# Core dependencies (already in mobile/)
npm install native-base
npm install expo-linear-gradient
npm install @expo/vector-icons

# Navigation (already installed)
npm install expo-router

# Animations (for games)
npm install react-native-reanimated
npm install react-native-gesture-handler

# Device features
npm install expo-haptics
npm install expo-auth-session
npm install expo-calendar
npm install @react-native-community/datetimepicker

# Icons (optional, choose one)
npm install lucide-react-native
# Or use @expo/vector-icons (already included)
```

---

## Prioritized Migration Order

### Phase 1: Core Budget Screens (Week 1-2)
1. AddEditBudget
2. BudgetSettings
3. Summary
4. BudgetOverview
5. BudgetTransactions

### Phase 2: Subscription/Monetization (Week 3)
6. PlansAndPricing
7. Checkout
8. ManageSubscription
9. PaymentMethods
10. BillingHistory

### Phase 3: Lists & Shopping (Week 4)
11. ShoppingList
12. GroceryList
13. Pantry
14. RecipeDetail
15. RecipeFavorites

### Phase 4: Activities & Family (Week 5)
16. FamilyTimeline
17. Birthdays
18. Traditions
19. Activities
20. TravelPlanner

### Phase 5: Arcade Games (Week 6)
21. ClawQuest
22. FamilyFortune
23. QuestDice
24. SpinAndBuild

### Phase 6: Helper & Tasks (Week 7)
25. HelperDashboard
26. CreateHelperTask
27. TasksWithHelpers
28. Routines

### Phase 7: Settings & Integration (Week 8)
29. GoogleCalendarIntegration
30. BackupExport
31. ImportExport
32. OfflineSync

### Phase 8: Remaining Screens (Week 9-10)
33-122. All other screens based on priority

---

## Automated Migration Script

Consider creating a migration script to automate repetitive conversions:

```bash
node scripts/migrate-web-to-mobile.js --input src/pages/ShoppingList.tsx --output src/features/meals/screens/ShoppingListScreen.tsx --feature meals
```

The script could:
- Convert basic component mappings
- Add i18n placeholders
- Generate Redux boilerplate
- Create test files
- Update routing

---

## Testing Strategy

### Unit Tests
```typescript
// src/features/budget/screens/__tests__/AddEditBudgetScreen.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import AddEditBudgetScreen from '../AddEditBudgetScreen';

describe('AddEditBudgetScreen', () => {
  it('renders correctly', () => {
    const { getByText } = render(
      <Provider store={mockStore}>
        <AddEditBudgetScreen />
      </Provider>
    );

    expect(getByText('Create Budget')).toBeTruthy();
  });
});
```

### E2E Tests (Detox)
```typescript
describe('Budget Flow', () => {
  it('should create a new budget', async () => {
    await element(by.text('Create Budget')).tap();
    await element(by.id('budget-name-input')).typeText('Groceries');
    await element(by.text('Save')).tap();
    await expect(element(by.text('Budget created'))).toBeVisible();
  });
});
```

---

## Next Steps

1. **Review and approve** this migration plan
2. **Set up migration script** (optional but recommended)
3. **Create feature Redux slices** for new features
4. **Add i18n keys** for all screens
5. **Start Phase 1 migration** with high-priority budget screens
6. **Iterate and refine** the conversion template based on learnings

---

## Migration Metrics

Track progress:
- [ ] 122 total screens
- [ ] 0 migrated (0%)
- [ ] 16 budget screens (13%)
- [ ] 4 arcade screens (3%)
- [ ] 11 settings screens (9%)
- [ ] 91 other screens (75%)

**Target**: 10-15 screens per week
**Timeline**: 8-12 weeks for complete migration

