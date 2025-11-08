import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { BudgetStats, BudgetGoal, CategoryBreakdown } from '../../types';
import { BudgetService } from '../../services';
import { useI18n } from '@/i18n/hooks';

interface SpendingInsightsProps {
  stats: BudgetStats;
  goals: BudgetGoal[];
}

const { width } = Dimensions.get('window');

export const SpendingInsights: React.FC<SpendingInsightsProps> = ({
  stats,
  goals,
}) => {
  const { t } = useI18n();
  const financialHealth = BudgetService.calculateFinancialHealth(stats, goals);

  const getHealthColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getHealthIcon = (score: number) => {
    if (score >= 80) return '🌟';
    if (score >= 60) return '👍';
    if (score >= 40) return '⚠️';
    return '🚨';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getTopSpendingCategories = () => {
    return stats.categoryBreakdown
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
  };

  const getSavingsRate = () => {
    if (stats.totalIncome === 0) return 0;
    return ((stats.totalIncome - stats.totalExpenses) / stats.totalIncome) * 100;
  };

  const renderHealthScore = () => (
    <View style={styles.healthCard}>
      <View style={styles.healthHeader}>
        <Text style={styles.healthIcon}>{getHealthIcon(financialHealth.score)}</Text>
        <View style={styles.healthInfo}>
          <Text style={styles.healthTitle}>{t('budget:ai.spendingInsights.healthScore.title', 'Financial Health Score')}</Text>
          <Text style={[styles.healthScore, { color: getHealthColor(financialHealth.score) }]}>
            {financialHealth.score}/100
          </Text>
        </View>
      </View>
      <Text style={[styles.healthStatus, { color: getHealthColor(financialHealth.score) }]}>
        {financialHealth.status}
      </Text>
      <View style={styles.healthFactors}>
        {financialHealth.factors.slice(0, 3).map((factor, index) => (
          <Text key={index} style={styles.healthFactor}>
            • {factor}
          </Text>
        ))}
      </View>
    </View>
  );

  const renderSpendingBreakdown = () => (
    <View style={styles.breakdownCard}>
      <Text style={styles.cardTitle}>{t('budget:ai.spendingInsights.breakdown.title', 'Top Spending Categories')}</Text>
      {getTopSpendingCategories().map((category, index) => (
        <View key={category.category} style={styles.categoryRow}>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>{category.category}</Text>
            <Text style={styles.categoryAmount}>{formatCurrency(category.amount)}</Text>
          </View>
          <View style={styles.categoryBar}>
            <View
              style={[
                styles.categoryBarFill,
                {
                  width: `${category.percentage}%`,
                  backgroundColor: category.color || '#3b82f6',
                },
              ]}
            />
          </View>
          <Text style={styles.categoryPercentage}>{category.percentage.toFixed(1)}%</Text>
        </View>
      ))}
    </View>
  );

  const renderSavingsInsight = () => {
    const savingsRate = getSavingsRate();
    const savingsAmount = stats.totalIncome - stats.totalExpenses;
    
    return (
      <View style={styles.savingsCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.spendingInsights.savings.title', 'Savings Analysis')}</Text>
        <View style={styles.savingsRow}>
          <Text style={styles.savingsLabel}>{t('budget:ai.spendingInsights.savings.rate', 'Savings Rate')}</Text>
          <Text style={[
            styles.savingsValue,
            { color: savingsRate >= 20 ? '#10b981' : savingsRate >= 10 ? '#f59e0b' : '#ef4444' }
          ]}>
            {savingsRate.toFixed(1)}%
          </Text>
        </View>
        <View style={styles.savingsRow}>
          <Text style={styles.savingsLabel}>{t('budget:ai.spendingInsights.savings.monthly', 'Monthly Savings')}</Text>
          <Text style={[
            styles.savingsValue,
            { color: savingsAmount >= 0 ? '#10b981' : '#ef4444' }
          ]}>
            {formatCurrency(savingsAmount)}
          </Text>
        </View>
        <Text style={styles.savingsInsight}>
          {savingsRate >= 20
            ? t('budget:ai.spendingInsights.savings.excellent', 'Excellent! You\'re saving over 20% of your income.')
            : savingsRate >= 10
            ? t('budget:ai.spendingInsights.savings.good', 'Good savings rate. Consider increasing to 20% if possible.')
            : savingsRate >= 0
            ? t('budget:ai.spendingInsights.savings.tryMore', 'Try to save at least 10% of your income each month.')
            : t('budget:ai.spendingInsights.savings.overspending', 'You\'re spending more than you earn. Review your expenses.')}
        </Text>
      </View>
    );
  };

  const renderTrendAnalysis = () => {
    if (!stats.trends || stats.trends.length === 0) return null;

    const latestTrend = stats.trends[stats.trends.length - 1];
    const previousTrend = stats.trends.length > 1 ? stats.trends[stats.trends.length - 2] : null;
    
    let trendDirection = 'stable';
    let trendPercentage = 0;
    
    if (previousTrend) {
      const change = latestTrend.expenses - previousTrend.expenses;
      trendPercentage = previousTrend.expenses > 0 ? (change / previousTrend.expenses) * 100 : 0;
      
      if (Math.abs(trendPercentage) > 5) {
        trendDirection = trendPercentage > 0 ? 'increasing' : 'decreasing';
      }
    }

    return (
      <View style={styles.trendCard}>
        <Text style={styles.cardTitle}>{t('budget:ai.spendingInsights.trend.title', 'Spending Trend')}</Text>
        <View style={styles.trendRow}>
          <Text style={styles.trendIcon}>
            {trendDirection === 'increasing' ? '📈' : trendDirection === 'decreasing' ? '📉' : '➡️'}
          </Text>
          <View style={styles.trendInfo}>
            <Text style={styles.trendText}>
              {trendDirection === 'increasing'
                ? t('budget:ai.spendingInsights.trend.increased', 'Spending increased by {{percentage}}%', { percentage: Math.abs(trendPercentage).toFixed(1) })
                : trendDirection === 'decreasing'
                ? t('budget:ai.spendingInsights.trend.decreased', 'Spending decreased by {{percentage}}%', { percentage: Math.abs(trendPercentage).toFixed(1) })
                : t('budget:ai.spendingInsights.trend.stable', 'Spending is stable')}
            </Text>
            <Text style={styles.trendSubtext}>
              {t('budget:ai.spendingInsights.trend.comparedTo', 'Compared to previous period')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('budget:ai.spendingInsights.title', 'Spending Insights')}</Text>
        
        {renderHealthScore()}
        {renderSpendingBreakdown()}
        {renderSavingsInsight()}
        {renderTrendAnalysis()}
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
  healthCard: {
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
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  healthIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  healthInfo: {
    flex: 1,
  },
  healthTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  healthScore: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  healthStatus: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  healthFactors: {
    marginTop: 8,
  },
  healthFactor: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
    lineHeight: 20,
  },
  breakdownCard: {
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
  categoryRow: {
    marginBottom: 16,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  categoryBar: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    marginBottom: 4,
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
  },
  savingsCard: {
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
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  savingsLabel: {
    fontSize: 14,
    color: '#4b5563',
  },
  savingsValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  savingsInsight: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 20,
  },
  trendCard: {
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
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  trendInfo: {
    flex: 1,
  },
  trendText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  trendSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});