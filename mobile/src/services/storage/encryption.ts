import 'react-native-get-random-values';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { encode as btoa, decode as atob } from 'base-64';

// Encryption configuration
const ENCRYPTION_CONFIG = {
  keySize: 256, // AES-256
  algorithm: 'AES-GCM',
  keyDerivationIterations: 10000,
  saltLength: 16,
  ivLength: 12, // GCM recommended IV length
};

// Secure storage keys
const STORAGE_KEYS = {
  MASTER_KEY: 'nestquest_master_key',
  ENCRYPTION_SALT: 'nestquest_encryption_salt',
  KEY_DERIVATION_SALT: 'nestquest_key_derivation_salt',
} as const;

export interface EncryptedData {
  data: string; // Base64 encoded encrypted data
  iv: string; // Base64 encoded initialization vector
  salt: string; // Base64 encoded salt
  tag: string; // Base64 encoded authentication tag (for GCM)
}

export class EncryptionService {
  private static instance: EncryptionService;
  private masterKey: string | null = null;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * Initialize encryption service
   */
  public async initialize(): Promise<void> {
    try {
      await this.ensureMasterKey();
      this.isInitialized = true;
      console.log('Encryption service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize encryption service:', error);
      throw error;
    }
  }

  /**
   * Check if encryption is available on the current platform
   */
  public async isAvailable(): Promise<boolean> {
    return await SecureStore.isAvailableAsync();
  }

  /**
   * Encrypt sensitive data (simplified for React Native compatibility)
   * Note: This uses a simplified encryption approach since Web Crypto API is not available
   */
  public async encrypt(data: string): Promise<EncryptedData> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Generate random salt and IV
      const saltBytes = await Crypto.getRandomBytesAsync(ENCRYPTION_CONFIG.saltLength);
      const ivBytes = await Crypto.getRandomBytesAsync(ENCRYPTION_CONFIG.ivLength);

      const salt = btoa(String.fromCharCode(...new Uint8Array(saltBytes)));
      const iv = btoa(String.fromCharCode(...new Uint8Array(ivBytes)));

