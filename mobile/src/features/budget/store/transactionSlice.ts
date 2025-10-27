import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionService } from '../services/transactionService';
import {
  Transaction,
  CreateTransactionRequest,
  UpdateTransactionRequest,
} from '../types/budget';
import {
  TransactionCategory,
  TransactionSearchFilters,
  TransactionSuggestion,
  TransactionReceipt,
  TransactionImportResult,
  TransactionBulkImport,
} from '../types/transaction';

export interface TransactionState {
  transactions: Transaction[];
  categories: TransactionCategory[];
  suggestions: TransactionSuggestion[];
  receipts: Record<string, TransactionReceipt>;
  filters: TransactionSearchFilters;
  selectedTransaction: Transaction | null;
  isLoading: boolean;
  isLoadingCategories: boolean;
  isLoadingSuggestions: boolean;
  isImporting: boolean;
  isExporting: boolean;
  error: string | null;
  importResult: TransactionImportResult | null;
  lastSyncTime: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const initialState: TransactionState = {
  transactions: [],
  categories: [],
  suggestions: [],
  receipts: {},
  filters: {
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    limit: 20,
  },
  selectedTransaction: null,
  isLoading: false,
  isLoadingCategories: false,
  isLoadingSuggestions: false,
  isImporting: false,
  isExporting: false,
  error: null,
  importResult: null,
  lastSyncTime: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: false,
  },
};

// Async thunks
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchTransactions',
  async ({ familyId, filters }: { familyId: string; filters?: TransactionSearchFilters }) => {
    return await transactionService.getTransactions(familyId, filters);
  }
);

