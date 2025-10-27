import { SharedWalletApi } from './sharedWalletApi';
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
  WalletParticipant,
  ExpenseSplit,
} from '../types/sharedWallet';

export class SharedWalletService {
  // Shared Wallet Management
  static async getSharedWallets(familyId: string): Promise<SharedWallet[]> {
    try {
      return await SharedWalletApi.getSharedWallets(familyId);
    } catch (error) {
      console.error('Failed to fetch shared wallets:', error);
      throw new Error('Unable to load shared wallets. Please try again.');
    }
  }

  static async getSharedWallet(familyId: string, walletId: string): Promise<SharedWallet> {
    try {
      return await SharedWalletApi.getSharedWallet(familyId, walletId);
    } catch (error) {
      console.error('Failed to fetch shared wallet:', error);
      throw new Error('Unable to load shared wallet. Please try again.');
    }
  }

  static async createSharedWallet(
    familyId: string,
    wallet: CreateSharedWalletRequest
  ): Promise<SharedWallet> {
    try {
      this.validateWalletData(wallet);
      return await SharedWalletApi.createSharedWallet(familyId, wallet);
    } catch (error) {
      console.error('Failed to create shared wallet:', error);
      throw new Error('Unable to create shared wallet. Please check your data and try again.');
    }
  }

  static async updateSharedWallet(
    familyId: string,
    walletId: string,
    updates: UpdateSharedWalletRequest
  ): Promise<SharedWallet> {
    try {
      return await SharedWalletApi.updateSharedWallet(familyId, walletId, updates);
    } catch (error) {
      console.error('Failed to update shared wallet:', error);
      throw new Error('Unable to update shared wallet. Please try again.');
    }
  }

  static async deleteSharedWallet(familyId: string, walletId: string): Promise<void> {
    try {
      await SharedWalletApi.deleteSharedWallet(familyId, walletId);
    } catch (error) {
      console.error('Failed to delete shared wallet:', error);
      throw new Error('Unable to delete shared wallet. Please try again.');
    }
  }

  // Participant Management
  static async addParticipant(
    familyId: string,
    walletId: string,
    participant: AddParticipantRequest
  ): Promise<SharedWallet> {
    try {
      this.validateParticipantData(participant);
      return await SharedWalletApi.addParticipant(familyId, walletId, participant);
    } catch (error) {
      console.error('Failed to add participant:', error);
      throw new Error('Unable to add participant. Please try again.');
    }
  }

  static async updateParticipant(
    familyId: string,
    walletId: string,
    userId: string,
    updates: UpdateParticipantRequest
  ): Promise<SharedWallet> {
    try {
      return await SharedWalletApi.updateParticipant(familyId, walletId, userId, updates);
    } catch (error) {
      console.error('Failed to update participant:', error);
      throw new Error('Unable to update participant. Please try again.');
    }
  }

  static async removeParticipant(
    familyId: string,
    walletId: string,
    userId: string
  ): Promise<SharedWallet> {
    try {
      return await SharedWalletApi.removeParticipant(familyId, walletId, userId);
    } catch (error) {
      console.error('Failed to remove participant:', error);
      throw new Error('Unable to remove participant. Please try again.');
    }
  }

  // Wallet Rules Management
  static async getWalletRules(familyId: string, walletId: string): Promise<WalletRule[]> {
    try {
      return await SharedWalletApi.getWalletRules(familyId, walletId);
    } catch (error) {
      console.error('Failed to fetch wallet rules:', error);
      throw new Error('Unable to load wallet rules. Please try again.');
    }
  }

  static async createWalletRule(
    familyId: string,
    walletId: string,
    rule: CreateWalletRuleRequest
  ): Promise<WalletRule> {
    try {
      this.validateRuleData(rule);
      return await SharedWalletApi.createWalletRule(familyId, walletId, rule);
    } catch (error) {
      console.error('Failed to create wallet rule:', error);
      throw new Error('Unable to create wallet rule. Please try again.');
    }
  }

  static async updateWalletRule(
    familyId: string,
    walletId: string,
    ruleId: string,
    updates: Partial<CreateWalletRuleRequest>
  ): Promise<WalletRule> {
    try {
      return await SharedWalletApi.updateWalletRule(familyId, walletId, ruleId, updates);
    } catch (error) {
      console.error('Failed to update wallet rule:', error);
      throw new Error('Unable to update wallet rule. Please try again.');
    }
  }

