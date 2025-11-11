import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  timestamp: string;
  reactions: MessageReaction[];
  attachments: MessageAttachment[];
  replyTo?: string;
  isEdited: boolean;
  readBy: string[];
}

export interface MessageReaction {
  emoji: string;
  users: string[];
  count: number;
}

export interface MessageAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface ChatChannel {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private' | 'direct';
  familyId: string;
  members: string[];
  createdBy: string;
  createdAt: string;
  lastMessage?: Message;
  unreadCount: number;
  isArchived: boolean;
}

export interface TypingIndicator {
  channelId: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface ChatState {
  channels: ChatChannel[];
  messages: { [channelId: string]: Message[] };
  activeChannelId: string | null;
  typingIndicators: TypingIndicator[];
  isLoading: boolean;
  error: string | null;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  unreadCount: number;
}

const initialState: ChatState = {
  channels: [],
  messages: {},
  activeChannelId: null,
  typingIndicators: [],
  isLoading: false,
  error: null,
  connectionStatus: 'disconnected',
  unreadCount: 0,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setChannels: (state, action: PayloadAction<ChatChannel[]>) => {
      state.channels = action.payload;
    },
    addChannel: (state, action: PayloadAction<ChatChannel>) => {
      state.channels.push(action.payload);
    },
    updateChannel: (state, action: PayloadAction<ChatChannel>) => {
      const index = state.channels.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.channels[index] = action.payload;
      }
    },
    removeChannel: (state, action: PayloadAction<string>) => {
      state.channels = state.channels.filter(c => c.id !== action.payload);
      delete state.messages[action.payload];
    },
    setMessages: (state, action: PayloadAction<{ channelId: string; messages: Message[] }>) => {
      const { channelId, messages } = action.payload;
      state.messages[channelId] = messages;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const { channelId } = action.payload;
      if (!state.messages[channelId]) {
        state.messages[channelId] = [];
      }
      state.messages[channelId].push(action.payload);
      
      // Update channel's last message
      const channel = state.channels.find(c => c.id === channelId);
      if (channel) {
        channel.lastMessage = action.payload;
      }
    },
    updateMessage: (state, action: PayloadAction<Message>) => {
      const { channelId, id } = action.payload;
      const messages = state.messages[channelId];
      if (messages) {
        const index = messages.findIndex(m => m.id === id);
        if (index !== -1) {
          messages[index] = action.payload;
        }
      }
    },
    removeMessage: (state, action: PayloadAction<{ channelId: string; messageId: string }>) => {
      const { channelId, messageId } = action.payload;
      const messages = state.messages[channelId];
      if (messages) {
        state.messages[channelId] = messages.filter(m => m.id !== messageId);
      }
    },
    setActiveChannel: (state, action: PayloadAction<string | null>) => {
      state.activeChannelId = action.payload;
    },
    setTypingIndicators: (state, action: PayloadAction<TypingIndicator[]>) => {
      state.typingIndicators = action.payload;
    },
    addTypingIndicator: (state, action: PayloadAction<TypingIndicator>) => {
      const existing = state.typingIndicators.find(
        t => t.channelId === action.payload.channelId && t.userId === action.payload.userId
      );
      if (!existing) {
        state.typingIndicators.push(action.payload);
      }
    },
    removeTypingIndicator: (state, action: PayloadAction<{ channelId: string; userId: string }>) => {
      const { channelId, userId } = action.payload;
      state.typingIndicators = state.typingIndicators.filter(
        t => !(t.channelId === channelId && t.userId === userId)
      );
    },
    setConnectionStatus: (state, action: PayloadAction<'connected' | 'connecting' | 'disconnected'>) => {
      state.connectionStatus = action.payload;
    },
    markChannelAsRead: (state, action: PayloadAction<string>) => {
      const channel = state.channels.find(c => c.id === action.payload);
      if (channel) {
        state.unreadCount = Math.max(0, state.unreadCount - channel.unreadCount);
        channel.unreadCount = 0;
      }
    },
    updateUnreadCount: (state) => {
      state.unreadCount = state.channels.reduce((total, channel) => total + channel.unreadCount, 0);
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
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
  setTypingIndicators,
  addTypingIndicator,
  removeTypingIndicator,
  setConnectionStatus,
  markChannelAsRead,
  updateUnreadCount,
  setError,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;