/**
 * Migration Manager
 *
 * Handles data migrations between app versions.
 * Ensures data integrity during schema changes and version upgrades.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Migration {
  version: number;
  name: string;
  description: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

export interface MigrationStatus {
  currentVersion: number;
  migrations: {
    version: number;
    name: string;
    executedAt: string;
    status: 'success' | 'failed';
    error?: string;
  }[];
}

const MIGRATION_KEY = '@nestquest:migrations';
const CURRENT_VERSION_KEY = '@nestquest:version';

// Import all migrations
import { migration001 } from './v001_initialSchema';
import { migration002 } from './v002_addMealPreferences';
import { migration003 } from './v003_budgetAutopilot';
import { migration004 } from './v004_gamificationEnhancements';
import { migration005 } from './v005_chatMentions';

// Register all migrations in order
const migrations: Migration[] = [
  migration001,
  migration002,
  migration003,
  migration004,
  migration005,
];

/**
 * Get current migration version
 */
export const getCurrentVersion = async (): Promise<number> => {
  try {
    const version = await AsyncStorage.getItem(CURRENT_VERSION_KEY);
    return version ? parseInt(version, 10) : 0;
  } catch {
    return 0;
  }
};

/**
 * Set current migration version
 */
const setCurrentVersion = async (version: number): Promise<void> => {
  await AsyncStorage.setItem(CURRENT_VERSION_KEY, version.toString());
};

/**
 * Get migration status/history
 */
