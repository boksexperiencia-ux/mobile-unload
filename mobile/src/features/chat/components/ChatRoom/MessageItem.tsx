import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Pressable } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Message, MessageReaction } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onReactionPress: (emoji: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isOwn,
  isFirstInGroup,
  isLastInGroup,
  onPress,
  onLongPress,
  onReactionPress,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [imageError, setImageError] = useState(false);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const renderAvatar = () => {
    if (isOwn || !isLastInGroup) return null;

    return (
      <View style={styles.avatarContainer}>
        {message.senderAvatar ? (
          <Image
            source={{ uri: message.senderAvatar }}
            style={styles.avatar}
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={[styles.avatarPlaceholder, { backgroundColor: colors.muted }]}>
            <Text style={[styles.avatarText, { color: colors.foreground }]}>
              {message.senderName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderMessageContent = () => {
    switch (message.type) {
      case 'image':
        return renderImageMessage();
      case 'file':
        return renderFileMessage();
      case 'system':
        return renderSystemMessage();
      default:
        return renderTextMessage();
    }
  };

  const renderTextMessage = () => (
    <View
      style={[
        styles.messageBubble,
        {
          backgroundColor: isOwn ? colors.primary : colors.muted,
          borderTopLeftRadius: isOwn || !isFirstInGroup ? 16 : 4,
          borderTopRightRadius: !isOwn || !isFirstInGroup ? 16 : 4,
          borderBottomLeftRadius: isOwn || !isLastInGroup ? 16 : 4,
          borderBottomRightRadius: !isOwn || !isLastInGroup ? 16 : 4,
        },
      ]}
    >
      <Text
        style={[
          styles.messageText,
          { color: isOwn ? colors.primaryForeground : colors.foreground },
        ]}
      >
        {message.content}
      </Text>
      {message.isEdited && (
        <Text
          style={[
            styles.editedText,
            { color: isOwn ? colors.primaryForeground : colors.mutedForeground },
          ]}
        >
          {t('chat:messages.edited', '(edited)')}
        </Text>
      )}
    </View>
  );

  const renderImageMessage = () => (
    <View style={styles.imageContainer}>
      {message.attachments.map((attachment, index) => (
        <TouchableOpacity key={attachment.id} onPress={onPress}>
          <Image
            source={{ uri: attachment.thumbnailUrl || attachment.url }}
            style={styles.messageImage}
            resizeMode="cover"
          />
        </TouchableOpacity>
      ))}
      {message.content && (
        <View
          style={[
            styles.messageBubble,
            styles.imageCaption,
            {
              backgroundColor: isOwn ? colors.primary : colors.muted,
            },
          ]}
        >
          <Text
            style={[
              styles.messageText,
              { color: isOwn ? colors.primaryForeground : colors.foreground },
            ]}
          >
            {message.content}
          </Text>
        </View>
      )}
    </View>
  );

  const renderFileMessage = () => (
    <TouchableOpacity
      style={[
        styles.messageBubble,
        styles.fileMessage,
        {
          backgroundColor: isOwn ? colors.primary : colors.muted,
          borderColor: isOwn ? colors.primaryForeground : colors.border,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.fileIcon}>
        <Text style={styles.fileIconText}>📎</Text>
      </View>
      <View style={styles.fileInfo}>
        <Text
          style={[
            styles.fileName,
            { color: isOwn ? colors.primaryForeground : colors.foreground },
          ]}
          numberOfLines={1}
        >
          {message.attachments[0]?.name || t('chat:attachments.file', 'File')}
        </Text>
        <Text
          style={[
            styles.fileSize,
            { color: isOwn ? colors.primaryForeground : colors.mutedForeground },
          ]}
        >
          {formatFileSize(message.attachments[0]?.size || 0)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderSystemMessage = () => (
    <View style={styles.systemMessageContainer}>
      <Text style={[styles.systemMessageText, { color: colors.mutedForeground }]}>
        {message.content}
      </Text>
    </View>
  );

  const renderReactions = () => {
    if (message.reactions.length === 0) return null;

    return (
      <View style={[styles.reactionsContainer, { alignSelf: isOwn ? 'flex-end' : 'flex-start' }]}>
        {message.reactions.map((reaction, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.reactionBubble,
              { backgroundColor: colors.muted, borderColor: colors.border },
            ]}
            onPress={() => onReactionPress(reaction.emoji)}
          >
            <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
            <Text style={[styles.reactionCount, { color: colors.foreground }]}>
              {reaction.count}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (message.type === 'system') {
    return renderSystemMessage();
  }

  return (
    <Pressable
      style={[
        styles.messageContainer,
        { alignSelf: isOwn ? 'flex-end' : 'flex-start' },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={[styles.messageRow, { flexDirection: isOwn ? 'row-reverse' : 'row' }]}>
        {renderAvatar()}
        
        <View style={[styles.messageContent, { alignItems: isOwn ? 'flex-end' : 'flex-start' }]}>
          {!isOwn && isFirstInGroup && (
            <Text style={[styles.senderName, { color: colors.primary }]}>
              {message.senderName}
            </Text>
          )}
          
          {renderMessageContent()}
          
          <Text
            style={[
              styles.timestamp,
              { color: colors.mutedForeground, textAlign: isOwn ? 'right' : 'left' },
            ]}
          >
            {formatTime(message.timestamp)}
          </Text>
        </View>
      </View>
      
      {renderReactions()}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    marginVertical: 2,
    marginHorizontal: 16,
    maxWidth: '80%',
  },
  messageRow: {
    alignItems: 'flex-end',
  },
  avatarContainer: {
    marginHorizontal: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  messageContent: {
    flex: 1,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
    marginHorizontal: 12,
  },
  messageBubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  editedText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 2,
    marginHorizontal: 4,
  },
  imageContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  imageCaption: {
    marginTop: 4,
  },
  fileMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minWidth: 200,
  },
  fileIcon: {
    marginRight: 12,
  },
  fileIconText: {
    fontSize: 20,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
  },
  systemMessageContainer: {
    alignSelf: 'center',
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  systemMessageText: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  reactionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    gap: 4,
  },
  reactionBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  reactionEmoji: {
    fontSize: 12,
    marginRight: 2,
  },
  reactionCount: {
    fontSize: 11,
    fontWeight: '500',
  },
});