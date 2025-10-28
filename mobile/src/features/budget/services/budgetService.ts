import { localBudgetService } from './localBudgetService';
import { AIRecommendationEngine, generateSpendingAlerts, calculateFinancialHealthScore } from './aiRecommendations';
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
} from '../types';

export class BudgetService {
  // Transaction services
  static async getTransactions(
    familyId: string,
    filters?: TransactionFilters
  ): Promise<Transaction[]> {
    try {
      return await localBudgetService.getTransactions(familyId, filters);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      throw new Error('Unable to load transactions. Please try again.');
    }
  }

  static async createTransaction(
    familyId: string,
    transaction: CreateTransactionRequest
  ): Promise<Transaction> {
    try {
      // Validate transaction data
      this.validateTransactionData(transaction);
      
      return await localBudgetService.createTransaction(familyId, transaction);
    } catch (error) {
      console.error('Failed to create transaction:', error);
      // Re-throw validation errors with their specific messages
      if (error instanceof Error && error.message.includes('Transaction')) {
        throw error;
      }
      throw new Error('Unable to create transaction. Please check your data and try again.');
    }
  }

  static async updateTransaction(
    familyId: string,
    transactionId: string,
    updates: UpdateTransactionRequest
  ): Promise<Transaction> {
    try {
      return await localBudgetService.updateTransaction(familyId, transactionId, updates);
    } catch (error) {
      console.error('Failed to update transaction:', error);
      throw new Error('Unable to update transaction. Please try again.');
    }
  }

  static async deleteTransaction(familyId: string, transactionId: string): Promise<void> {
    try {
      await localBudgetService.deleteTransaction(familyId, transactionId);
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      throw new Error('Unable to delete transaction. Please try again.');
    }
  }

  // Budget Goal services
  static async getBudgetGoals(familyId: string): Promise<BudgetGoal[]> {
    try {
      return await localBudgetService.getBudgetGoals(familyId);
    } catch (error) {
      console.error('Failed to fetch budget goals:', error);
      throw new Error('Unable to load budget goals. Please try again.');
    }
  }

  static async createBudgetGoal(
    familyId: string,
    goal: CreateBudgetGoalRequest
  ): Promise<BudgetGoal> {
    try {
      // Validate goal data
      this.validateGoalData(goal);
      
      return await localBudgetService.createBudgetGoal(familyId, goal);
    } catch (error) {
      console.error('Failed to create budget goal:', error);
      // Re-throw validation errors with their specific messages
      if (error instanceof Error && error.message.includes('Goal')) {
        throw error;
      }
      throw new Error('Unable to create budget goal. Please check your data and try again.');
    }
  }

  static async updateBudgetGoal(
    familyId: string,
    goalId: string,
    updates: UpdateBudgetGoalRequest
  ): Promise<BudgetGoal> {
    try {
      return await localBudgetService.updateBudgetGoal(familyId, goalId, updates);
    } catch (error) {
      console.error('Failed to update budget goal:', error);
      throw new Error('Unable to update budget goal. Please try again.');
    }
  }

  static async deleteBudgetGoal(familyId: string, goalId: string): Promise<void> {
    try {
      await localBudgetService.deleteBudgetGoal(familyId, goalId);
    } catch (error) {
      console.error('Failed to delete budget goal:', error);
      throw new Error('Unable to delete budget goal. Please try again.');
    }
  }

  // Budget Stats services
  static async getBudgetStats(
    familyId: string,
    startDate?: string,
    endDate?: string
  ): Promise<BudgetStats> {
    try {
      return await localBudgetService.getBudgetStats(familyId, startDate, endDate);
    } catch (error) {
      console.error('Failed to fetch budget stats:', error);
      throw new Error('Unable to load budget statistics. Please try again.');
    }
  }

  static async getBudgetProjections(familyId: string): Promise<BudgetProjection[]> {
    try {
      return await localBudgetService.getBudgetProjections(familyId);
    } catch (error) {
      console.error('Failed to fetch budget projections:', error);
      throw new Error('Unable to load budget projections. Please try again.');
    }
  }

  // AI Recommendations services
  static async getAIRecommendations(familyId: string): Promise<AIRecommendation[]> {
    try {
      return await localBudgetService.getAIRecommendations(familyId);
    } catch (error) {
      console.error('Failed to fetch AI recommendations:', error);
      throw new Error('Unable to load recommendations. Please try again.');
    }
  }

  static async generateAIRecommendations(
    familyId: string,
    transactions: Transaction[],
    goals: BudgetGoal[],
    stats: BudgetStats
  ): Promise<AIRecommendation[]> {
    try {
      const engine = new AIRecommendationEngine(familyId);
      return await engine.generateRecommendations(transactions, goals, stats);
    } catch (error) {
      console.error('Failed to generate AI recommendations:', error);
      throw new Error('Unable to generate recommendations. Please try again.');
    }
  }

