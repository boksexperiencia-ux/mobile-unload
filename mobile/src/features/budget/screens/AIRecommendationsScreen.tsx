import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchAIRecommendations,
  dismissRecommendation,
  fetchTransactions,
  fetchBudgetGoals,
  fetchBudgetStats,
} from '../store/budgetSlice';
import { BudgetService } from '../services';
import { AIRecommendation } from '../types';
import {
  AIRecommendationsList,
  SpendingInsights,
  PredictiveAnalytics,
} from '../components/AIRecommendations';

const Tab = createMaterialTopTabNavigator();

export const AIRecommendationsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  const [localRecommendations, setLocalRecommendations] = useState<AIRecommendation[]>([]);

  const {
    transactions,
    goals,
    stats,
    projections,
    recommendations,
    isLoading,
    error,
  } = useSelector((state: RootState) => state.budget);

  const { user } = useSelector((state: RootState) => state.auth);
  const familyId = user?.familyId || '';

  // Load data on mount
  useEffect(() => {
    if (familyId) {
      loadAllData();
    }
  }, [familyId]);

  // Generate local recommendations when data changes
  useEffect(() => {
    if (transactions.length > 0 && stats && familyId) {
      generateLocalRecommendations();
    }
  }, [transactions, goals, stats]);

  const loadAllData = useCallback(async () => {
    if (!familyId) return;

    try {
      // Dispatch all actions without awaiting them individually
      dispatch(fetchTransactions({ familyId }) as any);
      dispatch(fetchBudgetGoals(familyId) as any);
      dispatch(fetchBudgetStats({ familyId }) as any);
      dispatch(fetchAIRecommendations(familyId) as any);
    } catch (error) {
      console.error('Failed to load budget data:', error);
    }
  }, [dispatch, familyId]);

  const generateLocalRecommendations = useCallback(async () => {
    if (!stats || transactions.length === 0) return;

    try {
      const localRecs = await BudgetService.generateAIRecommendations(
        familyId,
        transactions,
        goals,
        stats
      );
      setLocalRecommendations(localRecs);
    } catch (error) {
      console.error('Failed to generate local recommendations:', error);
    }
  }, [familyId, transactions, goals, stats]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadAllData();
      await generateLocalRecommendations();
    } finally {
      setRefreshing(false);
    }
  }, [loadAllData, generateLocalRecommendations]);

  const handleDismissRecommendation = useCallback(async (recommendationId: string) => {
    try {
      dispatch(dismissRecommendation({ familyId, recommendationId }) as any);

      // Also remove from local recommendations
      setLocalRecommendations(prev =>
        prev.filter(rec => rec.id !== recommendationId)
      );

      Alert.alert('Success', 'Recommendation dismissed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to dismiss recommendation. Please try again.');
    }
  }, [dispatch, familyId]);

  const handleActionPress = useCallback((recommendation: AIRecommendation, actionId: string) => {
    const action = recommendation.actions?.find(a => a.id === actionId);
    if (!action) return;

    Alert.alert(
      action.title,
      action.description,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Take Action',
          onPress: () => {
            // Here you would implement the actual action
            // For now, we'll just show a confirmation
            Alert.alert('Action Taken', `${action.title} has been noted. You can implement this manually in your budget.`);
          },
        },
      ]
    );
  }, []);

  // Combine server and local recommendations
  const allRecommendations = [
    ...recommendations.filter((rec: AIRecommendation) => !rec.dismissedAt),
    ...localRecommendations,
  ].sort((a, b) => {
    // Sort by priority and impact
    const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
    const priorityDiff = (priorityOrder[b.priority] || 1) - (priorityOrder[a.priority] || 1);
    if (priorityDiff !== 0) return priorityDiff;
    return (b.impact || 0) - (a.impact || 0);
  });

  const RecommendationsTab = () => (
    <AIRecommendationsList
      recommendations={allRecommendations}
      onDismiss={handleDismissRecommendation}
      onActionPress={handleActionPress}
      isLoading={isLoading}
    />
  );

  const InsightsTab = () => (
    <SpendingInsights
      stats={stats || {
        totalIncome: 0,
        totalExpenses: 0,
        totalExpense: 0,
        balance: 0,
        monthlyIncome: 0,
        monthlyExpenses: 0,
        savingsRate: 0,
        categoryBreakdown: [],
        trends: [],
      }}
      goals={goals}
    />
  );

  const PredictiveTab = () => (
    <PredictiveAnalytics
      stats={stats || {
        totalIncome: 0,
        totalExpenses: 0,
        totalExpense: 0,
        balance: 0,
        monthlyIncome: 0,
        monthlyExpenses: 0,
        savingsRate: 0,
        categoryBreakdown: [],
        trends: [],
      }}
      goals={goals}
      transactions={transactions}
      projections={projections}
    />
  );

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Failed to load AI recommendations. Please try again.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#3b82f6',
          tabBarInactiveTintColor: '#6b7280',
          tabBarIndicatorStyle: { backgroundColor: '#3b82f6' },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarStyle: { backgroundColor: '#ffffff' },
        }}
      >
        <Tab.Screen
          name="Recommendations"
          component={RecommendationsTab}
          options={{ title: 'AI Tips' }}
        />
        <Tab.Screen
          name="Insights"
          component={InsightsTab}
          options={{ title: 'Insights' }}
        />
        <Tab.Screen
          name="Predictions"
          component={PredictiveTab}
          options={{ title: 'Predictions' }}
        />
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    lineHeight: 24,
  },
});
export default AIRecommendationsScreen;
