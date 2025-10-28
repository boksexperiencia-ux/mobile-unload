export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  type: 'income' | 'expense';
  familyId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export const budgetApi = {
  getTransactions: async (familyId: string): Promise<Transaction[]> => {
    try {
      // For now, return mock data - replace with actual API call
      return [];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  },

  createTransaction: async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> => {
    try {
      // For now, return mock transaction - replace with actual API call
      const newTransaction: Transaction = {
        ...transaction,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return newTransaction;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  },

  updateTransaction: async (id: string, updates: Partial<Transaction>): Promise<Transaction> => {
    try {
      // For now, return mock transaction - replace with actual API call
      const updatedTransaction: Transaction = {
        id,
        amount: updates.amount || 0,
        description: updates.description || '',
        category: updates.category || 'other',
        date: updates.date || new Date().toISOString(),
        type: updates.type || 'expense',
        familyId: updates.familyId || 'current-family',
        createdBy: updates.createdBy || 'current-user',
        createdAt: updates.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return updatedTransaction;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  },

  deleteTransaction: async (id: string): Promise<void> => {
    try {
      console.log('Deleting transaction:', id);
      // Implement actual API call
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  getBudgetSummary: async (familyId: string): Promise<any> => {
    try {
      // For now, return mock data - replace with actual API call
      return {
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        categories: {},
      };
    } catch (error) {
      console.error('Error fetching budget summary:', error);
      return null;
    }
  },
};