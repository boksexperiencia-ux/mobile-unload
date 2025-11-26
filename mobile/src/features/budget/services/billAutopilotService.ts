/**
 * Bill Autopilot Service
 *
 * Manages recurring bills and automatic payments.
 * Handles scheduling, reminders, and payment processing.
 */

import { v4 as uuidv4 } from 'uuid';
import {
  RecurringBill,
  BillPayment,
  AutopilotSettings,
  BillSummary,
  BillReminder,
  BillAnalytics,
  CreateBillRequest,
  UpdateBillRequest,
  BillFilters,
  PaymentStatus,
  BillStatus,
} from '../types/bill';

// Mock storage - in production would use API/database
const bills: RecurringBill[] = [];
let autopilotSettings: AutopilotSettings | null = null;

/**
 * Get all recurring bills for a family
 */
export const getBills = async (
  familyId: string,
  filters?: BillFilters
): Promise<RecurringBill[]> => {
  let result = bills.filter((b) => b.familyId === familyId);

  if (filters) {
    if (filters.status) {
      result = result.filter((b) => b.status === filters.status);
    }
    if (filters.category) {
      result = result.filter((b) => b.category === filters.category);
    }
    if (filters.autopilotEnabled !== undefined) {
      result = result.filter((b) => b.autopilotEnabled === filters.autopilotEnabled);
    }
    if (filters.frequency) {
      result = result.filter((b) => b.frequency === filters.frequency);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(search) ||
          b.payee.toLowerCase().includes(search)
      );
    }

    // Sorting
    if (filters.sortBy) {
      result.sort((a, b) => {
        let comparison = 0;
        switch (filters.sortBy) {
          case 'dueDate':
            comparison = new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime();
            break;
          case 'amount':
            comparison = a.amount - b.amount;
            break;
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'createdAt':
            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            break;
        }
        return filters.sortOrder === 'desc' ? -comparison : comparison;
      });
    }
  }

  return result;
};

/**
 * Get a single bill by ID
 */
export const getBillById = async (billId: string): Promise<RecurringBill | null> => {
  return bills.find((b) => b.id === billId) || null;
};

/**
 * Create a new recurring bill
 */
export const createBill = async (
  familyId: string,
  userId: string,
  request: CreateBillRequest
): Promise<RecurringBill> => {
  const now = new Date().toISOString();

  const newBill: RecurringBill = {
    id: uuidv4(),
    familyId,
    createdBy: userId,
    createdAt: now,
    updatedAt: now,
    status: 'active',
    autopilotEnabled: request.autopilotEnabled ?? false,
    autopilotMode: request.autopilotMode ?? 'manual',
    reminderDays: request.reminderDays ?? 3,
    paymentHistory: [],
    tags: request.tags ?? [],
    ...request,
  };

  bills.push(newBill);
  return newBill;
};

/**
 * Update an existing bill
 */
export const updateBill = async (
  billId: string,
  request: UpdateBillRequest
): Promise<RecurringBill | null> => {
  const index = bills.findIndex((b) => b.id === billId);
  if (index === -1) return null;

  bills[index] = {
    ...bills[index],
    ...request,
    updatedAt: new Date().toISOString(),
  };

  return bills[index];
};

/**
 * Delete a bill
 */
export const deleteBill = async (billId: string): Promise<boolean> => {
  const index = bills.findIndex((b) => b.id === billId);
  if (index === -1) return false;

  bills.splice(index, 1);
  return true;
};

/**
 * Toggle autopilot for a bill
 */
export const toggleAutopilot = async (
  billId: string,
  enabled: boolean
): Promise<RecurringBill | null> => {
  return updateBill(billId, { autopilotEnabled: enabled });
};

/**
 * Pause or resume a bill
 */
export const setBillStatus = async (
  billId: string,
  status: BillStatus
): Promise<RecurringBill | null> => {
  return updateBill(billId, { status });
};

/**
 * Schedule a payment for a bill
 */
export const schedulePayment = async (
  billId: string,
  scheduledDate: string,
  paymentMethodId?: string
): Promise<BillPayment | null> => {
  const bill = await getBillById(billId);
  if (!bill) return null;

  const payment: BillPayment = {
    id: uuidv4(),
    billId,
    amount: bill.amount,
    scheduledDate,
    status: 'scheduled',
    paymentMethodId,
  };

  bill.paymentHistory.push(payment);
  return payment;
};

/**
 * Process a scheduled payment
 */
