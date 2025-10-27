import AsyncStorage from '@react-native-async-storage/async-storage';
import { encryptionService, encryptionUtils, EncryptedData } from './encryption';
import { databaseService } from './database';

// Secure storage keys for different data types
export const SECURE_STORAGE_KEYS = {
  // User authentication and session
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_SESSION: 'user_session',
  BIOMETRIC_SETTINGS: 'biometric_settings',
  
  // Family and user preferences
  FAMILY_SETTINGS: 'family_settings',
  USER_PREFERENCES: 'user_preferences',
  PRIVACY_SETTINGS: 'privacy_settings',
  
  // Sync and backup
  SYNC_CREDENTIALS: 'sync_credentials',
  BACKUP_ENCRYPTION_KEY: 'backup_encryption_key',
  CLOUD_STORAGE_CONFIG: 'cloud_storage_config',
  
  // App security
  APP_PIN: 'app_pin',
  SECURITY_QUESTIONS: 'security_questions',
  DEVICE_ID: 'device_id',
  
  // Financial data
  BUDGET_ENCRYPTION_KEY: 'budget_encryption_key',
  FINANCIAL_SETTINGS: 'financial_settings',
} as const;

export interface SecureStorageOptions {
  encrypt?: boolean;
  requireAuth?: boolean;
  expirationTime?: number; // in milliseconds
}

export interface StoredData<T = any> {
  data: T;
  timestamp: number;
  expiresAt?: number;
  encrypted: boolean;
}

