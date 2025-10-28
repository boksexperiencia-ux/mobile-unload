import {
  Transaction,
  BudgetGoal,
  BudgetStats,
  AIRecommendation,
  RecommendationAction,
  BudgetAlert,
  CategoryBreakdown,
} from '../types';

export interface SpendingPattern {
  category: string;
  averageMonthly: number;
  currentMonth: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  volatility: number;
}

export interface SavingsOpportunity {
  category: string;
  potentialSavings: number;
  confidence: number;
  description: string;
  actionType: 'reduce_spending' | 'optimize_category' | 'consolidate';
}

export interface PredictiveInsight {
  type: 'budget_overrun' | 'goal_achievement' | 'savings_milestone' | 'expense_spike';
  probability: number;
  timeframe: 'week' | 'month' | 'quarter';
  impact: number;
  description: string;
}

export class AIRecommendationEngine {
  private familyId: string;

  constructor(familyId: string) {
    this.familyId = familyId;
  }

  /**
   * Generate comprehensive AI recommendations based on family spending patterns
   */
  async generateRecommendations(
    transactions: Transaction[],
    goals: BudgetGoal[],
    stats: BudgetStats
  ): Promise<AIRecommendation[]> {
    const recommendations: AIRecommendation[] = [];

    try {
      // Analyze spending patterns
      const spendingAnalysis = this.analyzeSpendingPatterns(transactions);
      recommendations.push(...this.generateSpendingRecommendations(spendingAnalysis, stats));

      // Analyze goal progress
      recommendations.push(...this.analyzeGoalProgress(goals, transactions));

      // Detect unusual activity
      recommendations.push(...this.detectUnusualActivity(transactions));

      // Find savings opportunities
      const savingsOpportunities = this.identifySavingsOpportunities(transactions, stats);
      recommendations.push(...this.generateSavingsRecommendations(savingsOpportunities));

      // Generate predictive insights
      const predictiveInsights = this.generatePredictiveInsights(transactions, goals, stats);
      recommendations.push(...this.convertInsightsToRecommendations(predictiveInsights));

      // Sort by priority and impact
      return this.prioritizeRecommendations(recommendations);
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      return [];
    }
  }

