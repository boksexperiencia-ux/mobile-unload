import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import { AIRecommendation } from '../../types';
import { AIRecommendationCard } from './AIRecommendationCard';
import { useI18n } from '@/i18n/hooks';

interface AIRecommendationsListProps {
  recommendations: AIRecommendation[];
  onDismiss: (recommendationId: string) => void;
  onActionPress: (recommendation: AIRecommendation, actionId: string) => void;
  isLoading?: boolean;
}

export const AIRecommendationsList: React.FC<AIRecommendationsListProps> = ({
  recommendations,
  onDismiss,
  onActionPress,
  isLoading = false,
}) => {
  const { t } = useI18n();
  
  const handleDismiss = (recommendation: AIRecommendation) => {
    Alert.alert(
      t('budget:ai.list.dismissTitle', 'Dismiss Recommendation'),
      t('budget:ai.list.dismissMessage', 'Are you sure you want to dismiss this recommendation?'),
      [
        {
          text: t('budget:ai.list.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('budget:ai.list.dismiss', 'Dismiss'),
          style: 'destructive',
          onPress: () => onDismiss(recommendation.id),
        },
      ]
    );
  };

  const renderRecommendation = ({ item }: { item: AIRecommendation }) => (
    <AIRecommendationCard
      recommendation={item}
      onDismiss={() => handleDismiss(item)}
      onActionPress={(actionId) => onActionPress(item, actionId)}
    />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>{t('budget:ai.list.noRecommendations', 'No Recommendations')}</Text>
      <Text style={styles.emptyDescription}>
        {t('budget:ai.list.noRecommendationsMessage', 'Great job! You\'re managing your budget well. Check back later for new insights.')}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{t('budget:ai.list.title', 'AI Insights & Recommendations')}</Text>
      <Text style={styles.headerSubtitle}>
        {t('budget:ai.list.subtitle', 'Personalized suggestions to improve your financial health')}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('budget:ai.list.loading', 'Analyzing your spending patterns...')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recommendations}
        renderItem={renderRecommendation}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});