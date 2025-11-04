import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { StatsCard } from './StatsCard';
import { SpendingChart } from './SpendingChart';
import { QuickActions } from './QuickActions';
import { AIRecommendationsWidget } from './AIRecommendationsWidget';
import { useTheme } from '../../../../../app/contexts/ThemeContext';

export interface BudgetDashboardProps {
  onAddTransaction: () => void;
  onCreateGoal: () => void;
  onViewTransactions: () => void;
  onViewGoals: () => void;
  onViewAIRecommendations: () => void;
  onDismissRecommendation: (recommendationId: string) => void;
}

export function BudgetDashboard({
  onAddTransaction,
  onCreateGoal,
  onViewTransactions,
  onViewGoals,
  onViewAIRecommendations,
  onDismissRecommendation,
}: BudgetDashboardProps) {
  const { colors } = useTheme();
  const { stats, isLoading } = useSelector((state: RootState) => state.budget);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Stats Cards Section */}
          <View style={styles.section}>
            <StatsCard
              stats={stats}
              isLoading={isLoading}
              onViewDetails={onViewTransactions}
            />
          </View>

          {/* Spending Chart Section */}
          <View style={styles.section}>
            <SpendingChart
              stats={stats}
              isLoading={isLoading}
            />
          </View>

          {/* AI Recommendations Section */}
          <View style={styles.section}>
            <AIRecommendationsWidget
              onViewAll={onViewAIRecommendations}
              onDismiss={onDismissRecommendation}
            />
          </View>

          {/* Quick Actions Section */}
          <View style={styles.section}>
            <QuickActions
              onAddTransaction={onAddTransaction}
              onCreateGoal={onCreateGoal}
              onViewTransactions={onViewTransactions}
              onViewGoals={onViewGoals}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}