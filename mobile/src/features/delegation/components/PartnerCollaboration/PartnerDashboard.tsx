/**
 * PartnerDashboard Component
 *
 * Displays a dashboard for partner/spouse task coordination,
 * showing shared responsibilities and balance.
 */

import React, { memo, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import type { DelegatedTask, DelegationStats } from '../../types';

interface PartnerInfo {
  id: string;
  name: string;
  avatar?: string;
}

interface PartnerDashboardProps {
  currentUser: PartnerInfo;
  partner: PartnerInfo;
  tasks: DelegatedTask[];
  stats: DelegationStats;
  onTaskPress?: (task: DelegatedTask) => void;
  onQuickDelegatePress?: () => void;
  onViewAllPress?: () => void;
}

export const PartnerDashboard = memo(function PartnerDashboard({
  currentUser,
  partner,
  tasks,
  stats,
  onTaskPress,
  onQuickDelegatePress,
  onViewAllPress,
}: PartnerDashboardProps) {
  const { t } = useTranslation();

  // Calculate task distribution
  const distribution = useMemo(() => {
    const myTasks = tasks.filter(
      (t) => t.assignedTo.includes(currentUser.id) || t.delegatedTo === currentUser.id
    );
    const partnerTasks = tasks.filter(
      (t) => t.assignedTo.includes(partner.id) || t.delegatedTo === partner.id
    );
    const sharedTasks = tasks.filter(
      (t) =>
        (t.assignedTo.includes(currentUser.id) && t.assignedTo.includes(partner.id)) ||
        t.assignedTo.length > 1
    );

    const total = myTasks.length + partnerTasks.length;
    const myPercentage = total > 0 ? Math.round((myTasks.length / total) * 100) : 50;
    const partnerPercentage = 100 - myPercentage;

    return {
      myTasks,
      partnerTasks,
      sharedTasks,
      myPercentage,
      partnerPercentage,
      isBalanced: Math.abs(myPercentage - 50) <= 15,
    };
  }, [tasks, currentUser.id, partner.id]);

  // Get recent handoffs
  const recentHandoffs = useMemo(() => {
    return tasks
      .filter(
        (t) =>
          (t.delegatedBy === currentUser.id && t.delegatedTo === partner.id) ||
          (t.delegatedBy === partner.id && t.delegatedTo === currentUser.id)
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, [tasks, currentUser.id, partner.id]);

  const getBalanceColor = () => {
    if (distribution.isBalanced) return theme.colors.success;
    if (distribution.myPercentage > 65) return theme.colors.warning;
    return theme.colors.primary;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {t('delegation.partner.title', 'Partner Coordination')}
        </Text>
        <TouchableOpacity onPress={onViewAllPress}>
          <Text style={styles.viewAllText}>
            {t('delegation.partner.viewAll', 'View All')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Balance Indicator */}
      <View style={styles.balanceCard}>
        <Text style={styles.cardTitle}>
          {t('delegation.partner.balance', 'Task Balance')}
        </Text>

        <View style={styles.balanceBar}>
          <View
            style={[
              styles.balanceSegment,
              styles.mySegment,
              { width: `${distribution.myPercentage}%` },
            ]}
          />
          <View
            style={[
              styles.balanceSegment,
              styles.partnerSegment,
              { width: `${distribution.partnerPercentage}%` },
            ]}
          />
        </View>

        <View style={styles.balanceLabels}>
          <View style={styles.balanceLabel}>
            <View style={[styles.colorDot, { backgroundColor: theme.colors.primary }]} />
            <Text style={styles.labelName}>{currentUser.name}</Text>
            <Text style={styles.labelPercent}>{distribution.myPercentage}%</Text>
          </View>
          <View style={styles.balanceLabel}>
            <View style={[styles.colorDot, { backgroundColor: theme.colors.secondary }]} />
            <Text style={styles.labelName}>{partner.name}</Text>
            <Text style={styles.labelPercent}>{distribution.partnerPercentage}%</Text>
          </View>
        </View>

        {!distribution.isBalanced && (
          <View style={[styles.balanceHint, { backgroundColor: getBalanceColor() + '20' }]}>
            <Ionicons name="bulb-outline" size={16} color={getBalanceColor()} />
            <Text style={[styles.balanceHintText, { color: getBalanceColor() }]}>
              {distribution.myPercentage > 50
                ? t('delegation.partner.considerDelegating', 'Consider delegating some tasks')
                : t('delegation.partner.considerHelping', 'Your partner might need help')}
            </Text>
          </View>
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{distribution.sharedTasks.length}</Text>
          <Text style={styles.statLabel}>
            {t('delegation.partner.sharedTasks', 'Shared')}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalCompleted}</Text>
          <Text style={styles.statLabel}>
            {t('delegation.partner.completed', 'Done Together')}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{Math.round(stats.acceptanceRate)}%</Text>
          <Text style={styles.statLabel}>
            {t('delegation.partner.acceptRate', 'Accept Rate')}
          </Text>
        </View>
      </View>

      {/* Quick Delegate Button */}
      <TouchableOpacity style={styles.quickDelegateButton} onPress={onQuickDelegatePress}>
        <Ionicons name="arrow-redo" size={20} color={theme.colors.text.inverse} />
        <Text style={styles.quickDelegateText}>
          {t('delegation.partner.quickDelegate', 'Quick Hand-off to {{name}}', {
            name: partner.name,
          })}
        </Text>
      </TouchableOpacity>

      {/* Recent Handoffs */}
      {recentHandoffs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('delegation.partner.recentHandoffs', 'Recent Hand-offs')}
          </Text>
          {recentHandoffs.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={styles.handoffItem}
              onPress={() => onTaskPress?.(task)}
            >
              <View style={styles.handoffIcon}>
                <Ionicons
                  name={task.delegatedBy === currentUser.id ? 'arrow-forward' : 'arrow-back'}
                  size={16}
                  color={
                    task.delegatedBy === currentUser.id
                      ? theme.colors.primary
                      : theme.colors.secondary
                  }
                />
              </View>
              <View style={styles.handoffContent}>
                <Text style={styles.handoffTitle} numberOfLines={1}>
                  {task.title}
                </Text>
                <Text style={styles.handoffMeta}>
                  {task.delegatedBy === currentUser.id
                    ? t('delegation.partner.sentTo', 'Sent to {{name}}', { name: partner.name })
                    : t('delegation.partner.receivedFrom', 'From {{name}}', {
                        name: partner.name,
                      })}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      task.status === 'completed'
                        ? theme.colors.success + '20'
                        : task.status === 'in_progress'
                        ? theme.colors.warning + '20'
                        : theme.colors.primary + '20',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        task.status === 'completed'
                          ? theme.colors.success
                          : task.status === 'in_progress'
                          ? theme.colors.warning
                          : theme.colors.primary,
                    },
                  ]}
                >
                  {task.status}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Collaboration Tips */}
      <View style={styles.tipsCard}>
        <View style={styles.tipsHeader}>
          <Ionicons name="heart" size={20} color={theme.colors.error} />
          <Text style={styles.tipsTitle}>
            {t('delegation.partner.tips', 'Collaboration Tip')}
          </Text>
        </View>
        <Text style={styles.tipsText}>
          {t(
            'delegation.partner.tipText',
            'Set a weekly check-in to discuss task distribution and adjust based on each other\'s workload.'
          )}
        </Text>
      </View>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background as string,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  viewAllText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.medium,
  },
  balanceCard: {
    backgroundColor: theme.colors.background as string,
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  balanceBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: theme.colors.border,
  },
  balanceSegment: {
    height: '100%',
  },
  mySegment: {
    backgroundColor: theme.colors.primary,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
  },
  partnerSegment: {
    backgroundColor: theme.colors.secondary,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  balanceLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  balanceLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  labelName: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  labelPercent: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  balanceHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    gap: theme.spacing.xs,
  },
  balanceHintText: {
    fontSize: theme.typography.sizes.xs,
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  quickDelegateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.sm,
  },
  quickDelegateText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  section: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  handoffItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  handoffIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handoffContent: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  handoffTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  handoffMeta: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.medium,
    textTransform: 'capitalize',
  },
  tipsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.error + '10',
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.error + '30',
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  tipsTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.error,
  },
  tipsText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
});

export default PartnerDashboard;
