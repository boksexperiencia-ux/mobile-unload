// Import and re-export AIRecommendation from client types for consistency
import type {
  AIRecommendation,
  RecommendationType,
  RecommendationPriority,
  RecommendationSeverity,
} from '@/client/types/budget';

export type {
  AIRecommendation,
  RecommendationType,
  RecommendationPriority,
  RecommendationSeverity,
};

export interface FinancialHealthScore {
  score: number;
  factors: {
    budgetAdherence: number;
    savingsRate: number;
    debtToIncome: number;
    emergencyFund: number;
  };
  recommendations: string[];
}

export function calculateFinancialHealthScore(
  income: number,
  expenses: number,
  savings: number,
  debt: number
): FinancialHealthScore {
  // Simple scoring algorithm - replace with more sophisticated AI model
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;
  const debtToIncome = income > 0 ? (debt / income) * 100 : 0;
  const budgetAdherence = income > 0 ? Math.max(0, 100 - ((expenses - income) / income) * 100) : 0;
  const emergencyFund = savings >= (expenses * 3) ? 100 : (savings / (expenses * 3)) * 100;

  const factors = {
    budgetAdherence: Math.min(100, Math.max(0, budgetAdherence)),
    savingsRate: Math.min(100, savingsRate),
    debtToIncome: Math.max(0, 100 - debtToIncome),
    emergencyFund: Math.min(100, emergencyFund),
  };

  const score = (factors.budgetAdherence + factors.savingsRate + factors.debtToIncome + factors.emergencyFund) / 4;

  const recommendations: string[] = [];
  if (factors.budgetAdherence < 70) {
    recommendations.push('Consider reviewing your budget to reduce unnecessary expenses');
  }
  if (factors.savingsRate < 20) {
    recommendations.push('Try to increase your savings rate to at least 20% of income');
  }
  if (factors.debtToIncome < 70) {
    recommendations.push('Focus on paying down high-interest debt');
  }
  if (factors.emergencyFund < 100) {
    recommendations.push('Build an emergency fund covering 3-6 months of expenses');
  }

  return {
    score: Math.round(score),
    factors,
    recommendations,
  };
}

export function createRecommendationEngine() {
  return {
    generateRecommendations: async (userId: string, financialData: any): Promise<AIRecommendation[]> => {
      // Mock recommendations - replace with actual AI model
      const recommendations: AIRecommendation[] = [
        {
          id: '1',
          type: 'budget',
          priority: 'medium',
          severity: 'warning',
          title: 'Reduce Dining Out Expenses',
          description: 'You spent 25% more on dining out this month compared to your budget.',
          impact: 'medium',
          confidence: 85,
          actionItems: [
            'Set a weekly dining out limit',
            'Plan meals in advance',
            'Cook more meals at home',
          ],
          estimatedSavings: 200,
          timeframe: '1 month',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          type: 'savings',
          priority: 'high',
          severity: 'info',
          title: 'Increase Emergency Fund',
          description: 'Your emergency fund covers only 1.5 months of expenses. Aim for 3-6 months.',
          impact: 'high',
          confidence: 95,
          actionItems: [
            'Set up automatic transfers to savings',
            'Allocate tax refunds to emergency fund',
            'Consider a high-yield savings account',
          ],
          timeframe: '6 months',
          createdAt: new Date().toISOString(),
        },
      ];

      return recommendations;
    },

    analyzeSpendingPatterns: async (transactions: any[]): Promise<any> => {
      // Mock analysis - replace with actual AI model
      return {
        trends: ['Increased grocery spending', 'Decreased entertainment spending'],
        anomalies: ['Unusual large purchase in electronics category'],
        predictions: ['Likely to exceed budget in transportation category'],
      };
    },

    predictFutureExpenses: async (historicalData: any[]): Promise<any> => {
      // Mock predictions - replace with actual AI model
      return {
        nextMonth: {
          groceries: 450,
          utilities: 200,
          transportation: 300,
          entertainment: 150,
        },
        confidence: 0.78,
      };
    },
  };
}