import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { SharedWalletService } from '../services/sharedWalletService';
import {
  SharedWallet,
  SharedTransaction,
  WalletContribution,
  BudgetApprovalRequest,
  WalletAnalytics,
  SpendingLimit,
  ParentalControl,
  CreateSharedWalletRequest,
  UpdateSharedWalletRequest,
  AddParticipantRequest,
  UpdateParticipantRequest,
  CreateWalletRuleRequest,
  CreateSharedTransactionRequest,
  CreateContributionRequest,
  CreateApprovalRequest,
  WalletRule,
} from '../types/sharedWallet';

export interface SharedWalletState {
  wallets: SharedWallet[];
  currentWallet: SharedWallet | null;
  transactions: SharedTransaction[];
  contributions: WalletContribution[];
  approvalRequests: BudgetApprovalRequest[];
  analytics: WalletAnalytics | null;
  spendingLimits: SpendingLimit[];
  parentalControls: ParentalControl[];
  walletRules: WalletRule[];
  isLoading: boolean;
  isLoadingWallets: boolean;
  isLoadingTransactions: boolean;
  isLoadingAnalytics: boolean;
  error: string | null;
  lastSyncTime: string | null;
}

const initialState: SharedWalletState = {
  wallets: [],
  currentWallet: null,
  transactions: [],
  contributions: [],
  approvalRequests: [],
  analytics: null,
  spendingLimits: [],
  parentalControls: [],
  walletRules: [],
  isLoading: false,
  isLoadingWallets: false,
  isLoadingTransactions: false,
  isLoadingAnalytics: false,
  error: null,
  lastSyncTime: null,
};

// Async thunks for shared wallet operations
export const fetchSharedWallets = createAsyncThunk(
  'sharedWallet/fetchSharedWallets',
  async (familyId: string) => {
    return await SharedWalletService.getSharedWallets(familyId);
  }
);

export const fetchSharedWallet = createAsyncThunk(
  'sharedWallet/fetchSharedWallet',
  async ({ familyId, walletId }: { familyId: string; walletId: string }) => {
    return await SharedWalletService.getSharedWallet(familyId, walletId);
  }
);

export const createSharedWallet = createAsyncThunk(
  'sharedWallet/createSharedWallet',
  async ({ familyId, wallet }: { familyId: string; wallet: CreateSharedWalletRequest }) => {
    return await SharedWalletService.createSharedWallet(familyId, wallet);
  }
);

export const updateSharedWallet = createAsyncThunk(
  'sharedWallet/updateSharedWallet',
  async ({
    familyId,
    walletId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    updates: UpdateSharedWalletRequest;
  }) => {
    return await SharedWalletService.updateSharedWallet(familyId, walletId, updates);
  }
);

export const deleteSharedWallet = createAsyncThunk(
  'sharedWallet/deleteSharedWallet',
  async ({ familyId, walletId }: { familyId: string; walletId: string }) => {
    await SharedWalletService.deleteSharedWallet(familyId, walletId);
    return walletId;
  }
);

// Participant management thunks
export const addParticipant = createAsyncThunk(
  'sharedWallet/addParticipant',
  async ({
    familyId,
    walletId,
    participant,
  }: {
    familyId: string;
    walletId: string;
    participant: AddParticipantRequest;
  }) => {
    return await SharedWalletService.addParticipant(familyId, walletId, participant);
  }
);

export const updateParticipant = createAsyncThunk(
  'sharedWallet/updateParticipant',
  async ({
    familyId,
    walletId,
    userId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    userId: string;
    updates: UpdateParticipantRequest;
  }) => {
    return await SharedWalletService.updateParticipant(familyId, walletId, userId, updates);
  }
);

export const removeParticipant = createAsyncThunk(
  'sharedWallet/removeParticipant',
  async ({ familyId, walletId, userId }: { familyId: string; walletId: string; userId: string }) => {
    return await SharedWalletService.removeParticipant(familyId, walletId, userId);
  }
);

// Wallet rules thunks
export const fetchWalletRules = createAsyncThunk(
  'sharedWallet/fetchWalletRules',
  async ({ familyId, walletId }: { familyId: string; walletId: string }) => {
    return await SharedWalletService.getWalletRules(familyId, walletId);
  }
);

