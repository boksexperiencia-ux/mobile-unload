import { DocumentsApi } from './documentsApi';
import {
  FamilyDocument,
  FamilyMemory,
  FamilyMilestone,
  CreateDocumentRequest,
  CreateMemoryRequest,
  CreateMilestoneRequest,
  DocumentFilters,
  MemoryFilters,
  DocumentSearchResult,
  MemorySearchResult,
  DocumentStats,
  MemoryStats,
  DocumentCategory,
  MemoryReaction,
} from '../types/documents';

export class DocumentsService {
  // Document Management
  static async getFamilyDocuments(familyId: string, filters?: DocumentFilters): Promise<FamilyDocument[]> {
    try {
      return await DocumentsApi.getDocuments(familyId, filters);
    } catch (error) {
      console.error('Error fetching family documents:', error);
      throw new Error('Failed to fetch family documents');
    }
  }

  static async getDocument(id: string): Promise<FamilyDocument> {
    try {
      return await DocumentsApi.getDocument(id);
    } catch (error) {
      console.error('Error fetching document:', error);
      throw new Error('Failed to fetch document');
    }
  }

  static async createDocument(document: CreateDocumentRequest): Promise<FamilyDocument> {
    try {
      return await DocumentsApi.createDocument(document);
    } catch (error) {
      console.error('Error creating document:', error);
      throw new Error('Failed to create document');
    }
  }

  static async updateDocument(id: string, updates: Partial<FamilyDocument>): Promise<FamilyDocument> {
    try {
      return await DocumentsApi.updateDocument(id, updates);
    } catch (error) {
      console.error('Error updating document:', error);
      throw new Error('Failed to update document');
    }
  }

  static async deleteDocument(id: string): Promise<void> {
    try {
      await DocumentsApi.deleteDocument(id);
    } catch (error) {
      console.error('Error deleting document:', error);
      throw new Error('Failed to delete document');
    }
  }

  static async shareDocument(id: string, memberIds: string[]): Promise<FamilyDocument> {
    try {
      return await DocumentsApi.shareDocument(id, memberIds);
    } catch (error) {
      console.error('Error sharing document:', error);
      throw new Error('Failed to share document');
    }
  }

  static async downloadDocument(id: string): Promise<Blob> {
    try {
      return await DocumentsApi.downloadDocument(id);
    } catch (error) {
      console.error('Error downloading document:', error);
      throw new Error('Failed to download document');
    }
  }

  static async searchDocuments(familyId: string, query: string, filters?: DocumentFilters): Promise<DocumentSearchResult[]> {
    try {
      return await DocumentsApi.searchDocuments(familyId, query, filters);
    } catch (error) {
      console.error('Error searching documents:', error);
      throw new Error('Failed to search documents');
    }
  }

  // Memory Management
  static async getFamilyMemories(familyId: string, filters?: MemoryFilters): Promise<FamilyMemory[]> {
    try {
      return await DocumentsApi.getMemories(familyId, filters);
    } catch (error) {
      console.error('Error fetching family memories:', error);
      throw new Error('Failed to fetch family memories');
    }
  }

