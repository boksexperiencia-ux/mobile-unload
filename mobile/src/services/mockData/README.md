# Mock Data System

## Overview

This mock data system provides realistic sample data for a family using the NestQuest mobile app for one month. It's designed to help with UI/UX review and development by populating screens with meaningful data instead of empty placeholders.

## What's Included

### Mock Family: **The Rodriguez Family**
- **Maria Rodriguez** (38) - Parent, Level 8, 1250 points
- **Carlos Rodriguez** (40) - Parent, Level 7, 980 points
- **Sofia Rodriguez** (12) - Child, Level 12, 2100 points
- **Diego Rodriguez** (9) - Child, Level 10, 1650 points
- **Isabella Rodriguez** (5) - Child, Level 5, 850 points

### Data Categories

1. **Budget Data** (60-80 transactions)
   - Income: Salaries, freelance work
   - Expenses: Groceries, utilities, dining, entertainment, transportation, healthcare, education, clothing
   - Categories with budgets and spending tracking
   - Realistic merchant names and amounts

2. **Calendar Data** (30-40 events)
   - Family events (game nights, movie nights)
   - School events (conferences, field trips)
   - Medical appointments
   - Sports activities (soccer, swimming)
   - Recurring weekly events

3. **Tasks & Missions**
   - Daily chores (cleaning, dishes, trash)
   - Homework assignments
   - Personal goals
   - Various statuses: pending, in progress, completed, verified

4. **Quests** (Long-term missions)
   - "Week of Cleanliness" - 500 points
   - "Reading Champion" - 800 points
   - "Homework Hero" - 600 points
   - "Family Helper" - 400 points

5. **Chat Messages**
   - Family Chat (all members)
   - Parents Only (private channel)
   - Kids Corner (children only)
   - Realistic conversations over the past week

6. **Meal Planning**
   - 5 detailed recipes with ingredients and instructions
   - Weekly meal plan
   - Grocery list with categories (12 items)

7. **Gamification**
   - 8 achievements (some unlocked, some in progress)
   - 8 rewards available for redemption
   - Points history (50+ transactions)

8. **Health Data**
   - Medications with dosages and schedules
   - Upcoming medical appointments

9. **Analytics**
   - Performance metrics
   - Feature usage statistics
   - User feedback analytics
   - A/B testing data

10. **Notifications**
    - Recent app notifications (tasks, budget alerts, achievements)

11. **Goals & Renewals**
    - Savings goals (vacation, emergency fund)
    - Subscription renewals (Netflix, insurance, gym)

## Usage

### Basic Usage

```typescript
import { useMockData } from '@/hooks/useMockData';

function MyScreen() {
  const mockData = useMockData();

  // Access specific data
  const { budget, calendar, tasks } = mockData;

  return (
    // Use the data in your UI
  );
}
```

### Category-Specific Hooks

```typescript
import {
  useMockBudget,
  useMockCalendar,
  useMockTasks,
  useMockChat,
  useMockMeals,
  useMockAchievements,
  useMockFamily,
  useMockAnalytics,
} from '@/hooks/useMockData';

function BudgetScreen() {
  const budgetData = useMockBudget();

  // budgetData contains:
  // - categories: array of budget categories
  // - transactions: array of income/expense transactions
  // - spendingByCategory: spending summary by category
  // - totalIncome: total income for the month
  // - totalExpenses: total expenses for the month
}
```

### With Fallback (Recommended)

```typescript
import { useDataWithFallback } from '@/hooks/useMockData';

function MyScreen() {
  // Try to use real data from Redux/API
  const realData = useAppSelector(selectRealData);

  // Fall back to mock data if real data is empty
  const data = useDataWithFallback(realData, 'budget');
}
```

### Accessing Mock Data Directly

```typescript
import { getMockData, getAllMockData } from '@/services/mockData';

// Get all mock data
const allData = getAllMockData();

// Get specific category
const budgetData = getMockData('budget');
const calendarData = getMockData('calendar');
```

## Updating Screens to Use Mock Data

### Example: Budget Screen

```typescript
import { useMockBudget } from '@/hooks/useMockData';

export default function BudgetScreen() {
  const mockBudget = useMockBudget();

  // Use mock data or real data
  const transactions = mockBudget?.transactions || [];
  const categories = mockBudget?.spendingByCategory || [];

  return (
    <ScrollView>
      {categories.map(cat => (
        <CategoryCard key={cat.id} category={cat} />
      ))}
      {transactions.map(tx => (
        <TransactionItem key={tx.id} transaction={tx} />
      ))}
    </ScrollView>
  );
}
```

### Example: Calendar Screen

```typescript
import { useMockCalendar } from '@/hooks/useMockData';

export default function CalendarScreen() {
  const mockEvents = useMockCalendar();

  return (
    <Calendar
      events={mockEvents || []}
      onEventPress={(event) => {/* ... */}}
    />
  );
}
```

