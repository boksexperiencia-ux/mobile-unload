import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { BudgetGoal } from '../../types';
import { GoalCard } from './GoalCard';
import { useI18n } from '@/i18n/hooks';

interface GoalsListProps {
  goals: BudgetGoal[];
  isLoading: boolean;
  onRefresh: () => void;
  onGoalPress: (goal: BudgetGoal) => void;
  onEditGoal: (goal: BudgetGoal) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const GoalsList: React.FC<GoalsListProps> = ({
  goals,
  isLoading,
  onRefresh,
  onGoalPress,
  onEditGoal,
  onDeleteGoal,
}) => {
  const { t } = useI18n();

  const renderGoalItem = ({ item }: { item: BudgetGoal }) => (
    <GoalCard
      goal={item}
      onPress={() => onGoalPress(item)}
      onEdit={() => onEditGoal(item)}
      onDelete={() => onDeleteGoal(item.id)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>
        {t('budget:dashboard.goalsList.emptyTitle', 'No Budget Goals Yet')}
      </Text>
      <Text style={styles.emptyDescription}>
        {t('budget:dashboard.goalsList.emptyDescription', 'Create your first budget goal to start tracking your financial progress')}
      </Text>
    </View>
  );

  return (
    <FlatList
      data={goals}
      renderItem={renderGoalItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
      }
      ListEmptyComponent={renderEmptyState}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flexGrow: 1,
  },
  separator: {
    height: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 32,
  },
});