import { BaseRepository } from './BaseRepository';
import { BudgetItem, DatabaseResult } from '../../../types/database';

export class BudgetRepository extends BaseRepository<BudgetItem> {
  constructor() {
    super('budget_items');
  }

  /**
   * Find budget items by family ID
   */
  async findByFamilyId(familyId: string): Promise<DatabaseResult<BudgetItem[]>> {
    return await this.findAll({
      where: { family_id: familyId },
      orderBy: 'date',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find budget items by type (income/expense)
   */
  async findByType(familyId: string, type: BudgetItem['type']): Promise<DatabaseResult<BudgetItem[]>> {
    return await this.findAll({
      where: { family_id: familyId, type },
      orderBy: 'date',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find budget items by category
   */
  async findByCategory(familyId: string, category: string): Promise<DatabaseResult<BudgetItem[]>> {
    return await this.findAll({
      where: { family_id: familyId, category },
      orderBy: 'date',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find budget items assigned to a specific member
   */
  async findByAssignedTo(assignedTo: string): Promise<DatabaseResult<BudgetItem[]>> {
    return await this.findAll({
      where: { assigned_to: assignedTo },
      orderBy: 'date',
      orderDirection: 'DESC',
    });
  }

  /**
   * Find budget items by date range
   */
  async findByDateRange(familyId: string, startDate: string, endDate: string): Promise<DatabaseResult<BudgetItem[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND date >= ? 
          AND date <= ?
        ORDER BY date DESC
      `;
      
      return await this.executeCustomQuery(query, [familyId, startDate, endDate]);
    } catch (error) {
      console.error('Error finding budget items by date range:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find budget items for current month
   */
  async findCurrentMonth(familyId: string): Promise<DatabaseResult<BudgetItem[]>> {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

    return await this.findByDateRange(familyId, startOfMonth, endOfMonth);
  }

  /**
   * Find recurring budget items
   */
  async findRecurring(familyId: string): Promise<DatabaseResult<BudgetItem[]>> {
    return await this.findAll({
      where: { family_id: familyId, recurring: 1 }, // SQLite uses 1 for true
      orderBy: 'date',
      orderDirection: 'DESC',
    });
  }

  /**
   * Get budget summary for a date range
   */
  async getSummary(familyId: string, startDate: string, endDate: string): Promise<DatabaseResult<{
    totalIncome: number;
    totalExpenses: number;
    netAmount: number;
    itemCount: number;
    categoryBreakdown: Record<string, { income: number; expenses: number; count: number }>;
  }>> {
    try {
      // Get all items in date range
      const itemsResult = await this.findByDateRange(familyId, startDate, endDate);
      
      if (!itemsResult.success || !itemsResult.data) {
        return {
          success: false,
          error: 'Failed to fetch budget items',
        };
      }

      const items = itemsResult.data;
      let totalIncome = 0;
      let totalExpenses = 0;
      const categoryBreakdown: Record<string, { income: number; expenses: number; count: number }> = {};

      items.forEach(item => {
        if (item.type === 'income') {
          totalIncome += item.amount;
        } else {
          totalExpenses += item.amount;
        }

        if (!categoryBreakdown[item.category]) {
          categoryBreakdown[item.category] = { income: 0, expenses: 0, count: 0 };
        }

        if (item.type === 'income') {
          categoryBreakdown[item.category].income += item.amount;
        } else {
          categoryBreakdown[item.category].expenses += item.amount;
        }
        categoryBreakdown[item.category].count++;
      });

      return {
        success: true,
        data: {
          totalIncome,
          totalExpenses,
          netAmount: totalIncome - totalExpenses,
          itemCount: items.length,
          categoryBreakdown,
        },
      };
    } catch (error) {
      console.error('Error getting budget summary:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get monthly budget statistics
   */
  async getMonthlyStats(familyId: string, year: number, month: number): Promise<DatabaseResult<{
    income: number;
    expenses: number;
    balance: number;
    transactionCount: number;
    topCategories: Array<{ category: string; amount: number; type: string }>;
  }>> {
    try {
      const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
      const endDate = new Date(year, month, 0).toISOString().split('T')[0];

      const summaryResult = await this.getSummary(familyId, startDate, endDate);
      
      if (!summaryResult.success || !summaryResult.data) {
        return {
          success: false,
          error: 'Failed to get monthly summary',
        };
      }

      const summary = summaryResult.data;

      // Get top categories by amount
      const topCategories = Object.entries(summary.categoryBreakdown)
        .map(([category, data]) => ({
          category,
          amount: data.income + data.expenses,
          type: data.income > data.expenses ? 'income' : 'expense',
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      return {
        success: true,
        data: {
          income: summary.totalIncome,
          expenses: summary.totalExpenses,
          balance: summary.netAmount,
          transactionCount: summary.itemCount,
          topCategories,
        },
      };
    } catch (error) {
      console.error('Error getting monthly budget stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Search budget items by name
   */
  async search(familyId: string, searchTerm: string): Promise<DatabaseResult<BudgetItem[]>> {
    try {
      const query = `
        SELECT * FROM ${this.tableName}
        WHERE family_id = ? 
          AND name LIKE ?
        ORDER BY date DESC
      `;
      
      const searchPattern = `%${searchTerm}%`;
      return await this.executeCustomQuery(query, [familyId, searchPattern]);
    } catch (error) {
      console.error('Error searching budget items:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get unique categories for a family
   */
  async getCategories(familyId: string): Promise<DatabaseResult<string[]>> {
    try {
      const query = `
        SELECT DISTINCT category FROM ${this.tableName}
        WHERE family_id = ?
        ORDER BY category ASC
      `;
      
      const result = await this.executeCustomQuery(query, [familyId]);
      
      if (result.success && result.data) {
        const categories = result.data.map(row => row.category);
        return {
          success: true,
          data: categories,
        };
      } else {
        return {
          success: false,
          error: 'Failed to fetch categories',
        };
      }
    } catch (error) {
      console.error('Error getting budget categories:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get spending by category for a date range
   */
  async getSpendingByCategory(familyId: string, startDate: string, endDate: string): Promise<DatabaseResult<Array<{
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }>>> {
    try {
      const query = `
        SELECT 
          category,
          SUM(amount) as total_amount,
          COUNT(*) as count
        FROM ${this.tableName}
        WHERE family_id = ? 
          AND type = 'expense'
          AND date >= ? 
          AND date <= ?
        GROUP BY category
        ORDER BY total_amount DESC
      `;
      
      const result = await this.executeCustomQuery(query, [familyId, startDate, endDate]);
      
      if (result.success && result.data) {
        const totalSpending = result.data.reduce((sum, row) => sum + row.total_amount, 0);
        
        const categoryData = result.data.map(row => ({
          category: row.category,
          amount: row.total_amount,
          count: row.count,
          percentage: totalSpending > 0 ? (row.total_amount / totalSpending) * 100 : 0,
        }));

        return {
          success: true,
          data: categoryData,
        };
      } else {
        return {
          success: false,
          error: 'Failed to fetch spending by category',
        };
      }
    } catch (error) {
      console.error('Error getting spending by category:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get budget trends (monthly comparison)
   */
  async getTrends(familyId: string, months: number = 6): Promise<DatabaseResult<Array<{
    month: string;
    income: number;
    expenses: number;
    balance: number;
  }>>> {
    try {
      const trends: Array<{ month: string; income: number; expenses: number; balance: number }> = [];
      const today = new Date();

      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        
        const statsResult = await this.getMonthlyStats(familyId, year, month);
        
        if (statsResult.success && statsResult.data) {
          trends.push({
            month: `${year}-${month.toString().padStart(2, '0')}`,
            income: statsResult.data.income,
            expenses: statsResult.data.expenses,
            balance: statsResult.data.balance,
          });
        } else {
          trends.push({
            month: `${year}-${month.toString().padStart(2, '0')}`,
            income: 0,
            expenses: 0,
            balance: 0,
          });
        }
      }

      return {
        success: true,
        data: trends,
      };
    } catch (error) {
      console.error('Error getting budget trends:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  protected validateRecord(data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.family_id || typeof data.family_id !== 'string') {
      errors.push('Family ID is required');
    }

    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push('Budget item name is required and must be a non-empty string');
    }

    if (data.name && data.name.length > 200) {
      errors.push('Budget item name must be less than 200 characters');
    }

    if (typeof data.amount !== 'number' || data.amount <= 0) {
      errors.push('Amount must be a positive number');
    }

    if (!data.category || typeof data.category !== 'string' || data.category.trim().length === 0) {
      errors.push('Category is required and must be a non-empty string');
    }

    if (!data.type || !['income', 'expense'].includes(data.type)) {
      errors.push('Type must be either "income" or "expense"');
    }

    if (!data.date || isNaN(Date.parse(data.date))) {
      errors.push('Date is required and must be a valid date string');
    }

    if (data.recurring !== undefined && typeof data.recurring !== 'boolean') {
      errors.push('Recurring must be a boolean if provided');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}