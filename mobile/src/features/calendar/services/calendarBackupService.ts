import AsyncStorage from '@react-native-async-storage/async-storage';
import { Paths, File } from 'expo-file-system';
// import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { CalendarEvent } from '../types/calendar';
import { CalendarApi } from './calendarApi';

export interface BackupMetadata {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  familyId: string;
  eventCount: number;
  size: number;
  version: string;
  checksum: string;
}

export interface BackupData {
  metadata: BackupMetadata;
  events: CalendarEvent[];
  settings?: any;
  customCategories?: string[];
}

export interface RestoreOptions {
  replaceExisting?: boolean;
  skipDuplicates?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
  categories?: string[];
  preserveIds?: boolean;
}

export interface BackupValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  metadata?: BackupMetadata;
}

export class CalendarBackupService {
  private static readonly BACKUP_VERSION = '1.0.0';
  private static readonly STORAGE_KEY = 'calendar_backups';
  private static readonly MAX_LOCAL_BACKUPS = 10;

  // Local Backup Management
  static async createLocalBackup(
    familyId: string,
    events: CalendarEvent[],
    name?: string,
    description?: string
  ): Promise<{ success: boolean; backupId?: string; error?: string }> {
    try {
      const backupId = this.generateBackupId();
      const backupName = name || `Backup ${new Date().toLocaleDateString()}`;
      
      const metadata: BackupMetadata = {
        id: backupId,
        name: backupName,
        description,
        createdAt: new Date(),
        familyId,
        eventCount: events.length,
        size: 0, // Will be calculated
        version: this.BACKUP_VERSION,
        checksum: '',
      };

      const backupData: BackupData = {
        metadata,
        events,
        settings: await this.getCalendarSettings(familyId),
        customCategories: await this.getCustomCategories(familyId),
      };

      // Calculate size and checksum
      const serializedData = JSON.stringify(backupData);
      metadata.size = new Blob([serializedData]).size;
      metadata.checksum = await this.calculateChecksum(serializedData);
      
      // Update metadata in backup data
      backupData.metadata = metadata;

      // Store locally
      await this.storeLocalBackup(backupId, backupData);
      
      // Clean up old backups if needed
      await this.cleanupOldBackups();

      return { success: true, backupId };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async getLocalBackups(familyId?: string): Promise<BackupMetadata[]> {
    try {
      const backupsJson = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (!backupsJson) return [];

      const backups: BackupMetadata[] = JSON.parse(backupsJson);
      
      if (familyId) {
        return backups.filter(backup => backup.familyId === familyId);
      }
      
      return backups;
    } catch (error) {
      console.error('Failed to get local backups:', error);
      return [];
    }
  }

  static async restoreFromLocalBackup(
    backupId: string,
    options: RestoreOptions = {}
  ): Promise<{ success: boolean; eventsRestored?: number; error?: string }> {
    try {
      const backupData = await this.getLocalBackupData(backupId);
      if (!backupData) {
        return { success: false, error: 'Backup not found' };
      }

      // Validate backup
      const validation = await this.validateBackup(backupData);
      if (!validation.isValid) {
        return { success: false, error: `Invalid backup: ${validation.errors.join(', ')}` };
      }

      // Filter events based on options
      let eventsToRestore = backupData.events;
      
      if (options.dateRange) {
        eventsToRestore = eventsToRestore.filter(event => {
          const eventDate = new Date(event.startDate);
          return eventDate >= options.dateRange!.start && eventDate <= options.dateRange!.end;
        });
      }

      if (options.categories && options.categories.length > 0) {
        eventsToRestore = eventsToRestore.filter(event => 
          options.categories!.includes(event.category)
        );
      }

      // Restore events
      let restoredCount = 0;
      const errors: string[] = [];

      for (const event of eventsToRestore) {
        try {
          // Check for duplicates if enabled
          if (options.skipDuplicates) {
            const isDuplicate = await this.checkForDuplicate(event);
            if (isDuplicate) continue;
          }

          // Create event (remove ID if not preserving)
          const eventToCreate = options.preserveIds ? event : { ...event, id: undefined };
          await CalendarApi.createEvent(eventToCreate as Omit<CalendarEvent, 'id'>);
          restoredCount++;
        } catch (error) {
          errors.push(`Failed to restore "${event.title}": ${
            error instanceof Error ? error.message : 'Unknown error'
          }`);
        }
      }

      return { success: restoredCount > 0, eventsRestored: restoredCount };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async deleteLocalBackup(backupId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const backups = await this.getLocalBackups();
      const updatedBackups = backups.filter(backup => backup.id !== backupId);
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedBackups));
      
      // Also remove the backup data
      await AsyncStorage.removeItem(`backup_data_${backupId}`);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // File Export/Import
  static async exportBackupToFile(
    backupId: string
  ): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      const backupData = await this.getLocalBackupData(backupId);
      if (!backupData) {
        return { success: false, error: 'Backup not found' };
      }

      const fileName = `calendar_backup_${backupData.metadata.name.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;

      const documentDirectory = Paths.document.uri + '/';
      if (!documentDirectory) {
        return { success: false, error: 'Document directory not available' };
      }

      const file = new File(documentDirectory + fileName);
      file.create();
      file.write(JSON.stringify(backupData, null, 2));

      // Share the file (would use expo-sharing in production)
      // if (await Sharing.isAvailableAsync()) {
      //   await Sharing.shareAsync(file.uri, {
      //     mimeType: 'application/json',
      //     dialogTitle: 'Export Calendar Backup',
      //   });
      // }

      return { success: true, filePath: file.uri };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  static async importBackupFromFile(): Promise<{
    success: boolean;
    backupId?: string;
    metadata?: BackupMetadata;
    error?: string;
  }> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return { success: false, error: 'Import cancelled' };
      }

      const file = new File(result.assets[0].uri);
      const fileContent = await file.text();
      const backupData: BackupData = JSON.parse(fileContent);

      // Validate backup
      const validation = await this.validateBackup(backupData);
      if (!validation.isValid) {
        return { success: false, error: `Invalid backup file: ${validation.errors.join(', ')}` };
      }

      // Generate new ID for imported backup
      const newBackupId = this.generateBackupId();
      backupData.metadata.id = newBackupId;

      // Store the imported backup
      await this.storeLocalBackup(newBackupId, backupData);

      return { 
        success: true, 
        backupId: newBackupId,
        metadata: backupData.metadata,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import backup file',
      };
    }
  }

  // Cloud Backup Integration
  static async syncWithCloud(
    familyId: string
  ): Promise<{ success: boolean; uploaded: number; downloaded: number; error?: string }> {
    try {
      // This would integrate with cloud storage services
      // For now, we'll use the existing API
      const result = await CalendarApi.backupCalendar(familyId);
      
      if (result.success) {
        return { success: true, uploaded: 1, downloaded: 0 };
      } else {
        return { success: false, uploaded: 0, downloaded: 0, error: 'Cloud sync failed' };
      }
    } catch (error) {
      return {
        success: false,
        uploaded: 0,
        downloaded: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Backup Validation
  static async validateBackup(backupData: BackupData): Promise<BackupValidationResult> {
    const result: BackupValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metadata: backupData.metadata,
    };

    try {
      // Check metadata
      if (!backupData.metadata) {
        result.errors.push('Missing backup metadata');
        result.isValid = false;
      }

      if (!backupData.events || !Array.isArray(backupData.events)) {
        result.errors.push('Missing or invalid events data');
        result.isValid = false;
      }

      // Check version compatibility
      if (backupData.metadata?.version !== this.BACKUP_VERSION) {
        result.warnings.push(`Backup version ${backupData.metadata?.version} may not be fully compatible with current version ${this.BACKUP_VERSION}`);
      }

      // Validate checksum if present
      if (backupData.metadata?.checksum) {
        const calculatedChecksum = await this.calculateChecksum(JSON.stringify({
          ...backupData,
          metadata: { ...backupData.metadata, checksum: '' }
        }));
        
        if (calculatedChecksum !== backupData.metadata.checksum) {
          result.errors.push('Backup checksum validation failed - data may be corrupted');
          result.isValid = false;
        }
      }

      // Validate events structure
      if (backupData.events) {
        for (let i = 0; i < backupData.events.length; i++) {
          const event = backupData.events[i];
          if (!event.title || !event.startDate || !event.endDate) {
            result.warnings.push(`Event at index ${i} is missing required fields`);
          }
        }
      }

      return result;
    } catch (error) {
      result.isValid = false;
      result.errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return result;
    }
  }

  // Private helper methods
  private static async storeLocalBackup(backupId: string, backupData: BackupData): Promise<void> {
    // Store backup metadata in the list
    const backups = await this.getLocalBackups();
    backups.push(backupData.metadata);
    await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(backups));

    // Store backup data separately
    await AsyncStorage.setItem(`backup_data_${backupId}`, JSON.stringify(backupData));
  }

  private static async getLocalBackupData(backupId: string): Promise<BackupData | null> {
    try {
      const dataJson = await AsyncStorage.getItem(`backup_data_${backupId}`);
      return dataJson ? JSON.parse(dataJson) : null;
    } catch (error) {
      console.error('Failed to get backup data:', error);
      return null;
    }
  }

  private static async cleanupOldBackups(): Promise<void> {
    try {
      const backups = await this.getLocalBackups();
      
      if (backups.length > this.MAX_LOCAL_BACKUPS) {
        // Sort by creation date and remove oldest
        backups.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        
        const backupsToRemove = backups.slice(0, backups.length - this.MAX_LOCAL_BACKUPS);
        
        for (const backup of backupsToRemove) {
          await this.deleteLocalBackup(backup.id);
        }
      }
    } catch (error) {
      console.error('Failed to cleanup old backups:', error);
    }
  }

  private static async checkForDuplicate(event: CalendarEvent): Promise<boolean> {
    try {
      const existingEvents = await CalendarApi.getEvents(event.familyId);
      return existingEvents.some(existing => 
        existing.title === event.title &&
        existing.startDate === event.startDate &&
        existing.endDate === event.endDate
      );
    } catch (error) {
      return false;
    }
  }

  private static async getCalendarSettings(familyId: string): Promise<any> {
    // Would retrieve calendar settings for the family
    return {};
  }

  private static async getCustomCategories(familyId: string): Promise<string[]> {
    // Would retrieve custom categories for the family
    return [];
  }

  private static async calculateChecksum(data: string): Promise<string> {
    // Simple checksum calculation - in production, use a proper hash function
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  private static generateBackupId(): string {
    return `backup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}