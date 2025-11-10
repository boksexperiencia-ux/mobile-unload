import { useEffect, useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { WebSocketService } from '../services/websocketService';
import { ChatApi } from '../services/chatApi';
import { ChatNotificationService } from '../services/notificationService';
import { MissionIntegrationService } from '../services/missionIntegrationService';
import {
  setLoading,
  setChannels,
  addChannel,
  updateChannel,
  removeChannel,
  setMessages,
  addMessage,
  updateMessage,
  removeMessage,
  setActiveChannel,
  addTypingIndicator,
  removeTypingIndicator,
  setConnectionStatus,
  markChannelAsRead,
  setError,
  clearError,
} from '../store/chatSlice';
import { CreateChannelRequest, SendMessageRequest, Message, ChatChannel } from '../types/chat';

export const useChat = () => {
  const dispatch = useAppDispatch();
  const chatState = useAppSelector(state => state.chat);
  const { user } = useAppSelector(state => state.auth);
  const { family: currentFamily } = useAppSelector(state => state.family);

  const wsService = useRef<WebSocketService>(WebSocketService.getInstance());
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (user && currentFamily) {
      connectToChat();
    }

    return () => {
      disconnectFromChat();
    };
  }, [user, currentFamily]);

  // Setup WebSocket event listeners
  useEffect(() => {
    const ws = wsService.current;

    const handleNewMessage = (message: Message) => {
      dispatch(addMessage(message));

      // Show notification if not in active channel
      if (message.channelId !== chatState.activeChannelId) {
        const channel = chatState.channels.find(c => c.id === message.channelId);
        if (channel && user) {
          ChatNotificationService.showMessageNotification(message, channel, user.id);
        }
      }
    };

    const handleTypingIndicator = (data: { channelId: string; userId: string; userName: string; isTyping: boolean }) => {
      if (data.isTyping) {
        dispatch(addTypingIndicator({
          channelId: data.channelId,
          userId: data.userId,
          userName: data.userName,
          timestamp: new Date().toISOString(),
        }));
      } else {
        dispatch(removeTypingIndicator({
          channelId: data.channelId,
          userId: data.userId,
        }));
      }
    };

    const handleConnectionStatus = (data: { status: 'connected' | 'connecting' | 'disconnected' }) => {
      dispatch(setConnectionStatus(data.status));
    };

    const handleChannelUpdate = (channel: ChatChannel) => {
      dispatch(updateChannel(channel));
    };

    ws.on('new_message', handleNewMessage);
    ws.on('typing_indicator', handleTypingIndicator);
    ws.on('connection_status', handleConnectionStatus);
    ws.on('channel_update', handleChannelUpdate);

    return () => {
      ws.off('new_message', handleNewMessage);
      ws.off('typing_indicator', handleTypingIndicator);
      ws.off('connection_status', handleConnectionStatus);
      ws.off('channel_update', handleChannelUpdate);
    };
  }, [dispatch, chatState.activeChannelId, chatState.channels, user]);

  const connectToChat = useCallback(async () => {
    if (!user || !currentFamily) return;

    try {
      dispatch(setConnectionStatus('connecting'));
      await wsService.current.connect(user.id, currentFamily.id);
      await loadChannels();
    } catch (error) {
      console.error('Failed to connect to chat:', error);
      dispatch(setError('Failed to connect to chat'));
      dispatch(setConnectionStatus('disconnected'));
    }
  }, [user, currentFamily, dispatch]);

  const disconnectFromChat = useCallback(() => {
    wsService.current.disconnect();
    dispatch(setConnectionStatus('disconnected'));
  }, [dispatch]);

  const loadChannels = useCallback(async () => {
    if (!currentFamily) return;

    try {
      dispatch(setLoading(true));
      const channels = await ChatApi.getChannels(currentFamily.id);
      dispatch(setChannels(channels));
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to load channels:', error);
      dispatch(setError('Failed to load channels'));
    } finally {
      dispatch(setLoading(false));
    }
  }, [currentFamily, dispatch]);

  const loadMessages = useCallback(async (channelId: string, limit: number = 50) => {
    try {
      dispatch(setLoading(true));
      const messages = await ChatApi.getMessages(channelId, limit);
      dispatch(setMessages({ channelId, messages }));
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to load messages:', error);
      dispatch(setError('Failed to load messages'));
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const createChannel = useCallback(async (channelData: CreateChannelRequest) => {
    if (!user || !currentFamily) return;

    try {
      dispatch(setLoading(true));
      const channel = await ChatApi.createChannel({
        ...channelData,
        familyId: currentFamily.id,
        createdBy: user.id,
      });
      dispatch(addChannel(channel));
      dispatch(clearError());
      return channel;
    } catch (error) {
      console.error('Failed to create channel:', error);
      dispatch(setError('Failed to create channel'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [user, currentFamily, dispatch]);

  const sendMessage = useCallback(async (channelId: string, messageData: SendMessageRequest) => {
    if (!user) return;

    try {
      // Send via WebSocket for real-time delivery
      wsService.current.sendMessage(channelId, messageData.content, messageData.type);

      // Also send via API for persistence
      const message = await ChatApi.sendMessage(channelId, {
        ...messageData,
        senderId: user.id,
      });

      dispatch(clearError());
      return message;
    } catch (error) {
      console.error('Failed to send message:', error);
      dispatch(setError('Failed to send message'));
      throw error;
    }
  }, [user, dispatch]);

  const sendTypingIndicator = useCallback((channelId: string, isTyping: boolean) => {
    wsService.current.sendTypingIndicator(channelId, isTyping);

    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Auto-stop typing after 3 seconds
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        wsService.current.sendTypingIndicator(channelId, false);
      }, 3000);
    }
  }, []);

  const addReaction = useCallback(async (messageId: string, emoji: string) => {
    if (!user) return;

    try {
      await ChatApi.addReaction(messageId, emoji, user.id);
      // WebSocket will handle the real-time update
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to add reaction:', error);
      dispatch(setError('Failed to add reaction'));
    }
  }, [user, dispatch]);

  const removeReaction = useCallback(async (messageId: string, emoji: string) => {
    if (!user) return;

    try {
      await ChatApi.removeReaction(messageId, emoji, user.id);
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to remove reaction:', error);
      dispatch(setError('Failed to remove reaction'));
    }
  }, [user, dispatch]);

  const joinChannel = useCallback(async (channelId: string) => {
    if (!user) return;

    try {
      await ChatApi.joinChannel(channelId, user.id);
      wsService.current.joinChannel(channelId);
      await loadChannels(); // Refresh channels
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to join channel:', error);
      dispatch(setError('Failed to join channel'));
    }
  }, [user, dispatch, loadChannels]);

  const leaveChannel = useCallback(async (channelId: string) => {
    if (!user) return;

    try {
      await ChatApi.leaveChannel(channelId, user.id);
      wsService.current.leaveChannel(channelId);
      await loadChannels(); // Refresh channels
      dispatch(clearError());
    } catch (error) {
      console.error('Failed to leave channel:', error);
      dispatch(setError('Failed to leave channel'));
    }
  }, [user, dispatch, loadChannels]);

  const setActiveChannelId = useCallback((channelId: string | null) => {
    dispatch(setActiveChannel(channelId));

    // Mark channel as read when activated
    if (channelId && user) {
      ChatApi.markChannelAsRead(channelId, user.id).catch(console.error);
      dispatch(markChannelAsRead(channelId));
      ChatNotificationService.clearChannelNotifications(channelId);
    }
  }, [dispatch, user]);

  const uploadFile = useCallback(async (file: { uri: string; name: string; type: string }) => {
    try {
      const result = await ChatApi.uploadFile(file);
      dispatch(clearError());
      return result;
    } catch (error) {
      console.error('Failed to upload file:', error);
      dispatch(setError('Failed to upload file'));
      throw error;
    }
  }, [dispatch]);

  // Mission integration methods
  const createMissionChannel = useCallback(async (
    missionId: string,
    missionTitle: string,
    members: string[]
  ) => {
    if (!user || !currentFamily) return;

    try {
      const channel = await MissionIntegrationService.createMissionChannel(
        missionId,
        missionTitle,
        currentFamily.id,
        user.id,
        members
      );
      dispatch(addChannel(channel));
      return channel;
    } catch (error) {
      console.error('Failed to create mission channel:', error);
      dispatch(setError('Failed to create mission channel'));
      throw error;
    }
  }, [user, currentFamily, dispatch]);

  const getActiveChannel = useCallback(() => {
    if (!chatState.activeChannelId) return null;
    return chatState.channels.find(c => c.id === chatState.activeChannelId) || null;
  }, [chatState.activeChannelId, chatState.channels]);

  const getChannelMessages = useCallback((channelId: string) => {
    return chatState.messages[channelId] || [];
  }, [chatState.messages]);

  const getTypingUsers = useCallback((channelId: string) => {
    return chatState.typingIndicators
      .filter(t => t.channelId === channelId)
      .map(t => t.userName);
  }, [chatState.typingIndicators]);

  const getUnreadCount = useCallback(() => {
    return chatState.channels.reduce((total, channel) => total + channel.unreadCount, 0);
  }, [chatState.channels]);

  return {
    // State
    channels: chatState.channels,
    messages: chatState.messages,
    activeChannelId: chatState.activeChannelId,
    isLoading: chatState.isLoading,
    error: chatState.error,
    connectionStatus: chatState.connectionStatus,

    // Actions
    loadChannels,
    loadMessages,
    createChannel,
    sendMessage,
    sendTypingIndicator,
    addReaction,
    removeReaction,
    joinChannel,
    leaveChannel,
    setActiveChannelId,
    uploadFile,
    createMissionChannel,

    // Helpers
    getActiveChannel,
    getChannelMessages,
    getTypingUsers,
    getUnreadCount,

    // Connection
    connectToChat,
    disconnectFromChat,
  };
};