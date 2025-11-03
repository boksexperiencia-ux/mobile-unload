/**
 * Budget Types Module
 *
 * Comprehensive type definitions for the budget system.
 * Created as part of Fase 4 Type Safety improvements.
 */

// ============================================================================
// Transaction Types
// ============================================================================

export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'groceries'
  | 'dining'
  | 'transportation'
  | 'utilities'
  | 'housing'
  | 'healthcare'
  | 'entertainment'
  | 'shopping'
  | 'education'
  | 'personal'
  | 'insurance'
  | 'debt'
  | 'savings'
  | 'other';

export type IncomeCategory =
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'gift'
  | 'refund'
  | 'other';

export interface BudgetTransaction {
  id: string;
  householdId: string;
  userId: string;
  type: TransactionType;
  category: ExpenseCategory | IncomeCategory;
  amount: number;
  description: string;
  date: string; // ISO date string
  recurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  attachments?: string[];
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  householdId: string;
  userId: string;
  type: TransactionType;
  category: ExpenseCategory | IncomeCategory;
  amount: number;
  description: string;
  date: string;
  recurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  tags?: string[];
}

export interface UpdateTransactionInput extends Partial<CreateTransactionInput> {
  id: string;
}

// ============================================================================
// Budget Stats & Analytics
// ============================================================================

export interface BudgetStats {
  totalIncome: number;
  totalExpenses: number;
  totalExpense: number; // Alias for totalExpenses for backwards compatibility
  balance: number; // Net balance (income - expenses)
  netBalance: number; // Alias for balance
  period: 'day' | 'week' | 'month' | 'year';
  startDate: string;
  endDate: string;
  categoryBreakdown: CategoryBreakdown[];
  byCategory?: Record<string, number>; // Category name to amount mapping
  trend: 'up' | 'down' | 'stable';
  comparisonToPrevious: {
    income: number; // percentage change
    expenses: number;
    balance: number;
  };
}

export interface CategoryBreakdown {
  category: ExpenseCategory | IncomeCategory;
  amount: number;
  percentage: number;
  count: number;
}

export interface BudgetProjection {
  month: string; // YYYY-MM format
  projectedIncome: number;
  projectedExpenses: number;
  projectedBalance: number;
  confidence: number; // 0-100
}

// ============================================================================
// Financial Goals
// ============================================================================

export type GoalType = 'savings' | 'debt_payoff' | 'investment' | 'purchase';
export type GoalStatus = 'active' | 'completed' | 'paused' | 'cancelled';

export interface FinancialGoal {
  id: string;
  householdId: string;
  userId: string;
  name: string;
  description?: string;
  emoji?: string; // Optional emoji icon for the goal
  type: GoalType;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // ISO date string
  status: GoalStatus;
  priority: 'low' | 'medium' | 'high';
  progress: number; // 0-100
  contributions?: GoalContribution[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface GoalContribution {
  id: string;
  goalId: string;
  amount: number;
  date: string;
  note?: string;
}

export interface CreateGoalInput {
  householdId: string;
  userId: string;
  name: string;
  description?: string;
  type: GoalType;
  targetAmount: number;
  currentAmount?: number;
  targetDate: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface UpdateGoalInput extends Partial<CreateGoalInput> {
  id: string;
  status?: GoalStatus;
}

// ============================================================================
// Budget Categories & Allocations
// ============================================================================

export interface BudgetCategory {
  id: string;
  name: string;
  type: 'expense' | 'income';
  allocatedAmount: number;
  spentAmount: number;
  period: 'monthly' | 'weekly' | 'yearly';
  icon?: string;
  color?: string;
}

export interface BudgetAllocation {
  householdId: string;
  period: 'monthly' | 'weekly' | 'yearly';
  totalAllocated: number;
  categories: BudgetCategory[];
  updatedAt: string;
}

// ============================================================================
// Financial Health & Insights
// ============================================================================

export interface FinancialHealthScore {
  score: number; // 0-100
  rating: 'poor' | 'fair' | 'good' | 'excellent';
  factors: {
    savingsRate: number;
    debtToIncome: number;
    emergencyFund: number;
    budgetAdherence: number;
  };
  recommendations: string[];
}

export interface SpendingPattern {
  category: ExpenseCategory;
  averageMonthly: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  seasonality?: {
    month: number; // 1-12
    multiplier: number;
  }[];
}

export interface FinancialInsight {
  id: string;
  type: 'warning' | 'tip' | 'achievement' | 'alert';
  title: string;
  description: string;
  category?: string;
  actionable: boolean;
  action?: {
    label: string;
    route: string;
  };
  createdAt: string;
  dismissed?: boolean;
}

// ============================================================================
// AI Recommendations
// ============================================================================

export type RecommendationType =
  | 'savings'
  | 'expense_reduction'
  | 'goal_suggestion'
  | 'budget_optimization'
  | 'debt_payoff'
  | 'investment'
  | 'savings_opportunity'
  | 'budget'
  | 'spending';

export type RecommendationPriority = 'low' | 'medium' | 'high' | 'critical';
export type RecommendationSeverity = 'info' | 'warning' | 'success' | 'error';

export interface AIRecommendation {
  id: string;
  type: RecommendationType;
  priority: RecommendationPriority;
  severity?: RecommendationSeverity; // UI severity indicator
  title: string;
  description: string;
  potentialSavings?: number;
  estimatedSavings?: number; // Alias for potentialSavings
  confidence: number; // 0-100
  actionItems?: string[];
  impact: 'low' | 'medium' | 'high';
  category?: ExpenseCategory;
  action?: {
    label: string;
    route?: string;
    handler?: () => void;
  };
  createdAt: string;
  expiresAt?: string;
  timeframe?: string;
}

// ============================================================================
// Budget Export/Import
// ============================================================================

export interface BudgetExport {
  version: string;
  exportDate: string;
  householdId: string;
  transactions: BudgetTransaction[];
  goals: FinancialGoal[];
  categories: BudgetCategory[];
  metadata: {
    totalTransactions: number;
    totalGoals: number;
    dateRange: {
      start: string;
      end: string;
    };
  };
}

// ============================================================================
// API Response Types
// ============================================================================

export interface BudgetApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedBudgetResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
