import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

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
  public isAvailable(): boolean {
    return SecureStore.isAvailableAsync();
  }

  /**
   * Encrypt sensitive data
   */
  public async encrypt(data: string): Promise<EncryptedData> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Generate random salt and IV
      const salt = await this.generateRandomBytes(ENCRYPTION_CONFIG.saltLength);
      const iv = await this.generateRandomBytes(ENCRYPTION_CONFIG.ivLength);

      // Derive encryption key from master key and salt
      const encryptionKey = await this.deriveKey(this.masterKey!, salt);

      // Encrypt data using Web Crypto API (available in React Native)
      const encodedData = new TextEncoder().encode(data);
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        encryptionKey,
        { name: 'AES-GCM' },
        false,
        ['encrypt']
      );

      const encryptedBuffer = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        cryptoKey,
        encodedData
      );

      // Extract encrypted data and authentication tag
      const encryptedArray = new Uint8Array(encryptedBuffer);
      const encryptedData = encryptedArray.slice(0, -16); // All but last 16 bytes
      const tag = encryptedArray.slice(-16); // Last 16 bytes are the tag

      return {
        data: this.arrayBufferToBase64(encryptedData),
        iv: this.arrayBufferToBase64(iv),
        salt: this.arrayBufferToBase64(salt),
        tag: this.arrayBufferToBase64(tag),
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt sensitive data
   */
  public async decrypt(encryptedData: EncryptedData): Promise<string> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Convert base64 back to arrays
      const data = this.base64ToArrayBuffer(encryptedData.data);
      const iv = this.base64ToArrayBuffer(encryptedData.iv);
      const salt = this.base64ToArrayBuffer(encryptedData.salt);
      const tag = this.base64ToArrayBuffer(encryptedData.tag);

      // Derive the same encryption key
      const encryptionKey = await this.deriveKey(this.masterKey!, salt);

      // Combine encrypted data and tag for GCM
      const combinedData = new Uint8Array(data.byteLength + tag.byteLength);
      combinedData.set(new Uint8Array(data));
      combinedData.set(new Uint8Array(tag), data.byteLength);

      // Decrypt data
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        encryptionKey,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );

      const decryptedBuffer = await crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        cryptoKey,
        combinedData
      );

      return new TextDecoder().decode(decryptedBuffer);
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
        sharedPreferencesName: 'nestquest-prefs',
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
        sharedPreferencesName: 'nestquest-prefs',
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
        sharedPreferencesName: 'nestquest-prefs',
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
        sharedPreferencesName: 'nestquest-prefs',
      });

      if (!this.masterKey) {
        // Generate new master key
        this.masterKey = await this.generateMasterKey();
        
        // Store master key securely
        await SecureStore.setItemAsync(STORAGE_KEYS.MASTER_KEY, this.masterKey, {
          requireAuthentication: false,
          keychainService: 'nestquest-keychain',
          sharedPreferencesName: 'nestquest-prefs',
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
    const randomBytes = await this.generateRandomBytes(32); // 256 bits
    return this.arrayBufferToBase64(randomBytes);
  }

  /**
   * Derive encryption key from master key and salt
   */
  private async deriveKey(masterKey: string, salt: ArrayBuffer): Promise<ArrayBuffer> {
    const keyMaterial = this.base64ToArrayBuffer(masterKey);
    
    const importedKey = await crypto.subtle.importKey(
      'raw',
      keyMaterial,
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    const derivedKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: ENCRYPTION_CONFIG.keyDerivationIterations,
        hash: 'SHA-256',
      },
      importedKey,
      { name: 'AES-GCM', length: ENCRYPTION_CONFIG.keySize },
      true,
      ['encrypt', 'decrypt']
    );

    return await crypto.subtle.exportKey('raw', derivedKey);
  }

  /**
   * Generate cryptographically secure random bytes
   */
  private async generateRandomBytes(length: number): Promise<ArrayBuffer> {
    if (Platform.OS === 'web') {
      // Use Web Crypto API for web
      const array = new Uint8Array(length);
      crypto.getRandomValues(array);
      return array.buffer;
    } else {
      // Use Expo Crypto for native platforms
      const randomBytes = await Crypto.getRandomBytesAsync(length);
      return randomBytes.buffer;
    }
  }

  /**
   * Convert ArrayBuffer to Base64 string
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Convert Base64 string to ArrayBuffer
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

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
    isAvailable: boolean;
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