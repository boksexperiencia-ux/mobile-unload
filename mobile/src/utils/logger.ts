/**
 * Logger utility for NestQuest Mobile
 *
 * Provides centralized logging with different log levels
 * and automatic production safety (no logs in production)
 */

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
   * Always logs in production to capture critical issues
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

    // TODO: In production, send to error tracking service (e.g., Sentry, Bugsnag)
    // if (!__DEV__ && errorTrackingService) {
    //   errorTrackingService.captureException(error, { extra: context });
    // }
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
