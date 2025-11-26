/**
 * GeneratedPlanCard Component
 *
 * Displays a generated meal plan with approval/reject actions.
 */

import React, { memo, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { GeneratedMealPlan } from '../../types/autopilot';

interface GeneratedPlanCardProps {
  plan: GeneratedMealPlan;
  onPress: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  compact?: boolean;
}

export const GeneratedPlanCard = memo(function GeneratedPlanCard({
  plan,
  onPress,
  onApprove,
  onReject,
  compact = false,
}: GeneratedPlanCardProps) {
  const { t } = useTranslation();

  const dateRange = useMemo(() => {
    const start = new Date(plan.startDate);
    const end = new Date(plan.endDate);
    return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  }, [plan.startDate, plan.endDate]);

  const mealCount = plan.meals.length;
  const uniqueRecipes = new Set(plan.meals.filter(m => m.recipeId).map(m => m.recipeId)).size;

  const handleApprove = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onApprove?.();
  };

  const handleReject = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onReject?.();
  };

  const getStatusColor = () => {
    switch (plan.status) {
      case 'pending_approval':
        return theme.colors.warning;
      case 'approved':
        return theme.colors.success;
      case 'rejected':
        return theme.colors.error;
      case 'modified':
        return theme.colors.primary;
      default:
        return theme.colors.text.secondary;
    }
  };

  const getStatusText = () => {
    switch (plan.status) {
      case 'pending_approval':
        return t('meals.autopilot.status.pending', 'Pending Approval');
      case 'approved':
        return t('meals.autopilot.status.approved', 'Approved');
      case 'rejected':
        return t('meals.autopilot.status.rejected', 'Rejected');
      case 'modified':
        return t('meals.autopilot.status.modified', 'Modified');
      default:
        return '';
    }
  };

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress}>
        <View style={styles.compactIcon}>
          <Ionicons name="calendar" size={18} color={theme.colors.primary} />
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactDate}>{dateRange}</Text>
          <Text style={styles.compactInfo}>
            {t('meals.autopilot.mealCount', '{{count}} meals', { count: mealCount })}
          </Text>
        </View>
        <View style={[styles.compactBadge, { backgroundColor: `${getStatusColor()}20` }]}>
          <Text style={[styles.compactBadgeText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.dateText}>{dateRange}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor()}20` }]}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>
      </View>

      {/* Preview */}
      <View style={styles.preview}>
        <View style={styles.previewItem}>
          <Text style={styles.previewValue}>{mealCount}</Text>
          <Text style={styles.previewLabel}>
            {t('meals.autopilot.meals', 'Meals')}
          </Text>
        </View>
        <View style={styles.previewDivider} />
        <View style={styles.previewItem}>
          <Text style={styles.previewValue}>{uniqueRecipes}</Text>
          <Text style={styles.previewLabel}>
            {t('meals.autopilot.recipes', 'Recipes')}
          </Text>
        </View>
        <View style={styles.previewDivider} />
        <View style={styles.previewItem}>
          <Text style={styles.previewValue}>${plan.estimatedCost.toFixed(0)}</Text>
          <Text style={styles.previewLabel}>
            {t('meals.autopilot.estimated', 'Estimated')}
          </Text>
        </View>
        <View style={styles.previewDivider} />
        <View style={styles.previewItem}>
          <Text style={styles.previewValue}>{plan.nutritionSummary.nutritionScore}</Text>
          <Text style={styles.previewLabel}>
            {t('meals.autopilot.nutritionScore', 'Nutrition')}
          </Text>
        </View>
      </View>

      {/* Sample Meals */}
      <View style={styles.sampleMeals}>
        <Text style={styles.sampleTitle}>
          {t('meals.autopilot.highlight', 'Highlights')}
        </Text>
        <View style={styles.sampleList}>
          {plan.meals.slice(0, 3).map((meal) => (
            <View key={meal.id} style={styles.sampleMeal}>
              <View style={styles.sampleMealIcon}>
                <Ionicons
                  name={
                    meal.mealType === 'breakfast' ? 'cafe' :
                    meal.mealType === 'lunch' ? 'restaurant' :
                    meal.mealType === 'dinner' ? 'moon' : 'ice-cream'
                  }
                  size={14}
                  color={theme.colors.text.secondary}
                />
              </View>
              <Text style={styles.sampleMealText} numberOfLines={1}>
                {meal.recipe?.title || meal.customMeal || 'Custom meal'}
              </Text>
            </View>
          ))}
          {plan.meals.length > 3 && (
            <Text style={styles.moreText}>
              +{plan.meals.length - 3} {t('meals.autopilot.more', 'more')}
            </Text>
          )}
        </View>
      </View>

      {/* Actions */}
      {plan.status === 'pending_approval' && (onApprove || onReject) && (
        <View style={styles.actions}>
          {onReject && (
            <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
              <Ionicons name="close" size={20} color={theme.colors.error} />
              <Text style={styles.rejectText}>
                {t('meals.autopilot.reject', 'Reject')}
              </Text>
            </TouchableOpacity>
          )}
          {onApprove && (
            <TouchableOpacity style={styles.approveButton} onPress={handleApprove}>
              <Ionicons name="checkmark" size={20} color={theme.colors.text.inverse} />
              <Text style={styles.approveText}>
                {t('meals.autopilot.approve', 'Approve')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* View Details */}
      <View style={styles.footer}>
        <Text style={styles.viewDetailsText}>
          {t('meals.autopilot.tapToView', 'Tap to view details')}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.text.secondary} />
      </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  dateText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.medium,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: `${theme.colors.primary}05`,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  previewItem: {
    alignItems: 'center',
  },
  previewValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  previewLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  previewDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.colors.border,
  },
  sampleMeals: {
    marginBottom: theme.spacing.md,
  },
  sampleTitle: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs,
    textTransform: 'uppercase',
  },
  sampleList: {
    gap: theme.spacing.xs,
  },
  sampleMeal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  sampleMealIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: `${theme.colors.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sampleMealText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    flex: 1,
  },
  moreText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.error,
    gap: theme.spacing.xs,
  },
  rejectText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.error,
  },
  approveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.success,
    gap: theme.spacing.xs,
  },
  approveText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: theme.spacing.sm,
    gap: 4,
  },
  viewDetailsText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.xs,
  },
  compactIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: `${theme.colors.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactContent: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  compactDate: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  compactInfo: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  compactBadge: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  compactBadgeText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.medium,
  },
});

export default GeneratedPlanCard;
