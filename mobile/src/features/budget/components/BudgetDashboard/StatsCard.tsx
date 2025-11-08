import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '../../../../components/ui';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { BudgetStats } from '../../types/budget';
import { useI18n } from '@/i18n/hooks';

export interface StatsCardProps {
  stats: BudgetStats | null;
  isLoading: boolean;
  onViewDetails: () => void;
}

export function StatsCard({ stats, isLoading, onViewDetails }: StatsCardProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const styles = StyleSheet.create({
    container: {
      marginBottom: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
    },
    viewButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    viewButtonText: {
      color: colors.primaryForeground,
      fontSize: 12,
      fontWeight: '500',
      marginLeft: 4,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -8,
    },
    statItem: {
      width: '50%',
      paddingHorizontal: 8,
      marginBottom: 16,
    },
    statCard: {
      padding: 16,
      borderRadius: 12,
      minHeight: 80,
      justifyContent: 'center',
    },
    statLabel: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginBottom: 4,
    },
    statValue: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 2,
    },
    statChange: {
      fontSize: 11,
      fontWeight: '500',
    },
    loadingContainer: {
      height: 200,
      justifyContent: 'center',
      alignItems: 'center',
    },
    incomeCard: {
      backgroundColor: '#10B981',
    },
    incomeValue: {
      color: '#FFFFFF',
    },
    expenseCard: {
      backgroundColor: '#EF4444',
    },
    expenseValue: {
      color: '#FFFFFF',
    },
    balanceCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    balanceValue: {
      color: colors.foreground,
    },
    savingsCard: {
      backgroundColor: '#3B82F6',
    },
    savingsValue: {
      color: '#FFFFFF',
    },
  });

  if (isLoading) {
    return (
      <Card style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.mutedForeground, marginTop: 8 }}>
          {t('budget:dashboard.statsCard.loading', 'Loading budget stats...')}
        </Text>
      </Card>
    );
  }

  const balance = stats ? stats.totalIncome - stats.totalExpenses : 0;
  const savingsRate = stats && stats.totalIncome > 0 
    ? (balance / stats.totalIncome) * 100 
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('budget:dashboard.statsCard.title', 'Budget Overview')}</Text>
        <TouchableOpacity style={styles.viewButton} onPress={onViewDetails}>
          <MaterialCommunityIcons name="chart-line" size={14} color={colors.primaryForeground} />
          <Text style={styles.viewButtonText}>{t('budget:dashboard.statsCard.viewDetails', 'View Details')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        {/* Income */}
        <View style={styles.statItem}>
          <View style={[styles.statCard, styles.incomeCard]}>
            <Text style={[styles.statLabel, { color: '#FFFFFF' }]}>
              {t('budget:dashboard.statsCard.income', 'Income')}
            </Text>
            <Text style={[styles.statValue, styles.incomeValue]}>
              ${stats?.totalIncome.toLocaleString() || '0'}
            </Text>
            <Text style={[styles.statChange, { color: '#FFFFFF' }]}>
              {t('budget:dashboard.statsCard.thisMonth', 'This month')}
            </Text>
          </View>
        </View>

        {/* Expenses */}
        <View style={styles.statItem}>
          <View style={[styles.statCard, styles.expenseCard]}>
            <Text style={[styles.statLabel, { color: '#FFFFFF' }]}>
              {t('budget:dashboard.statsCard.expenses', 'Expenses')}
            </Text>
            <Text style={[styles.statValue, styles.expenseValue]}>
              ${stats?.totalExpenses.toLocaleString() || '0'}
            </Text>
            <Text style={[styles.statChange, { color: '#FFFFFF' }]}>
              {t('budget:dashboard.statsCard.thisMonth', 'This month')}
            </Text>
          </View>
        </View>

        {/* Balance */}
        <View style={styles.statItem}>
          <View style={[styles.statCard, styles.balanceCard]}>
            <Text style={styles.statLabel}>
              {t('budget:dashboard.statsCard.balance', 'Balance')}
            </Text>
            <Text style={[
              styles.statValue, 
              styles.balanceValue,
              { color: balance >= 0 ? '#10B981' : '#EF4444' }
            ]}>
              ${balance.toLocaleString()}
            </Text>
            <Text style={[styles.statChange, { color: colors.mutedForeground }]}>
              {balance >= 0 
                ? t('budget:dashboard.statsCard.surplus', 'Surplus')
                : t('budget:dashboard.statsCard.deficit', 'Deficit')
              }
            </Text>
          </View>
        </View>

        {/* Savings Rate */}
        <View style={styles.statItem}>
          <View style={[styles.statCard, styles.savingsCard]}>
            <Text style={[styles.statLabel, { color: '#FFFFFF' }]}>
              {t('budget:dashboard.statsCard.savingsRate', 'Savings Rate')}
            </Text>
            <Text style={[styles.statValue, styles.savingsValue]}>
              {savingsRate.toFixed(1)}%
            </Text>
            <Text style={[styles.statChange, { color: '#FFFFFF' }]}>
              {savingsRate >= 20 
                ? t('budget:dashboard.statsCard.excellent', 'Excellent')
                : savingsRate >= 10 
                  ? t('budget:dashboard.statsCard.good', 'Good')
                  : t('budget:dashboard.statsCard.improve', 'Improve')
              }
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}