  /**
   * Analyze spending patterns across categories and time periods
   */
  private analyzeSpendingPatterns(transactions: Transaction[]): SpendingPattern[] {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Group transactions by category
    const categoryData: Record<string, Transaction[]> = {};
    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        if (!categoryData[transaction.category]) {
          categoryData[transaction.category] = [];
        }
        categoryData[transaction.category].push(transaction);
      }
    });

    return Object.entries(categoryData).map(([category, categoryTransactions]) => {
      // Calculate current month spending
      const currentMonthTransactions = categoryTransactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      });
      const currentMonthAmount = currentMonthTransactions.reduce((sum: number, t: Transaction) => sum + t.amount, 0);

      // Calculate average monthly spending (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const recentTransactions = categoryTransactions.filter(t =>
        new Date(t.date) >= sixMonthsAgo
      );

      const monthlyTotals: number[] = [];
      for (let i = 0; i < 6; i++) {
        const monthDate = new Date();
        monthDate.setMonth(monthDate.getMonth() - i);
        const monthTotal = recentTransactions
          .filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === monthDate.getMonth() &&
              tDate.getFullYear() === monthDate.getFullYear();
          })
          .reduce((sum, t) => sum + t.amount, 0);
        monthlyTotals.push(monthTotal);
      }

      const averageMonthly = monthlyTotals.reduce((sum, total) => sum + total, 0) / 6;

      // Calculate trend
      const recentAvg = monthlyTotals.slice(0, 3).reduce((sum, total) => sum + total, 0) / 3;
      const olderAvg = monthlyTotals.slice(3, 6).reduce((sum, total) => sum + total, 0) / 3;

      let trend: 'increasing' | 'decreasing' | 'stable';
      const changePercent = olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;

      if (changePercent > 15) {
        trend = 'increasing';
      } else if (changePercent < -15) {
        trend = 'decreasing';
      } else {
        trend = 'stable';
      }

      // Calculate volatility (standard deviation)
      const variance = monthlyTotals.reduce((sum, total) =>
        sum + Math.pow(total - averageMonthly, 2), 0) / monthlyTotals.length;
      const volatility = Math.sqrt(variance);

      return {
        category,
        averageMonthly,
        currentMonth: currentMonthAmount,
        trend,
        volatility,
      };
    });
  }

  /**
   * Generate spending-related recommendations
   */
  private generateSpendingRecommendations(
    patterns: SpendingPattern[],
    stats: BudgetStats
  ): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];
    const now = new Date();

    patterns.forEach(pattern => {
      const { category, averageMonthly, currentMonth, trend, volatility } = pattern;

      // High spending alert
      if (currentMonth > averageMonthly * 1.5 && currentMonth > 100) {
        const overspend = currentMonth - averageMonthly;
        recommendations.push({
          id: `spending-alert-${category}-${Date.now()}`,
          type: 'alert',
          title: `High Spending Alert: ${this.formatCategoryName(category)}`,
          description: `You've spent $${currentMonth.toFixed(2)} in ${this.formatCategoryName(category)} this month, which is $${overspend.toFixed(2)} above your average.`,
          impact: Math.min(100, (overspend / averageMonthly) * 100),
          priority: overspend > averageMonthly ? 'high' : 'medium',
          actionable: true,
          actions: [
            {
              id: `reduce-${category}`,
              title: 'Set Spending Limit',
              description: `Set a monthly limit of $${(averageMonthly * 1.2).toFixed(2)} for ${this.formatCategoryName(category)}`,
              type: 'adjust_budget',
            },
            {
              id: `review-${category}`,
              title: 'Review Transactions',
              description: `Review recent ${this.formatCategoryName(category)} transactions for unnecessary expenses`,
              type: 'reduce_spending',
            },
          ],
          createdAt: now.toISOString(),
        });
      }

      // Increasing trend warning
      if (trend === 'increasing' && averageMonthly > 50) {
        recommendations.push({
          id: `trend-warning-${category}-${Date.now()}`,
          type: 'goal',
          title: `Rising Costs: ${this.formatCategoryName(category)}`,
          description: `Your ${this.formatCategoryName(category)} spending has been increasing. Consider setting a budget limit to control costs.`,
          impact: 60,
          priority: 'medium',
          actionable: true,
          actions: [
            {
              id: `budget-${category}`,
              title: 'Create Budget Goal',
              description: `Set a monthly budget of $${(averageMonthly * 0.9).toFixed(2)} for ${this.formatCategoryName(category)}`,
              type: 'create_goal',
            },
          ],
          createdAt: now.toISOString(),
        });
      }

      // High volatility warning
      if (volatility > averageMonthly * 0.5 && averageMonthly > 100) {
        recommendations.push({
          id: `volatility-warning-${category}-${Date.now()}`,
          type: 'goal',
          title: `Inconsistent Spending: ${this.formatCategoryName(category)}`,
          description: `Your ${this.formatCategoryName(category)} spending varies significantly month to month. Consider creating a consistent budget.`,
          impact: 40,
          priority: 'low',
          actionable: true,
          actions: [
            {
              id: `stabilize-${category}`,
              title: 'Create Monthly Budget',
              description: `Set a consistent monthly budget of $${averageMonthly.toFixed(2)} for ${this.formatCategoryName(category)}`,
              type: 'adjust_budget',
            },
          ],
          createdAt: now.toISOString(),
        });
      }
    });

    return recommendations;
  }

  /**
   * Analyze goal progress and generate recommendations
   */
  private analyzeGoalProgress(goals: BudgetGoal[], transactions: Transaction[]): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];
    const now = new Date();

    goals.forEach(goal => {
      if (goal.status === 'completed') return;

      const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
      const deadline = new Date(goal.deadline);
      const daysRemaining = Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      const monthsRemaining = daysRemaining / 30;

      // Goal behind schedule
      if (progress < 50 && daysRemaining < 90) {
        const monthlyRequired = monthsRemaining > 0
          ? (goal.targetAmount - goal.currentAmount) / monthsRemaining
          : goal.targetAmount - goal.currentAmount;

        recommendations.push({
          id: `goal-behind-${goal.id}`,
          type: 'goal',
          title: `Goal Behind Schedule: ${goal.title}`,
          description: `You need to save $${monthlyRequired.toFixed(2)} per month to reach your goal of $${goal.targetAmount.toFixed(2)} by ${deadline.toLocaleDateString()}.`,
          impact: 80,
          priority: 'high',
          actionable: true,
          actions: [
            {
              id: `boost-${goal.id}`,
              title: 'Increase Monthly Contribution',
              description: `Increase your monthly savings to $${monthlyRequired.toFixed(2)}`,
              type: 'adjust_budget',
            },
            {
              id: `extend-${goal.id}`,
              title: 'Extend Deadline',
              description: 'Consider extending the goal deadline to make it more achievable',
              type: 'adjust_budget',
            },
          ],
          createdAt: now.toISOString(),
        });
      }

      // Goal on track
      if (progress >= 75 && progress < 100) {
        recommendations.push({
          id: `goal-almost-${goal.id}`,
          type: 'goal',
          title: `Almost There: ${goal.title}`,
          description: `You're ${progress.toFixed(1)}% of the way to your goal! Only $${(goal.targetAmount - goal.currentAmount).toFixed(2)} to go.`,
          impact: 90,
          priority: 'medium',
          actionable: true,
          actions: [
            {
              id: `final-push-${goal.id}`,
              title: 'Final Push',
              description: 'Make a final contribution to complete this goal',
              type: 'adjust_budget',
            },
          ],
          createdAt: now.toISOString(),
        });
      }

      // Goal completed
      if (progress >= 100) {
        recommendations.push({
          id: `goal-completed-${goal.id}`,
          type: 'goal',
          title: `Goal Achieved: ${goal.title}! 🎉`,
          description: `Congratulations! You've successfully reached your goal of $${goal.targetAmount.toFixed(2)}.`,
          impact: 100,
          priority: 'high',
          actionable: true,
          actions: [
            {
              id: `new-goal-${goal.id}`,
              title: 'Set New Goal',
              description: 'Create a new savings goal to continue building wealth',
              type: 'create_goal',
            },
          ],
          createdAt: now.toISOString(),
        });
      }
    });

    return recommendations;
  }

  /**
   * Detect unusual spending activity
   */
  private detectUnusualActivity(transactions: Transaction[]): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];
    const now = new Date();

    // Large transactions (above 3x average)
    const expenses = transactions.filter(t => t.type === 'expense');
    if (expenses.length === 0) return recommendations;

    const averageExpense = expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length;
    const threshold = averageExpense * 3;

    const recentLargeTransactions = expenses.filter(t => {
      const transactionDate = new Date(t.date);
      const daysSince = (now.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24);
      return t.amount > threshold && daysSince <= 7;
    });

    recentLargeTransactions.forEach(transaction => {
      recommendations.push({
        id: `unusual-${transaction.id}`,
        type: 'alert',
        title: 'Unusual Large Transaction Detected',
        description: `A large expense of $${transaction.amount.toFixed(2)} was recorded in ${this.formatCategoryName(transaction.category)}. This is ${(transaction.amount / averageExpense).toFixed(1)}x your average expense.`,
        impact: Math.min(100, (transaction.amount / averageExpense) * 20),
        priority: transaction.amount > threshold * 2 ? 'high' : 'medium',
        actionable: true,
        actions: [
          {
            id: `review-${transaction.id}`,
            title: 'Review Transaction',
            description: 'Verify this transaction and add notes if needed',
            type: 'reduce_spending',
          },
        ],
        createdAt: now.toISOString(),
      });
    });

    // Spending spikes (30% increase from previous month)
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const currentMonthExpenses = expenses.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).reduce((sum, t) => sum + t.amount, 0);

    const previousMonthExpenses = expenses.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === previousMonth && date.getFullYear() === previousYear;
    }).reduce((sum, t) => sum + t.amount, 0);

    if (previousMonthExpenses > 0) {
      const changePercent = ((currentMonthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100;

      if (changePercent > 30) {
        recommendations.push({
          id: `spending-spike-${Date.now()}`,
          type: 'alert',
          title: 'Spending Spike Detected',
          description: `Your expenses increased by ${changePercent.toFixed(1)}% compared to last month ($${(currentMonthExpenses - previousMonthExpenses).toFixed(2)} more).`,
          impact: Math.min(100, changePercent),
          priority: changePercent > 50 ? 'high' : 'medium',
          actionable: true,
          actions: [
            {
              id: 'review-recent',
              title: 'Review Recent Expenses',
              description: 'Analyze recent transactions to identify the cause of increased spending',
              type: 'reduce_spending',
            },
          ],
          createdAt: now.toISOString(),
        });
      }
    }

    return recommendations;
  }

  /**
   * Identify savings opportunities
   */
  private identifySavingsOpportunities(
    transactions: Transaction[],
    stats: BudgetStats
  ): SavingsOpportunity[] {
    const opportunities: SavingsOpportunity[] = [];

    // Subscription optimization
    const subscriptionTransactions = transactions.filter(t =>
      t.category.toLowerCase().includes('subscription') ||
      t.description.toLowerCase().includes('subscription') ||
      t.description.toLowerCase().includes('monthly')
    );

    if (subscriptionTransactions.length > 0) {
      const monthlySubscriptionCost = subscriptionTransactions
        .filter(t => {
          const date = new Date(t.date);
          const now = new Date();
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);

      if (monthlySubscriptionCost > 50) {
        opportunities.push({
          category: 'subscriptions',
          potentialSavings: monthlySubscriptionCost * 0.3,
          confidence: 80,
          description: 'Review and cancel unused subscriptions',
          actionType: 'optimize_category',
        });
      }
    }

    // Dining out optimization
    const diningTransactions = transactions.filter(t =>
      t.category.toLowerCase().includes('dining') ||
      t.category.toLowerCase().includes('restaurant') ||
      t.category.toLowerCase().includes('food')
    );

    if (diningTransactions.length > 0) {
      const monthlyDining = diningTransactions
        .filter(t => {
          const date = new Date(t.date);
          const now = new Date();
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);

      if (monthlyDining > 200) {
        opportunities.push({
          category: 'dining',
          potentialSavings: monthlyDining * 0.4,
          confidence: 70,
          description: 'Cook at home more often to reduce dining expenses',
          actionType: 'reduce_spending',
        });
      }
    }

    // High balance opportunity
    if (stats.balance > 1000) {
      opportunities.push({
        category: 'savings',
        potentialSavings: stats.balance * 0.05, // 5% annual return
        confidence: 90,
        description: 'Invest excess cash in savings goals or investments',
        actionType: 'optimize_category',
      });
    }

    return opportunities;
  }

  /**
   * Generate savings recommendations
   */
  private generateSavingsRecommendations(opportunities: SavingsOpportunity[]): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];
    const now = new Date();

    opportunities.forEach(opportunity => {
      // Map SavingsOpportunity actionType to RecommendationAction type
      const getActionType = (actionType: string): 'create_goal' | 'adjust_budget' | 'reduce_spending' | 'increase_income' => {
        switch (actionType) {
          case 'optimize_category':
          case 'consolidate':
            return 'adjust_budget';
          case 'reduce_spending':
          default:
            return 'reduce_spending';
        }
      };

      recommendations.push({
        id: `savings-${opportunity.category}-${Date.now()}`,
        type: 'saving',
        title: `Savings Opportunity: ${this.formatCategoryName(opportunity.category)}`,
        description: `${opportunity.description}. Potential monthly savings: $${opportunity.potentialSavings.toFixed(2)}`,
        impact: opportunity.confidence,
        priority: opportunity.potentialSavings > 100 ? 'high' : 'medium',
        actionable: true,
        actions: [
          {
            id: `optimize-${opportunity.category}`,
            title: 'Optimize Spending',
            description: opportunity.description,
            type: getActionType(opportunity.actionType),
          },
        ],
        createdAt: now.toISOString(),
      });
    });

    return recommendations;
  }

  /**
   * Generate predictive insights
   */
  private generatePredictiveInsights(
    transactions: Transaction[],
    goals: BudgetGoal[],
    stats: BudgetStats
  ): PredictiveInsight[] {
    const insights: PredictiveInsight[] = [];

    // Predict budget overrun
    const currentMonthExpenses = this.getCurrentMonthExpenses(transactions);
    const averageMonthlyExpenses = stats.monthlyExpenses;

    if (currentMonthExpenses > averageMonthlyExpenses * 0.8) {
      const overrunProbability = Math.min(95, (currentMonthExpenses / averageMonthlyExpenses) * 100);
      insights.push({
        type: 'budget_overrun',
        probability: overrunProbability,
        timeframe: 'month',
        impact: currentMonthExpenses - averageMonthlyExpenses,
        description: `Based on current spending patterns, you may exceed your monthly budget by $${(currentMonthExpenses - averageMonthlyExpenses).toFixed(2)}`,
      });
    }

    // Predict goal achievement
    goals.forEach(goal => {
      if (goal.status === 'active') {
        const monthlyContribution = this.calculateMonthlyContribution(goal, transactions);
        const monthsToGoal = monthlyContribution > 0
          ? (goal.targetAmount - goal.currentAmount) / monthlyContribution
          : Infinity;

        const deadline = new Date(goal.deadline);
        const monthsRemaining = (deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30);

        if (monthsToGoal < monthsRemaining) {
          insights.push({
            type: 'goal_achievement',
            probability: 85,
            timeframe: monthsToGoal < 1 ? 'month' : 'quarter',
            impact: goal.targetAmount,
            description: `You're on track to achieve "${goal.title}" ${Math.ceil(monthsRemaining - monthsToGoal)} months early!`,
          });
        }
      }
    });

    return insights;
  }

  /**
   * Convert insights to recommendations
   */
  private convertInsightsToRecommendations(insights: PredictiveInsight[]): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];
    const now = new Date();

    insights.forEach(insight => {
      let priority: 'low' | 'medium' | 'high' = 'medium';
      let actions: RecommendationAction[] = [];

      switch (insight.type) {
        case 'budget_overrun':
          priority = insight.probability > 80 ? 'high' : 'medium';
          actions = [
            {
              id: 'reduce-spending',
              title: 'Reduce Spending',
              description: 'Cut back on non-essential expenses this month',
              type: 'reduce_spending',
            },
            {
              id: 'adjust-budget',
              title: 'Adjust Budget',
              description: 'Increase your monthly budget to accommodate higher expenses',
              type: 'adjust_budget',
            },
          ];
          break;

        case 'goal_achievement':
          priority = 'high';
          actions = [
            {
              id: 'celebrate-progress',
              title: 'Celebrate Progress',
              description: 'Acknowledge your excellent progress toward this goal',
              type: 'create_goal',
            },
          ];
          break;
      }

      recommendations.push({
        id: `insight-${insight.type}-${Date.now()}`,
        type: insight.type === 'budget_overrun' ? 'alert' : 'goal',
        title: `Prediction: ${insight.description.split('.')[0]}`,
        description: insight.description,
        impact: insight.probability,
        priority,
        actionable: actions.length > 0,
        actions,
        createdAt: now.toISOString(),
      });
    });

    return recommendations;
  }

  /**
   * Prioritize recommendations by impact and urgency
   */
  private prioritizeRecommendations(recommendations: AIRecommendation[]): AIRecommendation[] {
    return recommendations.sort((a, b) => {
      // First sort by priority
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by impact
      return b.impact - a.impact;
    });
  }

  /**
   * Helper methods
   */
  private getCurrentMonthExpenses(transactions: Transaction[]): number {
    const now = new Date();
    return transactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }

  private calculateMonthlyContribution(goal: BudgetGoal, transactions: Transaction[]): number {
    // This would typically look at transactions tagged with the goal
    // For now, we'll estimate based on progress over time
    const createdDate = new Date(); // Would be goal creation date
    const monthsSinceCreation = Math.max(1, (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
    return goal.currentAmount / monthsSinceCreation;
  }

  private formatCategoryName(category: string): string {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

/**
 * Generate spending alerts based on real-time analysis
 */
export function generateSpendingAlerts(
  transactions: Transaction[],
  budgetLimits: Record<string, number>
): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];
  const now = new Date();

  // Check category spending against limits
  Object.entries(budgetLimits).forEach(([category, limit]) => {
    const monthlySpending = transactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' &&
          t.category === category &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, t) => sum + t.amount, 0);

    if (monthlySpending > limit * 0.8) {
      const severity = monthlySpending > limit ? 'error' : 'warning';
      alerts.push({
        id: `budget-alert-${category}-${Date.now()}`,
        type: 'overspending',
        title: `Budget Alert: ${category}`,
        message: `You've spent $${monthlySpending.toFixed(2)} of your $${limit.toFixed(2)} budget for ${category}`,
        severity,
        data: { category, spent: monthlySpending, limit },
        createdAt: now.toISOString(),
      });
    }
  });

  return alerts;
}

