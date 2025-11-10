export type ChannelType =
  | 'public'
  | 'private'
  | 'direct'
  | 'family'
  | 'parents'
  | 'help'
  | 'health'
  | 'events'
  | 'custom';

export interface Channel {
  id: string;
  name: string;
  description?: string;
  type: ChannelType;
  householdId: string;
  members: string[]; // Array of user IDs
  memberCount: number | Record<string, number>; // Can be simple number or map of user participation
  lastMessage?: Message;
  lastMessageAt?: string; // ISO timestamp
  unreadCount: number | Record<string, number>; // Can be simple number or per-user unread counts
  messageCount: number;
  createdBy: string; // User ID of channel creator
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  userName: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  timestamp: string;
  edited?: boolean;
  editedAt?: string;
  reactions?: MessageReaction[];
  attachments?: MessageAttachment[];
}

export interface MessageReaction {
  emoji: string;
  count: number;
  users: string[];
}

export interface MessageAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}