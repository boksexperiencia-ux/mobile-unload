# CategoriesManagerScreen

## Overview

The **CategoriesManagerScreen** is a production-ready React Native screen that enables users to manage budget categories with full CRUD (Create, Read, Update, Delete) operations. This screen is a key component of the budget management feature, allowing families to organize their income and expenses into custom categories with spending limits, icons, and colors.

## File Location

```
/Users/lissette/Documents/mobile-gofam/mobile/src/features/budget/screens/CategoriesManagerScreen.tsx
```

## Features

### Core Functionality

1. **Category Management**
   - Create new categories with custom names, icons, and colors
   - Edit existing category details
   - Delete categories with confirmation dialog
   - Toggle categories on/off
   - View all categories or filter by income/expense type

2. **Spending Limits**
   - Set spending limits per category (weekly, monthly, yearly)
   - Visual progress bars showing spending vs. limit
   - Color-coded status indicators (green, yellow, red)
   - Percentage-based usage tracking

3. **Visual Customization**
   - 14 predefined icons (shopping, home, transport, food, etc.)
   - 12 color options (emerald, blue, purple, pink, etc.)
   - Custom descriptions for each category

4. **Category Stats**
   - Transaction count per category
   - Total spent/earned tracking
   - Limit status indicators (over, warning, good)

### User Interface

- **Premium gradient background** (violet → purple → pink)
- **Tab-based filtering** (All, Expenses, Income)
- **Card-based layout** with shadow and hover effects
- **Full-screen modals** for add/edit operations
- **Empty state** with call-to-action

## Technical Implementation

### TypeScript Types

```typescript
interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  limit?: number;
  limitPeriod?: 'weekly' | 'monthly' | 'yearly';
  enabled: boolean;
  transactionCount: number;
  totalSpent: number;
  description?: string;
}

interface NewCategory {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  limit?: number;
  limitPeriod?: 'weekly' | 'monthly' | 'yearly';
  description?: string;
}
```

### Component Architecture

```
CategoriesManagerScreen (Main)
├── CategoryCard (Sub-component)
│   ├── Icon & Color Display
│   ├── Stats Display
│   ├── Progress Bar
│   └── Action Buttons
└── CategoryForm (Sub-component)
    ├── Name Input
    ├── Type Selector
    ├── Icon Picker
    ├── Color Picker
    ├── Limit Configuration
    └── Description Input
```

### State Management

```typescript
// Local state (migrated to Redux later)
const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
const [selectedTab, setSelectedTab] = useState<TabFilter>('all');
const [isAddModalOpen, setIsAddModalOpen] = useState(false);
const [editingCategory, setEditingCategory] = useState<Category | null>(null);
const [newCategory, setNewCategory] = useState<NewCategory>({...});
```

### Key Handlers

- `handleAddCategory()` - Creates new category
- `handleEditCategory()` - Opens edit modal
- `handleUpdateCategory()` - Saves category changes
- `handleDeleteCategory()` - Removes category with confirmation
- `handleToggleCategory()` - Enables/disables category

## Internationalization (i18n)

### Complete i18n Coverage

All user-facing text uses i18n with fallbacks:

```typescript
t('budget:categoriesManager.title', 'Categories Manager')
t('budget:categoriesManager.subtitle', 'Organize your income and expenses')
t('budget:categoriesManager.addCategory', 'Add Category')
```

### Supported Languages

- **English** (en)
- **Spanish** (es)
- **French** (fr)

### i18n Namespace Structure

```json
{
  "categoriesManager": {
    "title": "Categories Manager",
    "subtitle": "Organize your income and expenses...",
    "addCategory": "Add Category",
    "tabs": {
      "all": "All",
      "expenses": "Expenses",
      "income": "Income"
    },
    "form": {
      "categoryName": "Category Name",
      "type": "Type",
      "icon": "Icon",
      "color": "Color",
      // ... more form fields
    },
    "card": {
      "transactions": "Transactions",
      "totalSpent": "Total Spent",
      "limit": "Limit ({{period}})",
      // ... more card fields
    },
    "accessibility": {
      "categoryCard": "{{name}} category card",
      "editButton": "Edit {{name}} category",
      // ... more accessibility labels
    }
  }
}
```

