/**
 * MentionSuggestions Component
 *
 * Displays a list of users that can be mentioned when typing @.
 */

import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import type { MentionSuggestion } from '../../types/chat';

interface MentionSuggestionsProps {
  suggestions: MentionSuggestion[];
  onSelect: (user: MentionSuggestion) => void;
  visible: boolean;
  searchQuery: string;
  loading?: boolean;
}

export const MentionSuggestions = memo(function MentionSuggestions({
  suggestions,
  onSelect,
  visible,
  searchQuery,
  loading = false,
}: MentionSuggestionsProps) {
  const { t } = useTranslation();

  const renderItem = useCallback(
    ({ item }: { item: MentionSuggestion }) => (
      <TouchableOpacity
        style={styles.suggestionItem}
        onPress={() => onSelect(item)}
        activeOpacity={0.7}
      >
        {item.avatar ? (
          <Image source={{ uri: item.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          {item.isOnline && (
            <View style={styles.onlineIndicator} />
          )}
        </View>
        <Ionicons
          name="at"
          size={16}
          color={theme.colors.text.secondary}
        />
      </TouchableOpacity>
    ),
    [onSelect]
  );

  const keyExtractor = useCallback((item: MentionSuggestion) => item.id, []);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="at" size={16} color={theme.colors.primary} />
        <Text style={styles.headerText}>
          {t('chat.mentions.title', 'Mention someone')}
        </Text>
        {searchQuery && (
          <Text style={styles.searchQuery}>
            {t('chat.mentions.searching', 'Searching: {{query}}', { query: searchQuery })}
          </Text>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>
            {t('chat.mentions.loading', 'Loading...')}
          </Text>
        </View>
      ) : suggestions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {searchQuery
              ? t('chat.mentions.noResults', 'No users found for "{{query}}"', { query: searchQuery })
              : t('chat.mentions.noMembers', 'No members available')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={suggestions}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          style={styles.list}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
          maxToRenderPerBatch={10}
          windowSize={5}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: '100%',
    left: 0,
    right: 0,
    backgroundColor: theme.colors.background as string,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    maxHeight: 200,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderBottomWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: theme.spacing.xs,
  },
  headerText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
    flex: 1,
  },
  searchQuery: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  list: {
    maxHeight: 150,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  userName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.success,
  },
  loadingContainer: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  emptyContainer: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});

export default MentionSuggestions;
