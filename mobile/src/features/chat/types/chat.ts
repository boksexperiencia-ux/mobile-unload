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
  mentions?: MessageMention[];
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
  thumbnailUrl?: string;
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
  avatar?: string;
  color?: string;
}

export interface TypingIndicator {
  channelId: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface CreateChannelRequest {
  name: string;
  description?: string;
  type: 'public' | 'private';
  members: string[];
}

export interface SendMessageRequest {
  content: string;
  type: 'text' | 'image' | 'file';
  attachments?: MessageAttachment[];
  replyTo?: string;
  mentions?: MessageMention[];
}

export interface MessageMention {
  userId: string;
  userName: string;
  startIndex: number;
  endIndex: number;
}

export interface MentionSuggestion {
  id: string;
  name: string;
  avatar?: string;
  isOnline?: boolean;
}

export interface WebSocketMessage {
  type: 'message' | 'typing' | 'reaction' | 'channel_update' | 'user_joined' | 'user_left';
  payload: any;
  channelId?: string;
  userId?: string;
  timestamp: string;
}

export interface ChatSettings {
  notifications: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  showTypingIndicators: boolean;
  showReadReceipts: boolean;
  autoDownloadMedia: boolean;
  theme: 'light' | 'dark' | 'auto';
}

export interface MessageSearchResult {
  message: Message;
  channel: ChatChannel;
  highlightedContent: string;
}

export interface ChatMember {
  id: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'member';
  isOnline: boolean;
  lastSeen?: string;
}