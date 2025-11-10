export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: 'income' | 'expense';
  familyId: string;
  createdBy: string;
  tags: string[];
  receipt?: string;
  location?: string;
  notes?: string;
}

export type GoalType = 'savings' | 'debt_payoff' | 'investment' | 'purchase';

export interface BudgetGoal {
  id: string;
  title: string;
  name?: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  type?: GoalType;
  emoji?: string;
  deadline: string;
  familyId: string;
  participants: string[];
  status: 'active' | 'completed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  description?: string;
  milestones?: GoalMilestone[];
}

export interface GoalMilestone {
  id: string;
  title: string;
  targetAmount: number;
  completedAt?: string;
  reward?: string;
}

export interface BudgetStats {
  totalIncome: number;
  totalExpenses: number;
  totalExpense: number; // Alias for totalExpenses for backwards compatibility
  balance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  categoryBreakdown: CategoryBreakdown[];
  byCategory?: Record<string, number>;
  trends: BudgetTrend[];
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

export interface BudgetTrend {
  period: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface BudgetProjection {
  month: string;
  projectedIncome: number;
  projectedExpenses: number;
  projectedBalance: number;
  confidence: number;
}

export interface AIRecommendation {
  id: string;
  type: 'saving' | 'spending' | 'goal' | 'alert';
  title: string;
  description: string;
  impact: number;
  priority: 'low' | 'medium' | 'high';
  actionable: boolean;
  actions?: RecommendationAction[];
  createdAt: string;
  dismissedAt?: string;
}

export interface RecommendationAction {
  id: string;
  title: string;
  description: string;
  type: 'create_goal' | 'adjust_budget' | 'reduce_spending' | 'increase_income';
}

export interface SharedWallet {
  id: string;
  name: string;
  familyId: string;
  balance: number;
  participants: WalletParticipant[];
  rules: WalletRule[];
  createdAt: string;
  updatedAt: string;
}

export interface WalletParticipant {
  userId: string;
  role: 'admin' | 'contributor' | 'viewer';
  contributionLimit?: number;
  permissions: WalletPermission[];
}

export interface WalletPermission {
  action: 'add_transaction' | 'create_goal' | 'view_reports' | 'manage_rules';
  allowed: boolean;
}

export interface WalletRule {
  id: string;
  type: 'spending_limit' | 'approval_required' | 'category_restriction';
  condition: any;
  action: any;
  active: boolean;
}

export interface BudgetAlert {
  id: string;
  type: 'overspending' | 'goal_progress' | 'unusual_activity' | 'bill_reminder';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
  data: any;
  createdAt: string;
  readAt?: string;
  actionTaken?: boolean;
}

export interface CreateTransactionRequest {
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  date?: string;
  tags?: string[];
  receipt?: string;
  location?: string;
  notes?: string;
}

export interface UpdateTransactionRequest {
  amount?: number;
  category?: string;
  description?: string;
  date?: string;
  tags?: string[];
  receipt?: string;
  location?: string;
  notes?: string;
}

export interface CreateBudgetGoalRequest {
  title: string;
  targetAmount: number;
  category: string;
  deadline: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  participants?: string[];
  milestones?: Omit<GoalMilestone, 'id'>[];
}

export interface UpdateBudgetGoalRequest {
  title?: string;
  targetAmount?: number;
  category?: string;
  deadline?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  status?: 'active' | 'completed' | 'paused';
  currentAmount?: number;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: 'income' | 'expense';
  minAmount?: number;
  maxAmount?: number;
  tags?: string[];
  search?: string;
}

export interface BudgetAnalytics {
  period: 'week' | 'month' | 'quarter' | 'year';
  income: BudgetTrend[];
  expenses: BudgetTrend[];
  categories: CategoryBreakdown[];
  goals: GoalProgress[];
  insights: AnalyticsInsight[];
}

export interface GoalProgress {
  goalId: string;
  title: string;
  progress: number;
  trend: 'ahead' | 'on_track' | 'behind';
  daysRemaining: number;
  projectedCompletion?: string;
}

export interface AnalyticsInsight {
  type: 'trend' | 'anomaly' | 'opportunity' | 'achievement';
  title: string;
  description: string;
  impact: 'positive' | 'negative' | 'neutral';
  data: any;
}