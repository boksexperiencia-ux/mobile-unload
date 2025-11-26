/**
 * Sentry Error Tracking Service
 *
 * Re-exports all Sentry functionality for easy importing.
 *
 * Usage:
 * ```typescript
 * import { initializeSentry, captureException, setUser } from '@/services/sentry';
 *
 * // Initialize in app startup
 * await initializeSentry({ dsn: 'your-dsn' });
 *
 * // Capture errors
 * captureException(error, { userId: '123' });
 *
 * // Set user context
 * setUser({ id: '123', email: 'user@example.com' });
 * ```
 */

export {
  initializeSentry,
  captureException,
  captureMessage,
  addBreadcrumb,
  setUser,
  getUser,
  setTag,
  setExtra,
  setContext,
  withScope,
  startTransaction,
  clearContext,
  isSentryInitialized,
  wrapWithSentry,
  default as SentryService,
} from './sentryService';
