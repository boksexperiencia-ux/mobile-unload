import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { ChatChannel } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface ChannelItemProps {
  channel: ChatChannel;
  isActive: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

export const ChannelItem: React.FC<ChannelItemProps> = ({
  channel,
  isActive,
  onPress,
  onLongPress,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  const formatLastMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return minutes < 1 ? 'now' : `${minutes}m`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h`;
    } else if (diffInHours < 168) { // 7 days
      const days = Math.floor(diffInHours / 24);
      return `${days}d`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getChannelIcon = () => {
    switch (channel.type) {
      case 'direct':
        return '👤';
      case 'private':
        return '🔒';
      default:
        return '#';
    }
  };

  const renderAvatar = () => {
    if (channel.avatar) {
      return (
        <Image
          source={{ uri: channel.avatar }}
          style={styles.avatar}
        />
      );
    }

    return (
      <View
        style={[
          styles.avatarPlaceholder,
          {
            backgroundColor: channel.color || colors.primary,
          },
        ]}
      >
        <Text style={styles.avatarIcon}>{getChannelIcon()}</Text>
      </View>
    );
  };

  const renderLastMessage = () => {
    if (!channel.lastMessage) {
      return (
        <Text style={[styles.lastMessage, { color: colors.mutedForeground }]}>
          {t('chat:messages.noMessages', 'No messages yet')}
        </Text>
      );
    }

    const { lastMessage } = channel;
    let messagePreview = '';

    switch (lastMessage.type) {
      case 'image':
        messagePreview = t('chat:attachments.photo', '📷 Photo');
        break;
      case 'file':
        messagePreview = t('chat:attachments.file', '📎 File');
        break;
      case 'system':
        messagePreview = lastMessage.content;
        break;
      default:
        messagePreview = lastMessage.content;
    }

    return (
      <Text
        style={[
          styles.lastMessage,
          {
            color: channel.unreadCount > 0 ? colors.foreground : colors.mutedForeground,
            fontWeight: channel.unreadCount > 0 ? '500' : 'normal',
          },
        ]}
        numberOfLines={1}
      >
        {lastMessage.type !== 'system' && `${lastMessage.senderName}: `}
        {messagePreview}
      </Text>
    );
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: isActive ? colors.accent : 'transparent',
        },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        {renderAvatar()}
        {channel.type === 'direct' && (
          <View style={[styles.onlineIndicator, { backgroundColor: colors.primary }]} />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text
            style={[
              styles.channelName,
              {
                color: colors.foreground,
                fontWeight: channel.unreadCount > 0 ? '600' : '500',
              },
            ]}
            numberOfLines={1}
          >
            {channel.name}
          </Text>
          
          {channel.lastMessage && (
            <Text
              style={[
                styles.timestamp,
                {
                  color: channel.unreadCount > 0 ? colors.primary : colors.mutedForeground,
                  fontWeight: channel.unreadCount > 0 ? '600' : 'normal',
                },
              ]}
            >
              {formatLastMessageTime(channel.lastMessage.timestamp)}
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          {renderLastMessage()}
          
          {channel.unreadCount > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.unreadCount, { color: colors.primaryForeground }]}>
                {channel.unreadCount > 99 ? '99+' : channel.unreadCount}
              </Text>
            </View>
          )}
        </View>

        {channel.description && !channel.lastMessage && (
          <Text
            style={[styles.description, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {channel.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: 20,
    color: 'white',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'white',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  channelName: {
    fontSize: 16,
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  description: {
    fontSize: 12,
    marginTop: 2,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadCount: {
    fontSize: 11,
    fontWeight: 'bold',
  },
});