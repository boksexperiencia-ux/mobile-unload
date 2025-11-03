import * as SQLite from 'expo-sqlite';
import { DatabaseMigration, DatabaseSchema } from '../../types/database';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.SQLiteDatabase;
  private readonly dbName = 'nestquest_mobile.db';
  private readonly currentVersion = 1;

  private constructor() {
    this.db = SQLite.openDatabaseSync(this.dbName);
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
    try {
      // Families table
      this.db.execSync(`
        CREATE TABLE IF NOT EXISTS families (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          settings TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      // Family members table
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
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
      this.db.execSync(`
        CREATE TABLE IF NOT EXISTS database_metadata (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      // Insert initial version if not exists
      this.db.execSync(`
        INSERT OR IGNORE INTO database_metadata (key, value, updated_at)
        VALUES ('version', '1', datetime('now'));
      `);

      // Create indexes for better performance
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_family_members_family_id ON family_members (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_missions_family_id ON missions (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_missions_assigned_to ON missions (assigned_to);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_missions_status ON missions (status);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_calendar_events_family_id ON calendar_events (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events (start_date);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_budget_items_family_id ON budget_items (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_offline_actions_status ON offline_actions (status);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_offline_actions_timestamp ON offline_actions (timestamp);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_budget_items_date ON budget_items (date);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_achievements_family_id ON achievements (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_chat_channels_family_id ON chat_channels (family_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_id ON chat_messages (channel_id);');
      this.db.execSync('CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages (created_at);');

      console.log('All tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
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

    try {
      console.log(`Running migration ${version}: ${migration.description}`);
      // Migrations would use execSync for the new API
      // await migration.up(this.db);
      console.log(`Migration ${version} completed`);
    } catch (error) {
      console.error(`Migration ${version} failed:`, error);
      throw error;
    }
  }

  /**
   * Get current database version
   */
  private async getDatabaseVersion(): Promise<number> {
    try {
      const result = this.db.getFirstSync<{ value: string }>(
        'SELECT value FROM database_metadata WHERE key = ?',
        ['version']
      );

      if (result) {
        return parseInt(result.value, 10);
      }
      return 0;
    } catch (error) {
      console.error('Error getting database version:', error);
      return 0;
    }
  }

  /**
   * Update database version
   */
  private async updateDatabaseVersion(version: number): Promise<void> {
    try {
      this.db.runSync(
        'UPDATE database_metadata SET value = ?, updated_at = datetime("now") WHERE key = ?',
        [version.toString(), 'version']
      );
    } catch (error) {
      console.error('Error updating database version:', error);
      throw error;
    }
  }

  /**
   * Execute a query with parameters
   */
  public executeQuery(query: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        const result = this.db.getAllSync(query, params);
        resolve({ rows: { _array: result, length: result.length, item: (i: number) => result[i] } });
      } catch (error) {
        console.error('Query execution error:', error);
        reject(error);
      }
    });
  }

  /**
   * Execute multiple queries in a transaction
   */
  public executeTransaction(queries: Array<{ query: string; params?: any[] }>): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.db.withTransactionSync(() => {
          queries.forEach(({ query, params = [] }) => {
            this.db.runSync(query, params);
          });
        });
        resolve();
      } catch (error) {
        console.error('Transaction failed:', error);
        reject(error);
      }
    });
  }

  /**
   * Get database connection for advanced operations
   */
  public getConnection(): SQLite.SQLiteDatabase {
    return this.db;
  }

  /**
   * Close database connection
   */
  public async close(): Promise<void> {
    try {
      this.db.closeSync();
      console.log('Database connection closed');
    } catch (error) {
      console.warn('Error closing database:', error);
    }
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
      'families',
      'offline_actions'
    ];

    try {
      this.db.withTransactionSync(() => {
        tables.forEach(table => {
          this.db.runSync(`DELETE FROM ${table}`);
        });
      });
      console.log('All data cleared from database');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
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
      'chat_messages',
      'offline_actions'
    ];

    const stats: Record<string, number> = {};

    for (const table of tables) {
      try {
        const result = this.db.getFirstSync<{ count: number }>(`SELECT COUNT(*) as count FROM ${table}`);
        stats[table] = result?.count || 0;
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