export const createWalletRule = createAsyncThunk(
  'sharedWallet/createWalletRule',
  async ({
    familyId,
    walletId,
    rule,
  }: {
    familyId: string;
    walletId: string;
    rule: CreateWalletRuleRequest;
  }) => {
    return await SharedWalletService.createWalletRule(familyId, walletId, rule);
  }
);

export const updateWalletRule = createAsyncThunk(
  'sharedWallet/updateWalletRule',
  async ({
    familyId,
    walletId,
    ruleId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    ruleId: string;
    updates: Partial<CreateWalletRuleRequest>;
  }) => {
    return await SharedWalletService.updateWalletRule(familyId, walletId, ruleId, updates);
  }
);

export const deleteWalletRule = createAsyncThunk(
  'sharedWallet/deleteWalletRule',
  async ({ familyId, walletId, ruleId }: { familyId: string; walletId: string; ruleId: string }) => {
    await SharedWalletService.deleteWalletRule(familyId, walletId, ruleId);
    return ruleId;
  }
);

export const toggleWalletRule = createAsyncThunk(
  'sharedWallet/toggleWalletRule',
  async ({
    familyId,
    walletId,
    ruleId,
    active,
  }: {
    familyId: string;
    walletId: string;
    ruleId: string;
    active: boolean;
  }) => {
    return await SharedWalletService.toggleWalletRule(familyId, walletId, ruleId, active);
  }
);

// Shared transactions thunks
export const fetchSharedTransactions = createAsyncThunk(
  'sharedWallet/fetchSharedTransactions',
  async ({
    familyId,
    walletId,
    filters,
  }: {
    familyId: string;
    walletId: string;
    filters?: {
      startDate?: string;
      endDate?: string;
      category?: string;
      type?: 'income' | 'expense';
      status?: 'pending' | 'approved' | 'rejected';
      createdBy?: string;
    };
  }) => {
    return await SharedWalletService.getSharedTransactions(familyId, walletId, filters);
  }
);

export const createSharedTransaction = createAsyncThunk(
  'sharedWallet/createSharedTransaction',
  async ({
    familyId,
    walletId,
    transaction,
  }: {
    familyId: string;
    walletId: string;
    transaction: CreateSharedTransactionRequest;
  }) => {
    return await SharedWalletService.createSharedTransaction(familyId, walletId, transaction);
  }
);

export const updateSharedTransaction = createAsyncThunk(
  'sharedWallet/updateSharedTransaction',
  async ({
    familyId,
    walletId,
    transactionId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
    updates: Partial<CreateSharedTransactionRequest>;
  }) => {
    return await SharedWalletService.updateSharedTransaction(familyId, walletId, transactionId, updates);
  }
);

export const deleteSharedTransaction = createAsyncThunk(
  'sharedWallet/deleteSharedTransaction',
  async ({
    familyId,
    walletId,
    transactionId,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
  }) => {
    await SharedWalletService.deleteSharedTransaction(familyId, walletId, transactionId);
    return transactionId;
  }
);

export const approveTransaction = createAsyncThunk(
  'sharedWallet/approveTransaction',
  async ({
    familyId,
    walletId,
    transactionId,
    comment,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
    comment?: string;
  }) => {
    return await SharedWalletService.approveTransaction(familyId, walletId, transactionId, comment);
  }
);

export const rejectTransaction = createAsyncThunk(
  'sharedWallet/rejectTransaction',
  async ({
    familyId,
    walletId,
    transactionId,
    comment,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
    comment?: string;
  }) => {
    return await SharedWalletService.rejectTransaction(familyId, walletId, transactionId, comment);
  }
);

// Expense splitting thunks
export const acceptExpenseSplit = createAsyncThunk(
  'sharedWallet/acceptExpenseSplit',
  async ({
    familyId,
    walletId,
    transactionId,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
  }) => {
    return await SharedWalletService.acceptExpenseSplit(familyId, walletId, transactionId);
  }
);