/**
 * Calculate financial health score
 */
export function calculateFinancialHealthScore(
  stats: BudgetStats,
  goals: BudgetGoal[]
): { score: number; status: string; factors: string[] } {
  let score = 0;
  const factors: string[] = [];

  // Income vs Expenses (40 points max)
  const savingsRate = stats.totalIncome > 0 ?
    ((stats.totalIncome - stats.totalExpenses) / stats.totalIncome) * 100 : 0;

  if (savingsRate >= 20) {
    score += 40;
    factors.push('Excellent savings rate (20%+)');
  } else if (savingsRate >= 10) {
    score += 30;
    factors.push('Good savings rate (10-20%)');
  } else if (savingsRate >= 0) {
    score += 20;
    factors.push('Breaking even');
  } else {
    score += 0;
    factors.push('Spending more than earning');
  }

  // Goal Progress (30 points max)
  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  if (completedGoals.length > 0) {
    score += 15;
    factors.push(`${completedGoals.length} goals completed`);
  }

  if (activeGoals.length > 0) {
    const avgProgress = activeGoals.reduce((sum, g) =>
      sum + (g.currentAmount / g.targetAmount), 0) / activeGoals.length;
    score += Math.round(avgProgress * 15);
    factors.push(`${Math.round(avgProgress * 100)}% average goal progress`);
  }

  // Emergency Fund (20 points max)
  const monthlyExpenses = stats.monthlyExpenses;
  const emergencyFundMonths = monthlyExpenses > 0 ? stats.balance / monthlyExpenses : 0;

  if (emergencyFundMonths >= 6) {
    score += 20;
    factors.push('Strong emergency fund (6+ months)');
  } else if (emergencyFundMonths >= 3) {
    score += 15;
    factors.push('Good emergency fund (3-6 months)');
  } else if (emergencyFundMonths >= 1) {
    score += 10;
    factors.push('Basic emergency fund (1-3 months)');
  } else {
    factors.push('No emergency fund');
  }

  // Spending Consistency (10 points max)
  if (stats.trends && stats.trends.length > 0) {
    const recentTrends = stats.trends.slice(-3);
    const volatility = calculateVolatility(recentTrends.map(t => t.expenses));

    if (volatility < 0.1) {
      score += 10;
      factors.push('Consistent spending patterns');
    } else if (volatility < 0.2) {
      score += 5;
      factors.push('Moderately consistent spending');
    } else {
      factors.push('Inconsistent spending patterns');
    }
  }

  let status: string;
  if (score >= 80) {
    status = 'Excellent';
  } else if (score >= 60) {
    status = 'Good';
  } else if (score >= 40) {
    status = 'Fair';
  } else {
    status = 'Needs Improvement';
  }

  return { score, status, factors };
}

function calculateVolatility(values: number[]): number {
  if (values.length < 2) return 0;

  const mean = values.reduce((sum: number, val: number) => sum + val, 0) / values.length;
  const variance = values.reduce((sum: number, val: number) => sum + Math.pow(val - mean, 2), 0) / values.length;
  return Math.sqrt(variance) / mean;
}