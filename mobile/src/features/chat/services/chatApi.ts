import { ChatChannel, Message, SendMessageRequest } from '../types/chat';

export class ChatApi {
  private baseUrl = 'http://localhost:3000/api'; // Configure as needed

  async getChannels(familyId: string): Promise<ChatChannel[]> {
    try {
      // For now, return mock data - replace with actual API call
      return [
        {
          id: 'general',
          name: 'General',
          type: 'family',
          familyId,
          members: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ];
    } catch (error) {
      console.error('Error fetching channels:', error);
      return [];
    }
  }

  async getMessages(channelId: string): Promise<Message[]> {
    try {
      // For now, return mock data - replace with actual API call
      return [];
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  async sendMessage(request: SendMessageRequest): Promise<Message> {
    try {
      // For now, return mock message - replace with actual API call
      const message: Message = {
        id: Date.now().toString(),
        channelId: request.channelId,
        senderId: request.senderId,
        content: request.content,
        type: request.type || 'text',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return message;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async deleteMessage(messageId: string): Promise<void> {
    try {
      // Implement actual API call
      console.log('Deleting message:', messageId);
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  async editMessage(messageId: string, content: string): Promise<Message> {
    try {
      // For now, return mock message - replace with actual API call
      const message: Message = {
        id: messageId,
        channelId: 'general',
        senderId: 'current-user',
        content,
        type: 'text',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return message;
    } catch (error) {
      console.error('Error editing message:', error);
      throw error;
    }
  }
}