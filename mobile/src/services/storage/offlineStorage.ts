import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

// SQLite database for offline data
const db = SQLite.openDatabase('nestquest_offline.db');

// Storage keys
export const STORAGE_KEYS = {
  OFFLINE_QUEUE: 'offline_queue',
  SYNC_STATE: 'sync_state',
  CACHED_DATA: 'cached_data',
  USER_PREFERENCES: 'user_preferences',
  LAST_SYNC: 'last_sync',
} as const;

// Initialize SQLite tables
export const initializeOfflineDatabase = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        // Offline actions queue table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS offline_actions (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            payload TEXT NOT NULL,
            timestamp INTEGER NOT NULL,
            retry_count INTEGER DEFAULT 0,
            status TEXT DEFAULT 'pending'
          );
        `);

        // Cached missions table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS cached_missions (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            last_updated INTEGER NOT NULL
          );
        `);

        // Cached calendar events table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS cached_events (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            last_updated INTEGER NOT NULL
          );
        `);

        // Cached budget transactions table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS cached_transactions (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            last_updated INTEGER NOT NULL
          );
        `);

        // Cached chat messages table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS cached_messages (
            id TEXT PRIMARY KEY,
            channel_id TEXT NOT NULL,
            data TEXT NOT NULL,
            last_updated INTEGER NOT NULL
          );
        `);

        // Sync conflicts table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS sync_conflicts (
            id TEXT PRIMARY KEY,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            local_data TEXT NOT NULL,
            server_data TEXT NOT NULL,
            created_at INTEGER NOT NULL
          );
        `);
      },
      (error) => reject(error),
      () => resolve()
    );
  });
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

// SQLite helpers
export const sqliteHelpers = {
  // Execute query with parameters
  executeQuery: (query: string, params: any[] = []): Promise<SQLite.SQLResultSet> => {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          query,
          params,
          (_, result) => resolve(result),
          (_, error) => {
            reject(error);
            return false;
          }
        );
      });
    });
  },

  // Insert or update data
  async upsert(table: string, data: Record<string, any>, primaryKey: string): Promise<void> {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');
    const updateClause = keys.map(key => `${key} = ?`).join(', ');

    const query = `
      INSERT OR REPLACE INTO ${table} (${keys.join(', ')})
      VALUES (${placeholders})
    `;

    await this.executeQuery(query, values);
  },

  // Get data by ID
  async getById(table: string, id: string, primaryKey: string = 'id'): Promise<any | null> {
    const result = await this.executeQuery(
      `SELECT * FROM ${table} WHERE ${primaryKey} = ? LIMIT 1`,
      [id]
    );

    if (result.rows.length > 0) {
      return result.rows.item(0);
    }
    return null;
  },

  // Get all data from table
  async getAll(table: string): Promise<any[]> {
    const result = await this.executeQuery(`SELECT * FROM ${table}`);
    const items = [];
    for (let i = 0; i < result.rows.length; i++) {
      items.push(result.rows.item(i));
    }
    return items;
  },

  // Delete data by ID
  async deleteById(table: string, id: string, primaryKey: string = 'id'): Promise<void> {
    await this.executeQuery(`DELETE FROM ${table} WHERE ${primaryKey} = ?`, [id]);
  },

  // Clear table
  async clearTable(table: string): Promise<void> {
    await this.executeQuery(`DELETE FROM ${table}`);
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