  static async getMemory(id: string): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.getMemory(id);
    } catch (error) {
      console.error('Error fetching memory:', error);
      throw new Error('Failed to fetch memory');
    }
  }

  static async createMemory(memory: CreateMemoryRequest): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.createMemory(memory);
    } catch (error) {
      console.error('Error creating memory:', error);
      throw new Error('Failed to create memory');
    }
  }

  static async updateMemory(id: string, updates: Partial<FamilyMemory>): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.updateMemory(id, updates);
    } catch (error) {
      console.error('Error updating memory:', error);
      throw new Error('Failed to update memory');
    }
  }

  static async deleteMemory(id: string): Promise<void> {
    try {
      await DocumentsApi.deleteMemory(id);
    } catch (error) {
      console.error('Error deleting memory:', error);
      throw new Error('Failed to delete memory');
    }
  }

  static async addMemoryReaction(memoryId: string, type: MemoryReaction['type']): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.addMemoryReaction(memoryId, type);
    } catch (error) {
      console.error('Error adding memory reaction:', error);
      throw new Error('Failed to add memory reaction');
    }
  }

  static async removeMemoryReaction(memoryId: string, reactionId: string): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.removeMemoryReaction(memoryId, reactionId);
    } catch (error) {
      console.error('Error removing memory reaction:', error);
      throw new Error('Failed to remove memory reaction');
    }
  }

  static async addMemoryComment(memoryId: string, text: string, parentId?: string): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.addMemoryComment(memoryId, text, parentId);
    } catch (error) {
      console.error('Error adding memory comment:', error);
      throw new Error('Failed to add memory comment');
    }
  }

  static async updateMemoryComment(memoryId: string, commentId: string, text: string): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.updateMemoryComment(memoryId, commentId, text);
    } catch (error) {
      console.error('Error updating memory comment:', error);
      throw new Error('Failed to update memory comment');
    }
  }

  static async deleteMemoryComment(memoryId: string, commentId: string): Promise<FamilyMemory> {
    try {
      return await DocumentsApi.deleteMemoryComment(memoryId, commentId);
    } catch (error) {
      console.error('Error deleting memory comment:', error);
      throw new Error('Failed to delete memory comment');
    }
  }

  static async searchMemories(familyId: string, query: string, filters?: MemoryFilters): Promise<MemorySearchResult[]> {
    try {
      return await DocumentsApi.searchMemories(familyId, query, filters);
    } catch (error) {
      console.error('Error searching memories:', error);
      throw new Error('Failed to search memories');
    }
  }

  // Milestone Management
  static async getFamilyMilestones(familyId: string): Promise<FamilyMilestone[]> {
    try {
      return await DocumentsApi.getMilestones(familyId);
    } catch (error) {
      console.error('Error fetching family milestones:', error);
      throw new Error('Failed to fetch family milestones');
    }
  }

  static async getMilestone(id: string): Promise<FamilyMilestone> {
    try {
      return await DocumentsApi.getMilestone(id);
    } catch (error) {
      console.error('Error fetching milestone:', error);
      throw new Error('Failed to fetch milestone');
    }
  }

  static async createMilestone(milestone: CreateMilestoneRequest): Promise<FamilyMilestone> {
    try {
      return await DocumentsApi.createMilestone(milestone);
    } catch (error) {
      console.error('Error creating milestone:', error);
      throw new Error('Failed to create milestone');
    }
  }

  static async updateMilestone(id: string, updates: Partial<FamilyMilestone>): Promise<FamilyMilestone> {
    try {
      return await DocumentsApi.updateMilestone(id, updates);
    } catch (error) {
      console.error('Error updating milestone:', error);
      throw new Error('Failed to update milestone');
    }
  }

  static async deleteMilestone(id: string): Promise<void> {
    try {
      await DocumentsApi.deleteMilestone(id);
    } catch (error) {
      console.error('Error deleting milestone:', error);
      throw new Error('Failed to delete milestone');
    }
  }

  static async getUpcomingMilestones(familyId: string, days: number = 30): Promise<FamilyMilestone[]> {
    try {
      return await DocumentsApi.getUpcomingMilestones(familyId, days);
    } catch (error) {
      console.error('Error fetching upcoming milestones:', error);
      throw new Error('Failed to fetch upcoming milestones');
    }
  }

  // Categories and Organization
  static async getDocumentCategories(): Promise<DocumentCategory[]> {
    try {
      return await DocumentsApi.getDocumentCategories();
    } catch (error) {
      console.error('Error fetching document categories:', error);
      throw new Error('Failed to fetch document categories');
    }
  }

  static async createDocumentCategory(category: Omit<DocumentCategory, 'id'>): Promise<DocumentCategory> {
    try {
      return await DocumentsApi.createDocumentCategory(category);
    } catch (error) {
      console.error('Error creating document category:', error);
      throw new Error('Failed to create document category');
    }
  }

  // Statistics and Analytics
  static async getDocumentStats(familyId: string): Promise<DocumentStats> {
    try {
      return await DocumentsApi.getDocumentStats(familyId);
    } catch (error) {
      console.error('Error fetching document stats:', error);
      throw new Error('Failed to fetch document stats');
    }
  }

  static async getMemoryStats(familyId: string): Promise<MemoryStats> {
    try {
      return await DocumentsApi.getMemoryStats(familyId);
    } catch (error) {
      console.error('Error fetching memory stats:', error);
      throw new Error('Failed to fetch memory stats');
    }
  }

  // Bulk Operations
  static async bulkDeleteDocuments(documentIds: string[]): Promise<void> {
    try {
      await DocumentsApi.bulkDeleteDocuments(documentIds);
    } catch (error) {
      console.error('Error bulk deleting documents:', error);
      throw new Error('Failed to bulk delete documents');
    }
  }

  static async exportDocuments(familyId: string, documentIds?: string[]): Promise<Blob> {
    try {
      return await DocumentsApi.exportDocuments(familyId, documentIds);
    } catch (error) {
      console.error('Error exporting documents:', error);
      throw new Error('Failed to export documents');
    }
  }

  static async exportMemories(familyId: string, memoryIds?: string[]): Promise<Blob> {
    try {
      return await DocumentsApi.exportMemories(familyId, memoryIds);
    } catch (error) {
      console.error('Error exporting memories:', error);
      throw new Error('Failed to export memories');
    }
  }

  // Utility Methods
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static getFileTypeIcon(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'videocam';
    if (mimeType.startsWith('audio/')) return 'musical-notes';
    if (mimeType.includes('pdf')) return 'document-text';
    if (mimeType.includes('word')) return 'document';
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'grid';
    if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'easel';
    if (mimeType.includes('text')) return 'document-text';
    return 'document';
  }

  static isImageFile(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  static isVideoFile(mimeType: string): boolean {
    return mimeType.startsWith('video/');
  }

  static isAudioFile(mimeType: string): boolean {
    return mimeType.startsWith('audio/');
  }

  static canPreview(mimeType: string): boolean {
    return this.isImageFile(mimeType) || 
           this.isVideoFile(mimeType) || 
           mimeType.includes('pdf') ||
           mimeType.includes('text');
  }

  static groupDocumentsByCategory(documents: FamilyDocument[]): { [category: string]: FamilyDocument[] } {
    return documents.reduce((groups, doc) => {
      const category = doc.category.name || 'Other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(doc);
      return groups;
    }, {} as { [category: string]: FamilyDocument[] });
  }

  static groupMemoriesByDate(memories: FamilyMemory[]): { [date: string]: FamilyMemory[] } {
    return memories.reduce((groups, memory) => {
      const date = new Date(memory.date).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(memory);
      return groups;
    }, {} as { [date: string]: FamilyMemory[] });
  }

  static filterDocumentsByAccess(documents: FamilyDocument[], userId: string): FamilyDocument[] {
    return documents.filter(doc => {
      if (doc.accessLevel === 'public' || doc.accessLevel === 'family') return true;
      if (doc.accessLevel === 'private') return doc.uploadedBy === userId;
      if (doc.accessLevel === 'restricted') return doc.sharedWith.includes(userId);
      return false;
    });
  }

  static getExpiringDocuments(documents: FamilyDocument[], days: number = 30): FamilyDocument[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return documents.filter(doc => {
      if (!doc.expirationDate) return false;
      const expirationDate = new Date(doc.expirationDate);
      return expirationDate <= cutoffDate && expirationDate >= new Date();
    });
  }

  static getMemoryReactionSummary(reactions: MemoryReaction[]): { [type: string]: number } {
    return reactions.reduce((summary, reaction) => {
      summary[reaction.type] = (summary[reaction.type] || 0) + 1;
      return summary;
    }, {} as { [type: string]: number });
  }

  static generateMemoryTimeline(memories: FamilyMemory[]): { [year: string]: { [month: string]: FamilyMemory[] } } {
    return memories.reduce((timeline, memory) => {
      const date = new Date(memory.date);
      const year = date.getFullYear().toString();
      const month = date.toLocaleString('default', { month: 'long' });
      
      if (!timeline[year]) timeline[year] = {};
      if (!timeline[year][month]) timeline[year][month] = [];
      
      timeline[year][month].push(memory);
      return timeline;
    }, {} as { [year: string]: { [month: string]: FamilyMemory[] } });
  }
}