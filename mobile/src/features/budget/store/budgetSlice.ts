import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { LocalBudgetService } from '../services/localBudgetService';
import {
  Transaction,
  BudgetGoal,
  BudgetStats,
  BudgetProjection,
  AIRecommendation,
  BudgetAlert,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  CreateBudgetGoalRequest,
  UpdateBudgetGoalRequest,
  TransactionFilters,
} from '../types/budget';

export interface BudgetState {
  transactions: Transaction[];
  goals: BudgetGoal[];
  stats: BudgetStats | null;
  projections: BudgetProjection[];
  recommendations: AIRecommendation[];
  alerts: BudgetAlert[];
  categories: string[];
  filters: TransactionFilters;
  isLoading: boolean;
  isLoadingTransactions: boolean;
  isLoadingGoals: boolean;
  isLoadingStats: boolean;
  error: string | null;
  lastSyncTime: string | null;
}

const initialState: BudgetState = {
  transactions: [],
  goals: [],
  stats: null,
  projections: [],
  recommendations: [],
  alerts: [],
  categories: [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Other',
  ],
  filters: {},
  isLoading: false,
  isLoadingTransactions: false,
  isLoadingGoals: false,
  isLoadingStats: false,
  error: null,
  lastSyncTime: null,
};

// Async thunks for local storage operations
export const fetchTransactions = createAsyncThunk(
  'budget/fetchTransactions',
  async ({ familyId, filters }: { familyId: string; filters?: TransactionFilters }) => {
    return await LocalBudgetService.getTransactions(familyId, filters);
  }
);

export const createTransaction = createAsyncThunk(
  'budget/createTransaction',
  async ({ familyId, transaction }: { familyId: string; transaction: CreateTransactionRequest }, { dispatch }) => {
    const result = await LocalBudgetService.createTransaction(familyId, transaction);
    // Optimistic update - the result is already in local storage
    return result;
  }
);

export const updateTransaction = createAsyncThunk(
  'budget/updateTransaction',
  async ({ 
    familyId, 
    transactionId, 
    updates 
  }: { 
    familyId: string; 
    transactionId: string; 
    updates: UpdateTransactionRequest;
  }) => {
    return await LocalBudgetService.updateTransaction(familyId, transactionId, updates);
  }
);

export const deleteTransaction = createAsyncThunk(
  'budget/deleteTransaction',
  async ({ familyId, transactionId }: { familyId: string; transactionId: string }) => {
    await LocalBudgetService.deleteTransaction(familyId, transactionId);
    return transactionId;
  }
);

export const fetchBudgetGoals = createAsyncThunk(
  'budget/fetchBudgetGoals',
  async (familyId: string) => {
    return await LocalBudgetService.getBudgetGoals(familyId);
  }
);

export const createBudgetGoal = createAsyncThunk(
  'budget/createBudgetGoal',
  async ({ familyId, goal }: { familyId: string; goal: CreateBudgetGoalRequest }) => {
    return await LocalBudgetService.createBudgetGoal(familyId, goal);
  }
);

export const updateBudgetGoal = createAsyncThunk(
  'budget/updateBudgetGoal',
  async ({ 
    familyId, 
    goalId, 
    updates 
  }: { 
    familyId: string; 
    goalId: string; 
    updates: UpdateBudgetGoalRequest;
  }) => {
    return await LocalBudgetService.updateBudgetGoal(familyId, goalId, updates);
  }
);

export const deleteBudgetGoal = createAsyncThunk(
  'budget/deleteBudgetGoal',
  async ({ familyId, goalId }: { familyId: string; goalId: string }) => {
    await LocalBudgetService.deleteBudgetGoal(familyId, goalId);
    return goalId;
  }
);

export const fetchBudgetStats = createAsyncThunk(
  'budget/fetchBudgetStats',
  async ({ familyId, startDate, endDate }: { 
    familyId: string; 
    startDate?: string; 
    endDate?: string;
  }) => {
    return await LocalBudgetService.getBudgetStats(familyId, startDate, endDate);
  }
);

export const fetchAIRecommendations = createAsyncThunk(
  'budget/fetchAIRecommendations',
  async (familyId: string) => {
    return await LocalBudgetService.getAIRecommendations(familyId);
  }
);

export const dismissRecommendation = createAsyncThunk(
  'budget/dismissRecommendation',
  async ({ familyId, recommendationId }: { familyId: string; recommendationId: string }) => {
    await LocalBudgetService.dismissRecommendation(familyId, recommendationId);
    return recommendationId;
  }
);

// Generate AI recommendations thunk
export const generateAIRecommendations = createAsyncThunk(
  'budget/generateAIRecommendations',
  async ({ familyId, transactions, goals, stats }: {
    familyId: string;
    transactions: Transaction[];
    goals: BudgetGoal[];
    stats: BudgetStats;
  }) => {
    return await LocalBudgetService.generateAIRecommendations(familyId, transactions, goals, stats);
  }
);