export const disputeExpenseSplit = createAsyncThunk(
  'sharedWallet/disputeExpenseSplit',
  async ({
    familyId,
    walletId,
    transactionId,
    reason,
  }: {
    familyId: string;
    walletId: string;
    transactionId: string;
    reason: string;
  }) => {
    return await SharedWalletService.disputeExpenseSplit(familyId, walletId, transactionId, reason);
  }
);

// Contributions thunks
export const fetchContributions = createAsyncThunk(
  'sharedWallet/fetchContributions',
  async ({
    familyId,
    walletId,
    userId,
  }: {
    familyId: string;
    walletId: string;
    userId?: string;
  }) => {
    return await SharedWalletService.getContributions(familyId, walletId, userId);
  }
);

export const createContribution = createAsyncThunk(
  'sharedWallet/createContribution',
  async ({
    familyId,
    walletId,
    contribution,
  }: {
    familyId: string;
    walletId: string;
    contribution: CreateContributionRequest;
  }) => {
    return await SharedWalletService.createContribution(familyId, walletId, contribution);
  }
);

// Approval requests thunks
export const fetchApprovalRequests = createAsyncThunk(
  'sharedWallet/fetchApprovalRequests',
  async ({
    familyId,
    walletId,
    status,
  }: {
    familyId: string;
    walletId: string;
    status?: 'pending' | 'approved' | 'rejected';
  }) => {
    return await SharedWalletService.getApprovalRequests(familyId, walletId, status);
  }
);

export const createApprovalRequest = createAsyncThunk(
  'sharedWallet/createApprovalRequest',
  async ({
    familyId,
    walletId,
    request,
  }: {
    familyId: string;
    walletId: string;
    request: CreateApprovalRequest;
  }) => {
    return await SharedWalletService.createApprovalRequest(familyId, walletId, request);
  }
);

export const respondToApprovalRequest = createAsyncThunk(
  'sharedWallet/respondToApprovalRequest',
  async ({
    familyId,
    walletId,
    requestId,
    response,
    comment,
  }: {
    familyId: string;
    walletId: string;
    requestId: string;
    response: 'approved' | 'rejected';
    comment?: string;
  }) => {
    return await SharedWalletService.respondToApprovalRequest(
      familyId,
      walletId,
      requestId,
      response,
      comment
    );
  }
);

// Analytics thunks
export const fetchWalletAnalytics = createAsyncThunk(
  'sharedWallet/fetchWalletAnalytics',
  async ({
    familyId,
    walletId,
    period,
  }: {
    familyId: string;
    walletId: string;
    period?: 'week' | 'month' | 'quarter' | 'year';
  }) => {
    return await SharedWalletService.getWalletAnalytics(familyId, walletId, period);
  }
);

// Spending limits thunks
export const fetchSpendingLimits = createAsyncThunk(
  'sharedWallet/fetchSpendingLimits',
  async ({ familyId, walletId }: { familyId: string; walletId: string }) => {
    return await SharedWalletService.getSpendingLimits(familyId, walletId);
  }
);

export const createSpendingLimit = createAsyncThunk(
  'sharedWallet/createSpendingLimit',
  async ({
    familyId,
    walletId,
    limit,
  }: {
    familyId: string;
    walletId: string;
    limit: Omit<SpendingLimit, 'id' | 'currentSpent' | 'resetDate'>;
  }) => {
    return await SharedWalletService.createSpendingLimit(familyId, walletId, limit);
  }
);

export const updateSpendingLimit = createAsyncThunk(
  'sharedWallet/updateSpendingLimit',
  async ({
    familyId,
    walletId,
    limitId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    limitId: string;
    updates: Partial<SpendingLimit>;
  }) => {
    return await SharedWalletService.updateSpendingLimit(familyId, walletId, limitId, updates);
  }
);

export const deleteSpendingLimit = createAsyncThunk(
  'sharedWallet/deleteSpendingLimit',
  async ({ familyId, walletId, limitId }: { familyId: string; walletId: string; limitId: string }) => {
    await SharedWalletService.deleteSpendingLimit(familyId, walletId, limitId);
    return limitId;
  }
);