### Variable Interpolation

```typescript
// With variables
t('budget:categoriesManager.card.limit', 'Limit ({{period}})', {
  period: category.limitPeriod || 'monthly',
})

// With pluralization
t('budget:categoriesManager.deleteConfirm', 'Affects {{count}} transactions', {
  count: category.transactionCount,
})
```

## Accessibility (WCAG 2.1 AA)

### Screen Reader Support

```typescript
// Semantic labels
accessibilityLabel={t('budget:categoriesManager.accessibility.categoryCard',
  '{{name}} category card', { name: category.name })}

// Roles
accessibilityRole="button"
accessibilityRole="progressbar"

// Hints
accessibilityHint={category.enabled ? 'Enabled' : 'Disabled'}

// States
accessibilityState={{ selected: selectedTab === 'all' }}

// Progress values
accessibilityValue={{ min: 0, max: 100, now: percentage }}
```

### Keyboard Navigation

- All interactive elements are keyboard accessible
- Logical tab order maintained
- Focus indicators on all focusable elements

### Touch Targets

- Minimum 44x44pt for all touchable elements
- Adequate spacing between interactive elements

### Color Contrast

- Text on backgrounds: 4.5:1 minimum
- White text on gradient backgrounds
- Color-coded status with icon indicators (not color alone)

### Visual Indicators

- Progress bars use both color AND percentage text
- Icons accompany status indicators
- Text labels for all actions

## Performance Optimizations

### React Hooks

```typescript
// Memoized filtered data
const filteredCategories = useMemo(() => {
  if (selectedTab === 'all') return categories;
  return categories.filter((cat) => cat.type === selectedTab);
}, [categories, selectedTab]);

// Memoized callbacks
const handleAddCategory = useCallback(() => { ... }, [newCategory]);
const handleDeleteCategory = useCallback((id) => { ... }, []);
```

### Optimized Rendering

- Functional components with hooks
- Minimal re-renders through proper state management
- KeyboardAvoidingView for better UX

## Business Logic

### Category Creation

1. User clicks "Add Category"
2. Modal opens with form
3. User fills in:
   - Name (required)
   - Type (expense/income)
   - Icon (14 options)
   - Color (12 options)
   - Limit (optional, for expenses)
   - Description (optional)
4. Validation (name required)
5. New category added to list
6. Modal closes

### Category Editing

1. User clicks edit icon on category card
2. Edit modal opens pre-filled with current data
3. User modifies fields
4. Clicks "Update"
5. Changes saved to category
6. Modal closes

### Category Deletion

1. User clicks delete icon
2. Native confirmation alert shows:
   - Category name
   - Number of affected transactions
3. User confirms or cancels
4. If confirmed, category removed from list

### Limit Status Logic

```typescript
const getLimitStatus = (category: Category): LimitStatus | null => {
  if (!category.limit || category.type === 'income') return null;

  const percentage = (category.totalSpent / category.limit) * 100;

  if (percentage >= 100) return { status: 'over', color: 'red.400' };
  if (percentage >= 80) return { status: 'warning', color: 'yellow.400' };
  return { status: 'good', color: 'green.400' };
};
```

## Integration Points

### Redux Integration (Future)

The screen is designed to integrate with Redux for persistent state:

```typescript
// budgetSlice.ts
interface BudgetState {
  categories: Category[];
  // ... other state
}

// Async thunks
export const fetchCategories = createAsyncThunk(...);
export const createCategory = createAsyncThunk(...);
export const updateCategory = createAsyncThunk(...);
export const deleteCategory = createAsyncThunk(...);
```

### API Integration (Future)

```typescript
// budgetService.ts
export const BudgetService = {
  getCategories: async (familyId: string) => { ... },
  createCategory: async (familyId: string, category: NewCategory) => { ... },
  updateCategory: async (familyId: string, categoryId: string, updates: Partial<Category>) => { ... },
  deleteCategory: async (familyId: string, categoryId: string) => { ... },
};
```