  static async deleteWalletRule(familyId: string, walletId: string, ruleId: string): Promise<void> {
    try {
      await SharedWalletApi.deleteWalletRule(familyId, walletId, ruleId);
    } catch (error) {
      console.error('Failed to delete wallet rule:', error);
      throw new Error('Unable to delete wallet rule. Please try again.');
    }
  }

  static async toggleWalletRule(
    familyId: string,
    walletId: string,
    ruleId: string,
    active: boolean
  ): Promise<WalletRule> {
    try {
      return await SharedWalletApi.toggleWalletRule(familyId, walletId, ruleId, active);
    } catch (error) {
      console.error('Failed to toggle wallet rule:', error);
      throw new Error('Unable to toggle wallet rule. Please try again.');
    }
  }

  // Shared Transactions
  static async getSharedTransactions(
    familyId: string,
    walletId: string,
    filters?: {
      startDate?: string;
      endDate?: string;
      category?: string;
      type?: 'income' | 'expense';
      status?: 'pending' | 'approved' | 'rejected';
      createdBy?: string;
    }
  ): Promise<SharedTransaction[]> {
    try {
      return await SharedWalletApi.getSharedTransactions(familyId, walletId, filters);
    } catch (error) {
      console.error('Failed to fetch shared transactions:', error);
      throw new Error('Unable to load shared transactions. Please try again.');
    }
  }

  static async createSharedTransaction(
    familyId: string,
    walletId: string,
    transaction: CreateSharedTransactionRequest
  ): Promise<SharedTransaction> {
    try {
      this.validateTransactionData(transaction);
      return await SharedWalletApi.createSharedTransaction(familyId, walletId, transaction);
    } catch (error) {
      console.error('Failed to create shared transaction:', error);
      throw new Error('Unable to create shared transaction. Please try again.');
    }
  }

  static async updateSharedTransaction(
    familyId: string,
    walletId: string,
    transactionId: string,
    updates: Partial<CreateSharedTransactionRequest>
  ): Promise<SharedTransaction> {
    try {
      return await SharedWalletApi.updateSharedTransaction(familyId, walletId, transactionId, updates);
    } catch (error) {
      console.error('Failed to update shared transaction:', error);
      throw new Error('Unable to update shared transaction. Please try again.');
    }
  }

  static async deleteSharedTransaction(
    familyId: string,
    walletId: string,
    transactionId: string
  ): Promise<void> {
    try {
      await SharedWalletApi.deleteSharedTransaction(familyId, walletId, transactionId);
    } catch (error) {
      console.error('Failed to delete shared transaction:', error);
      throw new Error('Unable to delete shared transaction. Please try again.');
    }
  }

  static async approveTransaction(
    familyId: string,
    walletId: string,
    transactionId: string,
    comment?: string
  ): Promise<SharedTransaction> {
    try {
      return await SharedWalletApi.approveTransaction(familyId, walletId, transactionId, comment);
    } catch (error) {
      console.error('Failed to approve transaction:', error);
      throw new Error('Unable to approve transaction. Please try again.');
    }
  }

  static async rejectTransaction(
    familyId: string,
    walletId: string,
    transactionId: string,
    comment?: string
  ): Promise<SharedTransaction> {
    try {
      return await SharedWalletApi.rejectTransaction(familyId, walletId, transactionId, comment);
    } catch (error) {
      console.error('Failed to reject transaction:', error);
      throw new Error('Unable to reject transaction. Please try again.');
    }
  }

  // Expense Splitting
  static async acceptExpenseSplit(
    familyId: string,
    walletId: string,
    transactionId: string
  ): Promise<SharedTransaction> {
    try {
      return await SharedWalletApi.acceptExpenseSplit(familyId, walletId, transactionId);
    } catch (error) {
      console.error('Failed to accept expense split:', error);
      throw new Error('Unable to accept expense split. Please try again.');
    }
  }

  static async disputeExpenseSplit(
    familyId: string,
    walletId: string,
    transactionId: string,
    reason: string
  ): Promise<SharedTransaction> {
    try {
      return await SharedWalletApi.disputeExpenseSplit(familyId, walletId, transactionId, reason);
    } catch (error) {
      console.error('Failed to dispute expense split:', error);
      throw new Error('Unable to dispute expense split. Please try again.');
    }
  }

