/**
 * BillCard Component
 *
 * Displays a single recurring bill with autopilot controls.
 */

import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { RecurringBill, BILL_CATEGORIES } from '../../types/bill';

interface BillCardProps {
  bill: RecurringBill;
  onPress?: (bill: RecurringBill) => void;
  onToggleAutopilot?: (billId: string, enabled: boolean) => void;
  onPayNow?: (bill: RecurringBill) => void;
  compact?: boolean;
}

export const BillCard = memo(function BillCard({
  bill,
  onPress,
  onToggleAutopilot,
  onPayNow,
  compact = false,
}: BillCardProps) {
  const { t } = useTranslation();

  const category = BILL_CATEGORIES.find((c) => c.id === bill.category);
  const categoryColor = category?.color || bill.color || theme.colors.primary;
  const categoryIcon = category?.icon || bill.icon || 'receipt';

  const dueDate = new Date(bill.nextDueDate);
  const now = new Date();
  const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysUntilDue < 0;
  const isDueSoon = daysUntilDue >= 0 && daysUntilDue <= 3;

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(bill);
  }, [bill, onPress]);

  const handleToggleAutopilot = useCallback(
    (value: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onToggleAutopilot?.(bill.id, value);
    },
    [bill.id, onToggleAutopilot]
  );

  const handlePayNow = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPayNow?.(bill);
  }, [bill, onPayNow]);

  const formatDueDate = () => {
    if (isOverdue) {
      return t('budget.bills.overdue', { days: Math.abs(daysUntilDue) });
    }
    if (daysUntilDue === 0) {
      return t('budget.bills.dueToday', 'Due today');
    }
    if (daysUntilDue === 1) {
      return t('budget.bills.dueTomorrow', 'Due tomorrow');
    }
    return t('budget.bills.dueInDays', { days: daysUntilDue });
  };

  const getDueStatusColor = () => {
    if (isOverdue) return theme.colors.error;
    if (isDueSoon) return theme.colors.warning;
    return theme.colors.text.secondary;
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactContainer}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={[styles.compactIcon, { backgroundColor: `${categoryColor}20` }]}>
          <Ionicons name={categoryIcon as any} size={18} color={categoryColor} />
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactName} numberOfLines={1}>
            {bill.name}
          </Text>
          <Text style={[styles.compactDue, { color: getDueStatusColor() }]}>
            {formatDueDate()}
          </Text>
        </View>
        <Text style={styles.compactAmount}>
          ${bill.amount.toFixed(2)}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isOverdue && styles.containerOverdue,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${categoryColor}20` }]}>
          <Ionicons name={categoryIcon as any} size={24} color={categoryColor} />
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.name} numberOfLines={1}>
            {bill.name}
          </Text>
          <Text style={styles.payee} numberOfLines={1}>
            {bill.payee}
          </Text>
        </View>
        <View style={styles.amountContainer}>
          <Text style={styles.amount}>${bill.amount.toFixed(2)}</Text>
          <Text style={styles.frequency}>
            {t(`budget.bills.frequency.${bill.frequency}`, bill.frequency)}
          </Text>
        </View>
      </View>

      {/* Due Date Status */}
      <View style={styles.statusRow}>
        <View style={styles.dueContainer}>
          <Ionicons
            name={isOverdue ? 'alert-circle' : 'calendar-outline'}
            size={16}
            color={getDueStatusColor()}
          />
          <Text style={[styles.dueText, { color: getDueStatusColor() }]}>
            {formatDueDate()}
          </Text>
        </View>

        {bill.status === 'paused' && (
          <View style={styles.pausedBadge}>
            <Ionicons name="pause-circle" size={14} color={theme.colors.warning} />
            <Text style={styles.pausedText}>
              {t('budget.bills.paused', 'Paused')}
            </Text>
          </View>
        )}
      </View>

      {/* Autopilot Controls */}
      <View style={styles.autopilotRow}>
        <View style={styles.autopilotInfo}>
          <Ionicons
            name={bill.autopilotEnabled ? 'rocket' : 'rocket-outline'}
            size={18}
            color={bill.autopilotEnabled ? theme.colors.success : theme.colors.text.secondary}
          />
          <Text style={styles.autopilotLabel}>
            {t('budget.bills.autopilot', 'Autopilot')}
          </Text>
          {bill.autopilotEnabled && (
            <View style={styles.modeBadge}>
              <Text style={styles.modeText}>
                {bill.autopilotMode === 'full_auto'
                  ? t('budget.bills.fullAuto', 'Full Auto')
                  : t('budget.bills.semiAuto', 'Semi Auto')}
              </Text>
            </View>
          )}
        </View>
        <Switch
          value={bill.autopilotEnabled}
          onValueChange={handleToggleAutopilot}
          trackColor={{ false: theme.colors.border, true: `${theme.colors.success}50` }}
          thumbColor={bill.autopilotEnabled ? theme.colors.success : theme.colors.text.secondary}
        />
      </View>

      {/* Actions */}
      {(isOverdue || isDueSoon) && !bill.autopilotEnabled && (
        <TouchableOpacity
          style={styles.payNowButton}
          onPress={handlePayNow}
        >
          <Ionicons name="flash" size={18} color={theme.colors.text.inverse} />
          <Text style={styles.payNowText}>
            {t('budget.bills.payNow', 'Pay Now')}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  containerOverdue: {
    borderColor: theme.colors.error,
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  name: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  payee: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  frequency: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  dueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  dueText: {
    fontSize: theme.typography.sizes.sm,
  },
  pausedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.warning}20`,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    gap: 4,
  },
  pausedText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.warning,
    fontWeight: theme.typography.weights.medium,
  },
  autopilotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  autopilotInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  autopilotLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.medium,
  },
  modeBadge: {
    backgroundColor: `${theme.colors.success}20`,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  modeText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.success,
    fontWeight: theme.typography.weights.medium,
  },
  payNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  payNowText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xs,
  },
  compactIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactContent: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  compactName: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  compactDue: {
    fontSize: theme.typography.sizes.xs,
    marginTop: 2,
  },
  compactAmount: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
});

export default BillCard;
