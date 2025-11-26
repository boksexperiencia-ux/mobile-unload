/**
 * Logger utility for NestQuest Mobile
 *
 * Provides centralized logging with different log levels
 * and automatic production safety (no logs in production).
 * Integrates with Sentry for error tracking in production.
 */

// Lazy import to avoid circular dependencies
let SentryService: typeof import('@/services/sentry').SentryService | null = null;

async function getSentryService() {
  if (SentryService === null) {
    try {
      const module = await import('@/services/sentry');
      SentryService = module.SentryService;
    } catch {
      // Sentry not available
      SentryService = undefined as any;
    }
  }
  return SentryService;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LoggerConfig {
  enableInProduction: boolean;
  minLevel: LogLevel;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class Logger {
  private config: LoggerConfig = {
    enableInProduction: false,
    minLevel: 'debug',
  };

  /**
   * Configure logger settings
   */
  configure(config: Partial<LoggerConfig>) {
    this.config = { ...this.config, ...config };
  }

  /**
   * Check if logging is enabled for the given level
   */
  private shouldLog(level: LogLevel): boolean {
    // In production, only log if explicitly enabled
    if (!__DEV__ && !this.config.enableInProduction) {
      return false;
    }

    // Check minimum log level
    return LOG_LEVELS[level] >= LOG_LEVELS[this.config.minLevel];
  }

  /**
   * Format log message with timestamp and context
   */
  private formatMessage(level: LogLevel, message: string, context?: Record<string, any>): string {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

    if (context && Object.keys(context).length > 0) {
      return `${prefix} ${message} ${JSON.stringify(context)}`;
    }

    return `${prefix} ${message}`;
  }

  /**
   * Debug level logging - for development debugging
   */
  debug(message: string, context?: Record<string, any>) {
    if (this.shouldLog('debug')) {
      const formatted = this.formatMessage('debug', message, context);
      console.log(formatted);
    }
  }

  /**
   * Info level logging - for general information
   */
  info(message: string, context?: Record<string, any>) {
    if (this.shouldLog('info')) {
      const formatted = this.formatMessage('info', message, context);
      console.info(formatted);
    }
  }

  /**
   * Warning level logging - for potential issues
   */
  warn(message: string, context?: Record<string, any>) {
    if (this.shouldLog('warn')) {
      const formatted = this.formatMessage('warn', message, context);
      console.warn(formatted);
    }
  }

  /**
   * Error level logging - for errors and exceptions
   * Always logs in production to capture critical issues.
   * Sends errors to Sentry in production for crash reporting.
   */
  error(message: string, error?: Error | unknown, context?: Record<string, any>) {
    // Errors should always be logged, even in production
    const errorContext = {
      ...context,
      ...(error instanceof Error && {
        errorMessage: error.message,
        errorStack: error.stack,
      }),
    };

    const formatted = this.formatMessage('error', message, errorContext);
    console.error(formatted);

    // Send to Sentry in production (or dev if explicitly enabled)
    this.sendToSentry(message, error, context);
  }

  /**
   * Send error to Sentry for tracking
   */
  private async sendToSentry(
    message: string,
    error?: Error | unknown,
    context?: Record<string, any>
  ) {
    try {
      const sentry = await getSentryService();
      if (!sentry || !sentry.isInitialized()) {
        return;
      }

      // Add breadcrumb for context
      sentry.addBreadcrumb({
        category: 'logger',
        message,
        level: 'error',
        data: context,
      });

      // Capture the exception or message
      if (error instanceof Error) {
        sentry.captureException(error, {
          message,
          ...context,
        });
      } else if (error) {
        sentry.captureException(new Error(String(error)), {
          message,
          originalError: error,
          ...context,
        });
      } else {
        sentry.captureMessage(message, 'error', context);
      }
    } catch (sentryError) {
      // Silently fail - don't cause additional errors from error handling
      if (__DEV__) {
        console.warn('[Logger] Failed to send to Sentry:', sentryError);
      }
    }
  }

  /**
   * Log a network request
   */
  logRequest(method: string, url: string, params?: Record<string, any>) {
    this.debug(`API Request: ${method} ${url}`, params);
  }

  /**
   * Log a network response
   */
  logResponse(method: string, url: string, status: number, duration?: number) {
    const context = {
      status,
      ...(duration && { duration: `${duration}ms` }),
    };
    this.debug(`API Response: ${method} ${url}`, context);
  }

  /**
   * Log user action for analytics
   */
  logAction(action: string, params?: Record<string, any>) {
    this.info(`User Action: ${action}`, params);
  }

  /**
   * Log performance metric
   */
  logPerformance(metric: string, value: number, unit: string = 'ms') {
    this.debug(`Performance: ${metric}`, { value, unit });
  }
}

// Export singleton instance
export const logger = new Logger();

// Export default for convenience
export default logger;
