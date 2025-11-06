import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@/utils/navigation';
import { BudgetDashboard } from '../features/budget/components/BudgetDashboard';
import { fetchBudgetStats, fetchTransactions, fetchBudgetGoals } from '../features/budget/store/budgetSlice';
import { useTheme } from '../../app/contexts/ThemeContext';
import { RootState, AppDispatch } from '../store';
import { useI18n } from '@/i18n/hooks';

export function BudgetHubScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();

  const { stats, isLoadingStats, error } = useSelector((state: RootState) => state.budget);
  const { currentFamily } = useSelector((state: RootState) => state.family);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.card,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 16,
      color: colors.mutedForeground,
    },
    errorContainer: {
      padding: 20,
      alignItems: 'center',
    },
    errorText: {
      fontSize: 16,
      color: colors.destructive,
      textAlign: 'center',
    },
  });

  useEffect(() => {
    if (currentFamily?.id) {
      loadBudgetData();
    }
  }, [currentFamily?.id]);

  const loadBudgetData = async () => {
    if (!currentFamily?.id) return;

    try {
      // Load current month's stats
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      await Promise.all([
        dispatch(fetchBudgetStats({
          familyId: currentFamily.id,
          startDate: monthStart.toISOString(),
          endDate: monthEnd.toISOString(),
        })),
        dispatch(fetchTransactions({ familyId: currentFamily.id })),
        dispatch(fetchBudgetGoals(currentFamily.id)),
      ]);
    } catch (err) {
      console.error('Failed to load budget data:', err);
    }
  };

  const handleAddTransaction = () => {
    // Navigate to add transaction screen
    navigation.navigate('AddTransaction' as never);
  };

  const handleCreateGoal = () => {
    // Navigate to create goal screen
    navigation.navigate('CreateGoal' as never);
  };

  const handleViewTransactions = () => {
    // Navigate to transactions screen
    navigation.navigate('Transactions' as never);
  };

  const handleViewGoals = () => {
    // Navigate to goals screen
    navigation.navigate('BudgetGoals' as never);
  };

  const handleViewAIRecommendations = () => {
    // Navigate to AI recommendations screen
    navigation.navigate('AIRecommendations' as never);
  };

  const handleDismissRecommendation = (recommendationId: string) => {
    // Dismiss a specific recommendation
    console.log('Dismissing recommendation:', recommendationId);
    // TODO: Implement dismissal logic
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('budget:hub.title', 'Budget Hub')}</Text>
          <Text style={styles.subtitle}>{t('budget:hub.subtitle', 'Manage your family finances')}</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('budget:hub.title', 'Budget Hub')}</Text>
        <Text style={styles.subtitle}>{t('budget:hub.subtitle', 'Manage your family finances')}</Text>
      </View>

      <BudgetDashboard
        onAddTransaction={handleAddTransaction}
        onCreateGoal={handleCreateGoal}
        onViewTransactions={handleViewTransactions}
        onViewGoals={handleViewGoals}
        onViewAIRecommendations={handleViewAIRecommendations}
        onDismissRecommendation={handleDismissRecommendation}
      />
    </SafeAreaView>
  );
}
