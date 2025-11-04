import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useChat } from '../hooks/useChat';
import { ChannelList } from '../components/Channels/ChannelList';
import { CreateChannelForm } from '../components/Channels/CreateChannelForm';
import { ChatChannel, CreateChannelRequest } from '../types/chat';

interface ChannelListScreenProps {
  onChannelSelect: (channel: ChatChannel) => void;
}

export const ChannelListScreen: React.FC<ChannelListScreenProps> = ({
  onChannelSelect,
}) => {
  const { colors } = useTheme();
  const {
    channels,
    activeChannelId,
    loadChannels,
    createChannel,
    joinChannel,
    leaveChannel,
    getUnreadCount,
    isLoading,
    error,
    connectionStatus,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const unreadCount = getUnreadCount();

  useEffect(() => {
    // Load channels on mount
    loadChannels();
  }, [loadChannels]);

  const handleChannelPress = (channel: ChatChannel) => {
    onChannelSelect(channel);
  };

  const handleChannelLongPress = (channel: ChatChannel) => {
    const options = ['View Info', 'Mute', 'Leave Channel', 'Cancel'];
    
    Alert.alert(
      channel.name,
      channel.description || 'Channel options',
      options.map(option => ({
        text: option,
        onPress: () => handleChannelOption(channel, option),
        style: option === 'Cancel' ? 'cancel' : option === 'Leave Channel' ? 'destructive' : 'default',
      }))
    );
  };

  const handleChannelOption = async (channel: ChatChannel, option: string) => {
    switch (option) {
      case 'Leave Channel':
        Alert.alert(
          'Leave Channel',
          `Are you sure you want to leave "${channel.name}"?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Leave',
              style: 'destructive',
              onPress: async () => {
                try {
                  await leaveChannel(channel.id);
                } catch (error) {
                  Alert.alert('Error', 'Failed to leave channel');
                }
              },
            },
          ]
        );
        break;
      case 'View Info':
        // Navigate to channel info screen
        Alert.alert('Channel Info', `Name: ${channel.name}\nMembers: ${channel.members.length}\nType: ${channel.type}`);
        break;
      case 'Mute':
        // Implement mute functionality
        Alert.alert('Mute', 'Mute functionality would be implemented here');
        break;
    }
  };

  const handleCreateChannel = async (channelData: CreateChannelRequest) => {
    try {
      const newChannel = await createChannel(channelData);
      setShowCreateChannel(false);
      if (newChannel) {
        onChannelSelect(newChannel);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create channel. Please try again.');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadChannels();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return colors.success || '#10B981';
      case 'connecting':
        return colors.warning || '#F59E0B';
      case 'disconnected':
        return colors.destructive || '#EF4444';
      default:
        return colors.mutedForeground;
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'Disconnected';
      default:
        return 'Unknown';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Family Chat
          </Text>
          
          <View style={styles.headerActions}>
            {/* Connection Status */}
            <View style={styles.connectionStatus}>
              <View
                style={[
                  styles.connectionDot,
                  { backgroundColor: getConnectionStatusColor() },
                ]}
              />
              <Text style={[styles.connectionText, { color: colors.mutedForeground }]}>
                {getConnectionStatusText()}
              </Text>
            </View>

            {/* Unread Badge */}
            {unreadCount > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.destructive }]}>
                <Text style={[styles.unreadText, { color: colors.destructiveForeground }]}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}

            {/* Create Channel Button */}
            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowCreateChannel(true)}
            >
              <Text style={[styles.createButtonText, { color: colors.primaryForeground }]}>
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.muted }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search channels..."
            placeholderTextColor={colors.mutedForeground}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearSearch}
              onPress={() => setSearchQuery('')}
            >
              <Text style={[styles.clearSearchText, { color: colors.mutedForeground }]}>
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Error Message */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: colors.destructive }]}>
          <Text style={[styles.errorText, { color: colors.destructiveForeground }]}>
            {error}
          </Text>
        </View>
      )}

      {/* Channel List */}
      <ChannelList
        channels={channels}
        activeChannelId={activeChannelId}
        onChannelPress={handleChannelPress}
        onChannelLongPress={handleChannelLongPress}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        searchQuery={searchQuery}
      />

      {/* Create Channel Modal */}
      <Modal
        visible={showCreateChannel}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <CreateChannelForm
          onCreateChannel={handleCreateChannel}
          onCancel={() => setShowCreateChannel(false)}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connectionText: {
    fontSize: 12,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  createButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearSearch: {
    padding: 4,
  },
  clearSearchText: {
    fontSize: 14,
  },
  errorContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
export default ChannelListScreen;
