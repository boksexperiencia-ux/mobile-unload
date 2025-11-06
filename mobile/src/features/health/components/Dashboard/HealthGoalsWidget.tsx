import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HealthGoal } from '../../types/health';
import { useI18n } from '@/i18n/hooks';

interface HealthGoalsWidgetProps {
  goals: HealthGoal[];
  onViewAll: () => void;
  onUpdateProgress: (goalId: string, progress: number) => void;
}

interface GoalItemProps {
  goal: HealthGoal;
  onUpdateProgress: (goalId: string, progress: number) => void;
}

const GoalItem: React.FC<GoalItemProps> = ({ goal, onUpdateProgress }) => {
  const progressPercentage = Math.min((goal.currentValue / goal.targetValue) * 100, 100);
  const isCompleted = progressPercentage >= 100;
  const isNearDeadline = new Date(goal.targetDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'fitness':
        return 'fitness';
      case 'nutrition':
        return 'nutrition';
      case 'mental_health':
        return 'happy';
      case 'sleep':
        return 'moon';
      case 'medical':
        return 'medical';
      default:
        return 'flag';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'fitness':
        return '#FF5722';
      case 'nutrition':
        return '#4CAF50';
      case 'mental_health':
        return '#9C27B0';
      case 'sleep':
        return '#3F51B5';
      case 'medical':
        return '#F44336';
      default:
        return '#607D8B';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.goalItem, isCompleted && styles.completedGoal]}
      onPress={() => onUpdateProgress(goal.id, goal.currentValue)}
    >
      <View style={styles.goalHeader}>
        <View style={styles.goalTitleContainer}>
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: getCategoryColor(goal.category) },
            ]}
          >
            <Ionicons
              name={getCategoryIcon(goal.category) as any}
              size={16}
              color="#fff"
            />
          </View>
          <Text style={styles.goalTitle} numberOfLines={1}>
            {goal.title}
          </Text>
        </View>
        
        {isNearDeadline && !isCompleted && (
          <View style={styles.warningBadge}>
            <Ionicons name="time" size={12} color="#FF9800" />
          </View>
        )}
        
        {isCompleted && (
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
          </View>
        )}
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPercentage}%`,
                backgroundColor: isCompleted ? '#4CAF50' : getCategoryColor(goal.category),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {goal.currentValue} / {goal.targetValue} {goal.unit}
        </Text>
      </View>

      <Text style={styles.progressPercentage}>
        {Math.round(progressPercentage)}%
      </Text>
    </TouchableOpacity>
  );
};

export const HealthGoalsWidget: React.FC<HealthGoalsWidgetProps> = ({
  goals,
  onViewAll,
  onUpdateProgress,
}) => {
  const { t } = useI18n();
  const activeGoals = goals.filter(goal => goal.isActive).slice(0, 3);

  if (activeGoals.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('health:goals.title')}</Text>
          <TouchableOpacity onPress={onViewAll}>
            <Text style={styles.viewAllText}>{t('common:actions.viewAll')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyState}>
          <Ionicons name="flag" size={48} color="#E0E0E0" />
          <Text style={styles.emptyText}>{t('health:goals.noGoals')}</Text>
          <Text style={styles.emptySubtext}>
            {t('health:goals.noGoalsDescription')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('health:goals.title')}</Text>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>{t('common:actions.viewAll')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={activeGoals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <GoalItem goal={item} onUpdateProgress={onUpdateProgress} />
        )}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
  },
  goalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  completedGoal: {
    opacity: 0.7,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  warningBadge: {
    marginLeft: 8,
  },
  completedBadge: {
    marginLeft: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    minWidth: 80,
    textAlign: 'right',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});