import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { HelpSearch } from '../components/HelpSearch';
import { HelpArticleView } from '../components/HelpArticleView';
import { FAQList } from '../components/FAQList';
import { helpService } from '../services/helpService';
import { HelpCategory, HelpArticle, FAQ, HelpSearchResult } from '../types/help';

type ViewMode = 'home' | 'search' | 'category' | 'article' | 'faq';

interface HelpCenterScreenProps {
  navigation: any;
}

export const HelpCenterScreen: React.FC<HelpCenterScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [categories, setCategories] = useState<HelpCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<HelpCategory | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [categoryArticles, setCategoryArticles] = useState<HelpArticle[]>([]);
  const [categoryFAQs, setCategoryFAQs] = useState<FAQ[]>([]);
  const [popularFAQs, setPopularFAQs] = useState<FAQ[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHelpData();
  }, []);

  const loadHelpData = async () => {
    try {
      setIsLoading(true);
      const [categoriesData, faqsData] = await Promise.all([
        helpService.getCategories(),
        helpService.getFAQs(),
      ]);
      
      setCategories(categoriesData);
      setPopularFAQs(faqsData.slice(0, 5)); // Top 5 popular FAQs
    } catch (error) {
      console.error('Error loading help data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryPress = async (category: HelpCategory) => {
    try {
      setIsLoading(true);
      setSelectedCategory(category);
      
      const [articles, faqs] = await Promise.all([
        helpService.getArticles(category.id),
        helpService.getFAQs(category.id),
      ]);
      
      setCategoryArticles(articles);
      setCategoryFAQs(faqs);
      setViewMode('category');
    } catch (error) {
      console.error('Error loading category data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleArticlePress = async (articleId: string) => {
    try {
      setIsLoading(true);
      const article = await helpService.getArticleById(articleId);
      if (article) {
        setSelectedArticle(article);
        setViewMode('article');
      }
    } catch (error) {
      console.error('Error loading article:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchResultPress = (result: HelpSearchResult) => {
    if (result.type === 'article') {
      handleArticlePress(result.id);
    } else if (result.type === 'faq') {
      // For FAQ results, we could navigate to the FAQ or show it in a modal
      console.log('FAQ selected:', result.id);
    }
  };

  const handleBackPress = () => {
    switch (viewMode) {
      case 'search':
      case 'category':
        setViewMode('home');
        break;
      case 'article':
        if (selectedCategory) {
          setViewMode('category');
        } else {
          setViewMode('home');
        }
        break;
      default:
        navigation.goBack();
    }
  };

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      
      <Text style={[styles.headerTitle, { color: colors.text }]}>
        {viewMode === 'home' && t('help:center.title', 'Help Center')}
        {viewMode === 'search' && t('help:center.searchTitle', 'Search Help')}
        {viewMode === 'category' && selectedCategory?.name}
        {viewMode === 'article' && t('help:center.articleTitle', 'Help Article')}
      </Text>
      
      {viewMode === 'home' && (
        <TouchableOpacity
          onPress={() => setViewMode('search')}
          style={styles.searchButton}
        >
          <Ionicons name="search-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderHomeView = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={[styles.welcomeTitle, { color: colors.text }]}>
          {t('help:center.welcome', 'How can we help you?')}
        </Text>
        <Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>
          {t('help:center.welcomeSubtitle', 'Find answers to common questions or browse our help categories')}
        </Text>
      </View>

      {/* Quick Search */}
      <TouchableOpacity
        style={[styles.quickSearchButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => setViewMode('search')}
      >
        <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
        <Text style={[styles.quickSearchText, { color: colors.textSecondary }]}>
          {t('help:center.searchPlaceholder', 'Search help articles, FAQs...')}
        </Text>
      </TouchableOpacity>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('help:center.browseByCategory', 'Browse by Category')}
        </Text>
        
        <View style={styles.categoriesGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => handleCategoryPress(category)}
            >
              <View style={[styles.categoryIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name={category.icon as any} size={24} color={colors.primary} />
              </View>
              <Text style={[styles.categoryName, { color: colors.text }]}>
                {category.name}
              </Text>
              <Text style={[styles.categoryDescription, { color: colors.textSecondary }]}>
                {category.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Popular FAQs */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('help:center.popularQuestions', 'Popular Questions')}
        </Text>
        
        <FAQList faqs={popularFAQs} />
      </View>

      {/* Contact Support */}
      <View style={[styles.contactSection, { backgroundColor: colors.surface }]}>
        <Ionicons name="headset-outline" size={32} color={colors.primary} />
        <Text style={[styles.contactTitle, { color: colors.text }]}>
          {t('help:center.stillNeedHelp', 'Still need help?')}
        </Text>
        <Text style={[styles.contactSubtitle, { color: colors.textSecondary }]}>
          {t('help:center.contactSupportDescription', 'Contact our support team for personalized assistance')}
        </Text>
        <TouchableOpacity style={[styles.contactButton, { backgroundColor: colors.primary }]}>
          <Text style={styles.contactButtonText}>{t('help:center.contactSupport', 'Contact Support')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderCategoryView = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {selectedCategory && (
        <>
          {/* Category Header */}
          <View style={styles.categoryHeader}>
            <View style={[styles.categoryHeaderIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name={selectedCategory.icon as any} size={32} color={colors.primary} />
            </View>
            <Text style={[styles.categoryHeaderTitle, { color: colors.text }]}>
              {selectedCategory.name}
            </Text>
            <Text style={[styles.categoryHeaderDescription, { color: colors.textSecondary }]}>
              {selectedCategory.description}
            </Text>
          </View>

          {/* Articles */}
          {categoryArticles.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('help:common.articles', 'Articles')}
              </Text>
              
              {categoryArticles.map((article) => (
                <TouchableOpacity
                  key={article.id}
                  style={[styles.articleCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => handleArticlePress(article.id)}
                >
                  <View style={styles.articleContent}>
                    <Text style={[styles.articleTitle, { color: colors.text }]}>
                      {article.title}
                    </Text>
                    <View style={styles.articleMeta}>
                      <View style={[styles.difficultyBadge, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.difficultyText, { color: colors.primary }]}>
                          {article.difficulty.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={[styles.readTime, { color: colors.textSecondary }]}>
                        {article.readTime} {t('help:article.minRead', 'min read')}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* FAQs */}
          {categoryFAQs.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('help:common.frequentlyAskedQuestions', 'Frequently Asked Questions')}
              </Text>
              
              <FAQList faqs={categoryFAQs} categoryId={selectedCategory.id} />
            </View>
          )}
        </>
      )}
    </ScrollView>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {t('help:center.loadingContent', 'Loading help content...')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      
      {viewMode === 'home' && renderHomeView()}
      {viewMode === 'search' && (
        <HelpSearch onResultPress={handleSearchResultPress} />
      )}
      {viewMode === 'category' && renderCategoryView()}
      {viewMode === 'article' && selectedArticle && (
        <HelpArticleView
          article={selectedArticle}
          onRelatedArticlePress={handleArticlePress}
          onBackPress={handleBackPress}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  searchButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  welcomeSection: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  quickSearchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickSearchText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoriesGrid: {
    paddingHorizontal: 16,
  },
  categoryCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  contactSection: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
    marginHorizontal: 16,
    marginBottom: 32,
    borderRadius: 12,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  contactSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  contactButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  categoryHeader: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  categoryHeaderIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  categoryHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  categoryHeaderDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  articleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  articleContent: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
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
});