/**
 * MealAutopilotDashboard Component
 *
 * Dashboard for meal autopilot showing status, pending plans, and quick actions.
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
import {
  MealAutopilotSettings,
  GeneratedMealPlan,
  AutopilotStats,
  GENERATION_STRATEGIES,
} from '../../types/autopilot';
import { GeneratedPlanCard } from './GeneratedPlanCard';

interface MealAutopilotDashboardProps {
  settings: MealAutopilotSettings;
  pendingPlans: GeneratedMealPlan[];
  stats: AutopilotStats;
  onToggleAutopilot: (enabled: boolean) => void;
  onSettingsPress: () => void;
  onGenerateNow: () => void;
  onPlanPress: (plan: GeneratedMealPlan) => void;
  onApprovePlan: (plan: GeneratedMealPlan) => void;
  onRejectPlan: (plan: GeneratedMealPlan) => void;
}

export const MealAutopilotDashboard = memo(function MealAutopilotDashboard({
  settings,
  pendingPlans,
  stats,
  onToggleAutopilot,
  onSettingsPress,
  onGenerateNow,
  onPlanPress,
  onApprovePlan,
  onRejectPlan,
}: MealAutopilotDashboardProps) {
  const { t } = useTranslation();

  const strategyInfo = GENERATION_STRATEGIES[settings.generationStrategy];

  const nextGenDate = useMemo(() => {
    if (!settings.nextGenerationAt) return null;
    const date = new Date(settings.nextGenerationAt);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return t('meals.autopilot.today', 'Today at {{time}}', {
        time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return t('meals.autopilot.tomorrow', 'Tomorrow at {{time}}', {
        time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [settings.nextGenerationAt, t]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            {t('meals.autopilot.title', 'Meal Autopilot')}
          </Text>
          <Text style={styles.subtitle}>
            {t('meals.autopilot.subtitle', 'Let AI plan your meals')}
          </Text>
        </View>
        <TouchableOpacity style={styles.settingsButton} onPress={onSettingsPress}>
          <Ionicons name="settings-outline" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
      </View>

      {/* Status Card */}
      <View style={[styles.statusCard, settings.isEnabled && styles.statusCardActive]}>
        <View style={styles.statusHeader}>
          <View style={styles.statusIconContainer}>
            <Ionicons
              name={settings.isEnabled ? 'rocket' : 'rocket-outline'}
              size={32}
              color={settings.isEnabled ? theme.colors.success : theme.colors.text.secondary}
            />
          </View>
          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>
              {settings.isEnabled
                ? t('meals.autopilot.active', 'Autopilot Active')
                : t('meals.autopilot.inactive', 'Autopilot Off')}
            </Text>
            <Text style={styles.statusDescription}>
              {settings.isEnabled
                ? t('meals.autopilot.activeDesc', 'Meals are being planned automatically')
                : t('meals.autopilot.inactiveDesc', 'Turn on to enable automatic meal planning')}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.toggleButton, settings.isEnabled && styles.toggleButtonActive]}
            onPress={() => onToggleAutopilot(!settings.isEnabled)}
          >
            <Text style={[styles.toggleButtonText, settings.isEnabled && styles.toggleButtonTextActive]}>
              {settings.isEnabled
                ? t('meals.autopilot.turnOff', 'Turn Off')
                : t('meals.autopilot.turnOn', 'Turn On')}
            </Text>
          </TouchableOpacity>
        </View>

        {settings.isEnabled && nextGenDate && (
          <View style={styles.nextGeneration}>
            <Ionicons name="calendar-outline" size={16} color={theme.colors.text.secondary} />
            <Text style={styles.nextGenerationText}>
              {t('meals.autopilot.nextGeneration', 'Next plan: {{date}}', { date: nextGenDate })}
            </Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickAction} onPress={onGenerateNow}>
          <View style={[styles.quickActionIcon, { backgroundColor: `${theme.colors.primary}20` }]}>
            <Ionicons name="flash" size={20} color={theme.colors.primary} />
          </View>
          <Text style={styles.quickActionText}>
            {t('meals.autopilot.generateNow', 'Generate Now')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickAction} onPress={onSettingsPress}>
          <View style={[styles.quickActionIcon, { backgroundColor: `${theme.colors.secondary}20` }]}>
            <Ionicons name="options" size={20} color={theme.colors.secondary} />
          </View>
          <Text style={styles.quickActionText}>
            {t('meals.autopilot.preferences', 'Preferences')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Current Strategy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('meals.autopilot.strategy', 'Current Strategy')}
        </Text>
        <View style={styles.strategyCard}>
          <View style={[styles.strategyIcon, { backgroundColor: `${theme.colors.primary}20` }]}>
            <Ionicons name={strategyInfo.icon as any} size={24} color={theme.colors.primary} />
          </View>
          <View style={styles.strategyContent}>
            <Text style={styles.strategyName}>{strategyInfo.name}</Text>
            <Text style={styles.strategyDescription}>{strategyInfo.description}</Text>
          </View>
          <TouchableOpacity onPress={onSettingsPress}>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Pending Plans */}
      {pendingPlans.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {t('meals.autopilot.pendingApproval', 'Pending Approval')}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{pendingPlans.length}</Text>
            </View>
          </View>

          {pendingPlans.map((plan) => (
            <GeneratedPlanCard
              key={plan.id}
              plan={plan}
              onPress={() => onPlanPress(plan)}
              onApprove={() => onApprovePlan(plan)}
              onReject={() => onRejectPlan(plan)}
            />
          ))}
        </View>
      )}

      {/* Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('meals.autopilot.insights', 'Insights')}
        </Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalPlansGenerated}</Text>
            <Text style={styles.statLabel}>
              {t('meals.autopilot.plansGenerated', 'Plans Generated')}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.timeSavedEstimate}</Text>
            <Text style={styles.statLabel}>
              {t('meals.autopilot.minutesSaved', 'Minutes Saved')}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{Math.round(stats.budgetAccuracy)}%</Text>
            <Text style={styles.statLabel}>
              {t('meals.autopilot.budgetAccuracy', 'Budget Accuracy')}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.mealsSwapped}</Text>
            <Text style={styles.statLabel}>
              {t('meals.autopilot.mealsSwapped', 'Meals Swapped')}
            </Text>
          </View>
        </View>
      </View>

      {/* What's Included */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('meals.autopilot.whatPlanned', "What's Being Planned")}
        </Text>
        <View style={styles.mealTypes}>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((type) => {
            const isEnabled =
              (type === 'breakfast' && settings.planBreakfast) ||
              (type === 'lunch' && settings.planLunch) ||
              (type === 'dinner' && settings.planDinner) ||
              (type === 'snack' && settings.planSnacks);

            return (
              <View key={type} style={styles.mealTypeItem}>
                <Ionicons
                  name={isEnabled ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={isEnabled ? theme.colors.success : theme.colors.text.secondary}
                />
                <Text style={[styles.mealTypeText, !isEnabled && styles.mealTypeTextDisabled]}>
                  {t(`meals.types.${type}`, type.charAt(0).toUpperCase() + type.slice(1))}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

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
  statusCard: {
    marginHorizontal: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statusCardActive: {
    borderColor: theme.colors.success,
    backgroundColor: `${theme.colors.success}10`,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIconContainer: {
    marginRight: theme.spacing.md,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  statusDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  toggleButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  toggleButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.primary,
  },
  toggleButtonTextActive: {
    color: theme.colors.text.inverse,
  },
  nextGeneration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.xs,
  },
  nextGenerationText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  section: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  badge: {
    backgroundColor: theme.colors.error,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  badgeText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.inverse,
  },
  strategyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  strategyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  strategyContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  strategyName: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  strategyDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: theme.spacing.xs,
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  mealTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  mealTypeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  mealTypeText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  mealTypeTextDisabled: {
    color: theme.colors.text.secondary,
  },
  bottomSpacer: {
    height: theme.spacing.xxl,
  },
});

export default MealAutopilotDashboard;
