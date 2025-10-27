import { budgetApi } from './budgetApi';
import {
  Transaction,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  TransactionFilters,
} from '../types/budget';
import {
  TransactionCategory,
  TransactionImportResult,
  TransactionBulkImport,
  TransactionSearchFilters,
  TransactionSuggestion,
  TransactionReceipt,
  TransactionValidation,
  ALL_DEFAULT_CATEGORIES,
} from '../types/transaction';

class TransactionService {
  // Transaction CRUD operations
  async getTransactions(
    familyId: string,
    filters?: TransactionSearchFilters
  ): Promise<Transaction[]> {
    const apiFilters: TransactionFilters = {
      startDate: filters?.startDate,
      endDate: filters?.endDate,
      category: filters?.category,
      type: filters?.type,
      minAmount: filters?.minAmount,
      maxAmount: filters?.maxAmount,
      tags: filters?.tags,
      search: filters?.query,
    };

    const transactions = await budgetApi.getTransactions(familyId, apiFilters);
    
    // Apply client-side sorting and pagination if needed
    let sortedTransactions = [...transactions];
    
    if (filters?.sortBy) {
      sortedTransactions.sort((a, b) => {
        const aValue = this.getSortValue(a, filters.sortBy!);
        const bValue = this.getSortValue(b, filters.sortBy!);
        
        if (filters.sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });
    }

    // Apply pagination
    if (filters?.page && filters?.limit) {
      const start = (filters.page - 1) * filters.limit;
      const end = start + filters.limit;
      sortedTransactions = sortedTransactions.slice(start, end);
    }

    return sortedTransactions;
  }

  async getTransaction(familyId: string, transactionId: string): Promise<Transaction> {
    return budgetApi.getTransaction(familyId, transactionId);
  }

  async createTransaction(
    familyId: string,
    transaction: CreateTransactionRequest
  ): Promise<Transaction> {
    // Validate transaction before creating
    const validation = this.validateTransaction(transaction);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    return budgetApi.createTransaction(familyId, transaction);
  }

  async updateTransaction(
    familyId: string,
    transactionId: string,
    updates: UpdateTransactionRequest
  ): Promise<Transaction> {
    // Validate updates if they contain critical fields
    if (updates.amount !== undefined || updates.type !== undefined) {
      const validation = this.validateTransactionUpdate(updates);
      if (!validation.isValid) {
        throw new Error(`Validation failed: ${validation.errors.map(e => e.message).join(', ')}`);
      }
    }

    return budgetApi.updateTransaction(familyId, transactionId, updates);
  }

  async deleteTransaction(familyId: string, transactionId: string): Promise<void> {
    return budgetApi.deleteTransaction(familyId, transactionId);
  }

  // Category management
  async getCategories(): Promise<TransactionCategory[]> {
    try {
      const apiCategories = await budgetApi.getCategories();
      // Convert API categories to TransactionCategory format
      return this.convertApiCategoriesToTransactionCategories(apiCategories);
    } catch (error) {
      // Fallback to default categories if API fails
      console.warn('Failed to fetch categories from API, using defaults:', error);
      return ALL_DEFAULT_CATEGORIES;
    }
  }

  async createCategory(category: Omit<TransactionCategory, 'id'>): Promise<TransactionCategory> {
    const categoryName = await budgetApi.createCategory(category.name);
    return {
      id: categoryName.toLowerCase().replace(/\s+/g, '-'),
      ...category,
    };
  }

  // Transaction suggestions
  async getTransactionSuggestions(
    familyId: string,
    query: string,
    limit: number = 5
  ): Promise<TransactionSuggestion[]> {
    try {
      // Get recent transactions for pattern matching
      const recentTransactions = await this.getTransactions(familyId, {
        limit: 100,
        sortBy: 'date',
        sortOrder: 'desc',
      });

      return this.generateSuggestions(recentTransactions, query, limit);
    } catch (error) {
      console.error('Failed to get transaction suggestions:', error);
      return [];
    }
  }

  // Receipt management
  async uploadReceipt(
    familyId: string,
    transactionId: string,
    file: File
  ): Promise<TransactionReceipt> {
    const formData = new FormData();
    formData.append('receipt', file);
    formData.append('transactionId', transactionId);

    // This would be implemented in the API
    const response = await fetch(`/api/budget/families/${familyId}/receipts`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload receipt');
    }

    return response.json();
  }

  async getReceipt(familyId: string, receiptId: string): Promise<TransactionReceipt> {
    const response = await fetch(`/api/budget/families/${familyId}/receipts/${receiptId}`);
    
    if (!response.ok) {
      throw new Error('Failed to get receipt');
    }

    return response.json();
  }

  async deleteReceipt(familyId: string, receiptId: string): Promise<void> {
    const response = await fetch(`/api/budget/families/${familyId}/receipts/${receiptId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete receipt');
    }
  }

  // Bulk import
  async importTransactions(
    familyId: string,
    importData: TransactionBulkImport
  ): Promise<TransactionImportResult> {
    const formData = new FormData();
    formData.append('file', importData.file);
    formData.append('format', importData.format);
    formData.append('mapping', JSON.stringify(importData.mapping));

    return budgetApi.importTransactions(familyId, formData);
  }

  // Export transactions
  async exportTransactions(
    familyId: string,
    format: 'csv' | 'xlsx',
    filters?: TransactionSearchFilters
  ): Promise<Blob> {
    const apiFilters: TransactionFilters = {
      startDate: filters?.startDate,
      endDate: filters?.endDate,
      category: filters?.category,
      type: filters?.type,
      minAmount: filters?.minAmount,
      maxAmount: filters?.maxAmount,
      tags: filters?.tags,
      search: filters?.query,
    };

    return budgetApi.exportTransactions(familyId, format, apiFilters);
  }

  // Validation
  validateTransaction(transaction: CreateTransactionRequest): TransactionValidation {
    const errors = [];
    const warnings = [];

    // Required fields
    if (!transaction.amount || transaction.amount <= 0) {
      errors.push({
        field: 'amount',
        message: 'Amount must be greater than 0',
        code: 'INVALID_AMOUNT',
      });
    }

    if (!transaction.description || transaction.description.trim().length === 0) {
      errors.push({
        field: 'description',
        message: 'Description is required',
        code: 'MISSING_DESCRIPTION',
      });
    }

    if (!transaction.category || transaction.category.trim().length === 0) {
      errors.push({
        field: 'category',
        message: 'Category is required',
        code: 'MISSING_CATEGORY',
      });
    }

    if (!transaction.type || !['income', 'expense'].includes(transaction.type)) {
      errors.push({
        field: 'type',
        message: 'Type must be either income or expense',
        code: 'INVALID_TYPE',
      });
    }

    // Warnings
    if (transaction.amount && transaction.amount > 10000) {
      warnings.push({
        field: 'amount',
        message: 'Large transaction amount detected',
        code: 'LARGE_AMOUNT',
      });
    }

    if (transaction.description && transaction.description.length > 100) {
      warnings.push({
        field: 'description',
        message: 'Description is quite long',
        code: 'LONG_DESCRIPTION',
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  validateTransactionUpdate(updates: UpdateTransactionRequest): TransactionValidation {
    const errors = [];
    const warnings = [];

    if (updates.amount !== undefined && updates.amount <= 0) {
      errors.push({
        field: 'amount',
        message: 'Amount must be greater than 0',
        code: 'INVALID_AMOUNT',
      });
    }

    if (updates.description !== undefined && updates.description.trim().length === 0) {
      errors.push({
        field: 'description',
        message: 'Description cannot be empty',
        code: 'EMPTY_DESCRIPTION',
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // Helper methods
  private getSortValue(transaction: Transaction, sortBy: string): any {
    switch (sortBy) {
      case 'date':
        return new Date(transaction.date).getTime();
      case 'amount':
        return transaction.amount;
      case 'category':
        return transaction.category.toLowerCase();
      case 'description':
        return transaction.description.toLowerCase();
      default:
        return transaction.date;
    }
  }

  private convertApiCategoriesToTransactionCategories(apiCategories: string[]): TransactionCategory[] {
    return apiCategories.map((name, index) => {
      const defaultCategory = ALL_DEFAULT_CATEGORIES.find(
        cat => cat.name.toLowerCase() === name.toLowerCase()
      );

      if (defaultCategory) {
        return defaultCategory;
      }

      // Create a new category if not found in defaults
      return {
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        icon: 'help-circle',
        color: '#BDC3C7',
        type: 'expense' as const,
        isDefault: false,
      };
    });
  }

  private generateSuggestions(
    transactions: Transaction[],
    query: string,
    limit: number
  ): TransactionSuggestion[] {
    const suggestions: TransactionSuggestion[] = [];
    const queryLower = query.toLowerCase();

    // Find matching transactions by description
    const matchingTransactions = transactions.filter(t =>
      t.description.toLowerCase().includes(queryLower)
    );

    // Group by description and calculate frequency
    const descriptionGroups = matchingTransactions.reduce((groups, transaction) => {
      const key = transaction.description.toLowerCase();
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(transaction);
      return groups;
    }, {} as Record<string, Transaction[]>);

    // Create suggestions from groups
    Object.entries(descriptionGroups).forEach(([description, groupTransactions]) => {
      const mostRecent = groupTransactions[0];
      const avgAmount = groupTransactions.reduce((sum, t) => sum + t.amount, 0) / groupTransactions.length;
      
      suggestions.push({
        id: `suggestion-${description}`,
        description: mostRecent.description,
        category: mostRecent.category,
        amount: Math.round(avgAmount * 100) / 100,
        confidence: Math.min(groupTransactions.length / 10, 1),
        source: 'history',
      });
    });

    // Sort by confidence and limit
    return suggestions
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);
  }
}

export const transactionService = new TransactionService();