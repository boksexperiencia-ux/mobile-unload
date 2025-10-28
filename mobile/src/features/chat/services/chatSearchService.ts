import { Message, ChatChannel, MessageSearchResult } from '../types/chat';
import { ChatApi } from './chatApi';

export interface SearchFilters {
  channelId?: string;
  senderId?: string;
  messageType?: 'text' | 'image' | 'file' | 'system';
  dateRange?: {
    start: Date;
    end: Date;
  };
  hasAttachments?: boolean;
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'date';
  sortOrder?: 'asc' | 'desc';
}

export class ChatSearchService {
  private static searchHistory: string[] = [];
  private static maxHistoryItems = 10;

  static async searchMessages(
    query: string,
    filters: SearchFilters = {},
    options: SearchOptions = {}
  ): Promise<MessageSearchResult[]> {
    try {
      // Add to search history
      this.addToSearchHistory(query);

      // Perform API search
      const messages = await ChatApi.searchMessages(query, filters.channelId);

      // Apply local filters if needed
      let filteredMessages = messages;

      if (filters.senderId) {
        filteredMessages = filteredMessages.filter((msg: Message) => msg.senderId === filters.senderId);
      }

      if (filters.messageType) {
        filteredMessages = filteredMessages.filter((msg: Message) => msg.type === filters.messageType);
      }

      if (filters.dateRange && filters.dateRange.start && filters.dateRange.end) {
        filteredMessages = filteredMessages.filter((msg: Message) => {
          const msgDate = new Date(msg.timestamp);
          return msgDate >= filters.dateRange!.start && msgDate <= filters.dateRange!.end;
        });
      }

      if (filters.hasAttachments !== undefined) {
        filteredMessages = filteredMessages.filter((msg: Message) =>
          filters.hasAttachments ? msg.attachments.length > 0 : msg.attachments.length === 0
        );
      }

      // Sort results
      if (options.sortBy === 'date') {
        filteredMessages.sort((a: Message, b: Message) => {
          const dateA = new Date(a.timestamp).getTime();
          const dateB = new Date(b.timestamp).getTime();
          return options.sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });
      }

      // Apply pagination
      const limit = options.limit || 50;
      const offset = options.offset || 0;
      const paginatedMessages = filteredMessages.slice(offset, offset + limit);

      // Convert to search results with highlighting
      return paginatedMessages.map((message: Message) => ({
        message,
        channel: { id: message.channelId } as ChatChannel, // Would need to fetch channel info
        highlightedContent: this.highlightSearchTerms(message.content, query),
      }));
    } catch (error) {
      console.error('Search failed:', error);
      throw error;
    }
  }

  static async searchInChannel(
    channelId: string,
    query: string,
    options: SearchOptions = {}
  ): Promise<MessageSearchResult[]> {
    return this.searchMessages(query, { channelId }, options);
  }

  static async searchByUser(
    senderId: string,
    query: string,
    options: SearchOptions = {}
  ): Promise<MessageSearchResult[]> {
    return this.searchMessages(query, { senderId }, options);
  }

  static async searchByDateRange(
    start: Date,
    end: Date,
    query: string,
    options: SearchOptions = {}
  ): Promise<MessageSearchResult[]> {
    return this.searchMessages(query, { dateRange: { start, end } }, options);
  }

  static async searchAttachments(
    query: string,
    options: SearchOptions = {}
  ): Promise<MessageSearchResult[]> {
    return this.searchMessages(query, { hasAttachments: true }, options);
  }

  private static highlightSearchTerms(content: string, query: string): string {
    if (!query.trim()) return content;

    const terms = query.toLowerCase().split(/\s+/).filter(term => term.length > 0);
    let highlightedContent = content;

    terms.forEach(term => {
      const regex = new RegExp(`(${this.escapeRegExp(term)})`, 'gi');
      highlightedContent = highlightedContent.replace(regex, '<mark>$1</mark>');
    });

    return highlightedContent;
  }

  private static escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private static addToSearchHistory(query: string): void {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    // Remove if already exists
    const existingIndex = this.searchHistory.indexOf(trimmedQuery);
    if (existingIndex > -1) {
      this.searchHistory.splice(existingIndex, 1);
    }

    // Add to beginning
    this.searchHistory.unshift(trimmedQuery);

    // Limit history size
    if (this.searchHistory.length > this.maxHistoryItems) {
      this.searchHistory = this.searchHistory.slice(0, this.maxHistoryItems);
    }
  }

  static getSearchHistory(): string[] {
    return [...this.searchHistory];
  }

  static clearSearchHistory(): void {
    this.searchHistory = [];
  }

  static removeFromSearchHistory(query: string): void {
    const index = this.searchHistory.indexOf(query);
    if (index > -1) {
      this.searchHistory.splice(index, 1);
    }
  }

  // Suggestions based on search history and common patterns
  static getSearchSuggestions(partialQuery: string): string[] {
    const suggestions: string[] = [];
    const lowerQuery = partialQuery.toLowerCase();

    // Add matching history items
    const historyMatches = this.searchHistory.filter(item =>
      item.toLowerCase().includes(lowerQuery)
    );
    suggestions.push(...historyMatches);

    // Add common search patterns
    const commonPatterns = [
      'from:',
      'in:',
      'has:image',
      'has:file',
      'before:',
      'after:',
      'during:',
    ];

    const patternMatches = commonPatterns.filter(pattern =>
      pattern.includes(lowerQuery) && !suggestions.includes(pattern)
    );
    suggestions.push(...patternMatches);

    return suggestions.slice(0, 5); // Limit to 5 suggestions
  }

  // Parse advanced search queries
  static parseSearchQuery(query: string): {
    terms: string[];
    filters: SearchFilters;
  } {
    const filters: SearchFilters = {};
    const terms: string[] = [];

    const tokens = query.split(/\s+/);

    for (const token of tokens) {
      if (token.startsWith('from:')) {
        // Would need to resolve username to user ID
        const username = token.substring(5);
        // filters.senderId = resolveUsernameToId(username);
      } else if (token.startsWith('in:')) {
        // Would need to resolve channel name to channel ID
        const channelName = token.substring(3);
        // filters.channelId = resolveChannelNameToId(channelName);
      } else if (token === 'has:image') {
        filters.messageType = 'image';
      } else if (token === 'has:file') {
        filters.messageType = 'file';
      } else if (token === 'has:attachments') {
        filters.hasAttachments = true;
      } else if (token.startsWith('before:') || token.startsWith('after:')) {
        // Parse date filters
        const dateStr = token.substring(token.indexOf(':') + 1);
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          if (token.startsWith('before:')) {
            if (filters.dateRange?.start) {
              filters.dateRange = { start: filters.dateRange.start, end: date };
            } else {
              filters.dateRange = { start: new Date(0), end: date };
            }
          } else {
            if (filters.dateRange?.end) {
              filters.dateRange = { start: date, end: filters.dateRange.end };
            } else {
              filters.dateRange = { start: date, end: new Date() };
            }
          }
        }
      } else {
        // Regular search term
        terms.push(token);
      }
    }

    return { terms, filters };
  }
}