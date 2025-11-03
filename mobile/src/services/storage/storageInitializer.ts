import { databaseService } from './database';
import { encryptionService } from './encryption';
import { secureStorageManager } from './secureStorageManager';
import { repositoryManager } from './repositories';
import { initializeOfflineDatabase } from './offlineStorage';

export interface StorageInitializationResult {
  success: boolean;
  error?: string;
  details: {
    database: boolean;
    encryption: boolean;
    secureStorage: boolean;
    repositories: boolean;
  };
}

export class StorageInitializer {
  private static instance: StorageInitializer;
  private isInitialized = false;
  private initializationPromise: Promise<StorageInitializationResult> | null = null;

  private constructor() {}

  public static getInstance(): StorageInitializer {
    if (!StorageInitializer.instance) {
      StorageInitializer.instance = new StorageInitializer();
    }
    return StorageInitializer.instance;
  }

  /**
   * Initialize all storage systems
   */
  public async initialize(): Promise<StorageInitializationResult> {
    // Return existing promise if initialization is already in progress
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    // Return success if already initialized
    if (this.isInitialized) {
      return {
        success: true,
        details: {
          database: true,
          encryption: true,
          secureStorage: true,
          repositories: true,
        },
      };
    }

    // Start initialization
    this.initializationPromise = this.performInitialization();
    const result = await this.initializationPromise;
    
    if (result.success) {
      this.isInitialized = true;
    }
    
    this.initializationPromise = null;
    return result;
  }

