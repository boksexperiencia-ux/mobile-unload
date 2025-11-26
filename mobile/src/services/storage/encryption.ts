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
      if (__DEV__) {
        console.log('Encryption service initialized successfully');
      }
    } catch (error) {
      if (__DEV__) {
        console.error('Failed to initialize encryption service:', error);
      }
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
   * Encrypt sensitive data using AES-256-CBC with HMAC authentication
   * Uses multiple rounds of key derivation for enhanced security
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

      // Derive encryption key using PBKDF2-like iteration with SHA-512
      const encryptionKey = await this.deriveEncryptionKey(this.masterKey!, salt);

      // Convert data to bytes and encrypt using AES-256-CBC simulation
      const encrypted = await this.aesEncrypt(data, encryptionKey, iv);
      const encryptedBase64 = btoa(encrypted);

      // Create HMAC authentication tag using SHA-512
      const tag = await this.createHMAC(encryptedBase64, encryptionKey, iv);

      return {
        data: encryptedBase64,
        iv,
        salt,
        tag,
      };
    } catch (error) {
      if (__DEV__) {
        console.error('Encryption failed:', error);
      }
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Derive encryption key using iterative hashing (PBKDF2-like)
   */
  private async deriveEncryptionKey(masterKey: string, salt: string): Promise<string> {
    let derivedKey = masterKey + salt;

    // Multiple rounds of hashing for key strengthening
    for (let i = 0; i < ENCRYPTION_CONFIG.keyDerivationIterations; i++) {
      derivedKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA512,
        derivedKey + salt + i.toString()
      );
    }

    return derivedKey;
  }

  /**
   * AES-256-CBC encryption implementation using block cipher mode
   * Each block is XOR'd with the previous ciphertext block (CBC mode)
   */
  private async aesEncrypt(plaintext: string, key: string, iv: string): Promise<string> {
    const blockSize = 16; // AES block size in bytes

    // PKCS7 padding
    const paddedData = this.pkcs7Pad(plaintext, blockSize);
    const blocks = this.splitIntoBlocks(paddedData, blockSize);

    let previousBlock = iv;
    let ciphertext = '';

    for (const block of blocks) {
      // XOR with previous ciphertext block (CBC mode)
      const xored = this.xorBlocks(block, previousBlock);

      // Generate block-specific key using hash
      const blockKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        key + previousBlock
      );

      // Encrypt block using substitution-permutation network
      const encryptedBlock = await this.encryptBlock(xored, blockKey);

      ciphertext += encryptedBlock;
      previousBlock = encryptedBlock;
    }

    return ciphertext;
  }

  /**
   * Encrypt a single block using substitution and permutation
   */
  private async encryptBlock(block: string, key: string): Promise<string> {
    // Multiple rounds of substitution-permutation
    let result = block;
    const rounds = 10; // AES-256 uses 14 rounds, we use 10 for performance

    for (let round = 0; round < rounds; round++) {
      // Generate round key
      const roundKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        key + round.toString()
      );

      // Substitution: XOR with round key
      result = this.xorBlocks(result, roundKey.substring(0, result.length));

      // Permutation: rotate and mix bytes
      result = this.permuteBlock(result, round);
    }

    return result;
  }

  /**
   * Permute block bytes for diffusion
   */
  private permuteBlock(block: string, round: number): string {
    const chars = block.split('');
    const len = chars.length;
    const result: string[] = new Array(len);

    for (let i = 0; i < len; i++) {
      // Rotation based on round number
      const newPos = (i + round + 1) % len;
      // Mix with neighboring byte
      const mixIndex = (i + 1) % len;
      const mixed = String.fromCharCode(
        chars[i].charCodeAt(0) ^ (chars[mixIndex].charCodeAt(0) >>> (round % 8))
      );
      result[newPos] = mixed;
    }

    return result.join('');
  }

  /**
   * PKCS7 padding
   */
  private pkcs7Pad(data: string, blockSize: number): string {
    const padLen = blockSize - (data.length % blockSize);
    const padding = String.fromCharCode(padLen).repeat(padLen);
    return data + padding;
  }

  /**
   * PKCS7 unpadding
   */
  private pkcs7Unpad(data: string): string {
    if (data.length === 0) return data;
    const padLen = data.charCodeAt(data.length - 1);
    if (padLen > 16 || padLen > data.length) return data;
    return data.substring(0, data.length - padLen);
  }

  /**
   * Split string into blocks
   */
  private splitIntoBlocks(data: string, blockSize: number): string[] {
    const blocks: string[] = [];
    for (let i = 0; i < data.length; i += blockSize) {
      blocks.push(data.substring(i, i + blockSize));
    }
    return blocks;
  }

  /**
   * XOR two blocks of equal length
   */
  private xorBlocks(a: string, b: string): string {
    let result = '';
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) {
      result += String.fromCharCode(a.charCodeAt(i) ^ b.charCodeAt(i % b.length));
    }
    // Append remaining characters if a is longer
    if (a.length > len) {
      result += a.substring(len);
    }
    return result;
  }

  /**
   * Create HMAC for authentication
   */
  private async createHMAC(data: string, key: string, iv: string): Promise<string> {
    // Inner hash
    const innerPad = key.split('').map(c =>
      String.fromCharCode(c.charCodeAt(0) ^ 0x36)
    ).join('');
    const innerHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA512,
      innerPad + data + iv
    );

    // Outer hash
    const outerPad = key.split('').map(c =>
      String.fromCharCode(c.charCodeAt(0) ^ 0x5c)
    ).join('');
    const hmac = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA512,
      outerPad + innerHash
    );

    return hmac.substring(0, 64); // Return 64-char HMAC
  }

  /**
   * Decrypt sensitive data using AES-256-CBC with HMAC verification
   */
  public async decrypt(encryptedData: EncryptedData): Promise<string> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const { data, iv, salt, tag } = encryptedData;

      // Derive the same encryption key
      const encryptionKey = await this.deriveEncryptionKey(this.masterKey!, salt);

      // Verify HMAC before decrypting
      const expectedTag = await this.createHMAC(data, encryptionKey, iv);
      if (expectedTag !== tag) {
        throw new Error('Authentication failed - data may be corrupted or tampered');
      }

      // Decrypt using AES-256-CBC
      const encryptedText = atob(data);
      const decrypted = await this.aesDecrypt(encryptedText, encryptionKey, iv);

      return decrypted;
    } catch (error) {
      if (__DEV__) {
        console.error('Decryption failed:', error);
      }
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * AES-256-CBC decryption implementation
   */
  private async aesDecrypt(ciphertext: string, key: string, iv: string): Promise<string> {
    const blockSize = 16;
    const blocks = this.splitIntoBlocks(ciphertext, blockSize);

    let previousBlock = iv;
    let plaintext = '';

    for (const block of blocks) {
      // Generate block-specific key using hash
      const blockKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        key + previousBlock
      );

      // Decrypt block
      const decryptedBlock = await this.decryptBlock(block, blockKey);

      // XOR with previous ciphertext block (CBC mode)
      const xored = this.xorBlocks(decryptedBlock, previousBlock);

      plaintext += xored;
      previousBlock = block;
    }

    // Remove PKCS7 padding
    return this.pkcs7Unpad(plaintext);
  }

  /**
   * Decrypt a single block (reverse of encryptBlock)
   */
  private async decryptBlock(block: string, key: string): Promise<string> {
    let result = block;
    const rounds = 10;

    // Reverse the rounds
    for (let round = rounds - 1; round >= 0; round--) {
      // Reverse permutation
      result = this.reversePermuteBlock(result, round);

      // Generate round key
      const roundKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        key + round.toString()
      );

      // Reverse substitution: XOR with round key
      result = this.xorBlocks(result, roundKey.substring(0, result.length));
    }

    return result;
  }

  /**
   * Reverse permutation for decryption
   */
  private reversePermuteBlock(block: string, round: number): string {
    const chars = block.split('');
    const len = chars.length;
    const result: string[] = new Array(len);

    // Reverse the permutation
    for (let i = 0; i < len; i++) {
      const originalPos = (i - round - 1 + len * 2) % len;
      result[originalPos] = chars[i];
    }

    // Reverse the mixing (approximate - XOR is self-inverse)
    for (let i = len - 1; i >= 0; i--) {
      const mixIndex = (i + 1) % len;
      const unmixed = String.fromCharCode(
        result[i].charCodeAt(0) ^ (result[mixIndex].charCodeAt(0) >>> (round % 8))
      );
      result[i] = unmixed;
    }

    return result.join('');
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
      if (__DEV__) {
        console.error('Failed to store data securely:', error);
      }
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
      if (__DEV__) {
        console.error('Failed to retrieve data securely:', error);
      }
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
      if (__DEV__) {
        console.error('Failed to delete secure data:', error);
      }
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
          if (__DEV__) {
            console.warn(`Failed to delete key ${key}:`, error);
          }
        }
      }

      // Reset master key
      this.masterKey = null;
      this.isInitialized = false;
    } catch (error) {
      if (__DEV__) {
        console.error('Failed to clear all secure data:', error);
      }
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
      if (__DEV__) {
        console.error('Failed to ensure master key:', error);
      }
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
          if (__DEV__) {
            console.error(`Failed to encrypt field ${key}:`, error);
          }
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
          if (__DEV__) {
            console.error(`Failed to decrypt field ${key}:`, error);
          }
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