  static async dismissRecommendation(familyId: string, recommendationId: string): Promise<void> {
    try {
      await localBudgetService.dismissRecommendation(familyId, recommendationId);
    } catch (error) {
      console.error('Failed to dismiss recommendation:', error);
      throw new Error('Unable to dismiss recommendation. Please try again.');
    }
  }

  // Budget Alerts services
  static async getBudgetAlerts(familyId: string): Promise<BudgetAlert[]> {
    try {
      return await localBudgetService.getBudgetAlerts(familyId);
    } catch (error) {
      console.error('Failed to fetch budget alerts:', error);
      throw new Error('Unable to load budget alerts. Please try again.');
    }
  }

  static generateSpendingAlerts(
    transactions: Transaction[],
    budgetLimits: Record<string, number>
  ): BudgetAlert[] {
    try {
      return generateSpendingAlerts(transactions, budgetLimits);
    } catch (error) {
      console.error('Failed to generate spending alerts:', error);
      return [];
    }
  }

  static calculateFinancialHealth(
    stats: BudgetStats,
    goals: BudgetGoal[]
  ): { score: number; status: string; factors: string[] } {
    try {
      return calculateFinancialHealthScore(stats, goals);
    } catch (error) {
      console.error('Failed to calculate financial health:', error);
      return {
        score: 0,
        status: 'Unknown',
        factors: ['Unable to calculate financial health'],
      };
    }
  }

  // Utility methods
  static calculateBudgetHealth(stats: BudgetStats): {
    score: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
    message: string;
  } {
    const { totalIncome, totalExpenses, savingsRate } = stats;
    
    let score = 0;
    
    // Savings rate scoring (40% of total score)
    if (savingsRate >= 20) score += 40;
    else if (savingsRate >= 15) score += 30;
    else if (savingsRate >= 10) score += 20;
    else if (savingsRate >= 5) score += 10;
    
    // Expense ratio scoring (30% of total score)
    const expenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) : 1;
    if (expenseRatio <= 0.7) score += 30;
    else if (expenseRatio <= 0.8) score += 20;
    else if (expenseRatio <= 0.9) score += 10;
    
    // Income stability scoring (30% of total score)
    if (totalIncome > 0) score += 30;
    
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

  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  }

  static calculateGoalProgress(goal: BudgetGoal): {
    percentage: number;
    remainingAmount: number;
    daysRemaining: number;
    onTrack: boolean;
  } {
    const percentage = goal.targetAmount > 0 
      ? (goal.currentAmount / goal.targetAmount) * 100 
      : 0;
    
    const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
    
    const deadline = new Date(goal.deadline);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    
    // Calculate if on track (simple linear projection)
    const expectedProgress = daysRemaining > 0 
      ? ((Date.now() - new Date(goal.deadline).getTime() + (daysRemaining * 24 * 60 * 60 * 1000)) / (daysRemaining * 24 * 60 * 60 * 1000)) * 100
      : 100;
    
    const onTrack = percentage >= expectedProgress * 0.8; // 80% of expected progress
    
    return {
      percentage: Math.min(100, percentage),
      remainingAmount,
      daysRemaining,
      onTrack,
    };
  }

  // Validation methods
  private static validateTransactionData(transaction: CreateTransactionRequest): void {
    if (typeof transaction.amount !== 'number' || isNaN(transaction.amount) || !isFinite(transaction.amount) || transaction.amount <= 0) {
      throw new Error('Transaction amount must be greater than 0');
    }
    
    if (!transaction.category || transaction.category.trim().length === 0) {
      throw new Error('Transaction category is required');
    }
    
    if (!transaction.description || transaction.description.trim().length === 0) {
      throw new Error('Transaction description is required');
    }
    
    if (!['income', 'expense'].includes(transaction.type)) {
      throw new Error('Transaction type must be either income or expense');
    }
  }

  private static validateGoalData(goal: CreateBudgetGoalRequest): void {
    if (!goal.title || goal.title.trim().length === 0) {
      throw new Error('Goal title is required');
    }
    
    if (!goal.targetAmount || goal.targetAmount <= 0) {
      throw new Error('Goal target amount must be greater than 0');
    }
    
    if (!goal.category || goal.category.trim().length === 0) {
      throw new Error('Goal category is required');
    }
    
    if (!goal.deadline) {
      throw new Error('Goal deadline is required');
    }
    
    const deadline = new Date(goal.deadline);
    if (deadline <= new Date()) {
      throw new Error('Goal deadline must be in the future');
    }
  }
}