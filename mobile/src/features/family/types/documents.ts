export interface FamilyDocument {
  id: string;
  familyId: string;
  title: string;
  description?: string;
  category: DocumentCategory;
  type: DocumentType;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  tags: string[];
  isSecure: boolean;
  accessLevel: AccessLevel;
  sharedWith: string[]; // Family member IDs
  uploadedBy: string;
  uploadedAt: Date;
  updatedAt: Date;
  expirationDate?: Date;
  metadata: DocumentMetadata;
}

export interface DocumentMetadata {
  [key: string]: any;
  // Common metadata fields
  issueDate?: Date;
  expirationDate?: Date;
  issuer?: string;
  documentNumber?: string;
  relatedMembers?: string[];
}

export interface FamilyMemory {
  id: string;
  familyId: string;
  title: string;
  description: string;
  date: Date;
  type: MemoryType;
  mediaFiles: MediaFile[];
  tags: string[];
  location?: Location;
  participants: string[]; // Family member IDs
  isPrivate: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  reactions: MemoryReaction[];
  comments: MemoryComment[];
}

export interface MediaFile {
  id: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  type: 'image' | 'video' | 'audio' | 'document';
  thumbnail?: string;
  duration?: number; // for video/audio files
  dimensions?: { width: number; height: number }; // for images/videos
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  name?: string;
}

export interface MemoryReaction {
  id: string;
  userId: string;
  type: 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';
  createdAt: Date;
}

export interface MemoryComment {
  id: string;
  userId: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
  replies?: MemoryComment[];
}

export interface FamilyMilestone {
  id: string;
  familyId: string;
  title: string;
  description: string;
  date: Date;
  type: MilestoneType;
  category: string;
  relatedMembers: string[];
  mediaFiles: MediaFile[];
  isRecurring: boolean;
  recurringPattern?: RecurringPattern;
  reminderSettings?: ReminderSettings;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringPattern {
  frequency: 'yearly' | 'monthly' | 'weekly' | 'daily';
  interval: number;
  endDate?: Date;
  occurrences?: number;
}

export interface ReminderSettings {
  enabled: boolean;
  reminderDays: number[]; // Days before the milestone
  notificationTime: string; // HH:MM format
}

export interface DocumentCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  category: string;
  fields: TemplateField[];
  description?: string;
}

export interface TemplateField {
  id: string;
  name: string;
  type: 'text' | 'date' | 'number' | 'select' | 'multiselect' | 'file';
  required: boolean;
  options?: string[];
  validation?: FieldValidation;
}

export interface FieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
}

export type DocumentType = 
  | 'pdf'
  | 'image'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'text'
  | 'other';

export type AccessLevel = 
  | 'private'    // Only creator can access
  | 'family'     // All family members can access
  | 'restricted' // Only specified members can access
  | 'public';    // Anyone with link can access

export type MemoryType = 
  | 'photo'
  | 'video'
  | 'event'
  | 'milestone'
  | 'trip'
  | 'celebration'
  | 'achievement'
  | 'everyday'
  | 'other';

export type MilestoneType = 
  | 'birthday'
  | 'anniversary'
  | 'graduation'
  | 'achievement'
  | 'first_time'
  | 'holiday'
  | 'family_event'
  | 'personal_goal'
  | 'other';

export interface CreateDocumentRequest {
  familyId: string;
  title: string;
  description?: string;
  category: string;
  tags: string[];
  isSecure: boolean;
  accessLevel: AccessLevel;
  sharedWith: string[];
  file: File | string; // File object or base64 string
  metadata?: DocumentMetadata;
  expirationDate?: Date;
}

export interface CreateMemoryRequest {
  familyId: string;
  title: string;
  description: string;
  date: Date;
  type: MemoryType;
  mediaFiles: Omit<MediaFile, 'id'>[];
  tags: string[];
  location?: Location;
  participants: string[];
  isPrivate: boolean;
}

export interface CreateMilestoneRequest {
  familyId: string;
  title: string;
  description: string;
  date: Date;
  type: MilestoneType;
  category: string;
  relatedMembers: string[];
  mediaFiles: Omit<MediaFile, 'id'>[];
  isRecurring: boolean;
  recurringPattern?: RecurringPattern;
  reminderSettings?: ReminderSettings;
}

export interface DocumentFilters {
  category?: string[];
  type?: DocumentType[];
  accessLevel?: AccessLevel[];
  tags?: string[];
  uploadedBy?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  isSecure?: boolean;
  hasExpiration?: boolean;
}

export interface MemoryFilters {
  type?: MemoryType[];
  tags?: string[];
  participants?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  isPrivate?: boolean;
  hasLocation?: boolean;
  hasMedia?: boolean;
}

export interface DocumentSearchResult {
  document: FamilyDocument;
  relevanceScore: number;
  matchedFields: string[];
  highlights: { [field: string]: string };
}

export interface MemorySearchResult {
  memory: FamilyMemory;
  relevanceScore: number;
  matchedFields: string[];
  highlights: { [field: string]: string };
}

export interface DocumentStats {
  totalDocuments: number;
  totalSize: number;
  documentsByCategory: { [category: string]: number };
  documentsByType: { [type: string]: number };
  recentUploads: number;
  expiringDocuments: number;
  secureDocuments: number;
}

export interface MemoryStats {
  totalMemories: number;
  totalMediaFiles: number;
  memoriesByType: { [type: string]: number };
  memoriesByMonth: { [month: string]: number };
  topTags: { tag: string; count: number }[];
  mostActiveMembers: { memberId: string; count: number }[];
}