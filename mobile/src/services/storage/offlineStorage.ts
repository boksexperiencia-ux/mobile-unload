import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

// SQLite database for offline data - LAZY INITIALIZATION
let db: SQLite.SQLiteDatabase | null = null;
let isDbInitialized = false;

/**
 * Get database instance, opening it lazily if not already open
 */
const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) {
    console.log('🔵 [offlineStorage] Opening database for the first time...');
    db = SQLite.openDatabaseSync('nestquest_offline.db');
    console.log('🔵 [offlineStorage] Database opened successfully');
  }
  return db;
};

/**
 * Execute operation with retry logic and exponential backoff
 */
const executeWithRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 100
): Promise<T> => {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Check if database is ready before attempting operation
      if (!isDbInitialized) {
        await initializeOfflineDatabase();
      }

      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on last attempt
      if (attempt === maxRetries - 1) {
        break;
      }

      // Calculate exponential backoff delay: baseDelay * 2^attempt
      const delay = Math.min(baseDelay * Math.pow(2, attempt), 5000); // Max 5 seconds

      console.warn(
        `Database operation failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${delay}ms...`,
        error
      );

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // All retries exhausted
  throw new Error(
    `Database operation failed after ${maxRetries} attempts: ${lastError?.message || 'Unknown error'}`
  );
};

/**
 * Ensure database is initialized with tables
 */
const ensureInitialized = async (): Promise<void> => {
  if (!isDbInitialized) {
    console.log('🔵 [offlineStorage] Database not initialized, initializing now...');
    await executeWithRetry(
      async () => {
        await initializeOfflineDatabase();
      },
      3, // Max 3 attempts
      500 // Start with 500ms delay
    );
    console.log('🔵 [offlineStorage] Database initialization complete');
  }
};

// Storage keys
export const STORAGE_KEYS = {
  OFFLINE_QUEUE: 'offline_queue',
  SYNC_STATE: 'sync_state',
  CACHED_DATA: 'cached_data',
  USER_PREFERENCES: 'user_preferences',
  LAST_SYNC: 'last_sync',
} as const;

/**
 * Migrate existing offline_actions table to add priority column if missing
 */
const migrateOfflineActionsTable = async (database: SQLite.SQLiteDatabase): Promise<void> => {
  try {
    // Check if priority column exists
    const tableInfo = await database.getAllAsync(`PRAGMA table_info(offline_actions)`);
    const hasPriorityColumn = tableInfo.some((col: any) => col.name === 'priority');

    if (!hasPriorityColumn) {
      console.log('Migrating offline_actions table: adding priority column...');
      await database.execAsync(`
        ALTER TABLE offline_actions
        ADD COLUMN priority TEXT DEFAULT 'medium'
      `);
      console.log('✓ Migration complete: priority column added');
    }
  } catch (error) {
    // Table might not exist yet, which is fine
    console.debug('Migration check skipped (table may not exist yet):', error);
  }
};

