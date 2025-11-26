/**
 * Migrations Index
 *
 * Central export for all migration-related functionality.
 *
 * Usage:
 * ```typescript
 * import {
 *   checkAndRunMigrations,
 *   getCurrentVersion,
 *   getMigrationStatus,
 *   migrateToVersion,
 * } from '@/migrations';
 *
 * // Run migrations on app start
 * const result = await checkAndRunMigrations();
 * if (result.success) {
 *   console.log('Migrations completed:', result.migratedVersions);
 * }
 *
 * // Check current version
 * const version = await getCurrentVersion();
 *
 * // View migration history
 * const status = await getMigrationStatus();
 *
 * // Rollback to specific version if needed (use with caution)
 * await migrateToVersion(3);
 * ```
 */

export {
  checkAndRunMigrations,
  getCurrentVersion,
  getTargetVersion,
  getMigrationStatus,
  getPendingMigrations,
  runPendingMigrations,
  migrateToVersion,
  resetMigrations,
  migrationManager,
  type Migration,
  type MigrationStatus,
} from './migrationManager';

// Export individual migrations for testing or manual execution
export { migration001 } from './v001_initialSchema';
export { migration002 } from './v002_addMealPreferences';
export { migration003 } from './v003_budgetAutopilot';
export { migration004 } from './v004_gamificationEnhancements';
export { migration005 } from './v005_chatMentions';