export const processPayment = async (
  billId: string,
  paymentId: string
): Promise<BillPayment | null> => {
  const bill = await getBillById(billId);
  if (!bill) return null;

  const payment = bill.paymentHistory.find((p) => p.id === paymentId);
  if (!payment) return null;

  // Simulate payment processing
  payment.status = 'processing';

  // Simulate success (in production, would integrate with payment provider)
  await new Promise((resolve) => setTimeout(resolve, 500));

  payment.status = 'paid';
  payment.paidDate = new Date().toISOString();
  payment.confirmationNumber = `PAY-${Date.now()}`;

  // Update bill's last paid date and calculate next due date
  bill.lastPaidDate = payment.paidDate;
  bill.nextDueDate = calculateNextDueDate(bill);

  return payment;
};

/**
 * Calculate the next due date based on frequency
 */
const calculateNextDueDate = (bill: RecurringBill): string => {
  const current = new Date(bill.nextDueDate);
  const next = new Date(current);

  switch (bill.frequency) {
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'biweekly':
      next.setDate(next.getDate() + 14);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'quarterly':
      next.setMonth(next.getMonth() + 3);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    case 'custom':
      next.setDate(next.getDate() + (bill.customFrequencyDays || 30));
      break;
  }

  return next.toISOString();
};

/**
 * Get bill summary for dashboard
 */
export const getBillSummary = async (familyId: string): Promise<BillSummary> => {
  const familyBills = bills.filter((b) => b.familyId === familyId && b.status === 'active');
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const monthlyBills = familyBills.filter((b) => {
    const dueDate = new Date(b.nextDueDate);
    return dueDate >= startOfMonth && dueDate <= endOfMonth;
  });

  const paidThisMonth = familyBills.filter((b) =>
    b.paymentHistory.some((p) => {
      const paidDate = p.paidDate ? new Date(p.paidDate) : null;
      return paidDate && paidDate >= startOfMonth && paidDate <= endOfMonth && p.status === 'paid';
    })
  );

  const upcomingBills = familyBills.filter((b) => {
    const dueDate = new Date(b.nextDueDate);
    return dueDate >= now && dueDate <= sevenDaysFromNow;
  });

  const overdueBills = familyBills.filter((b) => {
    const dueDate = new Date(b.nextDueDate);
    return dueDate < now && !b.paymentHistory.some(
      (p) => p.status === 'paid' && new Date(p.paidDate || '') > dueDate
    );
  });

  const totalMonthlyBills = familyBills.reduce((sum, b) => {
    // Normalize to monthly amount
    let monthlyAmount = b.amount;
    switch (b.frequency) {
      case 'weekly':
        monthlyAmount = b.amount * 4.33;
        break;
      case 'biweekly':
        monthlyAmount = b.amount * 2.17;
        break;
      case 'quarterly':
        monthlyAmount = b.amount / 3;
        break;
      case 'yearly':
        monthlyAmount = b.amount / 12;
        break;
    }
    return sum + monthlyAmount;
  }, 0);

  return {
    totalMonthlyBills: Math.round(totalMonthlyBills * 100) / 100,
    totalDueThisMonth: monthlyBills.reduce((sum, b) => sum + b.amount, 0),
    paidThisMonth: paidThisMonth.reduce((sum, b) => sum + b.amount, 0),
    pendingThisMonth: monthlyBills.length - paidThisMonth.length,
    upcomingIn7Days: upcomingBills,
    overdueBills,
    autopilotActive: familyBills.filter((b) => b.autopilotEnabled).length,
    autopilotPaused: familyBills.filter((b) => !b.autopilotEnabled).length,
    savingsFromAutopay: 0, // Would calculate based on late fee avoidance
  };
};

/**
 * Get bill reminders
 */
export const getBillReminders = async (familyId: string): Promise<BillReminder[]> => {
  const familyBills = bills.filter((b) => b.familyId === familyId && b.status === 'active');
  const now = new Date();

  return familyBills.map((bill) => {
    const dueDate = new Date(bill.nextDueDate);
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const latestPayment = bill.paymentHistory[bill.paymentHistory.length - 1];

    return {
      id: `reminder-${bill.id}`,
      billId: bill.id,
      billName: bill.name,
      amount: bill.amount,
      dueDate: bill.nextDueDate,
      daysUntilDue,
      isOverdue: daysUntilDue < 0,
      autopilotEnabled: bill.autopilotEnabled,
      paymentStatus: latestPayment?.status || 'pending',
      acknowledged: false,
    };
  }).filter((r) => r.daysUntilDue <= r.daysUntilDue && r.daysUntilDue >= -30); // Show upcoming and recent overdue
};

/**
 * Get bill analytics
 */