// Initialize SQLite tables
export const initializeOfflineDatabase = async (): Promise<void> => {
  try {
    console.log('🟢 [offlineStorage] Starting database initialization...');
    const database = getDatabase();

    // Offline actions queue table
    console.log('🟢 [offlineStorage] Creating offline_actions table...');
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS offline_actions (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        payload TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        retry_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        priority TEXT DEFAULT 'medium'
      );
    `);
    console.log('🟢 [offlineStorage] offline_actions table created');

    // Run migrations for existing databases
    console.log('🟢 [offlineStorage] Running migrations...');
    await migrateOfflineActionsTable(database);
    console.log('🟢 [offlineStorage] Migrations complete');

    // Cached missions table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS cached_missions (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        last_updated INTEGER NOT NULL
      );
    `);

    // Cached calendar events table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS cached_events (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        last_updated INTEGER NOT NULL
      );
    `);

    // Cached budget transactions table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS cached_transactions (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        last_updated INTEGER NOT NULL
      );
    `);

    // Cached chat messages table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS cached_messages (
        id TEXT PRIMARY KEY,
        channel_id TEXT NOT NULL,
        data TEXT NOT NULL,
        last_updated INTEGER NOT NULL
      );
    `);

    // Sync conflicts table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS sync_conflicts (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        local_data TEXT NOT NULL,
        server_data TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);

    // Mark as initialized
    isDbInitialized = true;
    console.log('✓ Offline database tables created successfully');
  } catch (error) {
    console.error('Failed to initialize offline database:', error);
    isDbInitialized = false;
    throw error;
  }
};

// AsyncStorage helpers
export const asyncStorageHelpers = {
  // Store data with expiration
  async setWithExpiry(key: string, value: any, ttl: number = 24 * 60 * 60 * 1000): Promise<void> {
    const item = {
      value,
      expiry: Date.now() + ttl,
    };
    await AsyncStorage.setItem(key, JSON.stringify(item));
  },

  // Get data with expiration check
  async getWithExpiry(key: string): Promise<any | null> {
    try {
      const itemStr = await AsyncStorage.getItem(key);
      if (!itemStr) return null;

      const item = JSON.parse(itemStr);
      if (Date.now() > item.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }

      return item.value;
    } catch (error) {
      console.error('Error getting data from AsyncStorage:', error);
      return null;
    }
  },

  // Store JSON data
  async setJSON(key: string, value: any): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  // Get JSON data
  async getJSON(key: string): Promise<any | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error parsing JSON from AsyncStorage:', error);
      return null;
    }
  },

  // Clear all app data
  async clearAll(): Promise<void> {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter(key => key.startsWith('nestquest_'));
    await AsyncStorage.multiRemove(appKeys);
  },
};

/**
 * Check if database is ready with tables created
 */
export const isDatabaseReady = async (): Promise<boolean> => {
  try {
    if (!isDbInitialized) {
      return false;
    }
    const database = getDatabase();
    // Test query to verify tables exist
    await database.getAllAsync('SELECT 1 FROM offline_actions LIMIT 1');
    return true;
  } catch {
    return false;
  }
};

// SQLite helpers
export const sqliteHelpers = {
  // Execute query with parameters (with retry logic)
  executeQuery: async (query: string, params: any[] = []): Promise<any> => {
    return executeWithRetry(async () => {
      try {
        await ensureInitialized();
        const database = getDatabase();
        const result = await database.getAllAsync(query, params);
        // Return in a format compatible with old code expecting result.rows
        return {
          rows: {
            _array: result,
            length: result.length,
            item: (i: number) => result[i]
          }
        };
      } catch (error) {
        console.error('Query execution error:', error);
        throw error;
      }
    });
  },

  // Insert or update data (with retry logic)
  async upsert(table: string, data: Record<string, any>, primaryKey: string): Promise<void> {
    return executeWithRetry(async () => {
      await ensureInitialized();
      const database = getDatabase();
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');

      const query = `
        INSERT OR REPLACE INTO ${table} (${keys.join(', ')})
        VALUES (${placeholders})
      `;

      await database.runAsync(query, values);
    });
  },

  // Get data by ID (with retry logic)
  async getById(table: string, id: string, primaryKey: string = 'id'): Promise<any | null> {
    return executeWithRetry(async () => {
      await ensureInitialized();
      const database = getDatabase();
      const result = await database.getFirstAsync(
        `SELECT * FROM ${table} WHERE ${primaryKey} = ? LIMIT 1`,
        [id]
      );
      return result || null;
    });
  },

  // Get all data from table (with retry logic)
  async getAll(table: string): Promise<any[]> {
    return executeWithRetry(async () => {
      await ensureInitialized();
      const database = getDatabase();
      const result = await database.getAllAsync(`SELECT * FROM ${table}`);
      return result;
    });
  },

  // Delete data by ID (with retry logic)
  async deleteById(table: string, id: string, primaryKey: string = 'id'): Promise<void> {
    return executeWithRetry(async () => {
      await ensureInitialized();
      const database = getDatabase();
      await database.runAsync(`DELETE FROM ${table} WHERE ${primaryKey} = ?`, [id]);
    });
  },

  // Clear table (with retry logic)
  async clearTable(table: string): Promise<void> {
    return executeWithRetry(async () => {
      await ensureInitialized();
      const database = getDatabase();
      await database.runAsync(`DELETE FROM ${table}`);
    });
  },
};

// Storage size management
export const storageManager = {
  // Get storage usage
  async getStorageUsage(): Promise<{ asyncStorage: number; sqlite: number }> {
    try {
      // Get AsyncStorage usage
      const keys = await AsyncStorage.getAllKeys();
      let asyncStorageSize = 0;
      
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          asyncStorageSize += new Blob([value]).size;
        }
      }

      // SQLite size is harder to calculate, approximate based on row counts
      const tables = ['offline_actions', 'cached_missions', 'cached_events', 'cached_transactions', 'cached_messages'];
      let sqliteSize = 0;
      
      for (const table of tables) {
        const result = await sqliteHelpers.executeQuery(`SELECT COUNT(*) as count FROM ${table}`);
        const count = result.rows.item(0).count;
        sqliteSize += count * 1024; // Approximate 1KB per row
      }

      return { asyncStorage: asyncStorageSize, sqlite: sqliteSize };
    } catch (error) {
      console.error('Error calculating storage usage:', error);
      return { asyncStorage: 0, sqlite: 0 };
    }
  },

  // Clean up old data
  async cleanup(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    const cutoffTime = Date.now() - maxAge;

    // Clean up old cached data
    const tables = ['cached_missions', 'cached_events', 'cached_transactions', 'cached_messages'];
    
    for (const table of tables) {
      await sqliteHelpers.executeQuery(
        `DELETE FROM ${table} WHERE last_updated < ?`,
        [cutoffTime]
      );
    }

    // Clean up completed offline actions
    await sqliteHelpers.executeQuery(
      `DELETE FROM offline_actions WHERE status = 'completed' AND timestamp < ?`,
      [cutoffTime]
    );

    // Clean up old sync conflicts
    await sqliteHelpers.executeQuery(
      `DELETE FROM sync_conflicts WHERE created_at < ?`,
      [cutoffTime]
    );
  },
};