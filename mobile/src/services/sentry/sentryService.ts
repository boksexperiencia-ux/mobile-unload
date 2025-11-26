/**
 * Sentry Error Tracking Service
 *
 * Provides centralized error tracking, crash reporting, and performance monitoring
 * using Sentry for React Native / Expo applications.
 *
 * SETUP INSTRUCTIONS:
 * 1. Install: npx expo install @sentry/react-native
 * 2. Add SENTRY_DSN to your environment config
 * 3. Initialize in app/_layout.tsx before other providers
 */

import Constants from 'expo-constants';

// Types for Sentry (will be resolved when package is installed)
interface SentryBreadcrumb {
  category?: string;
  message?: string;
  level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
  data?: Record<string, unknown>;
  timestamp?: number;
}

interface SentryUser {
  id?: string;
  email?: string;
  username?: string;
  [key: string]: unknown;
}

interface SentryScope {
  setUser: (user: SentryUser | null) => void;
  setTag: (key: string, value: string) => void;
  setExtra: (key: string, value: unknown) => void;
  setContext: (name: string, context: Record<string, unknown> | null) => void;
  addBreadcrumb: (breadcrumb: SentryBreadcrumb) => void;
}

// Lazy-loaded Sentry module
let Sentry: any = null;

/**
 * Configuration for Sentry initialization
 */
interface SentryConfig {
  dsn: string;
  environment: string;
  release: string;
  enableInDev?: boolean;
  enableNative?: boolean;
  enableAutoSessionTracking?: boolean;
  sessionTrackingIntervalMillis?: number;
  tracesSampleRate?: number;
  attachStacktrace?: boolean;
  debug?: boolean;
}

/**
 * Default configuration
 */
const DEFAULT_CONFIG: Partial<SentryConfig> = {
  enableInDev: false,
  enableNative: true,
  enableAutoSessionTracking: true,
  sessionTrackingIntervalMillis: 30000,
  tracesSampleRate: 0.2, // 20% of transactions for performance monitoring
  attachStacktrace: true,
  debug: __DEV__,
};

/**
 * Service state
 */
let isInitialized = false;
let currentUser: SentryUser | null = null;

/**
 * Check if Sentry should be active
 */
function shouldBeActive(config: Partial<SentryConfig>): boolean {
  // Don't run in dev unless explicitly enabled
  if (__DEV__ && !config.enableInDev) {
    return false;
  }
  // Require DSN
  if (!config.dsn) {
    console.warn('[Sentry] No DSN provided, Sentry will not be initialized');
    return false;
  }
  return true;
}

/**
 * Initialize Sentry with the provided configuration
 */
export async function initializeSentry(config: Partial<SentryConfig> = {}): Promise<boolean> {
  if (isInitialized) {
    console.warn('[Sentry] Already initialized');
    return true;
  }

  const finalConfig: SentryConfig = {
    ...DEFAULT_CONFIG,
    ...config,
    dsn: config.dsn || Constants.expoConfig?.extra?.sentryDsn || '',
    environment: config.environment || (__DEV__ ? 'development' : 'production'),
    release: config.release || `${Constants.expoConfig?.name}@${Constants.expoConfig?.version || '1.0.0'}`,
  };

  if (!shouldBeActive(finalConfig)) {
    console.log('[Sentry] Sentry is disabled for this environment');
    return false;
  }

  try {
    // Dynamically import Sentry to avoid errors if not installed
    // @ts-ignore - Optional dependency that may not be installed
    Sentry = await import('@sentry/react-native').catch(() => null);

    if (!Sentry) {
      console.warn('[Sentry] @sentry/react-native package not found. Install with: npx expo install @sentry/react-native');
      return false;
    }

    Sentry.init({
      dsn: finalConfig.dsn,
      environment: finalConfig.environment,
      release: finalConfig.release,
      enableNative: finalConfig.enableNative,
      enableAutoSessionTracking: finalConfig.enableAutoSessionTracking,
      sessionTrackingIntervalMillis: finalConfig.sessionTrackingIntervalMillis,
      tracesSampleRate: finalConfig.tracesSampleRate,
      attachStacktrace: finalConfig.attachStacktrace,
      debug: finalConfig.debug,

      // Configure which errors to ignore
      ignoreErrors: [
        // Network errors that are expected
        'Network request failed',
        'AbortError',
        // React Navigation errors that are not actionable
        'The action',
        // AsyncStorage warnings
        'Async Storage',
      ],

      // Before sending an event, you can modify or filter it
      beforeSend(event: any) {
        // Don't send events in development
        if (__DEV__ && !finalConfig.enableInDev) {
          return null;
        }

        // Sanitize sensitive data
        if (event.request?.headers) {
          if (event.request.headers.Authorization) {
            event.request.headers.Authorization = '[REDACTED]';
          }
          if (event.request.headers['X-Auth-Token']) {
            event.request.headers['X-Auth-Token'] = '[REDACTED]';
          }
        }

        return event;
      },
    });

    isInitialized = true;
    console.log('[Sentry] Initialized successfully');
    return true;
  } catch (error) {
    console.error('[Sentry] Failed to initialize:', error);
    return false;
  }
}

