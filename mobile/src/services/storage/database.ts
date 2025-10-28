import * as SQLite from 'expo-sqlite';
import { DatabaseMigration, DatabaseSchema } from '../../types/database';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.WebSQLDatabase;
  private readonly dbName = 'nestquest_mobile.db';
  private readonly currentVersion = 1;

  private constructor() {
    this.db = SQLite.openDatabase(this.dbName);
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * Initialize database with schema and run migrations
   */
  public async initialize(): Promise<void> {
    try {
      await this.createTables();
      await this.runMigrations();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Create all required tables
   */
  private async createTables(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.transaction(
        (tx) => {
          // Families table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS families (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              settings TEXT NOT NULL,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );
          `);

          // Family members table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS family_members (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              name TEXT NOT NULL,
              role TEXT NOT NULL CHECK (role IN ('parent', 'child')),
              avatar TEXT,
              preferences TEXT,
              stats TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE
            );
          `);

          // Missions table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS missions (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              title TEXT NOT NULL,
              description TEXT,
              assigned_to TEXT,
              created_by TEXT NOT NULL,
              status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'verified')),
              reward TEXT,
              due_date TEXT,
              category TEXT,
              difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE,
              FOREIGN KEY (assigned_to) REFERENCES family_members (id) ON DELETE SET NULL,
              FOREIGN KEY (created_by) REFERENCES family_members (id) ON DELETE CASCADE
            );
          `);

          // Calendar events table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS calendar_events (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              title TEXT NOT NULL,
              description TEXT,
              start_date TEXT NOT NULL,
              end_date TEXT NOT NULL,
              attendees TEXT,
              type TEXT NOT NULL CHECK (type IN ('appointment', 'reminder', 'family_event')),
              recurrence TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE
            );
          `);

          // Budget items table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS budget_items (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              name TEXT NOT NULL,
              amount REAL NOT NULL,
              category TEXT NOT NULL,
              type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
              date TEXT NOT NULL,
              assigned_to TEXT,
              recurring INTEGER DEFAULT 0,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE,
              FOREIGN KEY (assigned_to) REFERENCES family_members (id) ON DELETE SET NULL
            );
          `);

          // Achievements table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS achievements (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              title TEXT NOT NULL,
              description TEXT NOT NULL,
              icon TEXT NOT NULL,
              xp_reward INTEGER NOT NULL DEFAULT 0,
              unlocked_by TEXT,
              unlocked_at TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE,
              FOREIGN KEY (unlocked_by) REFERENCES family_members (id) ON DELETE SET NULL
            );
          `);

          // Chat channels table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS chat_channels (
              id TEXT PRIMARY KEY,
              family_id TEXT NOT NULL,
              name TEXT NOT NULL,
              description TEXT,
              type TEXT NOT NULL CHECK (type IN ('general', 'private', 'announcement')),
              created_by TEXT NOT NULL,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (family_id) REFERENCES families (id) ON DELETE CASCADE,
              FOREIGN KEY (created_by) REFERENCES family_members (id) ON DELETE CASCADE
            );
          `);

          // Chat messages table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS chat_messages (
              id TEXT PRIMARY KEY,
              channel_id TEXT NOT NULL,
              sender_id TEXT NOT NULL,
              content TEXT NOT NULL,
              type TEXT NOT NULL DEFAULT 'text',
              metadata TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (channel_id) REFERENCES chat_channels (id) ON DELETE CASCADE,
              FOREIGN KEY (sender_id) REFERENCES family_members (id) ON DELETE CASCADE
            );
          `);

          // Offline actions queue table
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS offline_actions (
              id TEXT PRIMARY KEY,
              type TEXT NOT NULL,
              payload TEXT NOT NULL,
              timestamp TEXT NOT NULL,
              retry_count INTEGER DEFAULT 0,
              status TEXT DEFAULT 'pending',
              priority TEXT DEFAULT 'medium'
            );
          `);

          // Database metadata table for migrations
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS database_metadata (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );
          `);

          // Insert initial version if not exists
          tx.executeSql(`
            INSERT OR IGNORE INTO database_metadata (key, value, updated_at)
            VALUES ('version', '1', datetime('now'));
          `);

          // Create indexes for better performance
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_family_members_family_id ON family_members (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_missions_family_id ON missions (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_missions_assigned_to ON missions (assigned_to);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_missions_status ON missions (status);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_calendar_events_family_id ON calendar_events (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events (start_date);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_budget_items_family_id ON budget_items (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_offline_actions_status ON offline_actions (status);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_offline_actions_timestamp ON offline_actions (timestamp);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_budget_items_date ON budget_items (date);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_achievements_family_id ON achievements (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_chat_channels_family_id ON chat_channels (family_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_id ON chat_messages (channel_id);');
          tx.executeSql('CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages (created_at);');
        },
        (error) => {
          console.error('Error creating tables:', error);
          reject(error);
        },
        () => {
          console.log('All tables created successfully');
          resolve();
        }
      );
    });
  }

  /**
   * Run database migrations
   */
  private async runMigrations(): Promise<void> {
    const currentVersion = await this.getDatabaseVersion();
    
    if (currentVersion < this.currentVersion) {
      console.log(`Running migrations from version ${currentVersion} to ${this.currentVersion}`);
      
      for (let version = currentVersion + 1; version <= this.currentVersion; version++) {
        await this.runMigration(version);
      }
      
      await this.updateDatabaseVersion(this.currentVersion);
    }
  }

  /**
   * Run a specific migration
   */
  private async runMigration(version: number): Promise<void> {
    const migrations: Record<number, DatabaseMigration> = {
      // Future migrations will be added here
      // 2: {
      //   version: 2,
      //   description: 'Add new column to missions table',
      //   up: async (tx) => {
      //     tx.executeSql('ALTER TABLE missions ADD COLUMN priority INTEGER DEFAULT 1;');
      //   },
      //   down: async (tx) => {
      //     // Rollback logic if needed
      //   }
      // }
    };

    const migration = migrations[version];
    if (!migration) {
      console.log(`No migration found for version ${version}`);
      return;
    }

    return new Promise((resolve, reject) => {
      this.db.transaction(
        async (tx) => {
          try {
            await migration.up(tx);
            console.log(`Migration ${version} completed: ${migration.description}`);
          } catch (error) {
            console.error(`Migration ${version} failed:`, error);
            throw error;
          }
        },
        (error) => reject(error),
        () => resolve()
      );
    });
  }

  /**
   * Get current database version
   */
  private async getDatabaseVersion(): Promise<number> {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          'SELECT value FROM database_metadata WHERE key = ?',
          ['version'],
          (_, result) => {
            if (result.rows.length > 0) {
              resolve(parseInt(result.rows.item(0).value, 10));
            } else {
              resolve(0);
            }
          },
          (_, error) => {
            reject(error);
            return false;
          }
        );
      });
    });
  }

  /**
   * Update database version
   */
  private async updateDatabaseVersion(version: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.transaction(
        (tx) => {
          tx.executeSql(
            'UPDATE database_metadata SET value = ?, updated_at = datetime("now") WHERE key = ?',
            [version.toString(), 'version']
          );
        },
        (error) => reject(error),
        () => resolve()
      );
    });
  }

  /**
   * Execute a query with parameters
   */
  public executeQuery(query: string, params: any[] = []): Promise<SQLite.SQLResultSet> {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          params,
          (_, result) => resolve(result),
          (_, error) => {
            console.error('Query execution failed:', error);
            reject(error);
            return false;
          }
        );
      });
    });
  }

  /**
   * Execute multiple queries in a transaction
   */
  public executeTransaction(queries: Array<{ query: string; params?: any[] }>): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.transaction(
        (tx) => {
          queries.forEach(({ query, params = [] }) => {
            tx.executeSql(query, params);
          });
        },
        (error) => {
          console.error('Transaction failed:', error);
          reject(error);
        },
        () => resolve()
      );
    });
  }

  /**
   * Get database connection for advanced operations
   */
  public getConnection(): SQLite.WebSQLDatabase {
    return this.db;
  }

  /**
   * Close database connection
   */
  public async close(): Promise<void> {
    // SQLite in React Native doesn't have explicit close method
    // Connection is managed by the system
    console.log('Database connection closed');
  }

  /**
   * Clear all data (for testing or reset)
   */
  public async clearAllData(): Promise<void> {
    const tables = [
      'chat_messages',
      'chat_channels',
      'achievements',
      'budget_items',
      'calendar_events',
      'missions',
      'family_members',
      'families'
    ];

    const queries = tables.map(table => ({
      query: `DELETE FROM ${table}`,
      params: []
    }));

    await this.executeTransaction(queries);
    console.log('All data cleared from database');
  }

  /**
   * Get database statistics
   */
  public async getStats(): Promise<Record<string, number>> {
    const tables = [
      'families',
      'family_members',
      'missions',
      'calendar_events',
      'budget_items',
      'achievements',
      'chat_channels',
      'chat_messages'
    ];

    const stats: Record<string, number> = {};

    for (const table of tables) {
      try {
        const result = await this.executeQuery(`SELECT COUNT(*) as count FROM ${table}`);
        stats[table] = result.rows.item(0).count;
      } catch (error) {
        console.error(`Error getting stats for table ${table}:`, error);
        stats[table] = 0;
      }
    }

    return stats;
  }
}

// Export singleton instance
export const databaseService = DatabaseService.getInstance();