import React, { useRef, useEffect } from 'react';
import { FlatList, StyleSheet, View, RefreshControl } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Message } from '../../types/chat';
import { MessageItem } from './MessageItem';
import { TypingIndicator } from './TypingIndicator';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  onLoadMore: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  isRefreshing: boolean;
  onMessagePress: (message: Message) => void;
  onMessageLongPress: (message: Message) => void;
  onReactionPress: (messageId: string, emoji: string) => void;
  typingUsers: string[];
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentUserId,
  onLoadMore,
  onRefresh,
  isLoading,
  isRefreshing,
  onMessagePress,
  onMessageLongPress,
  onReactionPress,
  typingUsers,
}) => {
  const { colors } = useTheme();
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const previousMessage = index > 0 ? messages[index - 1] : null;
    const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
    
    const isFirstInGroup = !previousMessage || 
      previousMessage.senderId !== item.senderId ||
      new Date(item.timestamp).getTime() - new Date(previousMessage.timestamp).getTime() > 5 * 60 * 1000; // 5 minutes
    
    const isLastInGroup = !nextMessage || 
      nextMessage.senderId !== item.senderId ||
      new Date(nextMessage.timestamp).getTime() - new Date(item.timestamp).getTime() > 5 * 60 * 1000; // 5 minutes

    return (
      <MessageItem
        message={item}
        isOwn={item.senderId === currentUserId}
        isFirstInGroup={isFirstInGroup}
        isLastInGroup={isLastInGroup}
        onPress={() => onMessagePress(item)}
        onLongPress={() => onMessageLongPress(item)}
        onReactionPress={(emoji) => onReactionPress(item.id, emoji)}
      />
    );
  };

  const renderFooter = () => {
    if (typingUsers.length === 0) return null;
    
    return (
      <View style={styles.typingContainer}>
        <TypingIndicator users={typingUsers} />
      </View>
    );
  };

  const keyExtractor = (item: Message) => item.id;

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      renderItem={renderMessage}
      keyExtractor={keyExtractor}
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.1}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      ListFooterComponent={renderFooter}
      showsVerticalScrollIndicator={false}
      inverted={false}
      maintainVisibleContentPosition={{
        minIndexForVisible: 0,
        autoscrollToTopThreshold: 10,
      }}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 8,
  },
  typingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});