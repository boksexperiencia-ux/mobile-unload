import { fetchRenewals } from './renewalService';
import { AggregatedBudgetImpact } from '../types/renewal';

export const getAggregatedBudgetImpact = async (): Promise<{ success: boolean; data?: AggregatedBudgetImpact; error?: string }> => {
  try {
    const renewalsResult = await fetchRenewals();
    if (!renewalsResult.success || !renewalsResult.data) {
      return { success: false, error: 'Failed to load renewals' };
    }
    
    const renewals = renewalsResult.data.filter(r => r.status === 'active');
    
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
    
    const impact: AggregatedBudgetImpact = {
      monthlyImpact: Math.round(monthlyImpact * 100) / 100,
      yearlyImpact: Math.round(yearlyImpact * 100) / 100,
      categoryBreakdown,
      projectedSavings: Math.round(projectedSavings * 100) / 100,
    };
    
    return { success: true, data: impact };
  } catch (error) {
    return { success: false, error: 'Failed to calculate budget impact' };
  }
};

export const projectBudgetForMonths = async (months: number): Promise<{ success: boolean; data?: number; error?: string }> => {
  try {
    const impactResult = await getAggregatedBudgetImpact();
    if (!impactResult.success || !impactResult.data) {
      return { success: false, error: 'Failed to get budget impact' };
    }
    
    const projection = impactResult.data.monthlyImpact * months;
    return { success: true, data: Math.round(projection * 100) / 100 };
  } catch (error) {
    return { success: false, error: 'Failed to project budget' };
  }
};