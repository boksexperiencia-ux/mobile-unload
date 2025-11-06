import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface QuickActionsWidgetProps {
  onAddMedication: () => void;
  onAddHealthRecord: () => void;
  onAddGoal: () => void;
  onAddActivity: () => void;
}

interface QuickActionButtonProps {
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  onPress?: () => void;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon,
  title,
  subtitle,
  color,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.actionButton}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Ionicons name={icon as any} size={24} color="#fff" />
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );
};

export const QuickActionsWidget: React.FC<QuickActionsWidgetProps> = ({
  onAddMedication,
  onAddHealthRecord,
  onAddGoal,
  onAddActivity,
}) => {
  const { t } = useI18n();

  const actions = [
    {
      icon: 'medical',
      title: t('health:quickActions.addMedication'),
      subtitle: t('health:quickActions.addMedicationDesc'),
      color: '#F44336',
      onPress: onAddMedication,
    },
    {
      icon: 'document-text',
      title: t('health:quickActions.addHealthRecord'),
      subtitle: t('health:quickActions.addHealthRecordDesc'),
      color: '#2196F3',
      onPress: onAddHealthRecord,
    },
    {
      icon: 'flag',
      title: t('health:quickActions.setGoal'),
      subtitle: t('health:quickActions.setGoalDesc'),
      color: '#FF9800',
      onPress: onAddGoal,
    },
    {
      icon: 'fitness',
      title: t('health:quickActions.logActivity'),
      subtitle: t('health:quickActions.logActivityDesc'),
      color: '#4CAF50',
      onPress: onAddActivity,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('health:quickActions.title')}</Text>
      </View>

      <View style={styles.actionsContainer}>
        {actions.map((action, index) => (
          <QuickActionButton
            key={index}
            icon={action.icon}
            title={action.title}
            subtitle={action.subtitle}
            color={action.color}
            onPress={action.onPress}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});