// Parental controls thunks
export const fetchParentalControls = createAsyncThunk(
  'sharedWallet/fetchParentalControls',
  async ({ familyId, walletId }: { familyId: string; walletId: string }) => {
    return await SharedWalletService.getParentalControls(familyId, walletId);
  }
);

export const createParentalControl = createAsyncThunk(
  'sharedWallet/createParentalControl',
  async ({
    familyId,
    walletId,
    control,
  }: {
    familyId: string;
    walletId: string;
    control: Omit<ParentalControl, 'id' | 'createdAt' | 'updatedAt'>;
  }) => {
    return await SharedWalletService.createParentalControl(familyId, walletId, control);
  }
);

export const updateParentalControl = createAsyncThunk(
  'sharedWallet/updateParentalControl',
  async ({
    familyId,
    walletId,
    controlId,
    updates,
  }: {
    familyId: string;
    walletId: string;
    controlId: string;
    updates: Partial<ParentalControl>;
  }) => {
    return await SharedWalletService.updateParentalControl(familyId, walletId, controlId, updates);
  }
);

export const deleteParentalControl = createAsyncThunk(
  'sharedWallet/deleteParentalControl',
  async ({ familyId, walletId, controlId }: { familyId: string; walletId: string; controlId: string }) => {
    await SharedWalletService.deleteParentalControl(familyId, walletId, controlId);
    return controlId;
  }
);