  // Wallet Contributions
  static async getContributions(
    familyId: string,
    walletId: string,
    userId?: string
  ): Promise<WalletContribution[]> {
    try {
      return await SharedWalletApi.getContributions(familyId, walletId, userId);
    } catch (error) {
      console.error('Failed to fetch contributions:', error);
      throw new Error('Unable to load contributions. Please try again.');
    }
  }

  static async createContribution(
    familyId: string,
    walletId: string,
    contribution: CreateContributionRequest
  ): Promise<WalletContribution> {
    try {
      this.validateContributionData(contribution);
      return await SharedWalletApi.createContribution(familyId, walletId, contribution);
    } catch (error) {
      console.error('Failed to create contribution:', error);
      throw new Error('Unable to create contribution. Please try again.');
    }
  }

  // Budget Approval Requests
  static async getApprovalRequests(
    familyId: string,
    walletId: string,
    status?: 'pending' | 'approved' | 'rejected'
  ): Promise<BudgetApprovalRequest[]> {
    try {
      return await SharedWalletApi.getApprovalRequests(familyId, walletId, status);
    } catch (error) {
      console.error('Failed to fetch approval requests:', error);
      throw new Error('Unable to load approval requests. Please try again.');
    }
  }

  static async createApprovalRequest(
    familyId: string,
    walletId: string,
    request: CreateApprovalRequest
  ): Promise<BudgetApprovalRequest> {
    try {
      this.validateApprovalRequestData(request);
      return await SharedWalletApi.createApprovalRequest(familyId, walletId, request);
    } catch (error) {
      console.error('Failed to create approval request:', error);
      throw new Error('Unable to create approval request. Please try again.');
    }
  }

  static async respondToApprovalRequest(
    familyId: string,
    walletId: string,
    requestId: string,
    response: 'approved' | 'rejected',
    comment?: string
  ): Promise<BudgetApprovalRequest> {
    try {
      return await SharedWalletApi.respondToApprovalRequest(
        familyId,
        walletId,
        requestId,
        response,
        comment
      );
    } catch (error) {
      console.error('Failed to respond to approval request:', error);
      throw new Error('Unable to respond to approval request. Please try again.');
    }
  }

  // Analytics and Reports
  static async getWalletAnalytics(
    familyId: string,
    walletId: string,
    period: 'week' | 'month' | 'quarter' | 'year' = 'month'
  ): Promise<WalletAnalytics> {
    try {
      return await SharedWalletApi.getWalletAnalytics(familyId, walletId, period);
    } catch (error) {
      console.error('Failed to fetch wallet analytics:', error);
      throw new Error('Unable to load wallet analytics. Please try again.');
    }
  }

  static async exportWalletReport(
    familyId: string,
    walletId: string,
    format: 'pdf' | 'csv' | 'excel',
    startDate?: string,
    endDate?: string
  ): Promise<Blob> {
    try {
      return await SharedWalletApi.exportWalletReport(familyId, walletId, format, startDate, endDate);
    } catch (error) {
      console.error('Failed to export wallet report:', error);
      throw new Error('Unable to export wallet report. Please try again.');
    }
  }

  // Spending Limits
  static async getSpendingLimits(familyId: string, walletId: string): Promise<SpendingLimit[]> {
    try {
      return await SharedWalletApi.getSpendingLimits(familyId, walletId);
    } catch (error) {
      console.error('Failed to fetch spending limits:', error);
      throw new Error('Unable to load spending limits. Please try again.');
    }
  }

  static async createSpendingLimit(
    familyId: string,
    walletId: string,
    limit: Omit<SpendingLimit, 'id' | 'currentSpent' | 'resetDate'>
  ): Promise<SpendingLimit> {
    try {
      this.validateSpendingLimitData(limit);
      return await SharedWalletApi.createSpendingLimit(familyId, walletId, limit);
    } catch (error) {
      console.error('Failed to create spending limit:', error);
      throw new Error('Unable to create spending limit. Please try again.');
    }
  }

  static async updateSpendingLimit(
    familyId: string,
    walletId: string,
    limitId: string,
    updates: Partial<SpendingLimit>
  ): Promise<SpendingLimit> {
    try {
      return await SharedWalletApi.updateSpendingLimit(familyId, walletId, limitId, updates);
    } catch (error) {
      console.error('Failed to update spending limit:', error);
      throw new Error('Unable to update spending limit. Please try again.');
    }
  }