### Example: Analytics Screen

```typescript
import { useMockAnalytics } from '@/hooks/useMockData';

export default function AnalyticsScreen() {
  const mockAnalytics = useMockAnalytics();
  const realAnalytics = useAnalytics(); // Your existing hook

  // Use mock data as fallback
  const {
    analyticsSummary = mockAnalytics?.analyticsSummary,
    performanceSummary = mockAnalytics?.performanceSummary,
    feedbackAnalytics = mockAnalytics?.feedbackAnalytics,
  } = realAnalytics;

  // Now you have data to display!
}
```

## Configuration

### Enable/Disable Mock Data

By default, mock data is enabled in development (`__DEV__`):

```typescript
import { setMockDataEnabled, isMockDataEnabled } from '@/services/mockData';

// Check if enabled
if (isMockDataEnabled()) {
  console.log('Mock data is active');
}

// Disable mock data
setMockDataEnabled(false);

// Enable mock data
setMockDataEnabled(true);
```

### Regenerate Mock Data

```typescript
import { resetMockData } from '@/services/mockData';

// Regenerate all mock data with new random values
resetMockData();
```

## Data Structure Reference

### Budget Transaction

```typescript
{
  id: string;
  date: ISO string;
  merchant: string;
  amount: number; // negative for expenses, positive for income
  category: string;
  categoryName: string;
  type: 'expense' | 'income';
  userId: string;
  notes: string;
}
```

### Calendar Event

```typescript
{
  id: string;
  title: string;
  description: string;
  startTime: ISO string;
  endTime: ISO string;
  type: 'family' | 'school' | 'medical' | 'sports' | 'birthday' | 'chore' | 'personal' | 'work';
  color: string;
  icon: string;
  location: string;
  attendees: string[];
  isRecurring: boolean;
  reminders: Array<{ type: string; minutesBefore: number }>;
}
```

### Task

```typescript
{
  id: string;
  title: string;
  description: string;
  assignee: string; // userId
  points: number;
  category: 'chores' | 'homework' | 'personal' | 'health';
  status: 'pending' | 'in_progress' | 'completed' | 'verified';
  priority: 'low' | 'medium' | 'high';
  createdAt: ISO string;
  dueDate: ISO string;
  completedAt?: ISO string;
  verifiedBy?: string;
  recurring?: 'daily' | 'weekly';
}
```

### Chat Message

```typescript
{
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: ISO string;
  reactions: Array<{ emoji: string; userId: string }>;
  readBy: string[];
}
```

### Recipe

```typescript
{
  id: string;
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  icon: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: string[];
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  tags: string[];
}
```

### Achievement

```typescript
{
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress: number;
  total: number;
  unlocked: boolean;
  unlockedAt?: ISO string;
}
```

## Best Practices

1. **Use Hooks**: Always use the provided hooks (`useMockBudget`, etc.) instead of accessing data directly
2. **Fallback Pattern**: Use `useDataWithFallback` to gracefully fall back to mock data when real data is unavailable
3. **Development Only**: Mock data is automatically enabled in `__DEV__` mode
4. **Type Safety**: All mock data follows the same TypeScript types as real data
5. **Realistic Data**: Mock data includes realistic names, amounts, dates, and relationships

## Troubleshooting

### Mock data not showing up
- Check if `__DEV__` is true or manually enable with `setMockDataEnabled(true)`
- Verify the hook is called within a React component
- Check console for initialization messages

### Data is empty
- Make sure you're accessing the correct property (e.g., `mockBudget.transactions` not just `mockBudget`)
- Try regenerating data with `resetMockData()`

### Want different data
- Modify the generators in `mockDataGenerator.ts` and `mockDataGenerator2.ts`
- Call `resetMockData()` to regenerate with your changes

## Files

- `/services/mockData/mockDataGenerator.ts` - Budget, calendar, tasks, quests generators
- `/services/mockData/mockDataGenerator2.ts` - Chat, meals, achievements, health generators
- `/services/mockData/index.ts` - Main service with initialization and access methods
- `/hooks/useMockData.ts` - React hooks for easy component access
- `/services/mockData/README.md` - This documentation

## Examples in Screens

You can now update any screen in `/src/screens` to use mock data. For inspiration:

1. **BudgetHubScreen.tsx** - Use `useMockBudget()` for transactions and categories
2. **CalendarScreen.tsx** - Use `useMockCalendar()` for events
3. **TasksScreen.tsx** - Use `useMockTasks()` for tasks list
4. **ChatScreen.tsx** - Use `useMockChat()` for messages and channels
5. **MealPlannerScreen.tsx** - Use `useMockMeals()` for recipes and meal plans
6. **AchievementsScreen.tsx** - Use `useMockAchievements()` for achievements and rewards
7. **AnalyticsScreen.tsx** - Use `useMockAnalytics()` for analytics data

Happy UI/UX reviewing! 🎨
