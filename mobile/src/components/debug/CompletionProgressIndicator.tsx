/**
 * Completion Progress Indicator Component
 * Displays the current completion status of the mobile app feature parity implementation
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { completionTracker, CompletionStats, FeatureCompletionStatus } from '../../services/completion/completionTracker';
import { useI18n } from '../../i18n/hooks';

interface CompletionProgressIndicatorProps {
  visible?: boolean;
  onClose?: () => void;
  showDetails?: boolean;
}

const ProgressBar: React.FC<{
  progress: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
}> = ({ progress, height = 8, color = '#10B981', backgroundColor = '#E5E7EB' }) => {
  return (
    <View style={[styles.progressBarContainer, { height, backgroundColor }]}>
      <View
        style={[
          styles.progressBarFill,
          {
            width: `${Math.min(100, Math.max(0, progress))}%`,
            backgroundColor: color,
            height,
          },
        ]}
      />
    </View>
  );
};

const StatsCard: React.FC<{
  title: string;
  stats: CompletionStats;
  color?: string;
}> = ({ title, stats, color = '#10B981' }) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.statsTitle, { color: colors.foreground }]}>{title}</Text>
      <View style={styles.statsContent}>
        <Text style={[styles.statsPercentage, { color }]}>
          {stats.completionPercentage.toFixed(1)}%
        </Text>
        <Text style={[styles.statsDetails, { color: colors.mutedForeground }]}>
          {stats.completedTasks}/{stats.totalTasks} {t('debug:completion.tasks', 'tasks')}
        </Text>
      </View>
      <ProgressBar progress={stats.completionPercentage} color={color} />
      {stats.remainingTasks > 0 && (
        <Text style={[styles.remainingText, { color: colors.mutedForeground }]}>
          {stats.remainingTasks} {t('debug:completion.remaining', 'remaining')}
        </Text>
      )}
    </View>
  );
};

export const CompletionProgressIndicator: React.FC<CompletionProgressIndicatorProps> = ({
  visible = false,
  onClose,
  showDetails = false,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  if (!visible) return null;

  const summary = completionTracker.getCompletionSummary();
  const featureCompletion = completionTracker.getFeatureCompletion();
  const taskBreakdown = completionTracker.getTaskBreakdown();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return '#10B981'; // Green
      case 'in-progress':
        return '#F59E0B'; // Yellow
      default:
        return '#6B7280'; // Gray
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return '✅';
      case 'in-progress':
        return '🔄';
      default:
        return '⏳';
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t('debug:completion.title', 'Feature Parity Progress')}
          </Text>
          {onClose && (
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          )}
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Overall Status */}
          <View style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusIcon}>{getStatusIcon(summary.status)}</Text>
              <Text style={[styles.statusTitle, { color: colors.foreground }]}>
                {t('debug:completion.overallStatus', 'Overall Status')}
              </Text>
            </View>
            <Text style={[styles.statusMessage, { color: colors.mutedForeground }]}>
              {summary.message}
            </Text>
            <ProgressBar
              progress={summary.stats.completionPercentage}
              color={getStatusColor(summary.status)}
              height={12}
            />
            <View style={styles.statusStats}>
              <Text style={[styles.statusStatsText, { color: colors.foreground }]}>
                {t('debug:completion.tasksCompleted', '{{completed}} of {{total}} tasks completed', {
                  completed: summary.stats.completedTasks,
                  total: summary.stats.totalTasks
                })}
              </Text>
              <Text style={[styles.statusStatsText, { color: colors.mutedForeground }]}>
                {t('debug:completion.lastUpdated', 'Last updated: {{date}}', {
                  date: summary.stats.lastUpdated.toLocaleDateString()
                })}
              </Text>
            </View>
          </View>

          {/* Feature Breakdown */}
          {showDetails && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('debug:completion.featureAreas', 'Feature Areas')}
              </Text>
              <View style={styles.featureGrid}>
                <StatsCard title={t('debug:completion.features.foundation', 'Foundation')} stats={featureCompletion.foundation} />
                <StatsCard title={t('debug:completion.features.dashboard', 'Dashboard')} stats={featureCompletion.dashboard} />
                <StatsCard title={t('debug:completion.features.budget', 'Budget')} stats={featureCompletion.budget} />
                <StatsCard title={t('debug:completion.features.calendar', 'Calendar')} stats={featureCompletion.calendar} />
                <StatsCard title={t('debug:completion.features.health', 'Health')} stats={featureCompletion.health} />
                <StatsCard title={t('debug:completion.features.offline', 'Offline')} stats={featureCompletion.offline} />
                <StatsCard title={t('debug:completion.features.polish', 'Polish')} stats={featureCompletion.polish} />
              </View>
            </>
          )}

          {/* Next Steps */}
          {summary.nextSteps.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('debug:completion.nextSteps', 'Next Steps')}
              </Text>
              <View style={[styles.nextStepsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {summary.nextSteps.map((step, index) => (
                  <View key={index} style={styles.nextStepItem}>
                    <Text style={styles.nextStepNumber}>{index + 1}</Text>
                    <Text style={[styles.nextStepText, { color: colors.foreground }]}>
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Task Breakdown */}
          {showDetails && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('debug:completion.taskBreakdown', 'Task Breakdown')}
              </Text>
              {taskBreakdown.map((task) => (
                <View
                  key={task.id}
                  style={[styles.taskCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={styles.taskHeader}>
                    <Text style={styles.taskIcon}>
                      {task.completed ? '✅' : '⏳'}
                    </Text>
                    <Text style={[styles.taskTitle, { color: colors.foreground }]}>
                      {task.title}
                    </Text>
                  </View>
                  {task.subtasks && (
                    <View style={styles.subtasks}>
                      {task.subtasks.map((subtask) => (
                        <View key={subtask.id} style={styles.subtaskItem}>
                          <Text style={styles.subtaskIcon}>
                            {subtask.completed ? '✓' : '○'}
                          </Text>
                          <Text style={[styles.subtaskText, { color: colors.mutedForeground }]}>
                            {subtask.title}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    width: '90%',
    maxWidth: 600,
    maxHeight: '80%',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  closeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  content: {
    flex: 1,
  },
  statusCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusMessage: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  statusStats: {
    marginTop: 8,
    gap: 4,
  },
  statusStatsText: {
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  featureGrid: {
    gap: 12,
    marginBottom: 20,
  },
  statsCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statsPercentage: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsDetails: {
    fontSize: 12,
  },
  remainingText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  progressBarContainer: {
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    borderRadius: 4,
  },
  nextStepsCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextStepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 12,
  },
  nextStepText: {
    flex: 1,
    fontSize: 14,
  },
  taskCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  subtasks: {
    paddingLeft: 24,
    gap: 4,
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtaskIcon: {
    fontSize: 12,
    marginRight: 8,
    width: 16,
    textAlign: 'center',
  },
  subtaskText: {
    fontSize: 12,
    flex: 1,
  },
});