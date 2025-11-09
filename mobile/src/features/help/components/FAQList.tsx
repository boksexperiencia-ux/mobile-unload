import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { FAQ } from '../types/help';
import { helpService } from '../services/helpService';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface FAQListProps {
  faqs: FAQ[];
  categoryId?: string;
}

export const FAQList: React.FC<FAQListProps> = ({ faqs, categoryId }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [userFeedback, setUserFeedback] = useState<{ [key: string]: boolean }>({});

  const toggleExpanded = (faqId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(faqId)) {
      newExpanded.delete(faqId);
    } else {
      newExpanded.add(faqId);
    }
    setExpandedItems(newExpanded);
  };

  const handleFeedback = async (faqId: string, isHelpful: boolean) => {
    try {
      await helpService.submitFeedback(faqId, isHelpful);
      setUserFeedback(prev => ({ ...prev, [faqId]: isHelpful }));
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const renderFAQItem = ({ item }: { item: FAQ }) => {
    const isExpanded = expandedItems.has(item.id);
    const feedback = userFeedback[item.id];

    return (
      <View style={[styles.faqItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.questionContainer}
          onPress={() => toggleExpanded(item.id)}
          activeOpacity={0.7}
        >
          <View style={styles.questionContent}>
            <Text style={[styles.question, { color: colors.text }]}>
              {item.question}
            </Text>
            <View style={styles.questionMeta}>
              <View style={styles.popularityContainer}>
                <Ionicons name="eye-outline" size={12} color={colors.textSecondary} />
                <Text style={[styles.popularityText, { color: colors.textSecondary }]}>
                  {item.popularity}% {t('help:faq.findHelpful', 'find this helpful')}
                </Text>
              </View>
            </View>
          </View>
          
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
            style={styles.chevron}
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.answerContainer}>
            <Text style={[styles.answer, { color: colors.text }]}>
              {item.answer}
            </Text>
            
            {/* Tags */}
            {item.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {item.tags.map((tag, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: colors.background }]}>
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Feedback */}
            <View style={styles.feedbackContainer}>
              <Text style={[styles.feedbackTitle, { color: colors.textSecondary }]}>
                {t('help:faq.wasHelpful', 'Was this helpful?')}
              </Text>
              
              <View style={styles.feedbackButtons}>
                <TouchableOpacity
                  style={[
                    styles.feedbackButton,
                    feedback === true && { backgroundColor: colors.primary + '20' }
                  ]}
                  onPress={() => handleFeedback(item.id, true)}
                >
                  <Ionicons
                    name="thumbs-up-outline"
                    size={16}
                    color={feedback === true ? colors.primary : colors.textSecondary}
                  />
                  <Text style={[
                    styles.feedbackButtonText,
                    { color: feedback === true ? colors.primary : colors.textSecondary }
                  ]}>
                    {t('help:article.yes', 'Yes')} ({item.helpful})
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.feedbackButton,
                    feedback === false && { backgroundColor: colors.error + '20' }
                  ]}
                  onPress={() => handleFeedback(item.id, false)}
                >
                  <Ionicons
                    name="thumbs-down-outline"
                    size={16}
                    color={feedback === false ? colors.error : colors.textSecondary}
                  />
                  <Text style={[
                    styles.feedbackButtonText,
                    { color: feedback === false ? colors.error : colors.textSecondary }
                  ]}>
                    {t('help:article.no', 'No')} ({item.notHelpful})
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  if (faqs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="help-circle-outline" size={48} color={colors.textSecondary} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {t('help:faq.noFaqs', 'No FAQs available')}
        </Text>
        <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
          {categoryId ? t('help:faq.noFaqsCategory', 'No FAQs found for this category') : t('help:faq.checkBackLater', 'Check back later for frequently asked questions')}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={faqs}
      renderItem={renderFAQItem}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContainer}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 16,
  },
  faqItem: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  questionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  questionContent: {
    flex: 1,
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 8,
  },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  popularityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  popularityText: {
    fontSize: 12,
    marginLeft: 4,
  },
  chevron: {
    marginLeft: 12,
  },
  answerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  answer: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  feedbackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  feedbackTitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  feedbackButtons: {
    flexDirection: 'row',
  },
  feedbackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  feedbackButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});