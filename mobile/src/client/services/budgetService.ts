/**
 * Budget Service
 *
 * Mock service for budget operations.
 * TODO: Replace with actual API calls when backend is ready.
 */

import type {
  BudgetTransaction,
  CreateTransactionInput,
  UpdateTransactionInput,
  FinancialGoal,
  CreateGoalInput,
  UpdateGoalInput,
  BudgetStats,
  BudgetProjection,
  BudgetCategory,
  ExpenseCategory,
  IncomeCategory,
  BudgetApiResponse,
} from '../types/budget';

// ============================================================================
// Category Constants
// ============================================================================

export const EXPENSE_CATEGORIES: Array<{
  value: ExpenseCategory;
  label: string;
  icon: string;
}> = [
  { value: 'groceries', label: 'Groceries', icon: 'cart' },
  { value: 'dining', label: 'Dining Out', icon: 'food' },
  { value: 'transportation', label: 'Transportation', icon: 'car' },
  { value: 'utilities', label: 'Utilities', icon: 'flash' },
  { value: 'housing', label: 'Housing', icon: 'home' },
  { value: 'healthcare', label: 'Healthcare', icon: 'medical' },
  { value: 'entertainment', label: 'Entertainment', icon: 'game-controller' },
  { value: 'shopping', label: 'Shopping', icon: 'basket' },
  { value: 'education', label: 'Education', icon: 'school' },
  { value: 'personal', label: 'Personal Care', icon: 'person' },
  { value: 'insurance', label: 'Insurance', icon: 'shield' },
  { value: 'debt', label: 'Debt Payment', icon: 'card' },
  { value: 'savings', label: 'Savings', icon: 'piggy-bank' },
  { value: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

export const INCOME_CATEGORIES: Array<{
  value: IncomeCategory;
  label: string;
  icon: string;
}> = [
  { value: 'salary', label: 'Salary', icon: 'cash' },
  { value: 'freelance', label: 'Freelance', icon: 'briefcase' },
  { value: 'investment', label: 'Investment', icon: 'trending-up' },
  { value: 'gift', label: 'Gift', icon: 'gift' },
  { value: 'refund', label: 'Refund', icon: 'refresh' },
  { value: 'other', label: 'Other Income', icon: 'ellipsis-horizontal' },
];

// ============================================================================
// Mock Data
// ============================================================================

let mockTransactions: BudgetTransaction[] = [
  {
    id: 'txn_1',
    householdId: 'household_1',
    userId: 'user_1',
    type: 'expense',
    category: 'groceries',
    amount: 125.5,
    description: 'Weekly groceries',
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'txn_2',
    householdId: 'household_1',
    userId: 'user_1',
    type: 'income',
    category: 'salary',
    amount: 5000,
    description: 'Monthly salary',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

let mockGoals: FinancialGoal[] = [
  {
    id: 'goal_1',
    householdId: 'household_1',
    userId: 'user_1',
    name: 'Emergency Fund',
    description: 'Build 6-month emergency fund',
    type: 'savings',
    targetAmount: 10000,
    currentAmount: 3500,
    targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    priority: 'high',
    progress: 35,
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ============================================================================
// Transaction Services
// ============================================================================

export async function getTransactions(
  householdId: string,
  filters?: {
    type?: 'income' | 'expense';
    category?: string;
    startDate?: string;
    endDate?: string;
  }
): Promise<BudgetTransaction[]> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  let filtered = mockTransactions.filter(
    (t) => t.householdId === householdId
  );

  if (filters?.type) {
    filtered = filtered.filter((t) => t.type === filters.type);
  }

  if (filters?.category) {
    filtered = filtered.filter((t) => t.category === filters.category);
  }

  if (filters?.startDate) {
    filtered = filtered.filter((t) => t.date >= filters.startDate!);
  }

  if (filters?.endDate) {
    filtered = filtered.filter((t) => t.date <= filters.endDate!);
  }

  return filtered.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export async function getTransaction(
  id: string
): Promise<BudgetTransaction | null> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 200));

  return mockTransactions.find((t) => t.id === id) || null;
}

export async function createTransaction(
  input: CreateTransactionInput
): Promise<BudgetTransaction> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const newTransaction: BudgetTransaction = {
    id: `txn_${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockTransactions.push(newTransaction);
  return newTransaction;
}

export async function updateTransaction(
  input: UpdateTransactionInput
): Promise<BudgetTransaction> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockTransactions.findIndex((t) => t.id === input.id);
  if (index === -1) {
    throw new Error('Transaction not found');
  }

  mockTransactions[index] = {
    ...mockTransactions[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };

  return mockTransactions[index];
}

export async function deleteTransaction(id: string): Promise<void> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockTransactions.findIndex((t) => t.id === id);
  if (index !== -1) {
    mockTransactions.splice(index, 1);
  }
}

// ============================================================================
// Goal Services
// ============================================================================

export async function getGoals(
  householdId: string,
  filters?: {
    status?: 'active' | 'completed' | 'paused' | 'cancelled';
    type?: string;
  }
): Promise<FinancialGoal[]> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  let filtered = mockGoals.filter((g) => g.householdId === householdId);

  if (filters?.status) {
    filtered = filtered.filter((g) => g.status === filters.status);
  }

  if (filters?.type) {
    filtered = filtered.filter((g) => g.type === filters.type);
  }

  return filtered.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getGoal(id: string): Promise<FinancialGoal | null> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 200));

  return mockGoals.find((g) => g.id === id) || null;
}

export async function createGoal(
  input: CreateGoalInput
): Promise<FinancialGoal> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const newGoal: FinancialGoal = {
    id: `goal_${Date.now()}`,
    ...input,
    currentAmount: input.currentAmount || 0,
    status: 'active',
    priority: input.priority || 'medium',
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockGoals.push(newGoal);
  return newGoal;
}

export async function updateGoal(input: UpdateGoalInput): Promise<FinancialGoal> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockGoals.findIndex((g) => g.id === input.id);
  if (index === -1) {
    throw new Error('Goal not found');
  }

  const updatedGoal = {
    ...mockGoals[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };

  // Recalculate progress
  if (updatedGoal.currentAmount && updatedGoal.targetAmount) {
    updatedGoal.progress = Math.min(
      100,
      (updatedGoal.currentAmount / updatedGoal.targetAmount) * 100
    );
  }

  // Check if goal is completed
  if (updatedGoal.progress >= 100 && updatedGoal.status === 'active') {
    updatedGoal.status = 'completed';
    updatedGoal.completedAt = new Date().toISOString();
  }

  mockGoals[index] = updatedGoal;
  return updatedGoal;
}

export async function deleteGoal(id: string): Promise<void> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  const index = mockGoals.findIndex((g) => g.id === id);
  if (index !== -1) {
    mockGoals.splice(index, 1);
  }
}

// ============================================================================
// Budget Stats & Analytics
// ============================================================================

export async function getBudgetStats(
  householdId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'month'
): Promise<BudgetStats> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 400));

  const transactions = await getTransactions(householdId);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    totalExpense: totalExpenses, // Alias for backwards compatibility
    balance,
    netBalance: balance, // Alias for backwards compatibility
    period,
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date().toISOString(),
    categoryBreakdown: [],
    trend: 'stable',
    comparisonToPrevious: {
      income: 5,
      expenses: -3,
      balance: 8,
    },
  };
}

export async function getBudgetProjections(
  householdId: string,
  months: number = 6
): Promise<BudgetProjection[]> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 400));

  const projections: BudgetProjection[] = [];
  const baseIncome = 5000;
  const baseExpenses = 3500;

  for (let i = 0; i < months; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() + i);
    const month = date.toISOString().slice(0, 7);

    projections.push({
      month,
      projectedIncome: baseIncome + Math.random() * 500,
      projectedExpenses: baseExpenses + Math.random() * 500,
      projectedBalance: baseIncome - baseExpenses + Math.random() * 200,
      confidence: 85 - i * 5, // Confidence decreases with time
    });
  }

  return projections;
}

export async function getBudgetCategories(
  householdId: string
): Promise<BudgetCategory[]> {
  // TODO: Replace with actual API call
  await new Promise((resolve) => setTimeout(resolve, 300));

  return EXPENSE_CATEGORIES.slice(0, 5).map((cat, idx) => ({
    id: `cat_${idx}`,
    name: cat.label,
    type: 'expense' as const,
    allocatedAmount: 500 + idx * 100,
    spentAmount: 300 + idx * 50,
    period: 'monthly' as const,
    icon: cat.icon,
  }));
}

// ============================================================================
// Utility Functions
// ============================================================================

export function getCategoryLabel(
  category: string,
  type: 'income' | 'expense'
): string {
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return categories.find((c) => c.value === category)?.label || category;
}

export function getCategoryIcon(
  category: string,
  type: 'income' | 'expense'
): string {
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return categories.find((c) => c.value === category)?.icon || 'help-circle';
}
