import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { AIRecommendation } from '../../types';
import { useI18n } from '@/i18n/hooks';

interface AIRecommendationCardProps {
  recommendation: AIRecommendation;
  onDismiss: () => void;
  onActionPress: (actionId: string) => void;
}

const { width } = Dimensions.get('window');

export const AIRecommendationCard: React.FC<AIRecommendationCardProps> = ({
  recommendation,
  onDismiss,
  onActionPress,
}) => {
  const { t } = useI18n();
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'saving':
        return '💰';
      case 'alert':
        return '⚠️';
      case 'goal':
        return '🎯';
      default:
        return '💡';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'saving':
        return '#10b981';
      case 'alert':
        return '#f59e0b';
      case 'goal':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const formatImpact = (impact: number) => {
    if (impact >= 80) return t('budget:ai.card.highImpact', 'High Impact');
    if (impact >= 50) return t('budget:ai.card.mediumImpact', 'Medium Impact');
    return t('budget:ai.card.lowImpact', 'Low Impact');
  };

  return (
    <View style={[styles.card, { borderLeftColor: getTypeColor(recommendation.type) }]}>
      <View style={styles.header}>
        <View style={styles.typeContainer}>
          <Text style={styles.typeIcon}>{getTypeIcon(recommendation.type)}</Text>
          <Text style={[styles.typeText, { color: getTypeColor(recommendation.type) }]}>
            {recommendation.type.toUpperCase()}
          </Text>
        </View>
        <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{recommendation.title}</Text>
      <Text style={styles.description}>{recommendation.description}</Text>

      <View style={styles.metaContainer}>
        <View style={styles.metaItem}>
          <Text style={[styles.priorityBadge, { backgroundColor: getPriorityColor(recommendation.priority) }]}>
            {recommendation.priority.toUpperCase()}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.impactText}>{formatImpact(recommendation.impact)}</Text>
        </View>
      </View>

      {recommendation.actionable && recommendation.actions && recommendation.actions.length > 0 && (
        <View style={styles.actionsContainer}>
          <Text style={styles.actionsTitle}>{t('budget:ai.card.suggestedActions', 'Suggested Actions:')}</Text>
          {recommendation.actions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionButton}
              onPress={() => onActionPress(action.id)}
            >
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDescription}>{action.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.timestamp}>
          {new Date(recommendation.createdAt).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  dismissButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    lineHeight: 24,
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    overflow: 'hidden',
  },
  impactText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  actionsContainer: {
    marginBottom: 16,
  },
  actionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  actionButton: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  timestamp: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'right',
  },
});