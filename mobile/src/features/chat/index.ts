// Components - export components explicitly to avoid conflicts with types
export {
  MessageList,
  MessageItem,
  MessageInput,
  MessageInputWithMentions,
  TypingIndicator as TypingIndicatorComponent,
} from './components/ChatRoom';
export * from './components/Channels';
export * from './components/Media';
export * from './components/Mentions';

// Screens
export * from './screens';

// Hooks
export * from './hooks';

// Services - export service functions with 'Service' suffix to avoid conflicts
export {
  fetchChannels,
  getChannelMessages,
  sendMessage,
  markChannelAsRead as markChannelAsReadService,
} from './services/chatService';
export * from './services/chatSearchService';

// Types - exclude types that are also exported from chatSlice
export type {
  CreateChannelRequest,
  SendMessageRequest,
  WebSocketMessage,
  ChatSettings,
  MessageSearchResult,
  ChatMember,
  MessageMention,
  MentionSuggestion,
} from './types/chat';

// Store - exports all types and actions from chatSlice
// This includes: Message, MessageReaction, MessageAttachment, ChatChannel, TypingIndicator types
export { default as chatReducer } from './store/chatSlice';
export * from './store/chatSlice';