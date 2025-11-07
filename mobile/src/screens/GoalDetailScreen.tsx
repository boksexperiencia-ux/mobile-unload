import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  FlatList,
  TextInput,
} from 'react-native';
import {
  ArrowLeft,
  Play,
  Pause,
  CheckCircle,
  Trophy,
  Users,
  Flag,
  Plus,
  MessageCircle,
} from 'lucide-react-native';

// Type assertion to fix lucide-react-native props issue
declare module 'lucide-react-native' {
  interface LucideProps {
    size?: string | number;
    color?: string;
  }
}
import { RouteProp } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import {
  fetchGoalById,
  updateGoal,
  addSubGoal,
  completeSubGoal,
} from '../features/gamification/services/goalService';
import type { Goal, SubGoal } from '../types/goal';

const colors = {
  background: '#1a1a2e',
  card: '#16213e',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  text: '#ffffff',
  textSecondary: '#9ca3af',
};

type GoalDetailScreenRouteProp = RouteProp<
  { GoalDetail: { goalId: string } },
  'GoalDetail'
>;

interface GoalDetailScreenProps {
  route: GoalDetailScreenRouteProp;
}

export default function GoalDetailScreen({
  route,
}: GoalDetailScreenProps): React.ReactElement {
  const { goalId } = route.params;
  const navigation = useNavigation();
  const { t } = useI18n();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newSubGoalTitle, setNewSubGoalTitle] = useState('');
  const [activeTab, setActiveTab] = useState<
    'overview' | 'subgoals' | 'activity'
  >('overview');

  const loadGoal = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await fetchGoalById(goalId);
      if (result.success && result.data) {
        setGoal(result.data);
      } else {
        Alert.alert(t('budget:createGoal.errorTitle'), t('budget:goalDetail.loadError'));
        navigation.goBack();
      }
    } catch {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:goalDetail.loadError'));
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [goalId, navigation, t]);

  useEffect(() => {
    loadGoal();
  }, [loadGoal]);

  const handleStatusChange = async (newStatus: Goal['status']) => {
    if (!goal) return;
    try {
      const result = await updateGoal(goal.id, { status: newStatus });
      if (result.success && result.data) {
        setGoal(result.data);
      }
    } catch {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:goalDetail.updateError'));
    }
  };

  const handleAddSubGoal = async () => {
    if (!goal || !newSubGoalTitle.trim()) return;

    try {
      const subGoal: SubGoal = {
        id: `subgoal_${Date.now()}`,
        title: newSubGoalTitle,
        completed: false,
        order: (goal.subGoals?.length || 0) + 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const result = await addSubGoal(goal.id, subGoal);
      if (result.success && result.data) {
        setGoal(result.data);
        setNewSubGoalTitle('');
      }
    } catch {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:goalDetail.addSubgoalError'));
    }
  };

  const handleCompleteSubGoal = async (
    subGoalId: string,
    completed: boolean
  ) => {
    if (!goal) return;

    try {
      const result = await completeSubGoal(goal.id, subGoalId, !completed);
      if (result.success && result.data) {
        setGoal(result.data);
      }
    } catch {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:goalDetail.updateSubgoalError'));
    }
  };

  if (isLoading || !goal) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const progressPercentage = goal.progress?.percentage || 0;
  const daysLeft = Math.ceil(
    (new Date(goal.dueDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('budget:goalDetail.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollContent}>
        {/* Goal Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.iconAndTitle}>
            <Text style={styles.goalIcon}>{goal.icon || '🎯'}</Text>
            <View style={styles.titleSection}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalCategory}>{goal.category}</Text>
            </View>
          </View>

          {/* Status Badge */}
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  goal.status === 'active' ? colors.success : colors.warning,
              },
            ]}
          >
            <Text style={styles.statusText}>{goal.status}</Text>
          </View>
        </View>

        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>{t('budget:goalDetail.progress')}</Text>
            <Text style={styles.progressPercentage}>{progressPercentage}%</Text>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progressPercentage}%` }]}
            />
          </View>

          <View style={styles.progressDetails}>
            <View>
              <Text style={styles.detailLabel}>{t('budget:goalDetail.target')}</Text>
              <Text style={styles.detailValue}>
                {goal.currentValue || 0} / {goal.targetValue || '∞'}{' '}
                {goal.unit || ''}
              </Text>
            </View>
            <View>
              <Text style={styles.detailLabel}>{t('budget:goalDetail.dueDate')}</Text>
              <Text style={styles.detailValue}>
                {new Date(goal.dueDate).toLocaleDateString()}
              </Text>
            </View>
            <View>
              <Text style={styles.detailLabel}>{t('budget:goalDetail.daysLeft')}</Text>
              <Text
                style={[
                  styles.detailValue,
                  { color: daysLeft <= 0 ? colors.danger : colors.text },
                ]}
              >
                {daysLeft > 0 ? `${daysLeft}d` : t('budget:goalDetail.overdue')}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {goal.status === 'active' && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.pauseButton]}
                onPress={() => handleStatusChange('paused')}
              >
                <Pause size={18} color={colors.text} />
                <Text style={styles.actionButtonText}>{t('budget:goalDetail.pause')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.completeButton]}
                onPress={() => handleStatusChange('completed')}
              >
                <CheckCircle size={18} color={colors.text} />
                <Text style={styles.actionButtonText}>{t('budget:goalDetail.complete')}</Text>
              </TouchableOpacity>
            </>
          )}
          {goal.status === 'paused' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.resumeButton]}
              onPress={() => handleStatusChange('active')}
            >
              <Play size={18} color={colors.text} />
              <Text style={styles.actionButtonText}>{t('budget:goalDetail.resume')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          {(['overview', 'subgoals', 'activity'] as const).map(tab => (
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
                {t(`budget:goalDetail.${tab}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('budget:goalDetail.description')}</Text>
              <Text style={styles.descriptionText}>{goal.description}</Text>
            </View>

            {/* Goal Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('budget:goalDetail.goalInformation')}</Text>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>{t('budget:goalDetail.priority')}</Text>
                  <Text style={styles.infoValue}>{goal.priority}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>{t('budget:goalDetail.scope')}</Text>
                  <Text style={styles.infoValue}>{goal.scope}</Text>
                </View>
              </View>
            </View>

            {/* Responsible Members */}
            {goal.responsibles && goal.responsibles.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('budget:goalDetail.responsible')}</Text>
                <View style={styles.membersList}>
                  {goal.responsibles.map(member => (
                    <View key={member} style={styles.memberTag}>
                      <Users size={14} color={colors.primary} />
                      <Text style={styles.memberName}>{member}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Rewards */}
            {goal.rewards && goal.rewards.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('budget:goalDetail.rewards')}</Text>
                {goal.rewards.map((reward, idx) => (
                  <View key={idx} style={styles.rewardItem}>
                    <Trophy size={16} color={colors.secondary} />
                    <View style={styles.rewardInfo}>
                      <Text style={styles.rewardLabel}>{reward.label}</Text>
                      <Text style={styles.rewardAmount}>
                        +{reward.amount} {reward.type}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {activeTab === 'subgoals' && (
          <View style={styles.tabContent}>
            {/* Add Subgoal */}
            <View style={styles.addSubgoalContainer}>
              <TextInput
                style={styles.subgoalInput}
                placeholder={t('budget:goalDetail.addSubgoal')}
                placeholderTextColor={colors.textSecondary}
                value={newSubGoalTitle}
                onChangeText={setNewSubGoalTitle}
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddSubGoal}
                disabled={!newSubGoalTitle.trim()}
              >
                <Plus size={18} color="white" />
              </TouchableOpacity>
            </View>

            {/* Subgoals List */}
            {goal.subGoals && goal.subGoals.length > 0 ? (
              <FlatList
                data={goal.subGoals}
                renderItem={({ item: subGoal }) => (
                  <View style={styles.subgoalItem}>
                    <TouchableOpacity
                      style={styles.subgoalCheckbox}
                      onPress={() =>
                        handleCompleteSubGoal(subGoal.id, subGoal.completed)
                      }
                    >
                      <CheckCircle
                        size={20}
                        color={
                          subGoal.completed
                            ? colors.success
                            : colors.textSecondary
                        }
                      />
                    </TouchableOpacity>
                    <View style={styles.subgoalContent}>
                      <Text
                        style={[
                          styles.subgoalTitle,
                          subGoal.completed && styles.subgoalCompleted,
                        ]}
                      >
                        {subGoal.title}
                      </Text>
                      {subGoal.dueDate && (
                        <Text style={styles.subgoalDueDate}>
                          {t('budget:goalDetail.due', { date: new Date(subGoal.dueDate).toLocaleDateString() })}
                        </Text>
                      )}
                    </View>
                  </View>
                )}
                keyExtractor={item => item.id}
                scrollEnabled={false}
              />
            ) : (
              <View style={styles.emptyState}>
                <Flag size={32} color={colors.textSecondary} />
                <Text style={styles.emptyStateText}>{t('budget:goalDetail.noSubgoals')}</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'activity' && (
          <View style={styles.tabContent}>
            <View style={styles.emptyState}>
              <MessageCircle size={32} color={colors.textSecondary} />
              <Text style={styles.emptyStateText}>{t('budget:goalDetail.noActivity')}</Text>
            </View>
          </View>
        )}

        <View style={styles.bottomPadding} />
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
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  titleSection: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  goalCategory: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'capitalize',
  },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  progressPercentage: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  pauseButton: {
    backgroundColor: colors.warning,
  },
  completeButton: {
    backgroundColor: colors.success,
  },
  resumeButton: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 4,
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.text,
  },
  tabContent: {
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  infoItem: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'capitalize',
  },
  membersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  memberName: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  rewardAmount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  addSubgoalContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  subgoalInput: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subgoalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  subgoalCheckbox: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subgoalContent: {
    flex: 1,
  },
  subgoalTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  subgoalCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  subgoalDueDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
  bottomPadding: {
    height: 24,
  },
});
