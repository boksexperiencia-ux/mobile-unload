import { budgetRepository } from '../../../services/storage/repositories';
import { 
  Transaction, 
  BudgetGoal, 
  BudgetStats, 
  BudgetProjection, 
  AIRecommendation,
  SharedWallet,
  BudgetAlert,
  BudgetAnalytics,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  CreateBudgetGoalRequest,
  UpdateBudgetGoalRequest,
  TransactionFilters,
  CategoryBreakdown,
  BudgetTrend
} from '../types/budget';
import { DatabaseResult } from '../../../types/database';

export class LocalBudgetService {
  private get budgetRepository() {
    return budgetRepository.instance;
  }

  // Transaction operations
  async getTransactions(familyId: string, filters?: TransactionFilters): Promise<Transaction[]> {
    let result: DatabaseResult<any[]>;

    if (filters) {
      if (filters.startDate && filters.endDate) {
        result = await this.budgetRepository.findByDateRange(familyId, filters.startDate, filters.endDate);
      } else if (filters.category) {
        result = await this.budgetRepository.findByCategory(familyId, filters.category);
      } else if (filters.type) {
        result = await this.budgetRepository.findByType(familyId, filters.type);
      } else if (filters.search) {
        result = await this.budgetRepository.search(familyId, filters.search);
      } else {
        result = await this.budgetRepository.findByFamilyId(familyId);
      }
    } else {
      result = await this.budgetRepository.findByFamilyId(familyId);
    }
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get transactions');
    }

    let transactions = this.convertDatabaseItemsToTransactions(result.data || []);

    // Apply additional filters
    if (filters) {
      if (filters.minAmount !== undefined) {
        transactions = transactions.filter(t => t.amount >= filters.minAmount!);
      }
      if (filters.maxAmount !== undefined) {
        transactions = transactions.filter(t => t.amount <= filters.maxAmount!);
      }
      if (filters.tags && filters.tags.length > 0) {
        transactions = transactions.filter(t => 
          filters.tags!.some(tag => t.tags.includes(tag))
        );
      }
    }

