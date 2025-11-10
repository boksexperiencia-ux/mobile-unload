/**
 * Sync Feature Types
 * Types for synchronization, offline data, and integrations
 */

// Sync status
export interface SyncStatus {
  lastSync: string | null;
  status: 'synced' | 'syncing' | 'error' | 'offline';
  pendingChanges: number;
  isOnline: boolean;
  isSyncing: boolean;
  syncProgress: number; // 0-100
  failedSyncs: number;
  nextSyncAttempt: string | null;
}

// External integrations
export interface Integration {
  id: string;
  type: 'google_calendar' | 'apple_health' | 'google_fit' | 'icloud';
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  lastSync?: string;
  accountName?: string;
  accountEmail?: string;
  syncEnabled: boolean;
  settings?: IntegrationSettings;
}

export interface IntegrationSettings {
  syncFrequency?: 'manual' | 'hourly' | 'daily' | 'realtime';
  dataTypes?: string[]; // e.g., ['events', 'reminders'] for calendar
  autoSync?: boolean;
}

// Backup and export
export interface BackupData {
  version: string;
  timestamp: string;
  data: Record<string, any>;
  checksum?: string;
}

export interface ExportOptions {
  format: 'json' | 'csv' | 'xlsx';
  dataTypes: string[]; // Which data to export
  dateRange?: {
    start: string;
    end: string;
  };
  includeMedia?: boolean;
}

// Sync conflicts
export interface SyncConflict {
  id: string;
  type: 'mission' | 'transaction' | 'event' | 'family_member' | 'other';
  entityId: string;
  localData: any;
  remoteData: any;
  timestamp: string;
  resolution?: 'local' | 'remote' | 'merge';
}

// Sync history
export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  type: 'manual' | 'automatic' | 'conflict_resolution';
  status: 'success' | 'failed' | 'partial';
  itemsProcessed: number;
  errors?: string[];
}

// Sync settings
export interface SyncSettings {
  autoSync: boolean;
  syncInterval: number; // minutes
  conflictResolution: 'ask_user' | 'prefer_local' | 'prefer_remote' | 'last_modified';
  syncOnlyOnWifi: boolean;
  maxRetries: number;
}

// OAuth callback data
export interface OAuthCallbackData {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
}

// Google Calendar specific
export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  recurrence?: string[];
}

// Import/Export status
export interface ImportExportStatus {
  isImporting: boolean;
  isExporting: boolean;
  progress: number;
  error: string | null;
  lastImport?: string;
  lastExport?: string;
}