export const fetchTransaction = createAsyncThunk(
  'transactions/fetchTransaction',
  async ({ familyId, transactionId }: { familyId: string; transactionId: string }) => {
    return await transactionService.getTransaction(familyId, transactionId);
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/createTransaction',
  async ({ familyId, transaction }: { familyId: string; transaction: CreateTransactionRequest }) => {
    return await transactionService.createTransaction(familyId, transaction);
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/updateTransaction',
  async ({ 
    familyId, 
    transactionId, 
    updates 
  }: { 
    familyId: string; 
    transactionId: string; 
    updates: UpdateTransactionRequest;
  }) => {
    return await transactionService.updateTransaction(familyId, transactionId, updates);
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/deleteTransaction',
  async ({ familyId, transactionId }: { familyId: string; transactionId: string }) => {
    await transactionService.deleteTransaction(familyId, transactionId);
    return transactionId;
  }
);

export const fetchCategories = createAsyncThunk(
  'transactions/fetchCategories',
  async () => {
    return await transactionService.getCategories();
  }
);

export const createCategory = createAsyncThunk(
  'transactions/createCategory',
  async (category: Omit<TransactionCategory, 'id'>) => {
    return await transactionService.createCategory(category);
  }
);

export const fetchSuggestions = createAsyncThunk(
  'transactions/fetchSuggestions',
  async ({ familyId, query, limit }: { familyId: string; query: string; limit?: number }) => {
    return await transactionService.getTransactionSuggestions(familyId, query, limit);
  }
);

export const uploadReceipt = createAsyncThunk(
  'transactions/uploadReceipt',
  async ({ 
    familyId, 
    transactionId, 
    file 
  }: { 
    familyId: string; 
    transactionId: string; 
    file: File;
  }) => {
    return await transactionService.uploadReceipt(familyId, transactionId, file);
  }
);

export const fetchReceipt = createAsyncThunk(
  'transactions/fetchReceipt',
  async ({ familyId, receiptId }: { familyId: string; receiptId: string }) => {
    return await transactionService.getReceipt(familyId, receiptId);
  }
);

export const deleteReceipt = createAsyncThunk(
  'transactions/deleteReceipt',
  async ({ familyId, receiptId }: { familyId: string; receiptId: string }) => {
    await transactionService.deleteReceipt(familyId, receiptId);
    return receiptId;
  }
);

export const importTransactions = createAsyncThunk(
  'transactions/importTransactions',
  async ({ familyId, importData }: { familyId: string; importData: TransactionBulkImport }) => {
    return await transactionService.importTransactions(familyId, importData);
  }
);

export const exportTransactions = createAsyncThunk(
  'transactions/exportTransactions',
  async ({ 
    familyId, 
    format, 
    filters 
  }: { 
    familyId: string; 
    format: 'csv' | 'xlsx'; 
    filters?: TransactionSearchFilters;
  }) => {
    return await transactionService.exportTransactions(familyId, format, filters);
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<TransactionSearchFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      // Reset pagination when filters change
      if (action.payload.query !== undefined || 
          action.payload.category !== undefined || 
          action.payload.type !== undefined) {
        state.pagination.page = 1;
      }
    },
    clearFilters: (state) => {
      state.filters = {
        sortBy: 'date',
        sortOrder: 'desc',
        page: 1,
        limit: 20,
      };
      state.pagination.page = 1;
    },
    setSelectedTransaction: (state, action: PayloadAction<Transaction | null>) => {
      state.selectedTransaction = action.payload;
    },
    clearSuggestions: (state) => {
      state.suggestions = [];
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
      state.filters.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.pagination.limit = action.payload;
      state.filters.limit = action.payload;
      state.pagination.page = 1; // Reset to first page when changing limit
    },
    clearError: (state) => {
      state.error = null;
    },
    clearImportResult: (state) => {
      state.importResult = null;
    },
    updateLastSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    // Fetch transactions
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Handle pagination - append or replace based on page
        if (state.filters.page === 1) {
          state.transactions = action.payload;
        } else {
          // Append for pagination
          state.transactions = [...state.transactions, ...action.payload];
        }
        
        // Update pagination info
        state.pagination.total = action.payload.length;
        state.pagination.hasMore = action.payload.length === state.pagination.limit;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch transactions';
      });

    // Fetch single transaction
    builder
      .addCase(fetchTransaction.fulfilled, (state, action) => {
        state.selectedTransaction = action.payload;
        
        // Update in list if it exists
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      });

    // Create transaction
    builder
      .addCase(createTransaction.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions.unshift(action.payload);
        state.pagination.total += 1;
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create transaction';
      });

    // Update transaction
    builder
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
        if (state.selectedTransaction?.id === action.payload.id) {
          state.selectedTransaction = action.payload;
        }
      });

    // Delete transaction
    builder
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.transactions = state.transactions.filter(t => t.id !== action.payload);
        if (state.selectedTransaction?.id === action.payload) {
          state.selectedTransaction = null;
        }
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      });

    // Categories
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoadingCategories = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoadingCategories = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoadingCategories = false;
        state.error = action.error.message || 'Failed to fetch categories';
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.categories.push(action.payload);
      });

    // Suggestions
    builder
      .addCase(fetchSuggestions.pending, (state) => {
        state.isLoadingSuggestions = true;
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.isLoadingSuggestions = false;
        state.suggestions = action.payload;
      })
      .addCase(fetchSuggestions.rejected, (state, action) => {
        state.isLoadingSuggestions = false;
        // Don't set error for suggestions as it's not critical
      });

    // Receipts
    builder
      .addCase(uploadReceipt.fulfilled, (state, action) => {
        state.receipts[action.payload.id] = action.payload;
      })
      .addCase(fetchReceipt.fulfilled, (state, action) => {
        state.receipts[action.payload.id] = action.payload;
      })
      .addCase(deleteReceipt.fulfilled, (state, action) => {
        delete state.receipts[action.payload];
      });

    // Import/Export
    builder
      .addCase(importTransactions.pending, (state) => {
        state.isImporting = true;
        state.error = null;
        state.importResult = null;
      })
      .addCase(importTransactions.fulfilled, (state, action) => {
        state.isImporting = false;
        state.importResult = action.payload;
        // Refresh transactions after import
        // This would typically trigger a refetch
      })
      .addCase(importTransactions.rejected, (state, action) => {
        state.isImporting = false;
        state.error = action.error.message || 'Failed to import transactions';
      })
      .addCase(exportTransactions.pending, (state) => {
        state.isExporting = true;
        state.error = null;
      })
      .addCase(exportTransactions.fulfilled, (state) => {
        state.isExporting = false;
      })
      .addCase(exportTransactions.rejected, (state, action) => {
        state.isExporting = false;
        state.error = action.error.message || 'Failed to export transactions';
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setSelectedTransaction,
  clearSuggestions,
  setPage,
  setLimit,
  clearError,
  clearImportResult,
  updateLastSyncTime,
} = transactionSlice.actions;

export default transactionSlice.reducer;