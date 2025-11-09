import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { helpService } from '../services/helpService';
import { HelpSearchResult } from '../types/help';

interface HelpSearchProps {
  onResultPress: (result: HelpSearchResult) => void;
  placeholder?: string;
}

export const HelpSearch: React.FC<HelpSearchProps> = ({
  onResultPress,
  placeholder,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<HelpSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  useEffect(() => {
    if (query.trim().length > 2) {
      performSearch(query);
    } else {
      setResults([]);
    }
  }, [query]);

  const loadSearchHistory = async () => {
    try {
      const progress = await helpService.getUserProgress();
      setSearchHistory(progress.searchHistory);
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const searchResults = await helpService.searchHelp(searchQuery);
      setResults(searchResults);
    } catch (error) {
      console.error('Error searching help:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistoryPress = (historyQuery: string) => {
    setQuery(historyQuery);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
  };

  const renderSearchResult = ({ item }: { item: HelpSearchResult }) => (
    <TouchableOpacity
      style={[styles.resultItem, { borderBottomColor: colors.border }]}
      onPress={() => onResultPress(item)}
    >
      <View style={styles.resultHeader}>
        <Ionicons
          name={item.type === 'article' ? 'document-text-outline' : 'help-circle-outline'}
          size={20}
          color={colors.primary}
          style={styles.resultIcon}
        />
        <View style={styles.resultContent}>
          <Text style={[styles.resultTitle, { color: colors.text }]}>
            {item.title}
          </Text>
          <Text style={[styles.resultCategory, { color: colors.textSecondary }]}>
            {item.category} • {item.type === 'article' ? t('help:search.article', 'Article') : t('help:search.faq', 'FAQ')}
          </Text>
        </View>
      </View>
      <Text style={[styles.resultSnippet, { color: colors.textSecondary }]}>
        {item.snippet}
      </Text>
    </TouchableOpacity>
  );

  const renderHistoryItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[styles.historyItem, { borderBottomColor: colors.border }]}
      onPress={() => handleHistoryPress(item)}
    >
      <Ionicons
        name="time-outline"
        size={16}
        color={colors.textSecondary}
        style={styles.historyIcon}
      />
      <Text style={[styles.historyText, { color: colors.textSecondary }]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons
          name="search-outline"
          size={20}
          color={colors.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={placeholder || t('help:search.placeholder', 'Search help articles, FAQs...')}
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {t('help:search.searching', 'Searching...')}
          </Text>
        </View>
      )}

      {query.length === 0 && searchHistory.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={[styles.historyTitle, { color: colors.text }]}>
            {t('help:search.recentSearches', 'Recent Searches')}
          </Text>
          <FlatList
            data={searchHistory.slice(0, 5)}
            renderItem={renderHistoryItem}
            keyExtractor={(item, index) => `history-${index}`}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {results.length > 0 && (
        <FlatList
          data={results}
          renderItem={renderSearchResult}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          showsVerticalScrollIndicator={false}
          style={styles.resultsList}
        />
      )}

      {query.length > 2 && results.length === 0 && !isLoading && (
        <View style={styles.noResultsContainer}>
          <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.noResultsText, { color: colors.textSecondary }]}>
            {t('help:search.noResults', { query }, 'No results found for "{{query}}"')}
          </Text>
          <Text style={[styles.noResultsSubtext, { color: colors.textSecondary }]}>
            {t('help:search.tryDifferent', 'Try different keywords or browse categories')}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  historyContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyIcon: {
    marginRight: 12,
  },
  historyText: {
    fontSize: 14,
  },
  resultsList: {
    flex: 1,
  },
  resultItem: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  resultIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultCategory: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultSnippet: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 32,
  },
  noResultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});