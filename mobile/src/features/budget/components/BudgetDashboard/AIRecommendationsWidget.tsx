import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { BudgetService } from '../../services';
import { AIRecommendation } from '../../types';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface AIRecommendationsWidgetProps {
  onViewAll: () => void;
  onDismiss: (recommendationId: string) => void;
}

export const AIRecommendationsWidget: React.FC<AIRecommendationsWidgetProps> = ({
  onViewAll,
  onDismiss,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [localRecommendations, setLocalRecommendations] = useState<AIRecommendation[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    transactions,
    goals,
    stats,
    recommendations,
  } = useSelector((state: RootState) => state.budget);

  const { user } = useSelector((state: RootState) => state.auth);
  const familyId = user?.familyId || '';

  // Generate local recommendations when data is available
  useEffect(() => {
    if (transactions.length > 0 && stats && familyId) {
      generateRecommendations();
    }
  }, [transactions, goals, stats, familyId]);

  const generateRecommendations = async () => {
    if (!stats || transactions.length === 0) return;

    setIsGenerating(true);
    try {
      const localRecs = await BudgetService.generateAIRecommendations(
        familyId,
        transactions,
        goals,
        stats
      );
      setLocalRecommendations(localRecs.slice(0, 3)); // Show top 3
    } catch (error) {
      console.error('Failed to generate recommendations:', error);
    } finally {
      setIsGenerating(false);
    }
  };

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

  // Combine server and local recommendations, show top 3
  const allRecommendations = [
    ...recommendations.filter((rec: AIRecommendation) => !rec.dismissedAt),
    ...localRecommendations,
  ]
    .sort((a, b) => {
      const priorityOrder: Record<'high' | 'medium' | 'low', number> = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority as 'high' | 'medium' | 'low'] - priorityOrder[a.priority as 'high' | 'medium' | 'low'];
      if (priorityDiff !== 0) return priorityDiff;
      return b.impact - a.impact;
    })
    .slice(0, 3);

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
    },
    viewAllButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: colors.primary,
      borderRadius: 16,
    },
    viewAllText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#ffffff',
    },
    loadingContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 32,
    },
    loadingText: {
      fontSize: 14,
      color: colors.secondary,
      marginTop: 8,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontSize: 14,
      color: colors.secondary,
      textAlign: 'center',
    },
    recommendationItem: {
      marginBottom: 12,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    recommendationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    typeIcon: {
      fontSize: 16,
      marginRight: 8,
    },
    recommendationTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
      flex: 1,
    },
    dismissButton: {
      padding: 4,
    },
    dismissText: {
      fontSize: 12,
      color: colors.secondary,
    },
    recommendationDescription: {
      fontSize: 12,
      color: colors.secondary,
      lineHeight: 16,
      marginLeft: 24,
    },
    priorityBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
      marginLeft: 8,
    },
    priorityText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#ffffff',
    },
  });

  const renderRecommendation = (recommendation: AIRecommendation) => (
    <View key={recommendation.id} style={styles.recommendationItem}>
      <View style={styles.recommendationHeader}>
        <Text style={styles.typeIcon}>{getTypeIcon(recommendation.type)}</Text>
        <Text style={styles.recommendationTitle} numberOfLines={1}>
          {recommendation.title}
        </Text>
        <View style={[
          styles.priorityBadge,
          { backgroundColor: getTypeColor(recommendation.type) }
        ]}>
          <Text style={styles.priorityText}>
            {recommendation.priority.toUpperCase()}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.dismissButton}
          onPress={() => onDismiss(recommendation.id)}
        >
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.recommendationDescription} numberOfLines={2}>
        {recommendation.description}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('budget:ai.widget.title', 'AI Insights')}</Text>
        <TouchableOpacity style={styles.viewAllButton} onPress={onViewAll}>
          <Text style={styles.viewAllText}>{t('budget:ai.widget.viewAll', 'View All')}</Text>
        </TouchableOpacity>
      </View>

      {isGenerating ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>{t('budget:ai.widget.analyzing', 'Analyzing your spending...')}</Text>
        </View>
      ) : allRecommendations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {t('budget:ai.widget.noRecommendations', 'Great job! No urgent recommendations at the moment. Keep up the good financial habits!')}
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {allRecommendations.map(renderRecommendation)}
        </ScrollView>
      )}
    </View>
  );
};