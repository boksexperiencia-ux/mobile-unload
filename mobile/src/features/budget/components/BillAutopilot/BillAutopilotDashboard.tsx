/**
 * BillAutopilotDashboard Component
 *
 * Dashboard showing bill summary, upcoming bills, and autopilot status.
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
import { BillSummary, RecurringBill } from '../../types/bill';
import { BillCard } from './BillCard';

interface BillAutopilotDashboardProps {
  summary: BillSummary;
  upcomingBills: RecurringBill[];
  onViewAllBills: () => void;
  onAddBill: () => void;
  onBillPress: (bill: RecurringBill) => void;
  onToggleAutopilot: (billId: string, enabled: boolean) => void;
  onPayBill: (bill: RecurringBill) => void;
  onSettingsPress: () => void;
}

export const BillAutopilotDashboard = memo(function BillAutopilotDashboard({
  summary,
  upcomingBills,
  onViewAllBills,
  onAddBill,
  onBillPress,
  onToggleAutopilot,
  onPayBill,
  onSettingsPress,
}: BillAutopilotDashboardProps) {
  const { t } = useTranslation();

  const autopilotPercentage = useMemo(() => {
    const total = summary.autopilotActive + summary.autopilotPaused;
    return total > 0 ? Math.round((summary.autopilotActive / total) * 100) : 0;
  }, [summary.autopilotActive, summary.autopilotPaused]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            {t('budget.bills.autopilotTitle', 'Bill Autopilot')}
          </Text>
          <Text style={styles.subtitle}>
            {t('budget.bills.autopilotSubtitle', 'Never miss a payment')}
          </Text>
        </View>
        <TouchableOpacity style={styles.settingsButton} onPress={onSettingsPress}>
          <Ionicons name="settings-outline" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, styles.primaryCard]}>
          <View style={styles.cardHeader}>
            <Ionicons name="wallet" size={24} color={theme.colors.text.inverse} />
            <Text style={styles.cardLabelLight}>
              {t('budget.bills.monthlyBills', 'Monthly Bills')}
            </Text>
          </View>
          <Text style={styles.cardValueLight}>
            ${summary.totalMonthlyBills.toFixed(2)}
          </Text>
          <View style={styles.cardDetail}>
            <Text style={styles.cardDetailLight}>
              {t('budget.bills.paidAmount', '{{amount}} paid', {
                amount: `$${summary.paidThisMonth.toFixed(2)}`,
              })}
            </Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="rocket" size={20} color={theme.colors.success} />
            <Text style={styles.cardLabel}>
              {t('budget.bills.autopilotStatus', 'Autopilot')}
            </Text>
          </View>
          <Text style={styles.cardValue}>{autopilotPercentage}%</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${autopilotPercentage}%` },
              ]}
            />
          </View>
          <Text style={styles.cardDetail}>
            {t('budget.bills.activeBills', '{{count}} active', {
              count: summary.autopilotActive,
            })}
          </Text>
        </View>
      </View>

      {/* Alert Section */}
      {summary.overdueBills.length > 0 && (
        <View style={styles.alertSection}>
          <View style={styles.alertIcon}>
            <Ionicons name="alert-circle" size={24} color={theme.colors.error} />
          </View>
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>
              {t('budget.bills.overdueAlert', 'Overdue Bills')}
            </Text>
            <Text style={styles.alertDescription}>
              {t('budget.bills.overdueCount', '{{count}} bills need attention', {
                count: summary.overdueBills.length,
              })}
            </Text>
          </View>
          <TouchableOpacity style={styles.alertAction} onPress={onViewAllBills}>
            <Text style={styles.alertActionText}>
              {t('budget.bills.viewAll', 'View')}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pending This Month */}
      {summary.pendingThisMonth > 0 && (
        <View style={styles.pendingSection}>
          <View style={styles.pendingIcon}>
            <Ionicons name="time-outline" size={20} color={theme.colors.warning} />
          </View>
          <Text style={styles.pendingText}>
            {t('budget.bills.pendingThisMonth', '{{count}} bills pending this month', {
              count: summary.pendingThisMonth,
            })}
          </Text>
        </View>
      )}

      {/* Upcoming Bills */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('budget.bills.upcoming', 'Upcoming Bills')}
          </Text>
          <TouchableOpacity onPress={onViewAllBills}>
            <Text style={styles.sectionAction}>
              {t('budget.bills.viewAll', 'View All')}
            </Text>
          </TouchableOpacity>
        </View>

        {upcomingBills.length > 0 ? (
          upcomingBills.slice(0, 5).map((bill) => (
            <BillCard
              key={bill.id}
              bill={bill}
              onPress={onBillPress}
              onToggleAutopilot={onToggleAutopilot}
              onPayNow={onPayBill}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyTitle}>
              {t('budget.bills.noUpcoming', 'No upcoming bills')}
            </Text>
            <Text style={styles.emptyDescription}>
              {t('budget.bills.addFirst', 'Add your first bill to get started')}
            </Text>
          </View>
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{summary.autopilotActive}</Text>
          <Text style={styles.statLabel}>
            {t('budget.bills.onAutopilot', 'On Autopilot')}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{summary.upcomingIn7Days.length}</Text>
          <Text style={styles.statLabel}>
            {t('budget.bills.dueThisWeek', 'Due This Week')}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, summary.overdueBills.length > 0 && styles.statValueError]}>
            {summary.overdueBills.length}
          </Text>
          <Text style={styles.statLabel}>
            {t('budget.bills.overdue', 'Overdue')}
          </Text>
        </View>
      </View>

      {/* Add Bill Button */}
      <TouchableOpacity style={styles.addButton} onPress={onAddBill}>
        <Ionicons name="add-circle" size={24} color={theme.colors.text.inverse} />
        <Text style={styles.addButtonText}>
          {t('budget.bills.addBill', 'Add New Bill')}
        </Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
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
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  settingsButton: {
    padding: theme.spacing.xs,
  },
  summaryGrid: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  primaryCard: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  cardLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.weights.medium,
  },
  cardLabelLight: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: theme.typography.weights.medium,
  },
  cardValue: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  cardValueLight: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.inverse,
  },
  cardDetail: {
    marginTop: theme.spacing.xs,
  },
  cardDetailLight: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    marginTop: theme.spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.success,
    borderRadius: 3,
  },
  alertSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.error}10`,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  alertIcon: {
    marginRight: theme.spacing.sm,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.error,
  },
  alertDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  alertAction: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.sm,
  },
  alertActionText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  pendingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.warning}10`,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs,
  },
  pendingIcon: {},
  pendingText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  section: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  sectionAction: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.medium,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginTop: theme.spacing.sm,
  },
  emptyDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  quickStats: {
    flexDirection: 'row',
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  statValueError: {
    color: theme.colors.error,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.sm,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs,
  },
  addButtonText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  bottomSpacer: {
    height: theme.spacing.xxl,
  },
});

export default BillAutopilotDashboard;
