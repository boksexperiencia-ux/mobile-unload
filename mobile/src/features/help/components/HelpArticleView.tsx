import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { HelpArticle } from '../types/help';
import { helpService } from '../services/helpService';

interface HelpArticleViewProps {
  article: HelpArticle;
  onRelatedArticlePress: (articleId: string) => void;
  onBackPress: () => void;
}

export const HelpArticleView: React.FC<HelpArticleViewProps> = ({
  article,
  onRelatedArticlePress,
  onBackPress,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [relatedArticles, setRelatedArticles] = useState<HelpArticle[]>([]);
  const [userFeedback, setUserFeedback] = useState<boolean | null>(null);

  useEffect(() => {
    loadArticleData();
  }, [article.id]);

  const loadArticleData = async () => {
    try {
      // Check if bookmarked
      const progress = await helpService.getUserProgress();
      setIsBookmarked(progress.bookmarkedArticles.includes(article.id));
      setUserFeedback(progress.helpfulFeedback[article.id] ?? null);

      // Load related articles
      const related = await helpService.getRelatedArticles(article.id);
      setRelatedArticles(related);
    } catch (error) {
      console.error('Error loading article data:', error);
    }
  };

  const handleBookmarkToggle = async () => {
    try {
      const newBookmarkState = await helpService.toggleBookmark(article.id);
      setIsBookmarked(newBookmarkState);
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this helpful article: ${article.title}\n\n${article.content.substring(0, 200)}...`,
        title: article.title,
      });
    } catch (error) {
      console.error('Error sharing article:', error);
    }
  };

  const handleFeedback = async (isHelpful: boolean) => {
    try {
      await helpService.submitFeedback(article.id, isHelpful);
      setUserFeedback(isHelpful);
      
      Alert.alert(
        t('help:article.thankYou', 'Thank you!'),
        t('help:article.feedbackMessage', 'Your feedback helps us improve our help content.'),
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#10B981'; // green
      case 'intermediate':
        return '#F59E0B'; // yellow
      case 'advanced':
        return '#EF4444'; // red
      default:
        return colors.textSecondary;
    }
  };

  const formatContent = (content: string) => {
    // Simple markdown-like formatting
    return content
      .split('\n')
      .map((line, index) => {
        if (line.startsWith('# ')) {
          return (
            <Text key={index} style={[styles.heading1, { color: colors.text }]}>
              {line.substring(2)}
            </Text>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <Text key={index} style={[styles.heading2, { color: colors.text }]}>
              {line.substring(3)}
            </Text>
          );
        }
        if (line.startsWith('### ')) {
          return (
            <Text key={index} style={[styles.heading3, { color: colors.text }]}>
              {line.substring(4)}
            </Text>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <View key={index} style={styles.bulletPoint}>
              <Text style={[styles.bullet, { color: colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: colors.text }]}>
                {line.substring(2)}
              </Text>
            </View>
          );
        }
        if (line.trim() === '') {
          return <View key={index} style={styles.spacing} />;
        }
        return (
          <Text key={index} style={[styles.paragraph, { color: colors.text }]}>
            {line}
          </Text>
        );
      });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleBookmarkToggle} style={styles.actionButton}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={24}
              color={isBookmarked ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Ionicons name="share-outline" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Article Meta */}
        <View style={styles.meta}>
          <View style={styles.metaRow}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(article.difficulty) + '20' }]}>
              <Text style={[styles.difficultyText, { color: getDifficultyColor(article.difficulty) }]}>
                {article.difficulty.toUpperCase()}
              </Text>
            </View>
            
            <Text style={[styles.readTime, { color: colors.textSecondary }]}>
              {article.readTime} {t('help:article.minRead', 'min read')}
            </Text>
          </View>
          
          <Text style={[styles.category, { color: colors.primary }]}>
            {article.category.name}
          </Text>
          
          <Text style={[styles.lastUpdated, { color: colors.textSecondary }]}>
            {t('help:common.updated', { date: article.lastUpdated.toLocaleDateString() }, 'Updated {{date}}')}
          </Text>
        </View>

        {/* Article Content */}
        <View style={styles.articleContent}>
          {formatContent(article.content)}
        </View>

        {/* Video Link */}
        {article.videoUrl && (
          <TouchableOpacity style={[styles.videoButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="play-circle-outline" size={24} color="white" />
            <Text style={styles.videoButtonText}>{t('help:article.watchVideo', 'Watch Video Tutorial')}</Text>
          </TouchableOpacity>
        )}

        {/* Tags */}
        {article.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            <Text style={[styles.tagsTitle, { color: colors.text }]}>{t('help:article.tags', 'Tags')}</Text>
            <View style={styles.tags}>
              {article.tags.map((tag, index) => (
                <View key={index} style={[styles.tag, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Feedback */}
        <View style={[styles.feedbackContainer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.feedbackTitle, { color: colors.text }]}>
            {t('help:article.wasHelpful', 'Was this article helpful?')}
          </Text>
          
          <View style={styles.feedbackButtons}>
            <TouchableOpacity
              style={[
                styles.feedbackButton,
                userFeedback === true && { backgroundColor: colors.primary + '20' }
              ]}
              onPress={() => handleFeedback(true)}
            >
              <Ionicons
                name="thumbs-up-outline"
                size={20}
                color={userFeedback === true ? colors.primary : colors.textSecondary}
              />
              <Text style={[
                styles.feedbackButtonText,
                { color: userFeedback === true ? colors.primary : colors.textSecondary }
              ]}>
                {t('help:article.yes', 'Yes')}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.feedbackButton,
                userFeedback === false && { backgroundColor: colors.error + '20' }
              ]}
              onPress={() => handleFeedback(false)}
            >
              <Ionicons
                name="thumbs-down-outline"
                size={20}
                color={userFeedback === false ? colors.error : colors.textSecondary}
              />
              <Text style={[
                styles.feedbackButtonText,
                { color: userFeedback === false ? colors.error : colors.textSecondary }
              ]}>
                {t('help:article.no', 'No')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <View style={styles.relatedContainer}>
            <Text style={[styles.relatedTitle, { color: colors.text }]}>
              {t('help:article.relatedArticles', 'Related Articles')}
            </Text>
            
            {relatedArticles.map((relatedArticle) => (
              <TouchableOpacity
                key={relatedArticle.id}
                style={[styles.relatedArticle, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => onRelatedArticlePress(relatedArticle.id)}
              >
                <View style={styles.relatedContent}>
                  <Text style={[styles.relatedArticleTitle, { color: colors.text }]}>
                    {relatedArticle.title}
                  </Text>
                  <Text style={[styles.relatedArticleMeta, { color: colors.textSecondary }]}>
                    {relatedArticle.category.name} • {relatedArticle.readTime} {t('help:article.minRead', 'min read')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  content: {
    flex: 1,
  },
  meta: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  readTime: {
    fontSize: 12,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 12,
  },
  articleContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  heading1: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  heading2: {
    fontSize: 20,
    fontWeight: '600',
    marginVertical: 12,
  },
  heading3: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 10,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    marginVertical: 8,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  bullet: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  bulletText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  spacing: {
    height: 12,
  },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  videoButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  tagsContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  tagsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
  },
  feedbackContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  feedbackButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  feedbackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 8,
  },
  feedbackButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  relatedContainer: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  relatedArticle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  relatedContent: {
    flex: 1,
  },
  relatedArticleTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  relatedArticleMeta: {
    fontSize: 12,
  },
});