    return transactions;
  }

  async getTransaction(familyId: string, transactionId: string): Promise<Transaction> {
    const result = await this.budgetRepository.findById(transactionId);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Transaction not found');
    }

    return this.convertDatabaseItemToTransaction(result.data);
  }

  async createTransaction(familyId: string, transactionData: CreateTransactionRequest): Promise<Transaction> {
    const now = new Date().toISOString();
    const dbItem = {
      id: this.generateId(),
      family_id: familyId,
      name: transactionData.description,
      amount: transactionData.amount,
      category: transactionData.category,
      type: transactionData.type,
      date: transactionData.date || now.split('T')[0],
      assigned_to: undefined, // Will be set based on createdBy if needed
      recurring: false,
      created_at: now,
      updated_at: now,
    };

    const result = await this.budgetRepository.create(dbItem);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create transaction');
    }

    return this.convertDatabaseItemToTransaction(result.data);
  }

  async updateTransaction(
    familyId: string, 
    transactionId: string, 
    updates: UpdateTransactionRequest
  ): Promise<Transaction> {
    const dbUpdates: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.description !== undefined) dbUpdates.name = updates.description;
    if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.date !== undefined) dbUpdates.date = updates.date;

    const result = await this.budgetRepository.update(transactionId, dbUpdates);
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update transaction');
    }

    return this.convertDatabaseItemToTransaction(result.data);
  }

  async deleteTransaction(familyId: string, transactionId: string): Promise<void> {
    const result = await this.budgetRepository.delete(transactionId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete transaction');
    }
  }

  // Budget Goals operations (simplified for now)
  async getBudgetGoals(familyId: string): Promise<BudgetGoal[]> {
    // For now, return empty array - budget goals will be implemented later
    return [];
  }

  async getBudgetGoal(familyId: string, goalId: string): Promise<BudgetGoal> {
    // For now, throw error - budget goals will be implemented later
    throw new Error('Budget goals not yet implemented');
  }

  async createBudgetGoal(familyId: string, goal: CreateBudgetGoalRequest): Promise<BudgetGoal> {
    // For now, throw error - budget goals will be implemented later
    throw new Error('Budget goals not yet implemented');
  }

  async updateBudgetGoal(
    familyId: string, 
    goalId: string, 
    updates: UpdateBudgetGoalRequest
  ): Promise<BudgetGoal> {
    // For now, throw error - budget goals will be implemented later
    throw new Error('Budget goals not yet implemented');
  }

  async deleteBudgetGoal(familyId: string, goalId: string): Promise<void> {
    // For now, throw error - budget goals will be implemented later
    throw new Error('Budget goals not yet implemented');
  }

  // Budget Stats operations
  async getBudgetStats(familyId: string, startDate?: string, endDate?: string): Promise<BudgetStats> {
    const start = startDate || this.getStartOfMonth();
    const end = endDate || this.getEndOfMonth();

    const summaryResult = await this.budgetRepository.getSummary(familyId, start, end);
    
    if (!summaryResult.success || !summaryResult.data) {
      throw new Error(summaryResult.error || 'Failed to get budget stats');
    }

    const summary = summaryResult.data;

    // Get trends for the last 6 months
    const trendsResult = await this.budgetRepository.getTrends(familyId, 6);
    const trends = trendsResult.success ? trendsResult.data || [] : [];

    // Convert category breakdown
    const categoryBreakdown: CategoryBreakdown[] = Object.entries(summary.categoryBreakdown || {})
      .map(([category, data]: [string, any]) => ({
        category,
        amount: data.expenses,
        percentage: summary.totalExpenses > 0 ? (data.expenses / summary.totalExpenses) * 100 : 0,
        trend: 'stable' as const, // Simplified for now
        color: this.getCategoryColor(category),
      }))
      .sort((a, b) => b.amount - a.amount);

    const budgetTrends: BudgetTrend[] = (trends || []).map((trend: any) => ({
      period: trend.month,
      income: trend.income,
      expenses: trend.expenses,
      balance: trend.balance,
    }));

    return {
      totalIncome: summary.totalIncome,
      totalExpenses: summary.totalExpenses,
      totalExpense: summary.totalExpenses, // Alias for backwards compatibility
      balance: summary.netAmount,
      monthlyIncome: summary.totalIncome, // Simplified - assuming current period is monthly
      monthlyExpenses: summary.totalExpenses,
      savingsRate: summary.totalIncome > 0 ? ((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100 : 0,
      categoryBreakdown,
      trends: budgetTrends,
    };
  }

  async getBudgetProjections(familyId: string): Promise<BudgetProjection[]> {
    // For now, return empty array - projections will be implemented later
    return [];
  }

  async getBudgetAnalytics(
    familyId: string, 
    period: 'week' | 'month' | 'quarter' | 'year'
  ): Promise<BudgetAnalytics> {
    // For now, return basic analytics - will be enhanced later
    const stats = await this.getBudgetStats(familyId);
    
    return {
      period,
      income: stats.trends,
      expenses: stats.trends,
      categories: stats.categoryBreakdown,
      goals: [], // Will be implemented when goals are added
      insights: [], // Will be implemented later
    };
  }

  // AI Recommendations operations (simplified for now)
  async getAIRecommendations(familyId: string): Promise<AIRecommendation[]> {
    // For now, return empty array - AI recommendations will be implemented later
    return [];
  }

  async dismissRecommendation(familyId: string, recommendationId: string): Promise<void> {
    // For now, do nothing - AI recommendations will be implemented later
  }

  // Shared Wallets operations (simplified for now)
  async getSharedWallets(familyId: string): Promise<SharedWallet[]> {
    // For now, return empty array - shared wallets will be implemented later
    return [];
  }

  async getSharedWallet(familyId: string, walletId: string): Promise<SharedWallet> {
    // For now, throw error - shared wallets will be implemented later
    throw new Error('Shared wallets not yet implemented');
  }

  async createSharedWallet(
    familyId: string, 
    wallet: Omit<SharedWallet, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<SharedWallet> {
    // For now, throw error - shared wallets will be implemented later
    throw new Error('Shared wallets not yet implemented');
  }

  // Budget Alerts operations (simplified for now)
  async getBudgetAlerts(familyId: string): Promise<BudgetAlert[]> {
    // For now, return empty array - alerts will be implemented later
    return [];
  }

  async markAlertAsRead(familyId: string, alertId: string): Promise<void> {
    // For now, do nothing - alerts will be implemented later
  }

  // Categories operations
  async getCategories(): Promise<string[]> {
    // Return default categories for now
    return [
      'Food & Dining',
      'Transportation',
      'Shopping',
      'Entertainment',
      'Bills & Utilities',
      'Healthcare',
      'Education',
      'Travel',
      'Personal Care',
      'Gifts & Donations',
      'Income',
      'Other'
    ];
  }

  async createCategory(name: string): Promise<string> {
    // For now, just return the name - categories will be enhanced later
    return name;
  }

  // Import/Export operations (simplified for now)
  async importTransactions(
    familyId: string, 
    file: FormData
  ): Promise<{ imported: number; errors: string[] }> {
    // For now, return success with 0 imports - import will be implemented later
    return { imported: 0, errors: [] };
  }

  async exportTransactions(
    familyId: string, 
    format: 'csv' | 'xlsx', 
    filters?: TransactionFilters
  ): Promise<Blob> {
    // For now, return empty blob - export will be implemented later
    return new Blob([''], { type: format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // Additional utility methods
  async getTransactionsByCategory(familyId: string, category: string): Promise<Transaction[]> {
    const result = await this.budgetRepository.findByCategory(familyId, category);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get transactions by category');
    }

    return this.convertDatabaseItemsToTransactions(result.data || []);
  }

  async getTransactionsByType(familyId: string, type: 'income' | 'expense'): Promise<Transaction[]> {
    const result = await this.budgetRepository.findByType(familyId, type);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get transactions by type');
    }

    return this.convertDatabaseItemsToTransactions(result.data || []);
  }

  async getCurrentMonthTransactions(familyId: string): Promise<Transaction[]> {
    const result = await this.budgetRepository.findCurrentMonth(familyId);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get current month transactions');
    }

    return this.convertDatabaseItemsToTransactions(result.data || []);
  }

  async getSpendingByCategory(familyId: string, startDate?: string, endDate?: string): Promise<Array<{
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }>> {
    const start = startDate || this.getStartOfMonth();
    const end = endDate || this.getEndOfMonth();

    const result = await this.budgetRepository.getSpendingByCategory(familyId, start, end);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get spending by category');
    }

    return result.data || [];
  }

  // Private helper methods
  private convertDatabaseItemToTransaction(dbItem: any): Transaction {
    return {
      id: dbItem.id,
      amount: dbItem.amount,
      category: dbItem.category,
      description: dbItem.name,
      date: dbItem.date,
      type: dbItem.type,
      familyId: dbItem.family_id,
      createdBy: dbItem.assigned_to || '', // Simplified mapping
      tags: [], // Not stored in current schema
      receipt: undefined, // Not stored in current schema
      location: undefined, // Not stored in current schema
      notes: undefined, // Not stored in current schema
    };
  }

  private convertDatabaseItemsToTransactions(dbItems: any[]): Transaction[] {
    return dbItems.map(dbItem => this.convertDatabaseItemToTransaction(dbItem));
  }

  private getCategoryColor(category: string): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    
    const index = category.length % colors.length;
    return colors[index];
  }

  private getStartOfMonth(): string {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  }

  private getEndOfMonth(): string {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const localBudgetService = new LocalBudgetService();