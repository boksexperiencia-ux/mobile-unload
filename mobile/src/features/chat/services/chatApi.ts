import { ChatChannel, Message, SendMessageRequest, CreateChannelRequest } from '../types/chat';

export class ChatApi {
  private static baseUrl = 'http://localhost:3000/api'; // Configure as needed

  static async getChannels(familyId: string): Promise<ChatChannel[]> {
    try {
      // For now, return mock data - replace with actual API call
      return [
        {
          id: 'general',
          name: 'General',
          type: 'public',
          familyId,
          members: [],
          createdBy: 'system',
          createdAt: new Date().toISOString(),
          unreadCount: 0,
          isArchived: false,
        }
      ];
    } catch (error) {
      console.error('Error fetching channels:', error);
      return [];
    }
  }

  static async getMessages(channelId: string, limit: number = 50): Promise<Message[]> {
    try {
      // For now, return mock data - replace with actual API call
      console.log(`Fetching ${limit} messages for channel ${channelId}`);
      return [];
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  static async sendMessage(channelId: string, request: SendMessageRequest & { senderId: string }): Promise<Message> {
    try {
      // For now, return mock message - replace with actual API call
      const message: Message = {
        id: Date.now().toString(),
        channelId,
        senderId: request.senderId,
        senderName: 'Current User', // This should come from user data
        content: request.content,
        type: request.type || 'text',
        timestamp: new Date().toISOString(),
        reactions: [],
        attachments: request.attachments || [],
        isEdited: false,
        readBy: [request.senderId],
      };
      return message;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  static async createChannel(request: CreateChannelRequest & { familyId: string; createdBy: string }): Promise<ChatChannel> {
    try {
      // For now, return mock channel - replace with actual API call
      const channel: ChatChannel = {
        id: Date.now().toString(),
        name: request.name,
        description: request.description,
        type: request.type,
        familyId: request.familyId,
        members: request.members,
        createdBy: request.createdBy,
        createdAt: new Date().toISOString(),
        unreadCount: 0,
        isArchived: false,
      };
      return channel;
    } catch (error) {
      console.error('Error creating channel:', error);
      throw error;
    }
  }

  static async addReaction(messageId: string, emoji: string, userId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Adding reaction:', { messageId, emoji, userId });
    } catch (error) {
      console.error('Error adding reaction:', error);
      throw error;
    }
  }

  static async removeReaction(messageId: string, emoji: string, userId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Removing reaction:', { messageId, emoji, userId });
    } catch (error) {
      console.error('Error removing reaction:', error);
      throw error;
    }
  }

  static async joinChannel(channelId: string, userId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Joining channel:', { channelId, userId });
    } catch (error) {
      console.error('Error joining channel:', error);
      throw error;
    }
  }

  static async leaveChannel(channelId: string, userId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Leaving channel:', { channelId, userId });
    } catch (error) {
      console.error('Error leaving channel:', error);
      throw error;
    }
  }

  static async markChannelAsRead(channelId: string, userId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Marking channel as read:', { channelId, userId });
    } catch (error) {
      console.error('Error marking channel as read:', error);
      throw error;
    }
  }

  static async uploadFile(file: { uri: string; name: string; type: string }): Promise<{ url: string; id: string }> {
    try {
      // For now, return mock result - replace with actual file upload
      console.log('Uploading file:', file);
      return {
        id: Date.now().toString(),
        url: `https://example.com/files/${file.name}`,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  static async deleteMessage(messageId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Deleting message:', messageId);
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  static async editMessage(messageId: string, content: string): Promise<Message> {
    try {
      // For now, return mock message - replace with actual API call
      const message: Message = {
        id: messageId,
        channelId: 'general',
        senderId: 'current-user',
        senderName: 'Current User',
        content,
        type: 'text',
        timestamp: new Date().toISOString(),
        reactions: [],
        attachments: [],
        isEdited: true,
        readBy: [],
      };
      return message;
    } catch (error) {
      console.error('Error editing message:', error);
      throw error;
    }
  }

  static async searchMessages(query: string, channelId?: string): Promise<Message[]> {
    try {
      // For now, return mock search results - replace with actual API call
      console.log('Searching messages:', { query, channelId });
      
      // Mock search results
      const mockResults: Message[] = [
        {
          id: 'search-result-1',
          channelId: channelId || 'general',
          senderId: 'user-1',
          senderName: 'John Doe',
          content: `This is a message containing "${query}"`,
          type: 'text',
          timestamp: new Date().toISOString(),
          reactions: [],
          attachments: [],
          isEdited: false,
          readBy: ['user-1'],
        }
      ];
      
      return mockResults;
    } catch (error) {
      console.error('Error searching messages:', error);
      throw error;
    }
  }
}