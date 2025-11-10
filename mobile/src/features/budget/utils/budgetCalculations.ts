import { Transaction, BudgetStats, BudgetGoal } from '../types';

export class BudgetCalculations {
  /**
   * Calculate budget statistics from transactions
   */
  static calculateStats(transactions: Transaction[]): BudgetStats {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;
    const savingsRate = income > 0 ? (balance / income) * 100 : 0;

    // Calculate category breakdown
    const categoryBreakdown = this.calculateCategoryBreakdown(transactions);

    // Calculate trends (simplified - would need historical data in real implementation)
    const trends = this.calculateTrends(transactions);

    return {
      totalIncome: income,
      totalExpenses: expenses,
      totalExpense: expenses, // Alias for backwards compatibility
      balance,
      monthlyIncome: income, // Simplified - assumes all transactions are from current month
      monthlyExpenses: expenses,
      savingsRate,
      categoryBreakdown,
      trends,
    };
  }

  /**
   * Calculate category breakdown from transactions
   */
  static calculateCategoryBreakdown(transactions: Transaction[]) {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

    const categoryTotals = expenseTransactions.reduce((acc, transaction) => {
      const category = transaction.category;
      acc[category] = (acc[category] || 0) + transaction.amount;
      return acc;
    }, {} as Record<string, number>);

    const colors = [
      '#EF4444', '#F59E0B', '#8B5CF6', '#10B981', '#3B82F6', 
      '#6B7280', '#EC4899', '#14B8A6', '#F97316', '#84CC16'
    ];

    return Object.entries(categoryTotals)
      .map(([category, amount], index) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
        trend: 'stable' as const, // Simplified - would need historical data
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  /**
   * Calculate budget trends (simplified implementation)
   */
  static calculateTrends(transactions: Transaction[]) {
    // Group transactions by month
    const monthlyData = transactions.reduce((acc, transaction) => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = { income: 0, expenses: 0 };
      }
      
      if (transaction.type === 'income') {
        acc[monthKey].income += transaction.amount;
      } else {
        acc[monthKey].expenses += transaction.amount;
      }
      
      return acc;
    }, {} as Record<string, { income: number; expenses: number }>);

    return Object.entries(monthlyData)
      .map(([period, data]) => ({
        period,
        income: data.income,
        expenses: data.expenses,
        balance: data.income - data.expenses,
      }))
      .sort((a, b) => a.period.localeCompare(b.period));
  }

  /**
   * Calculate goal progress and metrics
   */
  static calculateGoalProgress(goal: BudgetGoal) {
    const percentage = goal.targetAmount > 0 
      ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
      : 0;

    const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);

    const deadline = new Date(goal.deadline);
    const now = new Date();
    const totalDays = Math.ceil((deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, totalDays);

    // Calculate if on track (simple linear projection)
    const daysSinceStart = 30; // Simplified - would calculate from goal creation date
    const expectedProgress = daysSinceStart > 0 && totalDays > 0
      ? (daysSinceStart / (daysSinceStart + daysRemaining)) * 100
      : 0;

    const onTrack = percentage >= expectedProgress * 0.8; // 80% of expected progress

    return {
      percentage,
      remainingAmount,
      daysRemaining,
      onTrack,
      expectedProgress,
    };
  }

  /**
   * Calculate budget health score
   */
  static calculateBudgetHealth(stats: BudgetStats) {
    let score = 0;
    
    // Savings rate scoring (40% of total score)
    if (stats.savingsRate >= 20) score += 40;
    else if (stats.savingsRate >= 15) score += 30;
    else if (stats.savingsRate >= 10) score += 20;
    else if (stats.savingsRate >= 5) score += 10;
    
    // Expense ratio scoring (30% of total score)
    const expenseRatio = stats.totalIncome > 0 ? (stats.totalExpenses / stats.totalIncome) : 1;
    if (expenseRatio <= 0.7) score += 30;
    else if (expenseRatio <= 0.8) score += 20;
    else if (expenseRatio <= 0.9) score += 10;
    
    // Income stability scoring (30% of total score)
    if (stats.totalIncome > 0) score += 30;
    
    let status: 'excellent' | 'good' | 'fair' | 'poor';
    let message: string;
    
    if (score >= 80) {
      status = 'excellent';
      message = 'Excellent financial health! Keep up the great work.';
    } else if (score >= 60) {
      status = 'good';
      message = 'Good financial management with room for improvement.';
    } else if (score >= 40) {
      status = 'fair';
      message = 'Fair financial health. Consider adjusting your budget.';
    } else {
      status = 'poor';
      message = 'Focus on reducing expenses and increasing savings.';
    }
    
    return { score, status, message };
  }

  /**
   * Format currency amount
   */
  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  }

  /**
   * Calculate spending velocity (amount per day)
   */
  static calculateSpendingVelocity(transactions: Transaction[], days: number = 30): number {
    const recentTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      return transactionDate >= cutoffDate && t.type === 'expense';
    });

    const totalSpent = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
    return totalSpent / days;
  }

  /**
   * Predict future balance based on current trends
   */
  static predictFutureBalance(
    currentBalance: number,
    monthlyIncome: number,
    monthlyExpenses: number,
    months: number
  ): number {
    const monthlyNet = monthlyIncome - monthlyExpenses;
    return currentBalance + (monthlyNet * months);
  }

  /**
   * Calculate emergency fund adequacy
   */
  static calculateEmergencyFundAdequacy(
    currentSavings: number,
    monthlyExpenses: number
  ): {
    months: number;
    adequate: boolean;
    recommendation: string;
  } {
    const months = monthlyExpenses > 0 ? currentSavings / monthlyExpenses : 0;
    const adequate = months >= 3; // Standard recommendation is 3-6 months
    
    let recommendation: string;
    if (months >= 6) {
      recommendation = 'Excellent emergency fund coverage!';
    } else if (months >= 3) {
      recommendation = 'Good emergency fund, consider building to 6 months.';
    } else if (months >= 1) {
      recommendation = 'Build your emergency fund to at least 3 months of expenses.';
    } else {
      recommendation = 'Start building an emergency fund immediately.';
    }

    return { months, adequate, recommendation };
  }
}