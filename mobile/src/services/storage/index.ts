// Storage services exports
export * from './offlineStorage';
export * from './offlineQueue';
export * from './syncService';

// New comprehensive storage system
export * from './database';
export * from './encryption';
export * from './secureStorageManager';
export * from './repositories';

// Initialize storage on app start
export { initializeOfflineDatabase } from './offlineStorage';
export { offlineQueue } from './offlineQueue';
export { syncService } from './syncService';

// New storage system initialization
export { databaseService } from './database';
export { encryptionService } from './encryption';
export { secureStorageManager } from './secureStorageManager';
export { repositoryManager } from './repositories';
export { storageInitializer, initializeStorage, isStorageReady, waitForStorage } from './storageInitializer';