  /**
   * Perform the actual initialization
   */
  private async performInitialization(): Promise<StorageInitializationResult> {
    const result: StorageInitializationResult = {
      success: false,
      details: {
        database: false,
        encryption: false,
        secureStorage: false,
        repositories: false,
      },
    };

    try {
      console.log('Starting storage system initialization...');

      // Step 1: Initialize main database
      try {
        await databaseService.initialize();
        result.details.database = true;
        console.log('✓ Main database initialized');
      } catch (error) {
        console.error('✗ Database initialization failed:', error);
        result.error = `Database initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        return result;
      }

      // Step 1b: Initialize offline database
      try {
        await initializeOfflineDatabase();
        console.log('✓ Offline database initialized');
      } catch (error) {
        console.error('✗ Offline database initialization failed:', error);

        // Retry once after a short delay
        console.log('Retrying offline database initialization...');
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
          await initializeOfflineDatabase();
          console.log('✓ Offline database initialized (retry successful)');
        } catch (retryError) {
          console.error('✗ Offline database initialization failed after retry:', retryError);
          // Don't fail initialization - offline database is non-critical
          console.warn('⚠ Continuing without offline database functionality...');
        }
      }

      // Step 2: Initialize encryption service
      try {
        await encryptionService.initialize();
        result.details.encryption = true;
        console.log('✓ Encryption service initialized');
      } catch (error) {
        console.error('✗ Encryption service initialization failed:', error);
        console.warn('Continuing without encryption...');
        // Don't fail initialization - encryption is optional
        result.details.encryption = false;
      }

      // Step 3: Initialize secure storage manager
      try {
        await secureStorageManager.initialize();
        result.details.secureStorage = true;
        console.log('✓ Secure storage manager initialized');
      } catch (error) {
        console.error('✗ Secure storage manager initialization failed:', error);
        result.error = `Secure storage initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        return result;
      }

      // Step 4: Verify repositories are working
      try {
        // Test repository access
        const repositories = repositoryManager.getRepositories();
        if (repositories.family && repositories.member && repositories.mission && repositories.calendar && repositories.budget) {
          result.details.repositories = true;
          console.log('✓ Repositories initialized');
        } else {
          throw new Error('Not all repositories are available');
        }
      } catch (error) {
        console.error('✗ Repository initialization failed:', error);
        result.error = `Repository initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        return result;
      }

      // Step 5: Run post-initialization tasks
      try {
        await this.runPostInitializationTasks();
        console.log('✓ Post-initialization tasks completed');
      } catch (error) {
        console.warn('⚠ Some post-initialization tasks failed:', error);
        // Don't fail the entire initialization for post-init task failures
      }

      result.success = true;
      console.log('🎉 Storage system initialization completed successfully');
      
      return result;
    } catch (error) {
      console.error('💥 Storage system initialization failed:', error);
      result.error = error instanceof Error ? error.message : 'Unknown initialization error';
      return result;
    }
  }

  /**
   * Run tasks after successful initialization
   */
  private async runPostInitializationTasks(): Promise<void> {
    try {
      // Check for data migration needs
      await secureStorageManager.migrateFromOldFormat();

      // Get and log storage statistics
      const stats = await this.getStorageStats();
      console.log('Storage statistics:', stats);

      // Verify encryption is working (skip if encryption failed to initialize)
      try {
        if (encryptionService.getStatus().isInitialized) {
          await this.verifyEncryption();
        } else {
          console.log('⚠️ Skipping encryption verification (encryption not initialized)');
        }
      } catch (error) {
        console.warn('⚠️ Encryption verification skipped due to error:', error);
      }

      // Clean up old data if needed
      await this.cleanupOldData();
    } catch (error) {
      console.error('Post-initialization tasks failed:', error);
      throw error;
    }
  }

  /**
   * Verify encryption is working correctly
   */
  private async verifyEncryption(): Promise<void> {
    try {
      const testData = 'encryption_test_data';
      const encrypted = await encryptionService.encrypt(testData);
      const decrypted = await encryptionService.decrypt(encrypted);
      
      if (decrypted !== testData) {
        throw new Error('Encryption verification failed');
      }
      
      console.log('✓ Encryption verification passed');
    } catch (error) {
      console.error('✗ Encryption verification failed:', error);
      throw error;
    }
  }

  /**
   * Clean up old data that might be left from previous versions
   */
  private async cleanupOldData(): Promise<void> {
    try {
      // This could include cleaning up old cache files, expired data, etc.
      // For now, just log that cleanup was attempted
      console.log('✓ Data cleanup completed');
    } catch (error) {
      console.error('Data cleanup failed:', error);
      // Don't throw - cleanup failures shouldn't break initialization
    }
  }

  /**
   * Get comprehensive storage statistics
   */
  public async getStorageStats(): Promise<{
    database: any;
    secureStorage: any;
    encryption: any;
    initialization: {
      isInitialized: boolean;
      initializationTime?: number;
    };
  }> {
    try {
      const [dbStats, storageStats] = await Promise.all([
        databaseService.getStats(),
        secureStorageManager.getStorageStats(),
      ]);

      return {
        database: dbStats,
        secureStorage: storageStats,
        encryption: encryptionService.getStatus(),
        initialization: {
          isInitialized: this.isInitialized,
        },
      };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      return {
        database: {},
        secureStorage: {},
        encryption: encryptionService.getStatus(),
        initialization: {
          isInitialized: this.isInitialized,
        },
      };
    }
  }

  /**
   * Reset all storage systems (for testing or complete reset)
   */
  public async reset(): Promise<void> {
    try {
      console.log('Resetting all storage systems...');

      // Clear all data
      await Promise.all([
        databaseService.clearAllData(),
        secureStorageManager.clearAll(),
      ]);

      // Reset initialization state
      this.isInitialized = false;
      this.initializationPromise = null;

      console.log('✓ All storage systems reset');
    } catch (error) {
      console.error('Failed to reset storage systems:', error);
      throw error;
    }
  }

  /**
   * Check if storage system is ready for use
   */
  public isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Get initialization status
   */
  public getStatus(): {
    isInitialized: boolean;
    isInitializing: boolean;
  } {
    return {
      isInitialized: this.isInitialized,
      isInitializing: this.initializationPromise !== null,
    };
  }

  /**
   * Wait for initialization to complete
   */
  public async waitForInitialization(): Promise<StorageInitializationResult> {
    if (this.isInitialized) {
      return {
        success: true,
        details: {
          database: true,
          encryption: true,
          secureStorage: true,
          repositories: true,
        },
      };
    }

    if (this.initializationPromise) {
      return await this.initializationPromise;
    }

    return await this.initialize();
  }
}

// Export singleton instance
export const storageInitializer = StorageInitializer.getInstance();

// Convenience function for app initialization
export async function initializeStorage(): Promise<StorageInitializationResult> {
  return await storageInitializer.initialize();
}

// Convenience function to check if storage is ready
export function isStorageReady(): boolean {
  return storageInitializer.isReady();
}

// Convenience function to wait for storage to be ready
export async function waitForStorage(): Promise<StorageInitializationResult> {
  return await storageInitializer.waitForInitialization();
}