  static async deleteSpendingLimit(
    familyId: string,
    walletId: string,
    limitId: string
  ): Promise<void> {
    try {
      await SharedWalletApi.deleteSpendingLimit(familyId, walletId, limitId);
    } catch (error) {
      console.error('Failed to delete spending limit:', error);
      throw new Error('Unable to delete spending limit. Please try again.');
    }
  }

  // Parental Controls
  static async getParentalControls(familyId: string, walletId: string): Promise<ParentalControl[]> {
    try {
      return await SharedWalletApi.getParentalControls(familyId, walletId);
    } catch (error) {
      console.error('Failed to fetch parental controls:', error);
      throw new Error('Unable to load parental controls. Please try again.');
    }
  }

  static async createParentalControl(
    familyId: string,
    walletId: string,
    control: Omit<ParentalControl, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ParentalControl> {
    try {
      this.validateParentalControlData(control);
      return await SharedWalletApi.createParentalControl(familyId, walletId, control);
    } catch (error) {
      console.error('Failed to create parental control:', error);
      throw new Error('Unable to create parental control. Please try again.');
    }
  }

  static async updateParentalControl(
    familyId: string,
    walletId: string,
    controlId: string,
    updates: Partial<ParentalControl>
  ): Promise<ParentalControl> {
    try {
      return await SharedWalletApi.updateParentalControl(familyId, walletId, controlId, updates);
    } catch (error) {
      console.error('Failed to update parental control:', error);
      throw new Error('Unable to update parental control. Please try again.');
    }
  }

  static async deleteParentalControl(
    familyId: string,
    walletId: string,
    controlId: string
  ): Promise<void> {
    try {
      await SharedWalletApi.deleteParentalControl(familyId, walletId, controlId);
    } catch (error) {
      console.error('Failed to delete parental control:', error);
      throw new Error('Unable to delete parental control. Please try again.');
    }
  }

  // Utility Methods
  static calculateExpenseSplits(
    amount: number,
    participants: WalletParticipant[],
    splitType: 'equal' | 'percentage' | 'custom',
    customSplits?: { userId: string; amount: number }[]
  ): ExpenseSplit[] {
    const splits: ExpenseSplit[] = [];

    switch (splitType) {
      case 'equal':
        const equalAmount = amount / participants.length;
        participants.forEach(participant => {
          splits.push({
            userId: participant.userId,
            userName: participant.userName,
            amount: equalAmount,
            percentage: (equalAmount / amount) * 100,
            status: 'pending',
          });
        });
        break;

      case 'custom':
        if (customSplits) {
          customSplits.forEach(split => {
            const participant = participants.find(p => p.userId === split.userId);
            if (participant) {
              splits.push({
                userId: split.userId,
                userName: participant.userName,
                amount: split.amount,
                percentage: (split.amount / amount) * 100,
                status: 'pending',
              });
            }
          });
        }
        break;

      default:
        // Equal split as fallback
        const defaultAmount = amount / participants.length;
        participants.forEach(participant => {
          splits.push({
            userId: participant.userId,
            userName: participant.userName,
            amount: defaultAmount,
            percentage: (defaultAmount / amount) * 100,
            status: 'pending',
          });
        });
    }

    return splits;
  }

  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  static calculateWalletHealth(wallet: SharedWallet, analytics: WalletAnalytics): {
    score: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
    factors: string[];
  } {
    let score = 0;
    const factors: string[] = [];

    // Balance health (25%)
    if (wallet.balance > 0) {
      score += 25;
      factors.push('Positive balance');
    } else if (wallet.balance === 0) {
      score += 10;
      factors.push('Zero balance');
    } else {
      factors.push('Negative balance');
    }

    // Savings rate (25%)
    if (analytics.savingsRate >= 20) {
      score += 25;
      factors.push('Excellent savings rate');
    } else if (analytics.savingsRate >= 10) {
      score += 15;
      factors.push('Good savings rate');
    } else if (analytics.savingsRate >= 5) {
      score += 10;
      factors.push('Fair savings rate');
    } else {
      factors.push('Low savings rate');
    }

    // Participation (25%)
    const activeParticipants = wallet.participants.filter(p => p.totalContributed > 0).length;
    const participationRate = activeParticipants / wallet.participants.length;
    if (participationRate >= 0.8) {
      score += 25;
      factors.push('High participation');
    } else if (participationRate >= 0.6) {
      score += 15;
      factors.push('Good participation');
    } else if (participationRate >= 0.4) {
      score += 10;
      factors.push('Fair participation');
    } else {
      factors.push('Low participation');
    }

    // Rule compliance (25%)
    const activeRules = wallet.rules.filter(r => r.active).length;
    if (activeRules >= 3) {
      score += 25;
      factors.push('Well-governed');
    } else if (activeRules >= 2) {
      score += 15;
      factors.push('Some governance');
    } else if (activeRules >= 1) {
      score += 10;
      factors.push('Basic governance');
    } else {
      factors.push('No governance rules');
    }

    let status: 'excellent' | 'good' | 'fair' | 'poor';
    if (score >= 80) status = 'excellent';
    else if (score >= 60) status = 'good';
    else if (score >= 40) status = 'fair';
    else status = 'poor';

    return { score, status, factors };
  }

  // Validation Methods
  private static validateWalletData(wallet: CreateSharedWalletRequest): void {
    if (!wallet.name || wallet.name.trim().length === 0) {
      throw new Error('Wallet name is required');
    }

    if (wallet.participants.length === 0) {
      throw new Error('At least one participant is required');
    }

    const adminCount = wallet.participants.filter(p => p.role === 'admin').length;
    if (adminCount === 0) {
      throw new Error('At least one admin is required');
    }
  }

  private static validateParticipantData(participant: AddParticipantRequest): void {
    if (!participant.userId || participant.userId.trim().length === 0) {
      throw new Error('User ID is required');
    }

    if (!['admin', 'contributor', 'viewer'].includes(participant.role)) {
      throw new Error('Invalid participant role');
    }

    if (participant.contributionLimit && participant.contributionLimit <= 0) {
      throw new Error('Contribution limit must be greater than 0');
    }
  }

  private static validateRuleData(rule: CreateWalletRuleRequest): void {
    if (!rule.name || rule.name.trim().length === 0) {
      throw new Error('Rule name is required');
    }

    if (!rule.description || rule.description.trim().length === 0) {
      throw new Error('Rule description is required');
    }

    if (!['spending_limit', 'approval_required', 'category_restriction', 'time_restriction'].includes(rule.type)) {
      throw new Error('Invalid rule type');
    }
  }

  private static validateTransactionData(transaction: CreateSharedTransactionRequest): void {
    if (!transaction.amount || transaction.amount <= 0) {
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

  private static validateContributionData(contribution: CreateContributionRequest): void {
    if (!contribution.amount || contribution.amount <= 0) {
      throw new Error('Contribution amount must be greater than 0');
    }

    if (!contribution.description || contribution.description.trim().length === 0) {
      throw new Error('Contribution description is required');
    }

    if (!['deposit', 'withdrawal'].includes(contribution.type)) {
      throw new Error('Contribution type must be either deposit or withdrawal');
    }
  }

  private static validateApprovalRequestData(request: CreateApprovalRequest): void {
    if (!request.transactionId || request.transactionId.trim().length === 0) {
      throw new Error('Transaction ID is required');
    }

    if (!request.reason || request.reason.trim().length === 0) {
      throw new Error('Approval reason is required');
    }

    if (!request.approvers || request.approvers.length === 0) {
      throw new Error('At least one approver is required');
    }
  }

  private static validateSpendingLimitData(limit: Omit<SpendingLimit, 'id' | 'currentSpent' | 'resetDate'>): void {
    if (!limit.maxAmount || limit.maxAmount <= 0) {
      throw new Error('Maximum amount must be greater than 0');
    }

    if (!['daily', 'weekly', 'monthly'].includes(limit.period)) {
      throw new Error('Invalid period for spending limit');
    }
  }

  private static validateParentalControlData(control: Omit<ParentalControl, 'id' | 'createdAt' | 'updatedAt'>): void {
    if (!control.childUserId || control.childUserId.trim().length === 0) {
      throw new Error('Child user ID is required');
    }

    if (!control.parentUserId || control.parentUserId.trim().length === 0) {
      throw new Error('Parent user ID is required');
    }

    if (control.settings.requireApprovalForAmountOver < 0) {
      throw new Error('Approval amount threshold must be non-negative');
    }

    if (control.settings.dailySpendingLimit < 0) {
      throw new Error('Daily spending limit must be non-negative');
    }
  }
}