/**
 * Capture an exception and send to Sentry
 */
export function captureException(
  error: Error | unknown,
  context?: Record<string, unknown>
): string | null {
  if (!isInitialized || !Sentry) {
    // Still log to console in dev
    if (__DEV__) {
      console.error('[Sentry] Not initialized. Error:', error, context);
    }
    return null;
  }

  try {
    return Sentry.captureException(error, {
      extra: context,
    });
  } catch (captureError) {
    console.error('[Sentry] Failed to capture exception:', captureError);
    return null;
  }
}

/**
 * Capture a message and send to Sentry
 */
export function captureMessage(
  message: string,
  level: 'fatal' | 'error' | 'warning' | 'info' | 'debug' = 'info',
  context?: Record<string, unknown>
): string | null {
  if (!isInitialized || !Sentry) {
    return null;
  }

  try {
    return Sentry.captureMessage(message, {
      level,
      extra: context,
    });
  } catch (error) {
    console.error('[Sentry] Failed to capture message:', error);
    return null;
  }
}

/**
 * Add a breadcrumb for debugging context
 */
export function addBreadcrumb(breadcrumb: SentryBreadcrumb): void {
  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.addBreadcrumb(breadcrumb);
  } catch (error) {
    console.error('[Sentry] Failed to add breadcrumb:', error);
  }
}

/**
 * Set the current user for error context
 */
export function setUser(user: SentryUser | null): void {
  currentUser = user;

  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.setUser(user);
  } catch (error) {
    console.error('[Sentry] Failed to set user:', error);
  }
}

/**
 * Get the current user
 */
export function getUser(): SentryUser | null {
  return currentUser;
}

/**
 * Set a tag for filtering/searching in Sentry
 */
export function setTag(key: string, value: string): void {
  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.setTag(key, value);
  } catch (error) {
    console.error('[Sentry] Failed to set tag:', error);
  }
}

/**
 * Set extra context data
 */
export function setExtra(key: string, value: unknown): void {
  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.setExtra(key, value);
  } catch (error) {
    console.error('[Sentry] Failed to set extra:', error);
  }
}

/**
 * Set a context object (like device info, app state, etc.)
 */
export function setContext(name: string, context: Record<string, unknown> | null): void {
  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.setContext(name, context);
  } catch (error) {
    console.error('[Sentry] Failed to set context:', error);
  }
}

/**
 * Run a function within a Sentry scope for isolated context
 */
export function withScope(callback: (scope: SentryScope) => void): void {
  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.withScope(callback);
  } catch (error) {
    console.error('[Sentry] Failed to run withScope:', error);
  }
}

/**
 * Start a performance transaction
 */
export function startTransaction(
  name: string,
  op: string,
  data?: Record<string, unknown>
): any {
  if (!isInitialized || !Sentry) {
    return null;
  }

  try {
    return Sentry.startTransaction({
      name,
      op,
      data,
    });
  } catch (error) {
    console.error('[Sentry] Failed to start transaction:', error);
    return null;
  }
}

/**
 * Clear all user data and context
 */
export function clearContext(): void {
  currentUser = null;

  if (!isInitialized || !Sentry) {
    return;
  }

  try {
    Sentry.setUser(null);
  } catch (error) {
    console.error('[Sentry] Failed to clear context:', error);
  }
}

/**
 * Check if Sentry is initialized
 */
export function isSentryInitialized(): boolean {
  return isInitialized;
}

/**
 * Wrap a React Native component with Sentry error boundary
 */
export function wrapWithSentry<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
): React.ComponentType<P> {
  if (!isInitialized || !Sentry) {
    return Component;
  }

  try {
    return Sentry.wrap(Component, { componentName });
  } catch (error) {
    console.error('[Sentry] Failed to wrap component:', error);
    return Component;
  }
}

// Export a default object for convenience
export default {
  initialize: initializeSentry,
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
  isInitialized: isSentryInitialized,
  wrap: wrapWithSentry,
};
