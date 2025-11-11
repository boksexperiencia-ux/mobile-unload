import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Plus,
  ChevronRight,
  Target,
  TrendingUp,
  Trophy,
  Play,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { fetchGoals, getGoalStats, updateGoal } from '@/features/gamification/services/goalService';
import type { Goal } from "@/types/goal";
import type { GoalStatistics } from "@/features/gamification/types/goal";

const colors = {
  background: '#1a1a2e',
  card: '#16213e',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  text: '#ffffff',
  textSecondary: '#9ca3af',
};

export default function GoalsScreen(): React.ReactElement {
  const navigation = useNavigation();
  const { t } = useI18n();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [stats, setStats] = useState<GoalStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed'>(
    'active'
  );

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      const result = await fetchGoals();
      if (result.success && result.data) {
        setGoals(result.data);
      }

      const statsResult = await getGoalStats();
      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data);
      }
    } catch {
      Alert.alert(t('budget:goalsScreen.error', 'Error'), t('budget:goalsScreen.loadError', 'Failed to load goals'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const handleStatusChange = async (
    goalId: string,
    newStatus: Goal['status']
  ) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const result = await updateGoal(goalId, { status: newStatus });
      if (result.success && result.data) {
        setGoals(goals.map(g => (g.id === goalId ? result.data! : g)));
      }
    } catch {
      Alert.alert(t('budget:goalsScreen.error', 'Error'), t('budget:goalsScreen.updateError', 'Failed to update goal status'));
    }
  };

  const filteredGoals = goals.filter(goal => {
    if (activeTab === 'active') return goal.status === 'active';
    if (activeTab === 'completed') return goal.status === 'completed';
    return true;
  });

  const renderGoalCard = ({ item: goal }: { item: Goal }) => {
    const progressPercentage = goal.progress?.percentage || 0;

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('GoalDetail', { goalId: goal.id })}
        style={styles.goalCard}
      >
        <View style={styles.goalCardHeader}>
          <View style={styles.goalIconSection}>
            <Text style={styles.goalIcon}>{(goal as any).icon || '🎯'}</Text>
            <View style={styles.goalTitleSection}>
              <Text style={styles.goalTitle} numberOfLines={1}>
                {goal.title}
              </Text>
              <Text style={styles.goalCategory}>{goal.category}</Text>
            </View>
          </View>

          {goal.status === 'active' && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleStatusChange(goal.id, 'paused')}
            >
              <Play size={16} color={colors.success} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progressPercentage}%` }]}
            />
          </View>
          <Text style={styles.progressText}>{progressPercentage}%</Text>
        </View>

        <View style={styles.goalFooter}>
          <Text style={styles.daysLeft}>
            {t('budget:goalsScreen.daysLeft', '{{count}} days left', {
              count: goal.targetDate ? Math.ceil(
                (new Date(goal.targetDate).getTime() - new Date().getTime()) /
                  (1000 * 60 * 60 * 24)
              ) : 0
            })}
          </Text>
          <ChevronRight size={16} color={colors.textSecondary} />
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>{t('budget:goalsScreen.title', 'Family Goals')}</Text>
            <Text style={styles.headerSubtitle}>
              {t('budget:goalsScreen.subtitle', 'Track and achieve together')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateGoal')}
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {stats && (
          <View style={styles.statsContainer}>
            <View
              style={[styles.statCard, { borderLeftColor: colors.success }]}
            >
              <Play size={20} color={colors.success} />
              <Text style={styles.statValue}>{stats.activeGoals}</Text>
              <Text style={styles.statLabel}>{t('budget:goalsScreen.active', 'Active')}</Text>
            </View>
            <View
              style={[styles.statCard, { borderLeftColor: colors.primary }]}
            >
              <Trophy size={20} color={colors.primary} />
              <Text style={styles.statValue}>{stats.completedGoals}</Text>
              <Text style={styles.statLabel}>{t('budget:goalsScreen.completed', 'Completed')}</Text>
            </View>
            <View
              style={[styles.statCard, { borderLeftColor: colors.secondary }]}
            >
              <TrendingUp size={20} color={colors.secondary} />
              <Text style={styles.statValue}>
                {Math.round(stats.completionRate)}%
              </Text>
              <Text style={styles.statLabel}>{t('budget:goalDetail.progress', 'Progress')}</Text>
            </View>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabContainer}>
          {(['all', 'active', 'completed'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {t(`budget:goalsScreen.${tab}`, tab.charAt(0).toUpperCase() + tab.slice(1))}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Goals List */}
        {filteredGoals.length > 0 ? (
          <FlatList
            data={filteredGoals}
            renderItem={renderGoalCard}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            style={styles.goalsList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Target size={48} color={colors.textSecondary} />
            <Text style={styles.emptyStateText}>{t('budget:goalsScreen.noGoals', 'No goals yet')}</Text>
            <TouchableOpacity
              style={styles.emptyStateButton}
              onPress={() => navigation.navigate('CreateGoal')}
            >
              <Text style={styles.emptyStateButtonText}>
                {t('budget:goalsScreen.createFirstGoal', 'Create your first goal')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.text,
  },
  goalsList: {
    marginBottom: 16,
  },
  goalCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  goalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalIconSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  goalIcon: {
    fontSize: 32,
  },
  goalTitleSection: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  goalCategory: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  daysLeft: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyStateButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: colors.text,
    fontWeight: '600',
  },
});
