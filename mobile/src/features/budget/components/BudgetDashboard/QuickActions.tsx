import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '../../../../components/ui';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export interface QuickActionsProps {
  onAddTransaction: () => void;
  onCreateGoal: () => void;
  onViewTransactions: () => void;
  onViewGoals: () => void;
}

export function QuickActions({
  onAddTransaction,
  onCreateGoal,
  onViewTransactions,
  onViewGoals,
}: QuickActionsProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const styles = StyleSheet.create({
    container: {
      padding: 16,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 16,
    },
    actionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -8,
    },
    actionItem: {
      width: '50%',
      paddingHorizontal: 8,
      marginBottom: 16,
    },
    actionButton: {
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 80,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    primaryAction: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    secondaryAction: {
      backgroundColor: colors.secondary,
      borderColor: colors.border,
    },
    actionIcon: {
      marginBottom: 8,
    },
    actionText: {
      fontSize: 12,
      fontWeight: '500',
      textAlign: 'center',
      color: colors.foreground,
    },
    primaryActionText: {
      color: colors.primaryForeground,
    },
    secondaryActionText: {
      color: colors.secondaryForeground,
    },
  });

  const actions = [
    {
      id: 'add-transaction',
      title: t('budget:dashboard.quickActions.addTransaction', 'Add Transaction'),
      icon: 'plus-circle',
      onPress: onAddTransaction,
      isPrimary: true,
    },
    {
      id: 'create-goal',
      title: t('budget:dashboard.quickActions.createGoal', 'Create Goal'),
      icon: 'target',
      onPress: onCreateGoal,
      isPrimary: false,
    },
    {
      id: 'view-transactions',
      title: t('budget:dashboard.quickActions.viewTransactions', 'View Transactions'),
      icon: 'format-list-bulleted',
      onPress: onViewTransactions,
      isPrimary: false,
    },
    {
      id: 'view-goals',
      title: t('budget:dashboard.quickActions.viewGoals', 'View Goals'),
      icon: 'trophy',
      onPress: onViewGoals,
      isPrimary: false,
    },
  ];

  return (
    <Card style={styles.container}>
      <Text style={styles.title}>{t('budget:dashboard.quickActions.title', 'Quick Actions')}</Text>
      <View style={styles.actionsGrid}>
        {actions.map((action) => (
          <View key={action.id} style={styles.actionItem}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                action.isPrimary ? styles.primaryAction : styles.secondaryAction,
              ]}
              onPress={action.onPress}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name={action.icon as any}
                size={24}
                color={
                  action.isPrimary
                    ? colors.primaryForeground
                    : colors.foreground
                }
                style={styles.actionIcon}
              />
              <Text
                style={[
                  styles.actionText,
                  action.isPrimary
                    ? styles.primaryActionText
                    : styles.secondaryActionText,
                ]}
              >
                {action.title}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </Card>
  );
}