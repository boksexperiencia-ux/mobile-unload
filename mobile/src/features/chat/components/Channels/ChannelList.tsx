import React from 'react';
import { FlatList, StyleSheet, View, Text, RefreshControl } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { ChatChannel } from '../../types/chat';
import { ChannelItem } from './ChannelItem';
import { useI18n } from '../../../../i18n/hooks';

interface ChannelListProps {
  channels: ChatChannel[];
  activeChannelId: string | null;
  onChannelPress: (channel: ChatChannel) => void;
  onChannelLongPress: (channel: ChatChannel) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  searchQuery?: string;
}

export const ChannelList: React.FC<ChannelListProps> = ({
  channels,
  activeChannelId,
  onChannelPress,
  onChannelLongPress,
  onRefresh,
  isRefreshing,
  searchQuery = '',
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  const filteredChannels = channels.filter(channel => {
    if (!searchQuery) return true;
    return channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           channel.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const sortedChannels = filteredChannels.sort((a, b) => {
    // Sort by unread count first, then by last message timestamp
    if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
    if (a.unreadCount === 0 && b.unreadCount > 0) return 1;
    
    const aTime = a.lastMessage ? new Date(a.lastMessage.timestamp).getTime() : 0;
    const bTime = b.lastMessage ? new Date(b.lastMessage.timestamp).getTime() : 0;
    
    return bTime - aTime;
  });

  const renderChannel = ({ item }: { item: ChatChannel }) => (
    <ChannelItem
      channel={item}
      isActive={item.id === activeChannelId}
      onPress={() => onChannelPress(item)}
      onLongPress={() => onChannelLongPress(item)}
    />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {searchQuery 
          ? t('chat:channels.noChannelsFound', 'No channels found')
          : t('chat:channels.noChannels', 'No channels yet')}
      </Text>
      <Text style={[styles.emptyDescription, { color: colors.mutedForeground }]}>
        {searchQuery 
          ? t('chat:search.adjustSearchTerms', 'Try adjusting your search terms')
          : t('chat:channels.noChannelsDescription', 'Create a channel to start chatting with your family')
        }
      </Text>
    </View>
  );

  const renderSeparator = () => (
    <View style={[styles.separator, { backgroundColor: colors.border }]} />
  );

  const keyExtractor = (item: ChatChannel) => item.id;

  return (
    <FlatList
      data={sortedChannels}
      renderItem={renderChannel}
      keyExtractor={keyExtractor}
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={sortedChannels.length === 0 ? styles.emptyContentContainer : undefined}
      ItemSeparatorComponent={renderSeparator}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  separator: {
    height: 1,
    marginLeft: 72,
  },
});