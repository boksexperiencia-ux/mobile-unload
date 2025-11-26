// Export from budget.ts (excluding duplicates defined in sharedWallet.ts)
export type {
  Transaction,
  BudgetGoal,
  GoalMilestone,
  BudgetStats,
  BudgetTrend,
  BudgetProjection,
  AIRecommendation,
  RecommendationAction,
  BudgetAlert,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  CreateBudgetGoalRequest,
  UpdateBudgetGoalRequest,
  TransactionFilters,
  BudgetAnalytics,
  GoalProgress,
  AnalyticsInsight,
} from './budget';

// Export from transaction.ts
export * from './transaction';

// Export shared wallet types (canonical source for wallet-related types)
export * from './sharedWallet';

// Export bill types
export * from './bill';