export interface Renewal {
  id: string;
  name: string;
  title: string; // Alias for name
  description?: string;
  amount: number;
  currency: string;
  frequency: 'monthly' | 'quarterly' | 'yearly' | 'weekly';
  recurrence: 'monthly' | 'quarterly' | 'yearly' | 'weekly'; // Alias for frequency
  nextDueDate: string;
  dueDate: string; // Alias for nextDueDate
  nextBillingDate: string; // Alias for nextDueDate (billing compatibility)
  lastPaidDate?: string;
  category: 'subscription' | 'insurance' | 'utilities' | 'membership' | 'other';
  type: 'insurance' | 'subscription' | 'payment' | 'maintenance' | 'education' | 'health' | 'other';
  status: 'active' | 'cancelled' | 'paused' | 'expired' | 'upcoming';
  autoRenew: boolean;
  reminderDays: number[];
  alertDaysBefore: number[]; // Alias for reminderDays
  paymentMethod?: string;
  vendor: string;
  provider: string; // Alias for vendor
  notes?: string;
  isPaid?: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface RenewalStats {
  totalRenewals: number;
  activeRenewals: number;
  monthlyTotal: number;
  yearlyTotal: number;
  upcomingRenewals: number;
  overdueRenewals: number;
  upcomingCount: number;
  expiredCount: number;
  countByStatus: Record<string, number>;
}

export interface RenewalAlert {
  id: string;
  renewalId: string;
  type: 'upcoming' | 'overdue' | 'cancelled';
  message: string;
  daysUntilDue: number;
  daysRemaining: number; // Alias for daysUntilDue for UI compatibility
  dismissed: boolean;
  createdAt: string;
  // Additional properties needed by the UI
  title: string;
  provider: string;
  amount: number;
  dueDate: string;
}

export interface UpdateRenewalInput {
  name?: string;
  title?: string;
  description?: string;
  amount?: number;
  frequency?: Renewal['frequency'];
  recurrence?: Renewal['recurrence'];
  nextDueDate?: string;
  dueDate?: string;
  category?: Renewal['category'];
  status?: Renewal['status'];
  autoRenew?: boolean;
  reminderDays?: number[];
  alertDaysBefore?: number[];
  paymentMethod?: string;
  vendor?: string;
  provider?: string;
  notes?: string;
  isPaid?: boolean;
}

export interface AggregatedBudgetImpact {
  monthlyImpact: number;
  yearlyImpact: number;
  totalMonthlyAmount: number; // Alias for monthlyImpact
  totalAnnualAmount: number; // Alias for yearlyImpact
  categoryBreakdown: Record<string, number>;
  byCategory: Record<string, number>; // Alias for categoryBreakdown
  projectedSavings: number;
  unpaidCount: number;
  unpaidAmount: number;
  upcomingThisMonth: Renewal[];
}