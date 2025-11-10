import AsyncStorage from '@react-native-async-storage/async-storage';
import { Channel, Message } from '../../../types/chat';

const STORAGE_KEYS = {
  CHANNELS: 'channels',
  MESSAGES: 'messages',
};

// Mock data for development
const MOCK_CHANNELS: Channel[] = [
  {
    id: 'channel_1',
    name: 'General',
    description: 'General family discussion',
    type: 'public',
    householdId: 'household_1',
    members: ['user_123', 'user_456', 'user_789', 'user_101'],
    memberCount: 4,
    messageCount: 247,
    lastMessage: {
      id: 'msg_1',
      channelId: 'channel_1',
      userId: 'user_123',
      userName: 'Dad',
      content: 'Don\'t forget about dinner tonight!',
      type: 'text',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    },
    unreadCount: 2,
    createdBy: 'user_123',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'channel_2',
    name: 'Kids Corner',
    description: 'Channel for the kids',
    type: 'public',
    householdId: 'household_1',
    members: ['user_456', 'user_789'],
    memberCount: 2,
    messageCount: 134,
    lastMessage: {
      id: 'msg_2',
      channelId: 'channel_2',
      userId: 'user_456',
      userName: 'Emma',
      content: 'Can we play games after homework?',
      type: 'text',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    },
    unreadCount: 0,
    createdBy: 'user_123',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'channel_3',
    name: 'Parents Only',
    description: 'Private channel for parents',
    type: 'private',
    householdId: 'household_1',
    members: ['user_123', 'user_101'],
    memberCount: 2,
    messageCount: 89,
    lastMessage: {
      id: 'msg_3',
      channelId: 'channel_3',
      userId: 'user_789',
      userName: 'Mom',
      content: 'Let\'s discuss the weekend plans',
      type: 'text',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    },
    unreadCount: 1,
    createdBy: 'user_123',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
];

export const fetchChannels = async (): Promise<{ success: boolean; data?: Channel[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.CHANNELS);
    const channels = stored ? JSON.parse(stored) : MOCK_CHANNELS;
    
    // Save mock data if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(MOCK_CHANNELS));
    }
    
    return { success: true, data: channels };
  } catch (error) {
    return { success: false, error: 'Failed to fetch channels' };
  }
};
export const getChannelMessages = async (channelId: string): Promise<{ success: boolean; data?: Message[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(`${STORAGE_KEYS.MESSAGES}_${channelId}`);
    const messages = stored ? JSON.parse(stored) : [];
    
    return { success: true, data: messages };
  } catch (error) {
    return { success: false, error: 'Failed to fetch messages' };
  }
};

export const sendMessage = async (channelId: string, content: string, type: 'text' | 'image' | 'file' = 'text'): Promise<{ success: boolean; data?: Message; error?: string }> => {
  try {
    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      channelId,
      userId: 'user_123', // In real app, get from auth context
      userName: 'Current User',
      content,
      type,
      timestamp: new Date().toISOString(),
    };
    
    // Get existing messages
    const messagesResult = await getChannelMessages(channelId);
    const messages = messagesResult.data || [];
    
    // Add new message
    messages.push(newMessage);
    
    // Save messages
    await AsyncStorage.setItem(`${STORAGE_KEYS.MESSAGES}_${channelId}`, JSON.stringify(messages));
    
    // Update channel's last message
    const channelsResult = await fetchChannels();
    if (channelsResult.success && channelsResult.data) {
      const channels = channelsResult.data;
      const channelIndex = channels.findIndex(c => c.id === channelId);
      
      if (channelIndex !== -1) {
        channels[channelIndex].lastMessage = newMessage;
        channels[channelIndex].updatedAt = new Date().toISOString();
        await AsyncStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channels));
      }
    }
    
    return { success: true, data: newMessage };
  } catch (error) {
    return { success: false, error: 'Failed to send message' };
  }
};

export const markChannelAsRead = async (channelId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const channelsResult = await fetchChannels();
    if (!channelsResult.success || !channelsResult.data) {
      return { success: false, error: 'Failed to load channels' };
    }
    
    const channels = channelsResult.data;
    const channelIndex = channels.findIndex(c => c.id === channelId);
    
    if (channelIndex !== -1) {
      channels[channelIndex].unreadCount = 0;
      await AsyncStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channels));
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to mark channel as read' };
  }
};