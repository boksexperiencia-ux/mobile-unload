import { fetchRenewals } from './renewalService';
import { AggregatedBudgetImpact, Renewal } from '../types/renewal';

// Re-export types for convenience
export type { AggregatedBudgetImpact } from '../types/renewal';

export const getAggregatedBudgetImpact = async (providedRenewals?: Renewal[]): Promise<{ success: boolean; data?: AggregatedBudgetImpact; error?: string }> => {
  try {
    let renewals: Renewal[];

    if (providedRenewals) {
      renewals = providedRenewals.filter(r => r.status === 'active');
    } else {
      const renewalsResult = await fetchRenewals();
      if (!renewalsResult.success || !renewalsResult.data) {
        return { success: false, error: 'Failed to load renewals' };
      }
      renewals = renewalsResult.data.filter(r => r.status === 'active');
    }
    
    // Calculate monthly impact
    const monthlyImpact = renewals.reduce((total, renewal) => {
      let monthlyAmount = renewal.amount;
      switch (renewal.frequency) {
        case 'yearly':
          monthlyAmount = renewal.amount / 12;
          break;
        case 'quarterly':
          monthlyAmount = renewal.amount / 3;
          break;
        case 'weekly':
          monthlyAmount = renewal.amount * 4.33;
          break;
        default:
          monthlyAmount = renewal.amount;
      }
      return total + monthlyAmount;
    }, 0);
    
    const yearlyImpact = monthlyImpact * 12;
    
    // Category breakdown
    const categoryBreakdown: Record<string, number> = {};
    renewals.forEach(renewal => {
      let monthlyAmount = renewal.amount;
      switch (renewal.frequency) {
        case 'yearly':
          monthlyAmount = renewal.amount / 12;
          break;
        case 'quarterly':
          monthlyAmount = renewal.amount / 3;
          break;
        case 'weekly':
          monthlyAmount = renewal.amount * 4.33;
          break;
      }
      
      categoryBreakdown[renewal.category] = (categoryBreakdown[renewal.category] || 0) + monthlyAmount;
    });
    
    // Mock projected savings (could be based on cancelled renewals, etc.)
    const projectedSavings = monthlyImpact * 0.1; // 10% potential savings

    // Calculate unpaid renewals
    const unpaidRenewals = renewals.filter(r => !r.isPaid);
    const unpaidCount = unpaidRenewals.length;
    const unpaidAmount = unpaidRenewals.reduce((sum, r) => sum + r.amount, 0);

    // Get upcoming renewals this month
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const upcomingThisMonth = renewals.filter(r => {
      const dueDate = new Date(r.nextDueDate);
      return dueDate >= monthStart && dueDate <= monthEnd;
    });

    const impact: AggregatedBudgetImpact = {
      monthlyImpact: Math.round(monthlyImpact * 100) / 100,
      yearlyImpact: Math.round(yearlyImpact * 100) / 100,
      totalMonthlyAmount: Math.round(monthlyImpact * 100) / 100,
      totalAnnualAmount: Math.round(yearlyImpact * 100) / 100,
      categoryBreakdown,
      byCategory: categoryBreakdown,
      projectedSavings: Math.round(projectedSavings * 100) / 100,
      unpaidCount,
      unpaidAmount: Math.round(unpaidAmount * 100) / 100,
      upcomingThisMonth,
    };

    return { success: true, data: impact };
  } catch (error) {
    return { success: false, error: 'Failed to calculate budget impact' };
  }
};

export const projectBudgetForMonths = async (months: number, providedRenewals?: Renewal[]): Promise<{ success: boolean; data?: number; error?: string }> => {
  try {
    const impactResult = await getAggregatedBudgetImpact(providedRenewals);
    if (!impactResult.success || !impactResult.data) {
      return { success: false, error: 'Failed to get budget impact' };
    }

    const projection = impactResult.data.monthlyImpact * months;
    return { success: true, data: Math.round(projection * 100) / 100 };
  } catch (error) {
    return { success: false, error: 'Failed to project budget' };
  }
};

// Budget Health Score types
export interface BudgetHealthScore {
  score: number; // 0-100
  rating: 'poor' | 'fair' | 'good' | 'excellent';
  factors: {
    renewalCount: number;
    monthlyImpact: number;
    categoryDiversity: number;
    upcomingRenewals: number;
  };
  recommendations: string[];
}

export const analyzeBudgetHealth = async (providedRenewals?: Renewal[]): Promise<{ success: boolean; data?: BudgetHealthScore; error?: string }> => {
  try {
    let renewals: Renewal[];

    if (providedRenewals) {
      renewals = providedRenewals;
    } else {
      const renewalsResult = await fetchRenewals();
      if (!renewalsResult.success || !renewalsResult.data) {
        return { success: false, error: 'Failed to load renewals' };
      }
      renewals = renewalsResult.data;
    }

    const activeRenewals = renewals.filter(r => r.status === 'active');

    // Calculate impact
    const impactResult = await getAggregatedBudgetImpact(activeRenewals);
    const monthlyImpact = impactResult.data?.monthlyImpact || 0;

    // Calculate metrics
    const renewalCount = activeRenewals.length;
    const categoryBreakdown = impactResult.data?.categoryBreakdown || {};
    const categoryDiversity = Object.keys(categoryBreakdown).length;

    // Count upcoming renewals (next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const upcomingRenewals = activeRenewals.filter(r => {
      const nextBillingDate = new Date(r.nextBillingDate);
      return nextBillingDate <= thirtyDaysFromNow;
    }).length;

    // Calculate score (0-100)
    let score = 100;

    // Deduct points based on monthly impact (assuming $500/month is threshold)
    if (monthlyImpact > 500) {
      score -= Math.min(30, (monthlyImpact - 500) / 50); // -1 point per $50 over $500
    }

    // Deduct points for too many renewals
    if (renewalCount > 10) {
      score -= (renewalCount - 10) * 2; // -2 points per renewal over 10
    }

    // Add points for good category diversity
    if (categoryDiversity > 5) {
      score -= 5; // Too many categories can be hard to manage
    }

    // Clamp score between 0-100
    score = Math.max(0, Math.min(100, score));

    // Determine rating
    let rating: 'poor' | 'fair' | 'good' | 'excellent';
    if (score >= 80) rating = 'excellent';
    else if (score >= 60) rating = 'good';
    else if (score >= 40) rating = 'fair';
    else rating = 'poor';

    // Generate recommendations
    const recommendations: string[] = [];

    if (monthlyImpact > 500) {
      recommendations.push('Consider reviewing high-cost subscriptions for potential savings');
    }

    if (renewalCount > 15) {
      recommendations.push('You have many active subscriptions. Review if all are necessary');
    }

    if (upcomingRenewals > 5) {
      recommendations.push(`You have ${upcomingRenewals} renewals coming up in the next 30 days`);
    }

    if (categoryDiversity < 3) {
      recommendations.push('Most of your renewals are in similar categories');
    }

    if (recommendations.length === 0) {
      recommendations.push('Your renewal budget looks healthy!');
    }

    const healthScore: BudgetHealthScore = {
      score: Math.round(score),
      rating,
      factors: {
        renewalCount,
        monthlyImpact,
        categoryDiversity,
        upcomingRenewals,
      },
      recommendations,
    };

    return { success: true, data: healthScore };
  } catch (error) {
    return { success: false, error: 'Failed to analyze budget health' };
  }
};