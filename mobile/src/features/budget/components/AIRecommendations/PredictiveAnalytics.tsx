import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { BudgetStats, BudgetGoal, Transaction, BudgetProjection } from '../../types';
import { useI18n } from '@/i18n/hooks';

interface PredictiveAnalyticsProps {
  stats: BudgetStats;
  goals: BudgetGoal[];
  transactions: Transaction[];
  projections: BudgetProjection[];
}

const { width } = Dimensions.get('window');

export const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({
  stats,
  goals,
  transactions,
  projections,
}) => {
  const { t } = useI18n();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateBudgetOverrunRisk = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const currentDay = new Date().getDate();
    
    const monthlyExpenses = transactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const dailyAverage = monthlyExpenses / currentDay;
    const projectedMonthlyExpenses = dailyAverage * daysInMonth;
    const averageMonthlyExpenses = stats.monthlyExpenses;
    
    const overrunAmount = projectedMonthlyExpenses - averageMonthlyExpenses;
    const overrunPercentage = averageMonthlyExpenses > 0 
      ? (overrunAmount / averageMonthlyExpenses) * 100 
      : 0;

    return {
      risk: overrunPercentage > 20 ? 'high' : overrunPercentage > 10 ? 'medium' : 'low',
      amount: overrunAmount,
      percentage: overrunPercentage,
      projected: projectedMonthlyExpenses,
    };
  };

  const predictGoalAchievement = (goal: BudgetGoal) => {
    if (goal.status !== 'active') return null;

    const deadline = new Date(goal.deadline);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const monthsRemaining = daysRemaining / 30;
    
    const remainingAmount = goal.targetAmount - goal.currentAmount;
    const monthlyRequired = monthsRemaining > 0 ? remainingAmount / monthsRemaining : remainingAmount;
    
    // Estimate current monthly contribution based on recent progress
    const recentContributions = transactions
      .filter(t => {
        const date = new Date(t.date);
        const monthsAgo = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24 * 30);
        return monthsAgo <= 3 && t.description.toLowerCase().includes(goal.title.toLowerCase());
      })
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    
    const currentMonthlyContribution = recentContributions / 3;
    
    let likelihood: 'high' | 'medium' | 'low';
    if (currentMonthlyContribution >= monthlyRequired * 1.1) {
      likelihood = 'high';
    } else if (currentMonthlyContribution >= monthlyRequired * 0.8) {
      likelihood = 'medium';
    } else {
      likelihood = 'low';
    }

    return {
      likelihood,
      monthlyRequired,
      currentContribution: currentMonthlyContribution,
      daysRemaining,
      onTrack: currentMonthlyContribution >= monthlyRequired * 0.9,
    };
  };

  const identifySavingsOpportunities = () => {
    const opportunities = [];
    
    // High spending categories
    const topCategories = stats.categoryBreakdown
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);

    topCategories.forEach(category => {
      if (category.amount > stats.monthlyExpenses * 0.2) {
        const potentialSavings = category.amount * 0.15; // 15% reduction
        opportunities.push({
          type: 'category_reduction',
          category: category.category,
          currentAmount: category.amount,
          potentialSavings,
          description: t('budget:ai.predictiveAnalytics.savingsOpportunities.reduce', { category: category.category }),
          confidence: 70,
        });
      }
    });

    // Subscription optimization
    const subscriptionExpenses = transactions
      .filter(t => 
        t.type === 'expense' && 
        (t.description.toLowerCase().includes('subscription') || 
         t.description.toLowerCase().includes('monthly'))
      )
      .reduce((sum, t) => sum + t.amount, 0);

    if (subscriptionExpenses > 100) {
      opportunities.push({
        type: 'subscription_audit',
        category: 'subscriptions',
        currentAmount: subscriptionExpenses,
        potentialSavings: subscriptionExpenses * 0.3,
        description: t('budget:ai.predictiveAnalytics.savingsOpportunities.cancelSubscriptions'),
        confidence: 85,
      });
    }

    return opportunities.slice(0, 3); // Top 3 opportunities
  };

  const renderBudgetOverrunPrediction = () => {
    const overrun = calculateBudgetOverrunRisk();
    
    const getRiskColor = (risk: string) => {
      switch (risk) {
        case 'high': return '#ef4444';
        case 'medium': return '#f59e0b';
        case 'low': return '#10b981';
        default: return '#6b7280';
      }
    };

    const getRiskIcon = (risk: string) => {
      switch (risk) {
        case 'high': return '🚨';
        case 'medium': return '⚠️';
        case 'low': return '✅';
        default: return '📊';
      }
    };

    const getRiskLabel = (risk: string) => {
      switch (risk) {
        case 'high': return t('budget:ai.predictiveAnalytics.budgetOverrun.highRisk');
        case 'medium': return t('budget:ai.predictiveAnalytics.budgetOverrun.mediumRisk');
        case 'low': return t('budget:ai.predictiveAnalytics.budgetOverrun.lowRisk');
        default: return risk.toUpperCase();
      }
    };

    return (
      <View style={styles.predictionCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.budgetOverrun.title')}</Text>
        <View style={styles.predictionHeader}>
          <Text style={styles.riskIcon}>{getRiskIcon(overrun.risk)}</Text>
          <View style={styles.predictionInfo}>
            <Text style={[styles.riskLevel, { color: getRiskColor(overrun.risk) }]}>
              {getRiskLabel(overrun.risk)}
            </Text>
            <Text style={styles.projectedAmount}>
              {t('budget:ai.predictiveAnalytics.budgetOverrun.projected', { amount: formatCurrency(overrun.projected) })}
            </Text>
          </View>
        </View>

        {overrun.amount > 0 ? (
          <Text style={styles.predictionText}>
            {t('budget:ai.predictiveAnalytics.budgetOverrun.exceedMessage', {
              amount: formatCurrency(overrun.amount),
              percentage: overrun.percentage.toFixed(1)
            })}
          </Text>
        ) : (
          <Text style={styles.predictionText}>
            {t('budget:ai.predictiveAnalytics.budgetOverrun.onTrackMessage')}
          </Text>
        )}
      </View>
    );
  };

  const renderGoalPredictions = () => {
    const activeGoals = goals.filter(g => g.status === 'active');
    
    if (activeGoals.length === 0) {
      return (
        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.goalPredictions.title')}</Text>
          <Text style={styles.noGoalsText}>
            {t('budget:ai.predictiveAnalytics.goalPredictions.noGoals')}
          </Text>
        </View>
      );
    }

    const getLikelihoodLabel = (likelihood: string) => {
      switch (likelihood) {
        case 'high': return t('budget:ai.predictiveAnalytics.goalPredictions.high');
        case 'medium': return t('budget:ai.predictiveAnalytics.goalPredictions.medium');
        case 'low': return t('budget:ai.predictiveAnalytics.goalPredictions.low');
        default: return likelihood.toUpperCase();
      }
    };

    return (
      <View style={styles.predictionCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.goalPredictions.title')}</Text>
        {activeGoals.slice(0, 3).map(goal => {
          const prediction = predictGoalAchievement(goal);
          if (!prediction) return null;

          const getLikelihoodColor = (likelihood: string) => {
            switch (likelihood) {
              case 'high': return '#10b981';
              case 'medium': return '#f59e0b';
              case 'low': return '#ef4444';
              default: return '#6b7280';
            }
          };

          return (
            <View key={goal.id} style={styles.goalPrediction}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <View style={styles.goalPredictionRow}>
                <Text style={styles.goalLabel}>{t('budget:ai.predictiveAnalytics.goalPredictions.achievementLikelihood')}</Text>
                <Text style={[
                  styles.goalLikelihood,
                  { color: getLikelihoodColor(prediction.likelihood) }
                ]}>
                  {getLikelihoodLabel(prediction.likelihood)}
                </Text>
              </View>
              <Text style={styles.goalPredictionText}>
                {prediction.onTrack
                  ? t('budget:ai.predictiveAnalytics.goalPredictions.onTrack', { amount: formatCurrency(prediction.monthlyRequired) })
                  : t('budget:ai.predictiveAnalytics.goalPredictions.needMore', { amount: formatCurrency(prediction.monthlyRequired) })}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderSavingsOpportunities = () => {
    const opportunities = identifySavingsOpportunities();
    
    if (opportunities.length === 0) {
      return (
        <View style={styles.predictionCard}>
          <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.savingsOpportunities.title')}</Text>
          <Text style={styles.noOpportunitiesText}>
            {t('budget:ai.predictiveAnalytics.savingsOpportunities.noOpportunities')}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.predictionCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.savingsOpportunities.title')}</Text>
        {opportunities.map((opportunity, index) => (
          <View key={index} style={styles.opportunityItem}>
            <View style={styles.opportunityHeader}>
              <Text style={styles.opportunityTitle}>{opportunity.description}</Text>
              <Text style={styles.opportunitySavings}>
                {t('budget:ai.predictiveAnalytics.savingsOpportunities.save', { amount: formatCurrency(opportunity.potentialSavings) })}
              </Text>
            </View>
            <View style={styles.opportunityMeta}>
              <Text style={styles.opportunityCategory}>
                {opportunity.category}
              </Text>
              <Text style={styles.opportunityConfidence}>
                {t('budget:ai.predictiveAnalytics.savingsOpportunities.confidence', { percentage: opportunity.confidence })}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderProjections = () => {
    if (!projections || projections.length === 0) return null;

    return (
      <View style={styles.predictionCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.predictiveAnalytics.projections.title')}</Text>
        {projections.slice(0, 3).map((projection, index) => (
          <View key={index} style={styles.projectionItem}>
            <Text style={styles.projectionMonth}>{projection.month}</Text>
            <View style={styles.projectionRow}>
              <Text style={styles.projectionLabel}>{t('budget:ai.predictiveAnalytics.projections.income')}</Text>
              <Text style={styles.projectionValue}>
                {formatCurrency(projection.projectedIncome)}
              </Text>
            </View>
            <View style={styles.projectionRow}>
              <Text style={styles.projectionLabel}>{t('budget:ai.predictiveAnalytics.projections.expenses')}</Text>
              <Text style={styles.projectionValue}>
                {formatCurrency(projection.projectedExpenses)}
              </Text>
            </View>
            <View style={styles.projectionRow}>
              <Text style={styles.projectionLabel}>{t('budget:ai.predictiveAnalytics.projections.balance')}</Text>
              <Text style={[
                styles.projectionValue,
                { color: projection.projectedBalance >= 0 ? '#10b981' : '#ef4444' }
              ]}>
                {formatCurrency(projection.projectedBalance)}
              </Text>
            </View>
            <Text style={styles.projectionConfidence}>
              {t('budget:ai.predictiveAnalytics.projections.confidence', { percentage: (projection.confidence * 100).toFixed(0) })}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('budget:ai.predictiveAnalytics.title')}</Text>

        {renderBudgetOverrunPrediction()}
        {renderGoalPredictions()}
        {renderSavingsOpportunities()}
        {renderProjections()}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 24,
  },
  predictionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  riskIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  predictionInfo: {
    flex: 1,
  },
  riskLevel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  projectedAmount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  predictionText: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  goalPrediction: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  goalPredictionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 14,
    color: '#4b5563',
  },
  goalLikelihood: {
    fontSize: 14,
    fontWeight: '600',
  },
  goalPredictionText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  noGoalsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  opportunityItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  opportunityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  opportunityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
    flex: 1,
  },
  opportunitySavings: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  opportunityMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  opportunityCategory: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  opportunityConfidence: {
    fontSize: 12,
    color: '#6b7280',
  },
  noOpportunitiesText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  projectionItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  projectionMonth: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  projectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  projectionLabel: {
    fontSize: 14,
    color: '#4b5563',
  },
  projectionValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  projectionConfidence: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    marginTop: 8,
  },
});