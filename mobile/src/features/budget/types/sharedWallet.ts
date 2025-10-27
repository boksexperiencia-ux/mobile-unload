export interface SharedWallet {
  id: string;
  name: string;
  familyId: string;
  balance: number;
  participants: WalletParticipant[];
  rules: WalletRule[];
  createdAt: string;
  updatedAt: string;
  description?: string;
  currency: string;
  isActive: boolean;
}

export interface WalletParticipant {
  userId: string;
  userName: string;
  userAvatar?: string;
  role: 'admin' | 'contributor' | 'viewer';
  contributionLimit?: number;
  permissions: WalletPermission[];
  joinedAt: string;
  totalContributed: number;
}

export interface WalletPermission {
  action: 'add_transaction' | 'create_goal' | 'view_reports' | 'manage_rules' | 'invite_members' | 'approve_expenses';
  allowed: boolean;
}

export interface WalletRule {
  id: string;
  type: 'spending_limit' | 'approval_required' | 'category_restriction' | 'time_restriction';
  name: string;
  description: string;
  condition: WalletRuleCondition;
  action: WalletRuleAction;
  active: boolean;
  createdBy: string;
  createdAt: string;
}

export interface WalletRuleCondition {
  // For spending_limit
  maxAmount?: number;
  period?: 'daily' | 'weekly' | 'monthly';
  
  // For approval_required
  minApprovalAmount?: number;
  requiredApprovers?: number;
  
  // For category_restriction
  allowedCategories?: string[];
  blockedCategories?: string[];
  
  // For time_restriction
  allowedHours?: { start: string; end: string };
  allowedDays?: string[];
}

export interface WalletRuleAction {
  type: 'block' | 'require_approval' | 'notify' | 'limit';
  notifyUsers?: string[];
  message?: string;
}

export interface SharedTransaction {
  id: string;
  walletId: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: 'income' | 'expense';
  createdBy: string;
  createdByName: string;
  status: 'pending' | 'approved' | 'rejected';
  approvals: TransactionApproval[];
  splits?: ExpenseSplit[];
  receipt?: string;
  location?: string;
  notes?: string;
  tags: string[];
}

export interface TransactionApproval {
  userId: string;
  userName: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp?: string;
  comment?: string;
}

export interface ExpenseSplit {
  userId: string;
  userName: string;
  amount: number;
  percentage: number;
  status: 'pending' | 'accepted' | 'disputed';
}

export interface WalletContribution {
  id: string;
  walletId: string;
  userId: string;
  userName: string;
  amount: number;
  date: string;
  description: string;
  type: 'deposit' | 'withdrawal';
  status: 'completed' | 'pending' | 'failed';
}

export interface BudgetApprovalRequest {
  id: string;
  walletId: string;
  transactionId: string;
  requestedBy: string;
  requestedByName: string;
  amount: number;
  category: string;
  description: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvers: string[];
  responses: ApprovalResponse[];
  createdAt: string;
  expiresAt?: string;
}

export interface ApprovalResponse {
  userId: string;
  userName: string;
  status: 'approved' | 'rejected';
  comment?: string;
  timestamp: string;
}

export interface WalletAnalytics {
  walletId: string;
  period: 'week' | 'month' | 'quarter' | 'year';
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  contributionsByUser: UserContribution[];
  expensesByCategory: CategoryExpense[];
  expensesByUser: UserExpense[];
  trends: WalletTrend[];
  savingsRate: number;
  topCategories: CategoryBreakdown[];
}

export interface UserContribution {
  userId: string;
  userName: string;
  totalContributed: number;
  percentage: number;
  lastContribution?: string;
}

export interface CategoryExpense {
  category: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface UserExpense {
  userId: string;
  userName: string;
  totalSpent: number;
  percentage: number;
  transactionCount: number;
}

export interface WalletTrend {
  period: string;
  income: number;
  expenses: number;
  balance: number;
  contributionCount: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

// Request/Response types
export interface CreateSharedWalletRequest {
  name: string;
  description?: string;
  currency?: string;
  initialBalance?: number;
  participants: Omit<WalletParticipant, 'joinedAt' | 'totalContributed'>[];
  rules?: Omit<WalletRule, 'id' | 'createdBy' | 'createdAt'>[];
}

export interface UpdateSharedWalletRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface AddParticipantRequest {
  userId: string;
  role: 'admin' | 'contributor' | 'viewer';
  contributionLimit?: number;
  permissions: WalletPermission[];
}

export interface UpdateParticipantRequest {
  role?: 'admin' | 'contributor' | 'viewer';
  contributionLimit?: number;
  permissions?: WalletPermission[];
}

export interface CreateWalletRuleRequest {
  type: 'spending_limit' | 'approval_required' | 'category_restriction' | 'time_restriction';
  name: string;
  description: string;
  condition: WalletRuleCondition;
  action: WalletRuleAction;
}

export interface CreateSharedTransactionRequest {
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  date?: string;
  splits?: Omit<ExpenseSplit, 'status'>[];
  receipt?: string;
  location?: string;
  notes?: string;
  tags?: string[];
}

export interface CreateContributionRequest {
  amount: number;
  description: string;
  type: 'deposit' | 'withdrawal';
}

export interface CreateApprovalRequest {
  transactionId: string;
  reason: string;
  approvers: string[];
  expiresAt?: string;
}

export interface SpendingLimit {
  id: string;
  walletId: string;
  userId?: string; // If null, applies to all users
  category?: string; // If null, applies to all categories
  maxAmount: number;
  period: 'daily' | 'weekly' | 'monthly';
  currentSpent: number;
  resetDate: string;
  isActive: boolean;
}

export interface ParentalControl {
  id: string;
  walletId: string;
  childUserId: string;
  parentUserId: string;
  settings: {
    requireApprovalForAmountOver: number;
    blockedCategories: string[];
    allowedCategories: string[];
    dailySpendingLimit: number;
    weeklySpendingLimit: number;
    monthlySpendingLimit: number;
    allowedMerchants: string[];
    blockedMerchants: string[];
    timeRestrictions: {
      allowedHours: { start: string; end: string };
      allowedDays: string[];
    };
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}