export const getBillAnalytics = async (
  familyId: string,
  period: 'month' | 'quarter' | 'year'
): Promise<BillAnalytics> => {
  const familyBills = bills.filter((b) => b.familyId === familyId);
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'quarter':
      startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  const paidPayments = familyBills.flatMap((b) =>
    b.paymentHistory.filter(
      (p) => p.status === 'paid' && p.paidDate && new Date(p.paidDate) >= startDate
    )
  );

  const totalSpent = paidPayments.reduce((sum, p) => sum + p.amount, 0);

  // Group by category
  const categoryTotals: Record<string, { amount: number; count: number }> = {};
  familyBills.forEach((bill) => {
    const billPayments = bill.paymentHistory.filter(
      (p) => p.status === 'paid' && p.paidDate && new Date(p.paidDate) >= startDate
    );
    const categoryTotal = billPayments.reduce((sum, p) => sum + p.amount, 0);

    if (!categoryTotals[bill.category]) {
      categoryTotals[bill.category] = { amount: 0, count: 0 };
    }
    categoryTotals[bill.category].amount += categoryTotal;
    categoryTotals[bill.category].count++;
  });

  const byCategory = Object.entries(categoryTotals).map(([category, data]) => ({
    category,
    totalAmount: data.amount,
    billCount: data.count,
    percentage: totalSpent > 0 ? (data.amount / totalSpent) * 100 : 0,
    trend: 'stable' as const,
  }));

  const allPayments = familyBills.flatMap((b) => b.paymentHistory);
  const successfulPayments = allPayments.filter((p) => p.status === 'paid');
  const onTimePayments = successfulPayments.filter((p) => {
    if (!p.paidDate || !p.scheduledDate) return false;
    return new Date(p.paidDate) <= new Date(p.scheduledDate);
  });

  return {
    period,
    totalSpent,
    averageMonthly: period === 'year' ? totalSpent / 12 : period === 'quarter' ? totalSpent / 3 : totalSpent,
    byCategory,
    paymentSuccessRate: allPayments.length > 0 ? (successfulPayments.length / allPayments.length) * 100 : 100,
    onTimeRate: successfulPayments.length > 0 ? (onTimePayments.length / successfulPayments.length) * 100 : 100,
    trends: [],
    projectedNextMonth: totalSpent / (period === 'year' ? 12 : period === 'quarter' ? 3 : 1),
  };
};

/**
 * Get/Update autopilot settings
 */
export const getAutopilotSettings = async (familyId: string): Promise<AutopilotSettings> => {
  if (autopilotSettings && autopilotSettings.familyId === familyId) {
    return autopilotSettings;
  }

  // Return defaults
  return {
    familyId,
    globalEnabled: true,
    defaultMode: 'semi_auto',
    defaultReminderDays: 3,
    lowBalanceThreshold: 100,
    lowBalanceAction: 'notify',
    notifyOnPayment: true,
    notifyOnFailure: true,
    notifyOnUpcoming: true,
    approvalRequired: false,
    approvalThreshold: 500,
    weeklyDigest: true,
    monthlyReport: true,
  };
};

export const updateAutopilotSettings = async (
  settings: Partial<AutopilotSettings> & { familyId: string }
): Promise<AutopilotSettings> => {
  const current = await getAutopilotSettings(settings.familyId);
  autopilotSettings = { ...current, ...settings };
  return autopilotSettings;
};

/**
 * Run autopilot check - process scheduled payments
 */
export const runAutopilotCheck = async (familyId: string): Promise<{
  processed: number;
  scheduled: number;
  failed: number;
}> => {
  const settings = await getAutopilotSettings(familyId);
  if (!settings.globalEnabled) {
    return { processed: 0, scheduled: 0, failed: 0 };
  }

  const familyBills = bills.filter(
    (b) => b.familyId === familyId && b.status === 'active' && b.autopilotEnabled
  );

  let processed = 0;
  let scheduled = 0;
  let failed = 0;

  const now = new Date();

  for (const bill of familyBills) {
    const dueDate = new Date(bill.nextDueDate);

    // If due date is today or past, and no pending payment, schedule one
    if (dueDate <= now) {
      const pendingPayment = bill.paymentHistory.find(
        (p) => p.status === 'pending' || p.status === 'scheduled'
      );

      if (!pendingPayment) {
        const payment = await schedulePayment(
          bill.id,
          bill.nextDueDate,
          bill.paymentMethodId
        );

        if (payment) {
          if (bill.autopilotMode === 'full_auto') {
            // Auto-process immediately
            const result = await processPayment(bill.id, payment.id);
            if (result?.status === 'paid') {
              processed++;
            } else {
              failed++;
            }
          } else {
            // Semi-auto: just schedule, wait for approval
            scheduled++;
          }
        }
      }
    }
  }

  return { processed, scheduled, failed };
};

// Export the service
export const billAutopilotService = {
  getBills,
  getBillById,
  createBill,
  updateBill,
  deleteBill,
  toggleAutopilot,
  setBillStatus,
  schedulePayment,
  processPayment,
  getBillSummary,
  getBillReminders,
  getBillAnalytics,
  getAutopilotSettings,
  updateAutopilotSettings,
  runAutopilotCheck,
};

export default billAutopilotService;
