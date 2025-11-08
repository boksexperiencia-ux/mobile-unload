import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatSearchService } from '../services/chatSearchService';
import { MessageSearchResult } from '../types/chat';
import { useI18n } from '@/i18n/hooks';

interface MessageHistoryScreenProps {
  navigation: any;
}

export const MessageHistoryScreen: React.FC<MessageHistoryScreenProps> = ({ navigation }) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MessageSearchResult[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    hasAttachments: false,
    dateRange: null as { start: Date; end: Date } | null,
    messageType: null as 'text' | 'image' | 'file' | null,
  });

  useEffect(() => {
    navigation.setOptions({
      title: t('chat:messageHistory.title', 'Message History'),
    });
    loadSearchHistory();
  }, [navigation, t]);

  const loadSearchHistory = () => {
    const history = ChatSearchService.getSearchHistory();
    setSearchHistory(history);
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const filters: any = {};
      
      if (selectedFilters.hasAttachments) {
        filters.hasAttachments = true;
      }
      
      if (selectedFilters.dateRange) {
        filters.dateRange = selectedFilters.dateRange;
      }
      
      if (selectedFilters.messageType) {
        filters.messageType = selectedFilters.messageType;
      }

      const results = await ChatSearchService.searchMessages(query, filters, {
        limit: 50,
        sortBy: 'date',
        sortOrder: 'desc',
      });

      setSearchResults(results);
    } catch (error) {
      console.error('Search failed:', error);
      Alert.alert(
        t('chat:messageHistory.searchError', 'Search Error'),
        t('chat:messageHistory.searchErrorMessage', 'Failed to search messages. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = () => {
    performSearch(searchQuery);
  };

  const selectHistoryItem = (query: string) => {
    setSearchQuery(query);
    performSearch(query);
  };

  const clearSearchHistory = () => {
    Alert.alert(
      t('chat:messageHistory.clearHistory', 'Clear Search History'),
      t('chat:messageHistory.clearHistoryConfirm', 'This will clear all your search history. Are you sure?'),
      [
        { text: t('chat:messageHistory.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('chat:messageHistory.clear', 'Clear'),
          style: 'destructive',
          onPress: () => {
            ChatSearchService.clearSearchHistory();
            setSearchHistory([]);
          },
        },
      ]
    );
  };

  const formatMessageDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInDays === 1) {
      return t('chat:messageHistory.yesterday', 'Yesterday');
    } else if (diffInDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getMessagePreview = (content: string, type: string) => {
    switch (type) {
      case 'image':
        return '📷 Image';
      case 'file':
        return '📎 File';
      case 'system':
        return content;
      default:
        return content.length > 100 ? content.substring(0, 100) + '...' : content;
    }
  };

  const navigateToMessage = (result: MessageSearchResult) => {
    // Navigate to the channel and scroll to the specific message
    navigation.navigate('ChatRoom', {
      channelId: result.channel.id,
      highlightMessageId: result.message.id,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('chat:messageHistory.searchPlaceholder', 'Search messages...')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearchSubmit}>
          <Text style={styles.searchButtonText}>{t('chat:messageHistory.searchButton', 'Search')}</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Options */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedFilters.hasAttachments && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilters(prev => ({
              ...prev,
              hasAttachments: !prev.hasAttachments
            }))}
          >
            <Text style={[
              styles.filterChipText,
              selectedFilters.hasAttachments && styles.filterChipTextActive
            ]}>
              {t('chat:messageHistory.filters.hasAttachments', 'Has Attachments')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedFilters.messageType === 'image' && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilters(prev => ({
              ...prev,
              messageType: prev.messageType === 'image' ? null : 'image'
            }))}
          >
            <Text style={[
              styles.filterChipText,
              selectedFilters.messageType === 'image' && styles.filterChipTextActive
            ]}>
              {t('chat:messageHistory.filters.imagesOnly', 'Images Only')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedFilters.messageType === 'file' && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilters(prev => ({
              ...prev,
              messageType: prev.messageType === 'file' ? null : 'file'
            }))}
          >
            <Text style={[
              styles.filterChipText,
              selectedFilters.messageType === 'file' && styles.filterChipTextActive
            ]}>
              {t('chat:messageHistory.filters.filesOnly', 'Files Only')}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Search History */}
        {!searchQuery && searchHistory.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('chat:messageHistory.recentSearches', 'Recent Searches')}</Text>
              <TouchableOpacity onPress={clearSearchHistory}>
                <Text style={styles.clearButton}>{t('chat:messageHistory.clear', 'Clear')}</Text>
              </TouchableOpacity>
            </View>
            {searchHistory.map((query, index) => (
              <TouchableOpacity
                key={index}
                style={styles.historyItem}
                onPress={() => selectHistoryItem(query)}
              >
                <Text style={styles.historyText}>{query}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Loading */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>{t('chat:messageHistory.searchingMessages', 'Searching messages...')}</Text>
          </View>
        )}

        {/* Search Results */}
        {!isLoading && searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t('chat:messageHistory.resultsFound', { count: searchResults.length })}
            </Text>
            {searchResults.map((result, index) => (
              <TouchableOpacity
                key={index}
                style={styles.resultItem}
                onPress={() => navigateToMessage(result)}
              >
                <View style={styles.resultHeader}>
                  <Text style={styles.senderName}>{result.message.senderName}</Text>
                  <Text style={styles.messageDate}>
                    {formatMessageDate(result.message.timestamp)}
                  </Text>
                </View>
                <Text style={styles.channelName}>#{result.channel.name || 'Unknown Channel'}</Text>
                <Text style={styles.messageContent}>
                  {getMessagePreview(result.message.content, result.message.type)}
                </Text>
                {result.message.attachments.length > 0 && (
                  <View style={styles.attachmentsIndicator}>
                    <Text style={styles.attachmentsText}>
                      📎 {t('chat:messageHistory.attachments', { count: result.message.attachments.length })}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* No Results */}
        {!isLoading && searchQuery && searchResults.length === 0 && (
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsText}>{t('chat:messageHistory.noMessagesFound', 'No messages found')}</Text>
            <Text style={styles.noResultsSubtext}>
              {t('chat:messageHistory.adjustSearchTerms', 'Try adjusting your search terms or filters')}
            </Text>
          </View>
        )}

        {/* Search Tips */}
        {!searchQuery && searchHistory.length === 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('chat:messageHistory.searchTips.title', 'Search Tips')}</Text>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.exactPhrase', 'Use quotes for exact phrases: "family dinner"')}</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.searchByUser', 'Search by user: from:username')}</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.searchInChannel', 'Search in channel: in:channelname')}</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.findImages', 'Find images: has:image')}</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.findFiles', 'Find files: has:file')}</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• {t('chat:messageHistory.searchTips.dateRange', 'Date range: after:2024-01-01 before:2024-12-31')}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  filtersContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterChip: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#333',
  },
  filterChipTextActive: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    marginVertical: 8,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  clearButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  historyItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyText: {
    fontSize: 16,
    color: '#333',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  resultItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  messageDate: {
    fontSize: 14,
    color: '#666',
  },
  channelName: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  messageContent: {
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  attachmentsIndicator: {
    marginTop: 8,
  },
  attachmentsText: {
    fontSize: 14,
    color: '#666',
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 16,
    color: '#666',
  },
  tipItem: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  tipText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 20,
  },
});
export default MessageHistoryScreen;