const sharedWalletSlice = createSlice({
  name: 'sharedWallet',
  initialState,
  reducers: {
    setCurrentWallet: (state, action: PayloadAction<SharedWallet | null>) => {
      state.currentWallet = action.payload;
    },
    clearCurrentWallet: (state) => {
      state.currentWallet = null;
      state.transactions = [];
      state.contributions = [];
      state.approvalRequests = [];
      state.analytics = null;
      state.spendingLimits = [];
      state.parentalControls = [];
      state.walletRules = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
      state.isLoadingWallets = false;
      state.isLoadingTransactions = false;
      state.isLoadingAnalytics = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateLastSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    // Shared Wallets
    builder
      .addCase(fetchSharedWallets.pending, (state) => {
        state.isLoadingWallets = true;
        state.error = null;
      })
      .addCase(fetchSharedWallets.fulfilled, (state, action) => {
        state.isLoadingWallets = false;
        state.wallets = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchSharedWallets.rejected, (state, action) => {
        state.isLoadingWallets = false;
        state.error = action.error.message || 'Failed to fetch shared wallets';
      })
      .addCase(fetchSharedWallet.fulfilled, (state, action) => {
        state.currentWallet = action.payload;
        // Update wallet in list if it exists
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
      })
      .addCase(createSharedWallet.fulfilled, (state, action) => {
        state.wallets.push(action.payload);
      })
      .addCase(updateSharedWallet.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        if (state.currentWallet?.id === action.payload.id) {
          state.currentWallet = action.payload;
        }
      })
      .addCase(deleteSharedWallet.fulfilled, (state, action) => {
        state.wallets = state.wallets.filter(w => w.id !== action.payload);
        if (state.currentWallet?.id === action.payload) {
          state.currentWallet = null;
        }
      })

    // Participants
    builder
      .addCase(addParticipant.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        if (state.currentWallet?.id === action.payload.id) {
          state.currentWallet = action.payload;
        }
      })
      .addCase(updateParticipant.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        if (state.currentWallet?.id === action.payload.id) {
          state.currentWallet = action.payload;
        }
      })
      .addCase(removeParticipant.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        if (state.currentWallet?.id === action.payload.id) {
          state.currentWallet = action.payload;
        }
      })

    // Wallet Rules
    builder
      .addCase(fetchWalletRules.fulfilled, (state, action) => {
        state.walletRules = action.payload;
      })
      .addCase(createWalletRule.fulfilled, (state, action) => {
        state.walletRules.push(action.payload);
      })
      .addCase(updateWalletRule.fulfilled, (state, action) => {
        const index = state.walletRules.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.walletRules[index] = action.payload;
        }
      })
      .addCase(deleteWalletRule.fulfilled, (state, action) => {
        state.walletRules = state.walletRules.filter(r => r.id !== action.payload);
      })
      .addCase(toggleWalletRule.fulfilled, (state, action) => {
        const index = state.walletRules.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.walletRules[index] = action.payload;
        }
      })

    // Shared Transactions
    builder
      .addCase(fetchSharedTransactions.pending, (state) => {
        state.isLoadingTransactions = true;
        state.error = null;
      })
      .addCase(fetchSharedTransactions.fulfilled, (state, action) => {
        state.isLoadingTransactions = false;
        state.transactions = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchSharedTransactions.rejected, (state, action) => {
        state.isLoadingTransactions = false;
        state.error = action.error.message || 'Failed to fetch shared transactions';
      })
      .addCase(createSharedTransaction.fulfilled, (state, action) => {
        state.transactions.unshift(action.payload);
      })
      .addCase(updateSharedTransaction.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })
      .addCase(deleteSharedTransaction.fulfilled, (state, action) => {
        state.transactions = state.transactions.filter(t => t.id !== action.payload);
      })
      .addCase(approveTransaction.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })
      .addCase(rejectTransaction.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })
      .addCase(acceptExpenseSplit.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })
      .addCase(disputeExpenseSplit.fulfilled, (state, action) => {
        const index = state.transactions.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.transactions[index] = action.payload;
        }
      })

    // Contributions
    builder
      .addCase(fetchContributions.fulfilled, (state, action) => {
        state.contributions = action.payload;
      })
      .addCase(createContribution.fulfilled, (state, action) => {
        state.contributions.unshift(action.payload);
      })

    // Approval Requests
    builder
      .addCase(fetchApprovalRequests.fulfilled, (state, action) => {
        state.approvalRequests = action.payload;
      })
      .addCase(createApprovalRequest.fulfilled, (state, action) => {
        state.approvalRequests.unshift(action.payload);
      })
      .addCase(respondToApprovalRequest.fulfilled, (state, action) => {
        const index = state.approvalRequests.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.approvalRequests[index] = action.payload;
        }
      })

    // Analytics
    builder
      .addCase(fetchWalletAnalytics.pending, (state) => {
        state.isLoadingAnalytics = true;
        state.error = null;
      })
      .addCase(fetchWalletAnalytics.fulfilled, (state, action) => {
        state.isLoadingAnalytics = false;
        state.analytics = action.payload;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchWalletAnalytics.rejected, (state, action) => {
        state.isLoadingAnalytics = false;
        state.error = action.error.message || 'Failed to fetch wallet analytics';
      })

    // Spending Limits
    builder
      .addCase(fetchSpendingLimits.fulfilled, (state, action) => {
        state.spendingLimits = action.payload;
      })
      .addCase(createSpendingLimit.fulfilled, (state, action) => {
        state.spendingLimits.push(action.payload);
      })
      .addCase(updateSpendingLimit.fulfilled, (state, action) => {
        const index = state.spendingLimits.findIndex(l => l.id === action.payload.id);
        if (index !== -1) {
          state.spendingLimits[index] = action.payload;
        }
      })
      .addCase(deleteSpendingLimit.fulfilled, (state, action) => {
        state.spendingLimits = state.spendingLimits.filter(l => l.id !== action.payload);
      })

    // Parental Controls
    builder
      .addCase(fetchParentalControls.fulfilled, (state, action) => {
        state.parentalControls = action.payload;
      })
      .addCase(createParentalControl.fulfilled, (state, action) => {
        state.parentalControls.push(action.payload);
      })
      .addCase(updateParentalControl.fulfilled, (state, action) => {
        const index = state.parentalControls.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.parentalControls[index] = action.payload;
        }
      })
      .addCase(deleteParentalControl.fulfilled, (state, action) => {
        state.parentalControls = state.parentalControls.filter(c => c.id !== action.payload);
      });
  },
});

export const {
  setCurrentWallet,
  clearCurrentWallet,
  setLoading,
  setError,
  clearError,
  updateLastSyncTime,
} = sharedWalletSlice.actions;

export default sharedWalletSlice.reducer;