export class SecureStorageManager {
  private static instance: SecureStorageManager;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): SecureStorageManager {
    if (!SecureStorageManager.instance) {
      SecureStorageManager.instance = new SecureStorageManager();
    }
    return SecureStorageManager.instance;
  }

  /**
   * Initialize secure storage manager
   */
  public async initialize(): Promise<void> {
    try {
      await encryptionService.initialize();
      this.isInitialized = true;
      console.log('Secure storage manager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize secure storage manager:', error);
      throw error;
    }
  }

  /**
   * Store data securely with optional encryption and expiration
   */
  public async store<T>(
    key: string,
    data: T,
    options: SecureStorageOptions = {}
  ): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const {
        encrypt = true,
        expirationTime,
      } = options;

      const storedData: StoredData<T> = {
        data,
        timestamp: Date.now(),
        encrypted: encrypt,
      };

      if (expirationTime) {
        storedData.expiresAt = Date.now() + expirationTime;
      }

      if (encrypt) {
        // Use Expo SecureStore for sensitive data
        await encryptionService.storeJSONSecurely(key, storedData);
      } else {
        // Use AsyncStorage for non-sensitive data
        await AsyncStorage.setItem(key, JSON.stringify(storedData));
      }
    } catch (error) {
      console.error(`Failed to store data for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Retrieve data from secure storage
   */
  public async retrieve<T>(key: string): Promise<T | null> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      let storedData: StoredData<T> | null = null;

      // Try SecureStore first
      try {
        storedData = await encryptionService.retrieveJSONSecurely<StoredData<T>>(key);
      } catch (error) {
        console.warn(`Failed to retrieve from SecureStore for key ${key}, trying AsyncStorage`);
      }

      // Fallback to AsyncStorage
      if (!storedData) {
        const asyncData = await AsyncStorage.getItem(key);
        if (asyncData) {
          storedData = JSON.parse(asyncData);
        }
      }

      if (!storedData) {
        return null;
      }

      // Check expiration
      if (storedData.expiresAt && Date.now() > storedData.expiresAt) {
        await this.remove(key);
        return null;
      }

      return storedData.data;
    } catch (error) {
      console.error(`Failed to retrieve data for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove data from secure storage
   */
  public async remove(key: string): Promise<void> {
    try {
      // Try to remove from both storage types
      await Promise.allSettled([
        encryptionService.deleteSecurely(key),
        AsyncStorage.removeItem(key),
      ]);
    } catch (error) {
      console.error(`Failed to remove data for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Check if data exists and is not expired
   */
  public async exists(key: string): Promise<boolean> {
    const data = await this.retrieve(key);
    return data !== null;
  }

  /**
   * Store user authentication data
   */
  public async storeAuthData(authData: {
    token: string;
    refreshToken?: string;
    userId: string;
    expiresAt: number;
  }): Promise<void> {
    const expirationTime = authData.expiresAt - Date.now();
    
    await Promise.all([
      this.store(SECURE_STORAGE_KEYS.AUTH_TOKEN, authData.token, {
        encrypt: true,
        expirationTime,
      }),
      authData.refreshToken && this.store(SECURE_STORAGE_KEYS.REFRESH_TOKEN, authData.refreshToken, {
        encrypt: true,
      }),
      this.store(SECURE_STORAGE_KEYS.USER_SESSION, {
        userId: authData.userId,
        loginTime: Date.now(),
        expiresAt: authData.expiresAt,
      }, {
        encrypt: true,
        expirationTime,
      }),
    ]);
  }

  /**
   * Retrieve user authentication data
   */
  public async getAuthData(): Promise<{
    token: string | null;
    refreshToken: string | null;
    session: any | null;
  }> {
    const [token, refreshToken, session] = await Promise.all([
      this.retrieve<string>(SECURE_STORAGE_KEYS.AUTH_TOKEN),
      this.retrieve<string>(SECURE_STORAGE_KEYS.REFRESH_TOKEN),
      this.retrieve(SECURE_STORAGE_KEYS.USER_SESSION),
    ]);

    return { token, refreshToken, session };
  }

  /**
   * Clear all authentication data
   */
  public async clearAuthData(): Promise<void> {
    await Promise.all([
      this.remove(SECURE_STORAGE_KEYS.AUTH_TOKEN),
      this.remove(SECURE_STORAGE_KEYS.REFRESH_TOKEN),
      this.remove(SECURE_STORAGE_KEYS.USER_SESSION),
    ]);
  }

  /**
   * Store family settings securely
   */
  public async storeFamilySettings(familyId: string, settings: any): Promise<void> {
    const key = `${SECURE_STORAGE_KEYS.FAMILY_SETTINGS}_${familyId}`;
    await this.store(key, settings, { encrypt: true });
  }

  /**
   * Retrieve family settings
   */
  public async getFamilySettings(familyId: string): Promise<any | null> {
    const key = `${SECURE_STORAGE_KEYS.FAMILY_SETTINGS}_${familyId}`;
    return await this.retrieve(key);
  }

  /**
   * Store user preferences securely
   */
  public async storeUserPreferences(userId: string, preferences: any): Promise<void> {
    const key = `${SECURE_STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
    await this.store(key, preferences, { encrypt: true });
  }

  /**
   * Retrieve user preferences
   */
  public async getUserPreferences(userId: string): Promise<any | null> {
    const key = `${SECURE_STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
    return await this.retrieve(key);
  }

  /**
   * Store app PIN securely
   */
  public async storeAppPin(pin: string): Promise<void> {
    // Hash the PIN before storing for additional security
    const hashedPin = await this.hashPin(pin);
    await this.store(SECURE_STORAGE_KEYS.APP_PIN, hashedPin, { encrypt: true });
  }

  /**
   * Verify app PIN
   */
  public async verifyAppPin(pin: string): Promise<boolean> {
    try {
      const storedHashedPin = await this.retrieve<string>(SECURE_STORAGE_KEYS.APP_PIN);
      if (!storedHashedPin) {
        return false;
      }

      const hashedPin = await this.hashPin(pin);
      return hashedPin === storedHashedPin;
    } catch (error) {
      console.error('Failed to verify app PIN:', error);
      return false;
    }
  }

  /**
   * Store biometric settings
   */
  public async storeBiometricSettings(settings: {
    enabled: boolean;
    type: 'fingerprint' | 'face' | 'iris' | null;
    fallbackToPin: boolean;
  }): Promise<void> {
    await this.store(SECURE_STORAGE_KEYS.BIOMETRIC_SETTINGS, settings, { encrypt: true });
  }

  /**
   * Get biometric settings
   */
  public async getBiometricSettings(): Promise<{
    enabled: boolean;
    type: 'fingerprint' | 'face' | 'iris' | null;
    fallbackToPin: boolean;
  } | null> {
    return await this.retrieve(SECURE_STORAGE_KEYS.BIOMETRIC_SETTINGS);
  }

  /**
   * Store sync credentials
   */
  public async storeSyncCredentials(credentials: {
    provider: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt?: number;
  }): Promise<void> {
    await this.store(SECURE_STORAGE_KEYS.SYNC_CREDENTIALS, credentials, { encrypt: true });
  }

  /**
   * Get sync credentials
   */
  public async getSyncCredentials(): Promise<any | null> {
    return await this.retrieve(SECURE_STORAGE_KEYS.SYNC_CREDENTIALS);
  }

  /**
   * Clear all secure data
   */
  public async clearAll(): Promise<void> {
    try {
      // Clear encryption service data
      await encryptionService.clearAllSecureData();
      
      // Clear AsyncStorage data
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => key.startsWith('nestquest_') || Object.values(SECURE_STORAGE_KEYS).includes(key as any));
      await AsyncStorage.multiRemove(appKeys);
      
      console.log('All secure data cleared');
    } catch (error) {
      console.error('Failed to clear all secure data:', error);
      throw error;
    }
  }

  /**
   * Get storage statistics
   */
  public async getStorageStats(): Promise<{
    secureStoreItems: number;
    asyncStorageItems: number;
    totalSize: number;
    encryptionStatus: any;
  }> {
    try {
      const asyncKeys = await AsyncStorage.getAllKeys();
      const appAsyncKeys = asyncKeys.filter(key => key.startsWith('nestquest_'));
      
      let totalSize = 0;
      for (const key of appAsyncKeys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += new Blob([value]).size;
        }
      }

      return {
        secureStoreItems: Object.keys(SECURE_STORAGE_KEYS).length,
        asyncStorageItems: appAsyncKeys.length,
        totalSize,
        encryptionStatus: encryptionService.getStatus(),
      };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      return {
        secureStoreItems: 0,
        asyncStorageItems: 0,
        totalSize: 0,
        encryptionStatus: encryptionService.getStatus(),
      };
    }
  }

  /**
   * Hash PIN using a simple but secure method
   */
  private async hashPin(pin: string): Promise<string> {
    // Use Web Crypto API to hash the PIN
    const encoder = new TextEncoder();
    const data = encoder.encode(pin + 'nestquest_salt'); // Add app-specific salt
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Migrate data from old storage format
   */
  public async migrateFromOldFormat(): Promise<void> {
    try {
      // This method can be used to migrate data from previous versions
      // of the app that might have used different storage formats
      console.log('Checking for data migration needs...');
      
      // Example migration logic would go here
      // For now, just log that migration check is complete
      console.log('Data migration check complete');
    } catch (error) {
      console.error('Failed to migrate data:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const secureStorageManager = SecureStorageManager.getInstance();

// Utility functions for common secure storage operations
export const secureStorageUtils = {
  /**
   * Store temporary data with automatic expiration
   */
  async storeTemporary<T>(key: string, data: T, expirationMinutes: number = 30): Promise<void> {
    const expirationTime = expirationMinutes * 60 * 1000; // Convert to milliseconds
    await secureStorageManager.store(key, data, { 
      encrypt: true, 
      expirationTime 
    });
  },

  /**
   * Store cache data with expiration
   */
  async storeCache<T>(key: string, data: T, expirationHours: number = 24): Promise<void> {
    const expirationTime = expirationHours * 60 * 60 * 1000; // Convert to milliseconds
    await secureStorageManager.store(key, data, { 
      encrypt: false, 
      expirationTime 
    });
  },

  /**
   * Check if user has completed onboarding
   */
  async hasCompletedOnboarding(): Promise<boolean> {
    const completed = await secureStorageManager.retrieve<boolean>('onboarding_completed');
    return completed === true;
  },

  /**
   * Mark onboarding as completed
   */
  async markOnboardingCompleted(): Promise<void> {
    await secureStorageManager.store('onboarding_completed', true, { encrypt: false });
  },

  /**
   * Store app version for migration purposes
   */
  async storeAppVersion(version: string): Promise<void> {
    await secureStorageManager.store('app_version', version, { encrypt: false });
  },

  /**
   * Get stored app version
   */
  async getStoredAppVersion(): Promise<string | null> {
    return await secureStorageManager.retrieve<string>('app_version');
  },
};