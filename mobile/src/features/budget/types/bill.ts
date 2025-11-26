/**
 * Bill Autopilot Types
 *
 * Type definitions for recurring bills and automatic payment management.
 */

export type BillFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
export type BillStatus = 'active' | 'paused' | 'cancelled';
export type PaymentStatus = 'pending' | 'scheduled' | 'processing' | 'paid' | 'failed' | 'skipped';
export type AutopilotMode = 'full_auto' | 'semi_auto' | 'manual';

export interface RecurringBill {
  id: string;
  name: string;
  description?: string;
  amount: number;
  estimatedAmount?: boolean; // true if amount varies
  category: string;
  payee: string;
  frequency: BillFrequency;
  customFrequencyDays?: number; // for custom frequency
  dueDay: number; // day of month (1-31) or day of week (1-7 for weekly)
  nextDueDate: string;
  lastPaidDate?: string;
  status: BillStatus;
  autopilotEnabled: boolean;
  autopilotMode: AutopilotMode;
  paymentMethodId?: string;
  reminderDays: number; // days before due date to remind
  familyId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  icon?: string;
  color?: string;
  notes?: string;
  // Tracking
  paymentHistory: BillPayment[];
  averageAmount?: number;
  totalPaidThisYear?: number;
  missedPayments?: number;
}

export interface BillPayment {
  id: string;
  billId: string;
  amount: number;
  scheduledDate: string;
  paidDate?: string;
  status: PaymentStatus;
  paymentMethodId?: string;
  confirmationNumber?: string;
  transactionId?: string; // linked transaction
  failureReason?: string;
  retryCount?: number;
  notes?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'bank_account' | 'credit_card' | 'debit_card';
  name: string;
  lastFourDigits: string;
  isDefault: boolean;
  isVerified: boolean;
  expiryMonth?: number;
  expiryYear?: number;
  familyId: string;
}

export interface AutopilotSettings {
  familyId: string;
  globalEnabled: boolean;
  defaultMode: AutopilotMode;
  defaultReminderDays: number;
  lowBalanceThreshold: number;
  lowBalanceAction: 'pause' | 'notify' | 'proceed';
  notifyOnPayment: boolean;
  notifyOnFailure: boolean;
  notifyOnUpcoming: boolean;
  approvalRequired: boolean;
  approvalThreshold: number; // require approval for amounts above this
  weeklyDigest: boolean;
  monthlyReport: boolean;
}

export interface BillSummary {
  totalMonthlyBills: number;
  totalDueThisMonth: number;
  paidThisMonth: number;
  pendingThisMonth: number;
  upcomingIn7Days: RecurringBill[];
  overdueBills: RecurringBill[];
  autopilotActive: number;
  autopilotPaused: number;
  savingsFromAutopay?: number;
}

export interface BillReminder {
  id: string;
  billId: string;
  billName: string;
  amount: number;
  dueDate: string;
  daysUntilDue: number;
  isOverdue: boolean;
  autopilotEnabled: boolean;
  paymentStatus: PaymentStatus;
  acknowledged: boolean;
}

export interface BillAnalytics {
  period: 'month' | 'quarter' | 'year';
  totalSpent: number;
  averageMonthly: number;
  byCategory: BillCategoryBreakdown[];
  paymentSuccessRate: number;
  onTimeRate: number;
  trends: BillTrend[];
  projectedNextMonth: number;
}

export interface BillCategoryBreakdown {
  category: string;
  totalAmount: number;
  billCount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
}

export interface BillTrend {
  period: string;
  amount: number;
  paidOnTime: number;
  late: number;
}

// Request/Response types
export interface CreateBillRequest {
  name: string;
  amount: number;
  estimatedAmount?: boolean;
  category: string;
  payee: string;
  frequency: BillFrequency;
  customFrequencyDays?: number;
  dueDay: number;
  nextDueDate: string;
  autopilotEnabled?: boolean;
  autopilotMode?: AutopilotMode;
  paymentMethodId?: string;
  reminderDays?: number;
  tags?: string[];
  icon?: string;
  color?: string;
  notes?: string;
}

export interface UpdateBillRequest {
  name?: string;
  amount?: number;
  estimatedAmount?: boolean;
  category?: string;
  payee?: string;
  frequency?: BillFrequency;
  customFrequencyDays?: number;
  dueDay?: number;
  nextDueDate?: string;
  status?: BillStatus;
  autopilotEnabled?: boolean;
  autopilotMode?: AutopilotMode;
  paymentMethodId?: string;
  reminderDays?: number;
  tags?: string[];
  icon?: string;
  color?: string;
  notes?: string;
}

export interface BillFilters {
  status?: BillStatus;
  category?: string;
  autopilotEnabled?: boolean;
  frequency?: BillFrequency;
  search?: string;
  sortBy?: 'dueDate' | 'amount' | 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

// Bill category presets
export const BILL_CATEGORIES = [
  { id: 'utilities', name: 'Utilities', icon: 'flash', color: '#F39C12' },
  { id: 'housing', name: 'Housing', icon: 'home', color: '#3498DB' },
  { id: 'insurance', name: 'Insurance', icon: 'shield-checkmark', color: '#2ECC71' },
  { id: 'subscriptions', name: 'Subscriptions', icon: 'tv', color: '#9B59B6' },
  { id: 'phone_internet', name: 'Phone & Internet', icon: 'wifi', color: '#1ABC9C' },
  { id: 'car', name: 'Car & Transport', icon: 'car', color: '#E74C3C' },
  { id: 'healthcare', name: 'Healthcare', icon: 'medical', color: '#FF6B6B' },
  { id: 'education', name: 'Education', icon: 'school', color: '#45B7D1' },
  { id: 'childcare', name: 'Childcare', icon: 'people', color: '#DDA0DD' },
  { id: 'memberships', name: 'Memberships', icon: 'card', color: '#96CEB4' },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#BDC3C7' },
] as const;

export type BillCategoryId = typeof BILL_CATEGORIES[number]['id'];
