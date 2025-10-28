// Lazy import to avoid circular dependencies
let _databaseService: any = null;
function getDatabaseService() {
  if (!_databaseService) {
    const { databaseService } = require('../database');
    _databaseService = databaseService;
  }
  return _databaseService;
}
import { DatabaseResult, QueryOptions } from '../../../types/database';

// Generate UUID manually to avoid import issues
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export abstract class BaseRepository<T extends { id: string; created_at: string; updated_at: string }> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  /**
   * Create a new record
   */
  async create(data: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<DatabaseResult<T>> {
    try {
      const id = generateUUID();
      const now = new Date().toISOString();

      const record = {
        ...data,
        id,
        created_at: now,
        updated_at: now,
      } as T;

      const columns = Object.keys(record);
      const values = Object.values(record).map(value =>
        typeof value === 'object' ? JSON.stringify(value) : value
      );
      const placeholders = columns.map(() => '?').join(', ');

      const query = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES (${placeholders})
      `;

      const result = await getDatabaseService().executeQuery(query, values);

      if (result.rowsAffected && result.rowsAffected > 0) {
        return {
          success: true,
          data: record,
          rowsAffected: result.rowsAffected,
        };
      } else {
        return {
          success: false,
          error: 'Failed to create record',
        };
      }
    } catch (error) {
      console.error(`Error creating record in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find record by ID
   */
  async findById(id: string): Promise<DatabaseResult<T>> {
    try {
      const query = `SELECT * FROM ${this.tableName} WHERE id = ? LIMIT 1`;
      const result = await getDatabaseService().executeQuery(query, [id]);

      if (result.rows.length > 0) {
        const record = this.parseRecord(result.rows.item(0));
        return {
          success: true,
          data: record,
        };
      } else {
        return {
          success: false,
          error: 'Record not found',
        };
      }
    } catch (error) {
      console.error(`Error finding record by ID in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Find all records with optional filtering and pagination
   */
  async findAll(options: QueryOptions = {}): Promise<DatabaseResult<T[]>> {
    try {
      let query = `SELECT * FROM ${this.tableName}`;
      const params: any[] = [];

      // Add WHERE clause
      if (options.where) {
        const whereConditions = Object.entries(options.where).map(([key, value]) => {
          params.push(value);
          return `${key} = ?`;
        });
        query += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      // Add ORDER BY clause
      if (options.orderBy) {
        const direction = options.orderDirection || 'ASC';
        query += ` ORDER BY ${options.orderBy} ${direction}`;
      }

      // Add LIMIT and OFFSET
      if (options.limit) {
        query += ` LIMIT ?`;
        params.push(options.limit);
      }
      if (options.offset) {
        query += ` OFFSET ?`;
        params.push(options.offset);
      }

      const result = await getDatabaseService().executeQuery(query, params);
      const records: T[] = [];

      for (let i = 0; i < result.rows.length; i++) {
        records.push(this.parseRecord(result.rows.item(i)));
      }

      return {
        success: true,
        data: records,
      };
    } catch (error) {
      console.error(`Error finding records in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update record by ID
   */
  async update(id: string, data: Partial<Omit<T, 'id' | 'created_at'>>): Promise<DatabaseResult<T>> {
    try {
      const updateData = {
        ...data,
        updated_at: new Date().toISOString(),
      };

      const columns = Object.keys(updateData);
      const values = Object.values(updateData).map(value =>
        typeof value === 'object' ? JSON.stringify(value) : value
      );
      const setClause = columns.map(col => `${col} = ?`).join(', ');

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}
        WHERE id = ?
      `;

      const result = await getDatabaseService().executeQuery(query, [...values, id]);

      if (result.rowsAffected && result.rowsAffected > 0) {
        // Fetch the updated record
        const updatedRecord = await this.findById(id);
        return updatedRecord;
      } else {
        return {
          success: false,
          error: 'Record not found or no changes made',
        };
      }
    } catch (error) {
      console.error(`Error updating record in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Delete record by ID
   */
  async delete(id: string): Promise<DatabaseResult<void>> {
    try {
      const query = `DELETE FROM ${this.tableName} WHERE id = ?`;
      const result = await getDatabaseService().executeQuery(query, [id]);

      if (result.rowsAffected && result.rowsAffected > 0) {
        return {
          success: true,
          rowsAffected: result.rowsAffected,
        };
      } else {
        return {
          success: false,
          error: 'Record not found',
        };
      }
    } catch (error) {
      console.error(`Error deleting record from ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Count records with optional filtering
   */
  async count(where?: Record<string, any>): Promise<DatabaseResult<number>> {
    try {
      let query = `SELECT COUNT(*) as count FROM ${this.tableName}`;
      const params: any[] = [];

      if (where) {
        const whereConditions = Object.entries(where).map(([key, value]) => {
          params.push(value);
          return `${key} = ?`;
        });
        query += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      const result = await getDatabaseService().executeQuery(query, params);
      const count = result.rows.item(0).count;

      return {
        success: true,
        data: count,
      };
    } catch (error) {
      console.error(`Error counting records in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check if record exists
   */
  async exists(id: string): Promise<boolean> {
    try {
      const result = await this.count({ id });
      return result.success && result.data! > 0;
    } catch (error) {
      console.error(`Error checking if record exists in ${this.tableName}:`, error);
      return false;
    }
  }

  /**
   * Bulk insert records
   */
  async bulkCreate(records: Array<Omit<T, 'id' | 'created_at' | 'updated_at'>>): Promise<DatabaseResult<T[]>> {
    try {
      const now = new Date().toISOString();
      const createdRecords: T[] = [];

      // Prepare all records with IDs and timestamps
      const recordsWithIds = records.map(record => ({
        ...record,
        id: generateUUID(),
        created_at: now,
        updated_at: now,
      })) as T[];

      // Build bulk insert query
      if (recordsWithIds.length === 0) {
        return { success: true, data: [] };
      }

      const columns = Object.keys(recordsWithIds[0]);
      const placeholders = columns.map(() => '?').join(', ');
      const valuesPlaceholder = `(${placeholders})`;
      const allValuesPlaceholders = recordsWithIds.map(() => valuesPlaceholder).join(', ');

      const query = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES ${allValuesPlaceholders}
      `;

      // Flatten all values
      const allValues: any[] = [];
      recordsWithIds.forEach(record => {
        Object.values(record).forEach(value => {
          allValues.push(typeof value === 'object' ? JSON.stringify(value) : value);
        });
      });

      const result = await getDatabaseService().executeQuery(query, allValues);

      if (result.rowsAffected && result.rowsAffected > 0) {
        return {
          success: true,
          data: recordsWithIds,
          rowsAffected: result.rowsAffected,
        };
      } else {
        return {
          success: false,
          error: 'Failed to bulk create records',
        };
      }
    } catch (error) {
      console.error(`Error bulk creating records in ${this.tableName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Execute custom query
   */
  protected async executeCustomQuery(query: string, params: any[] = []): Promise<DatabaseResult<any[]>> {
    try {
      const result = await getDatabaseService().executeQuery(query, params);
      const records: any[] = [];

      for (let i = 0; i < result.rows.length; i++) {
        records.push(this.parseRecord(result.rows.item(i)));
      }

      return {
        success: true,
        data: records,
      };
    } catch (error) {
      console.error(`Error executing custom query:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Parse database record and handle JSON fields
   */
  protected parseRecord(row: any): T {
    const record = { ...row };

    // Parse JSON fields that are stored as strings
    Object.keys(record).forEach(key => {
      const value = record[key];
      if (typeof value === 'string' && this.isJsonField(key)) {
        try {
          record[key] = JSON.parse(value);
        } catch (error) {
          // If parsing fails, keep the original string value
          console.warn(`Failed to parse JSON field ${key}:`, error);
        }
      }
    });

    return record as T;
  }

  /**
   * Determine if a field should be parsed as JSON
   * Override in subclasses to specify JSON fields
   */
  protected isJsonField(fieldName: string): boolean {
    const commonJsonFields = ['settings', 'preferences', 'stats', 'reward', 'attendees', 'recurrence', 'metadata'];
    return commonJsonFields.includes(fieldName);
  }

  /**
   * Validate record data before database operations
   * Override in subclasses for specific validation
   */
  protected validateRecord(data: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Basic validation - check required fields exist
    if (!data) {
      errors.push('Record data is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}