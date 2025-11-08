import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Card } from '../../../../components/ui';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { BudgetStats } from '../../types/budget';
import { useI18n } from '@/i18n/hooks';

const { width } = Dimensions.get('window');

export interface SpendingChartProps {
  stats: BudgetStats | null;
  isLoading: boolean;
}

export function SpendingChart({ stats, isLoading }: SpendingChartProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const styles = StyleSheet.create({
    container: {
      padding: 16,
    },
    header: {
      marginBottom: 16,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    chartContainer: {
      marginBottom: 16,
    },
    progressBar: {
      height: 8,
      backgroundColor: colors.muted,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
    },
    chartLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    chartLabel: {
      fontSize: 11,
      color: colors.mutedForeground,
    },
    categoriesContainer: {
      marginTop: 16,
    },
    categoryItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    categoryLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    categoryDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: 8,
    },
    categoryName: {
      fontSize: 14,
      color: colors.foreground,
      flex: 1,
    },
    categoryAmount: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
    },
    categoryPercentage: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginLeft: 8,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: 'center',
    },
  });

  if (isLoading || !stats) {
    return (
      <Card style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('budget:dashboard.spendingChart.title', 'Spending Breakdown')}</Text>
          <Text style={styles.subtitle}>{t('budget:dashboard.spendingChart.subtitle', 'Category distribution')}</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {isLoading 
              ? t('budget:dashboard.spendingChart.loading', 'Loading spending data...')
              : t('budget:dashboard.spendingChart.noData', 'No spending data available')
            }
          </Text>
        </View>
      </Card>
    );
  }

  const expensePercentage = stats.totalIncome > 0 
    ? (stats.totalExpenses / stats.totalIncome) * 100 
    : 0;

  // Mock category data - in real implementation, this would come from stats
  const categories = [
    { name: t('budget:dashboard.spendingChart.foodDining', 'Food & Dining'), amount: stats.totalExpenses * 0.3, color: '#EF4444' },
    { name: t('budget:dashboard.spendingChart.transportation', 'Transportation'), amount: stats.totalExpenses * 0.2, color: '#F59E0B' },
    { name: t('budget:dashboard.spendingChart.shopping', 'Shopping'), amount: stats.totalExpenses * 0.15, color: '#8B5CF6' },
    { name: t('budget:dashboard.spendingChart.billsUtilities', 'Bills & Utilities'), amount: stats.totalExpenses * 0.2, color: '#10B981' },
    { name: t('budget:dashboard.spendingChart.entertainment', 'Entertainment'), amount: stats.totalExpenses * 0.1, color: '#3B82F6' },
    { name: t('budget:dashboard.spendingChart.other', 'Other'), amount: stats.totalExpenses * 0.05, color: '#6B7280' },
  ].filter(cat => cat.amount > 0);

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('budget:dashboard.spendingChart.title', 'Spending Breakdown')}</Text>
        <Text style={styles.subtitle}>
          {t('budget:dashboard.spendingChart.ofIncomeSpent', '{{percentage}}% of income spent', { 
            percentage: expensePercentage.toFixed(1) 
          })}
        </Text>
      </View>

      <View style={styles.chartContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill,
              { 
                width: `${Math.min(expensePercentage, 100)}%`,
                backgroundColor: expensePercentage > 80 ? '#EF4444' : 
                                expensePercentage > 60 ? '#F59E0B' : '#10B981'
              }
            ]} 
          />
        </View>
        <View style={styles.chartLabels}>
          <Text style={styles.chartLabel}>0%</Text>
          <Text style={styles.chartLabel}>
            {expensePercentage > 100 
              ? t('budget:dashboard.spendingChart.overBudget', 'Over budget!')
              : t('budget:dashboard.spendingChart.withinBudget', 'Within budget')
            }
          </Text>
          <Text style={styles.chartLabel}>100%</Text>
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        {categories.map((category, index) => {
          const percentage = stats.totalExpenses > 0 
            ? (category.amount / stats.totalExpenses) * 100 
            : 0;
          
          return (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryLeft}>
                <View 
                  style={[styles.categoryDot, { backgroundColor: category.color }]} 
                />
                <Text style={styles.categoryName}>{category.name}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.categoryAmount}>
                  ${category.amount.toLocaleString()}
                </Text>
                <Text style={styles.categoryPercentage}>
                  {percentage.toFixed(1)}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
export default SpendingChart;