// Fetch budget alerts thunk
export const fetchBudgetAlerts = createAsyncThunk(
  'budget/fetchBudgetAlerts',
  async (familyId: string) => {
    return await LocalBudgetService.getBudgetAlerts(familyId);
  }
);

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setFilters: (state, action: PayloadAction<TransactionFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    setProjections: (state, action: PayloadAction<BudgetProjection[]>) => {
      state.projections = action.payload;
    },
    setRecommendations: (state, action: PayloadAction<AIRecommendation[]>) => {
      state.recommendations = action.payload;
    },
    addLocalRecommendations: (state, action: PayloadAction<AIRecommendation[]>) => {
      // Add local recommendations without duplicating server ones
      const existingIds = new Set(state.recommendations.map(r => r.id));
      const newRecommendations = action.payload.filter(r => !existingIds.has(r.id));
      state.recommendations = [...state.recommendations, ...newRecommendations];
    },
    setAlerts: (state, action: PayloadAction<BudgetAlert[]>) => {
      state.alerts = action.payload;
    },
    addAlert: (state, action: PayloadAction<BudgetAlert>) => {
      state.alerts.unshift(action.payload);
    },
    markAlertAsRead: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload);
      if (alert) {
        alert.readAt = new Date().toISOString();
      }
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
      state.isLoadingTransactions = false;
      state.isLoadingGoals = false;
      state.isLoadingStats = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateLastSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    // Transactions
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoadingTransactions = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoadingTransactions = false;
        state.transactions = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoadingTransactions = false;
        state.error = action.error.message || 'Failed to fetch transactions';
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.transactions.unshift(action.payload);
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.transactions = state.transactions.filter(t => t.id !== action.payload);
      })
      
    // Budget Goals
    builder
      .addCase(fetchBudgetGoals.pending, (state) => {
        state.isLoadingGoals = true;
        state.error = null;
      })
      .addCase(fetchBudgetGoals.fulfilled, (state, action) => {
        state.isLoadingGoals = false;
        state.goals = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchBudgetGoals.rejected, (state, action) => {
        state.isLoadingGoals = false;
        state.error = action.error.message || 'Failed to fetch budget goals';
      })
      .addCase(createBudgetGoal.fulfilled, (state, action) => {
        state.goals.push(action.payload);
      })
      .addCase(updateBudgetGoal.fulfilled, (state, action) => {
        const index = state.goals.findIndex(g => g.id === action.payload.id);
        if (index !== -1) {
          state.goals[index] = action.payload;
        }
      })
      .addCase(deleteBudgetGoal.fulfilled, (state, action) => {
        state.goals = state.goals.filter(g => g.id !== action.payload);
      })
      
    // Budget Stats
    builder
      .addCase(fetchBudgetStats.pending, (state) => {
        state.isLoadingStats = true;
        state.error = null;
      })
      .addCase(fetchBudgetStats.fulfilled, (state, action) => {
        state.isLoadingStats = false;
        state.stats = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchBudgetStats.rejected, (state, action) => {
        state.isLoadingStats = false;
        state.error = action.error.message || 'Failed to fetch budget stats';
      })
      
    // AI Recommendations
    builder
      .addCase(fetchAIRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      })
      .addCase(generateAIRecommendations.fulfilled, (state, action) => {
        // Add generated recommendations to existing ones
        const existingIds = new Set(state.recommendations.map(r => r.id));
        const newRecommendations = action.payload.filter(r => !existingIds.has(r.id));
        state.recommendations = [...state.recommendations, ...newRecommendations];
      })
      .addCase(dismissRecommendation.fulfilled, (state, action) => {
        const recommendation = state.recommendations.find(r => r.id === action.payload);
        if (recommendation) {
          recommendation.dismissedAt = new Date().toISOString();
        }
      })
      .addCase(fetchBudgetAlerts.fulfilled, (state, action) => {
        state.alerts = action.payload;
      });
  },
});

export const {
  setLoading,
  setFilters,
  clearFilters,
  setProjections,
  setRecommendations,
  addLocalRecommendations,
  setAlerts,
  addAlert,
  markAlertAsRead,
  setError,
  clearError,
  updateLastSyncTime,
} = budgetSlice.actions;

// Export async thunks
export {
  fetchTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  fetchBudgetGoals,
  createBudgetGoal,
  updateBudgetGoal,
  deleteBudgetGoal,
  fetchBudgetStats,
  fetchAIRecommendations,
  generateAIRecommendations,
  dismissRecommendation,
  fetchBudgetAlerts,
};

export default budgetSlice.reducer;