import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface BudgetWidgetProps {
  onPress?: () => void;
}

export const BudgetWidget: React.FC<BudgetWidgetProps> = ({ onPress }) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('budget:overview.title', 'Budget Overview')}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.budgetItem}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('budget:overview.monthlyBudget', 'Monthly Budget')}
          </Text>
          <Text style={[styles.amount, { color: '#10B981' }]}>$2,500</Text>
        </View>

        <View style={styles.budgetItem}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('budget:overview.spentThisMonth', 'Spent This Month')}
          </Text>
          <Text style={[styles.amount, { color: '#EF4444' }]}>$1,850</Text>
        </View>

        <View style={styles.budgetItem}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('budget:overview.remaining', 'Remaining')}
          </Text>
          <Text style={[styles.amount, { color: '#8B5CF6' }]}>$650</Text>
        </View>
      </View>
      
      <View style={styles.progressBar}>
        <View style={[styles.progress, { width: '74%', backgroundColor: '#8B5CF6' }]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    marginBottom: 12,
  },
  budgetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    opacity: 0.7,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 3,
  },
});

export default BudgetWidget;