import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { ChannelListScreen } from './ChannelListScreen';
import { ChatScreen } from './ChatScreen';
import { ChatChannel } from '../types/chat';

export const ChatDashboardScreen: React.FC = () => {
  const { colors } = useTheme();
  const [selectedChannel, setSelectedChannel] = useState<ChatChannel | null>(null);

  const handleChannelSelect = (channel: ChatChannel) => {
    setSelectedChannel(channel);
  };

  const handleBackToChannels = () => {
    setSelectedChannel(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {selectedChannel ? (
        <ChatScreen channelId={selectedChannel.id} />
      ) : (
        <ChannelListScreen onChannelSelect={handleChannelSelect} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});