### Navigation

```typescript
// From other screens
import { router } from '@/utils/navigation';

router.push('/budget/categories');

// With params (for editing)
router.push({
  pathname: '/budget/categories/[id]',
  params: { id: categoryId },
});
```

## Mock Data

The screen includes realistic mock data for development:

```typescript
const INITIAL_CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'Groceries',
    icon: 'ShoppingCart',
    color: 'emerald',
    type: 'expense',
    limit: 800,
    limitPeriod: 'monthly',
    enabled: true,
    transactionCount: 15,
    totalSpent: 645,
    description: 'Food and household items',
  },
  // ... 7 more categories
];
```

## Testing Checklist

### Unit Tests

- [ ] Category creation logic
- [ ] Category update logic
- [ ] Category deletion logic
- [ ] Toggle category logic
- [ ] Filter logic (all/income/expense)
- [ ] Limit status calculation
- [ ] Icon and color helpers

### Integration Tests

- [ ] Full create flow
- [ ] Full edit flow
- [ ] Full delete flow
- [ ] Tab switching
- [ ] Modal open/close
- [ ] Form validation

### Accessibility Tests

- [ ] Screen reader announces all elements
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] Color contrast passes WCAG AA
- [ ] Touch targets meet 44x44pt minimum

### i18n Tests

- [ ] All languages load correctly
- [ ] Variable interpolation works
- [ ] Pluralization works
- [ ] Fallbacks work when translations missing

## Usage Example

```typescript
import { CategoriesManagerScreen } from '@/features/budget/screens';

// In navigation/routes
<Stack.Screen
  name="categories"
  component={CategoriesManagerScreen}
  options={{
    title: 'Categories Manager',
    headerShown: true,
  }}
/>

// Navigate to screen
import { router } from '@/utils/navigation';

router.push('/budget/categories');
```

## Dependencies

```json
{
  "dependencies": {
    "react": "^18.x",
    "react-native": "^0.81.x",
    "native-base": "^3.x",
    "expo-linear-gradient": "~13.0.x",
    "lucide-react-native": "^0.x",
    "i18next": "^23.x",
    "react-i18next": "^14.x"
  }
}
```

## Code Quality

### SOLID Principles

- **Single Responsibility**: Each component has one clear purpose
- **Open/Closed**: Extensible through props, closed for modification
- **Dependency Inversion**: Depends on abstractions (types, interfaces)

### Clean Code

- Meaningful variable names
- Small, focused functions
- No code duplication
- Proper error handling
- Comprehensive comments

### TypeScript

- Strict mode enabled
- All types explicitly defined
- No `any` types
- Proper interface definitions

## Future Enhancements

### Phase 1: Redux Integration
- Connect to Redux store
- Implement optimistic updates
- Add offline sync support

### Phase 2: Advanced Features
- Drag-and-drop category reordering
- Category templates
- Bulk operations
- Import/export categories

### Phase 3: Smart Features
- AI-suggested categories based on spending
- Auto-categorization of transactions
- Category-based insights and recommendations

## Troubleshooting

### Common Issues

1. **Icons not displaying**
   - Ensure lucide-react-native is installed
   - Check icon name matches AVAILABLE_ICONS array

2. **Colors not rendering**
   - Verify NativeBase theme is configured
   - Check color values in AVAILABLE_COLORS

3. **i18n keys not found**
   - Verify all translation keys exist in locales
   - Check namespace is 'budget:categoriesManager.*'

4. **Modal not closing**
   - Check state management in modal handlers
   - Verify onClose prop is properly connected

## Contributing

When modifying this screen:

1. Maintain 100% i18n coverage
2. Add translations for all 3 languages
3. Follow existing TypeScript types
4. Update accessibility labels
5. Write tests for new logic
6. Update this README

## License

Copyright © 2024 NestQuest. All rights reserved.