export const getMigrationStatus = async (): Promise<MigrationStatus> => {
  try {
    const data = await AsyncStorage.getItem(MIGRATION_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn('Failed to get migration status:', error);
  }

  return {
    currentVersion: 0,
    migrations: [],
  };
};

/**
 * Save migration status
 */
const saveMigrationStatus = async (status: MigrationStatus): Promise<void> => {
  await AsyncStorage.setItem(MIGRATION_KEY, JSON.stringify(status));
};

/**
 * Get target migration version (latest)
 */
export const getTargetVersion = (): number => {
  return migrations.length > 0 ? Math.max(...migrations.map((m) => m.version)) : 0;
};

/**
 * Get pending migrations
 */
export const getPendingMigrations = async (): Promise<Migration[]> => {
  const currentVersion = await getCurrentVersion();
  return migrations.filter((m) => m.version > currentVersion).sort((a, b) => a.version - b.version);
};

/**
 * Run a single migration
 */
const runMigration = async (
  migration: Migration,
  direction: 'up' | 'down'
): Promise<{ success: boolean; error?: string }> => {
  console.log(`Running migration ${migration.version}: ${migration.name} (${direction})`);

  try {
    if (direction === 'up') {
      await migration.up();
    } else {
      await migration.down();
    }

    console.log(`Migration ${migration.version} completed successfully`);
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Migration ${migration.version} failed:`, errorMessage);
    return { success: false, error: errorMessage };
  }
};

/**
 * Run all pending migrations
 */
export const runPendingMigrations = async (): Promise<{
  success: boolean;
  migratedVersions: number[];
  failedVersion?: number;
  error?: string;
}> => {
  const pendingMigrations = await getPendingMigrations();

  if (pendingMigrations.length === 0) {
    console.log('No pending migrations');
    return { success: true, migratedVersions: [] };
  }

  console.log(`Running ${pendingMigrations.length} pending migrations`);

  const status = await getMigrationStatus();
  const migratedVersions: number[] = [];

  for (const migration of pendingMigrations) {
    const result = await runMigration(migration, 'up');

    // Record migration attempt
    status.migrations.push({
      version: migration.version,
      name: migration.name,
      executedAt: new Date().toISOString(),
      status: result.success ? 'success' : 'failed',
      error: result.error,
    });

    if (result.success) {
      migratedVersions.push(migration.version);
      status.currentVersion = migration.version;
      await setCurrentVersion(migration.version);
      await saveMigrationStatus(status);
    } else {
      // Stop on first failure
      await saveMigrationStatus(status);
      return {
        success: false,
        migratedVersions,
        failedVersion: migration.version,
        error: result.error,
      };
    }
  }

  return { success: true, migratedVersions };
};

/**
 * Migrate to a specific version
 */
export const migrateToVersion = async (
  targetVersion: number
): Promise<{
  success: boolean;
  direction: 'up' | 'down' | 'none';
  migratedVersions: number[];
  error?: string;
}> => {
  const currentVersion = await getCurrentVersion();

  if (targetVersion === currentVersion) {
    return { success: true, direction: 'none', migratedVersions: [] };
  }

  const direction = targetVersion > currentVersion ? 'up' : 'down';
  const status = await getMigrationStatus();
  const migratedVersions: number[] = [];

  if (direction === 'up') {
    // Run migrations from current+1 to target
    const migrationsToRun = migrations
      .filter((m) => m.version > currentVersion && m.version <= targetVersion)
      .sort((a, b) => a.version - b.version);

    for (const migration of migrationsToRun) {
      const result = await runMigration(migration, 'up');

      status.migrations.push({
        version: migration.version,
        name: migration.name,
        executedAt: new Date().toISOString(),
        status: result.success ? 'success' : 'failed',
        error: result.error,
      });

      if (result.success) {
        migratedVersions.push(migration.version);
        status.currentVersion = migration.version;
        await setCurrentVersion(migration.version);
        await saveMigrationStatus(status);
      } else {
        await saveMigrationStatus(status);
        return {
          success: false,
          direction,
          migratedVersions,
          error: result.error,
        };
      }
    }
  } else {
    // Run migrations from current down to target+1
    const migrationsToRun = migrations
      .filter((m) => m.version <= currentVersion && m.version > targetVersion)
      .sort((a, b) => b.version - a.version); // Reverse order for down

    for (const migration of migrationsToRun) {
      const result = await runMigration(migration, 'down');

      status.migrations.push({
        version: migration.version,
        name: `${migration.name} (rollback)`,
        executedAt: new Date().toISOString(),
        status: result.success ? 'success' : 'failed',
        error: result.error,
      });

      if (result.success) {
        migratedVersions.push(migration.version);
        // Set version to one below the rolled back migration
        const newVersion = migration.version - 1;
        status.currentVersion = newVersion;
        await setCurrentVersion(newVersion);
        await saveMigrationStatus(status);
      } else {
        await saveMigrationStatus(status);
        return {
          success: false,
          direction,
          migratedVersions,
          error: result.error,
        };
      }
    }
  }

  return { success: true, direction, migratedVersions };
};

/**
 * Reset all migrations (for development/testing)
 */
export const resetMigrations = async (): Promise<void> => {
  console.warn('Resetting all migrations - this should only be used in development');

  await AsyncStorage.removeItem(MIGRATION_KEY);
  await AsyncStorage.removeItem(CURRENT_VERSION_KEY);
};

/**
 * Check if migrations are needed on app start
 */
export const checkAndRunMigrations = async (): Promise<{
  needed: boolean;
  success: boolean;
  migratedVersions: number[];
  error?: string;
}> => {
  const currentVersion = await getCurrentVersion();
  const targetVersion = getTargetVersion();

  if (currentVersion >= targetVersion) {
    return { needed: false, success: true, migratedVersions: [] };
  }

  console.log(`Migrations needed: ${currentVersion} -> ${targetVersion}`);

  const result = await runPendingMigrations();

  return {
    needed: true,
    success: result.success,
    migratedVersions: result.migratedVersions,
    error: result.error,
  };
};

export const migrationManager = {
  getCurrentVersion,
  getTargetVersion,
  getMigrationStatus,
  getPendingMigrations,
  runPendingMigrations,
  migrateToVersion,
  resetMigrations,
  checkAndRunMigrations,
};

export default migrationManager;