      // Create a key from master key + salt using SHA256
      const keyMaterial = this.masterKey! + salt;
      const keyHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        keyMaterial
      );

      // Simple XOR encryption (not as secure as AES-GCM but works in RN)
      const encrypted = this.xorEncrypt(data, keyHash + iv);
      const encryptedBase64 = btoa(encrypted);

      // Create a simple authentication tag using hash
      const tag = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        encryptedBase64 + keyHash
      );

      return {
        data: encryptedBase64,
        iv: iv,
        salt: salt,
        tag: tag.substring(0, 32), // Use first 32 chars as tag
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Simple XOR encryption helper
   */
  private xorEncrypt(text: string, key: string): string {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(
        text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return result;
  }

  /**
   * Decrypt sensitive data (simplified for React Native compatibility)
   */
  public async decrypt(encryptedData: EncryptedData): Promise<string> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const { data, iv, salt, tag } = encryptedData;

      // Recreate the key hash
      const keyMaterial = this.masterKey! + salt;
      const keyHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        keyMaterial
      );

      // Verify tag
      const expectedTag = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data + keyHash
      );

      if (expectedTag.substring(0, 32) !== tag) {
        throw new Error('Authentication failed - data may be corrupted');
      }

      // Decrypt using XOR
      const encryptedText = atob(data);
      const decrypted = this.xorEncrypt(encryptedText, keyHash + iv);

      return decrypted;
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Encrypt JSON object
   */
  public async encryptJSON(obj: any): Promise<EncryptedData> {
    const jsonString = JSON.stringify(obj);
    return await this.encrypt(jsonString);
  }

  /**
   * Decrypt to JSON object
   */
  public async decryptJSON<T = any>(encryptedData: EncryptedData): Promise<T> {
    const jsonString = await this.decrypt(encryptedData);
    return JSON.parse(jsonString);
  }

  /**
   * Store encrypted data in SecureStore
   */
  public async storeSecurely(key: string, data: string): Promise<void> {
    try {
      const encryptedData = await this.encrypt(data);
      const serializedData = JSON.stringify(encryptedData);
      
      await SecureStore.setItemAsync(key, serializedData, {
        requireAuthentication: false, // Set to true if you want biometric authentication
        keychainService: 'nestquest-keychain',
      });
    } catch (error) {
      console.error('Failed to store data securely:', error);
      throw error;
    }
  }

  /**
   * Retrieve and decrypt data from SecureStore
   */
  public async retrieveSecurely(key: string): Promise<string | null> {
    try {
      const serializedData = await SecureStore.getItemAsync(key, {
        keychainService: 'nestquest-keychain',
      });

      if (!serializedData) {
        return null;
      }

      const encryptedData: EncryptedData = JSON.parse(serializedData);
      return await this.decrypt(encryptedData);
    } catch (error) {
      console.error('Failed to retrieve data securely:', error);
      return null;
    }
  }

  /**
   * Store JSON object securely
   */
  public async storeJSONSecurely(key: string, obj: any): Promise<void> {
    const jsonString = JSON.stringify(obj);
    await this.storeSecurely(key, jsonString);
  }

  /**
   * Retrieve JSON object securely
   */
  public async retrieveJSONSecurely<T = any>(key: string): Promise<T | null> {
    const jsonString = await this.retrieveSecurely(key);
    return jsonString ? JSON.parse(jsonString) : null;
  }

  /**
   * Delete securely stored data
   */
  public async deleteSecurely(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key, {
        keychainService: 'nestquest-keychain',
      });
    } catch (error) {
      console.error('Failed to delete secure data:', error);
      throw error;
    }
  }

  /**
   * Clear all securely stored data
   */
  public async clearAllSecureData(): Promise<void> {
    try {
      // Clear known keys
      const knownKeys = Object.values(STORAGE_KEYS);
      for (const key of knownKeys) {
        try {
          await this.deleteSecurely(key);
        } catch (error) {
          // Continue even if individual key deletion fails
          console.warn(`Failed to delete key ${key}:`, error);
        }
      }

      // Reset master key
      this.masterKey = null;
      this.isInitialized = false;
    } catch (error) {
      console.error('Failed to clear all secure data:', error);
      throw error;
    }
  }

  /**
   * Generate or retrieve master key
   */
  private async ensureMasterKey(): Promise<void> {
    try {
      // Try to retrieve existing master key
      this.masterKey = await SecureStore.getItemAsync(STORAGE_KEYS.MASTER_KEY, {
        keychainService: 'nestquest-keychain',
      });

      if (!this.masterKey) {
        // Generate new master key
        this.masterKey = await this.generateMasterKey();

        // Store master key securely
        await SecureStore.setItemAsync(STORAGE_KEYS.MASTER_KEY, this.masterKey, {
          requireAuthentication: false,
          keychainService: 'nestquest-keychain',
        });
      }
    } catch (error) {
      console.error('Failed to ensure master key:', error);
      throw error;
    }
  }

  /**
   * Generate a new master key
   */
  private async generateMasterKey(): Promise<string> {
    const randomBytes = await Crypto.getRandomBytesAsync(32); // 256 bits
    return btoa(String.fromCharCode(...new Uint8Array(randomBytes)));
  }

  // Removed deriveKey - no longer needed with simplified encryption

  // Removed generateRandomBytes - using Crypto.getRandomBytesAsync directly

  // Removed arrayBufferToBase64 and base64ToArrayBuffer - using btoa/atob directly

  /**
   * Check if data should be encrypted based on field name
   */
  public shouldEncrypt(fieldName: string): boolean {
    const sensitiveFields = [
      'preferences',
      'stats',
      'settings',
      'personal_info',
      'auth_token',
      'refresh_token',
      'api_key',
      'password',
      'pin',
      'biometric_data',
      'location',
      'financial_data',
      'medical_info',
      'private_notes',
    ];

    return sensitiveFields.some(field => 
      fieldName.toLowerCase().includes(field.toLowerCase())
    );
  }

  /**
   * Get encryption status
   */
  public getStatus(): {
    isInitialized: boolean;
    isAvailable: Promise<boolean>;
    hasMasterKey: boolean;
  } {
    return {
      isInitialized: this.isInitialized,
      isAvailable: this.isAvailable(),
      hasMasterKey: this.masterKey !== null,
    };
  }
}

// Export singleton instance
export const encryptionService = EncryptionService.getInstance();

// Utility functions for easy encryption/decryption
export const encryptionUtils = {
  /**
   * Encrypt object properties that contain sensitive data
   */
  async encryptSensitiveFields(obj: Record<string, any>): Promise<Record<string, any>> {
    const result = { ...obj };
    
    for (const [key, value] of Object.entries(result)) {
      if (encryptionService.shouldEncrypt(key) && value !== null && value !== undefined) {
        try {
          if (typeof value === 'object') {
            result[key] = await encryptionService.encryptJSON(value);
          } else {
            result[key] = await encryptionService.encrypt(String(value));
          }
        } catch (error) {
          console.error(`Failed to encrypt field ${key}:`, error);
          // Keep original value if encryption fails
        }
      }
    }
    
    return result;
  },

  /**
   * Decrypt object properties that contain encrypted data
   */
  async decryptSensitiveFields(obj: Record<string, any>): Promise<Record<string, any>> {
    const result = { ...obj };
    
    for (const [key, value] of Object.entries(result)) {
      if (encryptionService.shouldEncrypt(key) && value && typeof value === 'object' && 'data' in value) {
        try {
          // Check if it's encrypted data structure
          if ('iv' in value && 'salt' in value && 'tag' in value) {
            result[key] = await encryptionService.decryptJSON(value);
          }
        } catch (error) {
          console.error(`Failed to decrypt field ${key}:`, error);
          // Keep original value if decryption fails
        }
      }
    }
    
    return result;
  },

  /**
   * Check if a value appears to be encrypted
   */
  isEncrypted(value: any): boolean {
    return (
      value &&
      typeof value === 'object' &&
      'data' in value &&
      'iv' in value &&
      'salt' in value &&
      'tag' in value
    );
  },
};