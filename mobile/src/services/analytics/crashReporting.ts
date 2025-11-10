import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import { analyticsService } from './analyticsService';

export interface CrashReport {
  id: string;
  timestamp: number;
  error: {
    name: string;
    message: string;
    stack?: string;
  };
  context: {
    userId?: string;
    sessionId?: string;
    screen?: string;
    userAgent: string;
    platform: string;
    appVersion: string;
    deviceModel?: string;
    osVersion?: string;
    memoryUsage?: any;
    networkStatus?: string;
  };
  breadcrumbs: Breadcrumb[];
  tags: Record<string, string>;
  extra: Record<string, any>;
}

export interface Breadcrumb {
  timestamp: number;
  message: string;
  category: string;
  level: 'debug' | 'info' | 'warning' | 'error';
  data?: Record<string, any>;
}

export interface CrashReportingConfig {
  enabled: boolean;
  maxBreadcrumbs: number;
  maxReports: number;
  autoSend: boolean;
  endpoint?: string;
  apiKey?: string;
}

// Default configuration
const DEFAULT_CONFIG: CrashReportingConfig = {
  enabled: true,
  maxBreadcrumbs: 50,
  maxReports: 10,
  autoSend: true,
};

class CrashReportingManager {
  private config: CrashReportingConfig = DEFAULT_CONFIG;
  private breadcrumbs: Breadcrumb[] = [];
  private crashReports: CrashReport[] = [];
  private tags: Record<string, string> = {};
  private extra: Record<string, any> = {};
  private isInitialized = false;
  private originalErrorHandler: any = null;

  // Initialize crash reporting
  async initialize(config?: Partial<CrashReportingConfig>): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Merge configuration
      this.config = { ...DEFAULT_CONFIG, ...config };

      // Load stored data
      await this.loadStoredData();

      // Setup error handlers
      this.setupErrorHandlers();

      // Add initial breadcrumb
      this.addBreadcrumb('Crash reporting initialized', 'system', 'info');

      this.isInitialized = true;
      console.log('Crash reporting initialized');
    } catch (error) {
      console.error('Failed to initialize crash reporting:', error);
      throw error;
    }
  }

  // Setup error handlers
  private setupErrorHandlers(): void {
    // Store original error handler
    this.originalErrorHandler = ErrorUtils.getGlobalHandler();

    // Set custom error handler
    ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
      console.error('Global error caught:', error);
      
      // Report crash
      this.reportCrash(error, { isFatal });

      // Call original handler
      if (this.originalErrorHandler) {
        this.originalErrorHandler(error, isFatal);
      }
    });

    // Handle unhandled promise rejections
    const originalHandler = (global as any).onunhandledrejection;
    const self = this;
    (global as any).onunhandledrejection = (event: any) => {
      console.error('Unhandled promise rejection:', event.reason);

      const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
      self.reportCrash(error, { type: 'unhandled_promise_rejection' });

      if (originalHandler) {
        originalHandler.call(global as any, event);
      }
    };
  }

  // Report crash
  async reportCrash(error: Error, context?: Record<string, any>): Promise<string> {
    if (!this.config.enabled) return '';

    try {
      const crashReport = await this.createCrashReport(error, context);
      
      // Add to reports
      this.crashReports.push(crashReport);
      
      // Limit number of stored reports
      if (this.crashReports.length > this.config.maxReports) {
        this.crashReports = this.crashReports.slice(-this.config.maxReports);
      }

      // Save to storage
      await this.saveCrashReports();

      // Track in analytics
      await analyticsService.trackError(error, context);

      // Auto-send if enabled
      if (this.config.autoSend) {
        await this.sendCrashReport(crashReport);
      }

      console.log('Crash reported:', crashReport.id);
      return crashReport.id;
    } catch (reportError) {
      console.error('Failed to report crash:', reportError);
      return '';
    }
  }

  // Create crash report
  private async createCrashReport(error: Error, context?: Record<string, any>): Promise<CrashReport> {
    const id = `crash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = Date.now();

    // Get device info
    const deviceModel = Device.modelName || 'Unknown';
    const osVersion = Device.osVersion || 'Unknown';

    // Get memory usage if available
    let memoryUsage;
    try {
      if ((global as any).performance && ((global as any).performance as any).memory) {
        memoryUsage = ((global as any).performance as any).memory;
      }
    } catch (e) {
      // Memory info not available
    }

    // Get network status
    let networkStatus = 'unknown';
    try {
      const NetInfo = require('@react-native-community/netinfo');
      const netInfo = await NetInfo.fetch();
      networkStatus = netInfo.isConnected ? 'connected' : 'disconnected';
    } catch (e) {
      // NetInfo not available
    }

    return {
      id,
      timestamp,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      context: {
        ...context,
        userAgent: `${Platform.OS}/${osVersion}`,
        platform: Platform.OS,
        appVersion: '1.0.0', // TODO: Get from app config
        deviceModel,
        osVersion,
        memoryUsage,
        networkStatus,
      },
      breadcrumbs: [...this.breadcrumbs],
      tags: { ...this.tags },
      extra: { ...this.extra },
    };
  }

  // Add breadcrumb
  addBreadcrumb(
    message: string,
    category: string = 'default',
    level: Breadcrumb['level'] = 'info',
    data?: Record<string, any>
  ): void {
    if (!this.config.enabled) return;

    const breadcrumb: Breadcrumb = {
      timestamp: Date.now(),
      message,
      category,
      level,
      data,
    };

    this.breadcrumbs.push(breadcrumb);

    // Limit breadcrumbs
    if (this.breadcrumbs.length > this.config.maxBreadcrumbs) {
      this.breadcrumbs = this.breadcrumbs.slice(-this.config.maxBreadcrumbs);
    }
  }

  // Add navigation breadcrumb
  addNavigationBreadcrumb(from: string, to: string): void {
    this.addBreadcrumb(`Navigation: ${from} → ${to}`, 'navigation', 'info', {
      from,
      to,
    });
  }

  // Add user action breadcrumb
  addUserActionBreadcrumb(action: string, target: string, data?: Record<string, any>): void {
    this.addBreadcrumb(`User action: ${action} on ${target}`, 'user', 'info', {
      action,
      target,
      ...data,
    });
  }

  // Add API breadcrumb
  addApiBreadcrumb(method: string, url: string, status: number, duration: number): void {
    this.addBreadcrumb(
      `API: ${method} ${url} (${status})`,
      'api',
      status >= 400 ? 'error' : 'info',
      {
        method,
        url,
        status,
        duration,
      }
    );
  }

  // Set tag
  setTag(key: string, value: string): void {
    this.tags[key] = value;
  }

  // Set tags
  setTags(tags: Record<string, string>): void {
    this.tags = { ...this.tags, ...tags };
  }

  // Set extra data
  setExtra(key: string, value: any): void {
    this.extra[key] = value;
  }

  // Set user context
  setUserContext(userId: string, email?: string, username?: string): void {
    this.setTags({
      userId,
      ...(email && { email }),
      ...(username && { username }),
    });
  }

  // Clear breadcrumbs
  clearBreadcrumbs(): void {
    this.breadcrumbs = [];
  }

  // Get crash reports
  getCrashReports(): CrashReport[] {
    return [...this.crashReports];
  }

  // Send crash report to server
  async sendCrashReport(report: CrashReport): Promise<void> {
    if (!this.config.endpoint || !this.config.apiKey) {
      console.log('Crash report (no endpoint configured):', report);
      return;
    }

    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`Crash reporting API error: ${response.status} ${response.statusText}`);
      }

      console.log('Crash report sent:', report.id);
    } catch (error) {
      console.error('Failed to send crash report:', error);
      throw error;
    }
  }

  // Send all pending crash reports
  async sendAllReports(): Promise<void> {
    const pendingReports = this.crashReports.filter(report => !report.extra.sent);
    
    for (const report of pendingReports) {
      try {
        await this.sendCrashReport(report);
        report.extra.sent = true;
      } catch (error) {
        console.error('Failed to send crash report:', report.id, error);
      }
    }

    await this.saveCrashReports();
  }

  // Load stored data
  private async loadStoredData(): Promise<void> {
    try {
      // Load crash reports
      const storedReports = await AsyncStorage.getItem('crash_reports');
      if (storedReports) {
        this.crashReports = JSON.parse(storedReports);
      }

      // Load breadcrumbs
      const storedBreadcrumbs = await AsyncStorage.getItem('crash_breadcrumbs');
      if (storedBreadcrumbs) {
        this.breadcrumbs = JSON.parse(storedBreadcrumbs);
      }
    } catch (error) {
      console.error('Failed to load crash reporting data:', error);
    }
  }

  // Save crash reports
  private async saveCrashReports(): Promise<void> {
    try {
      await AsyncStorage.setItem('crash_reports', JSON.stringify(this.crashReports));
    } catch (error) {
      console.error('Failed to save crash reports:', error);
    }
  }

  // Save breadcrumbs
  private async saveBreadcrumbs(): Promise<void> {
    try {
      await AsyncStorage.setItem('crash_breadcrumbs', JSON.stringify(this.breadcrumbs));
    } catch (error) {
      console.error('Failed to save breadcrumbs:', error);
    }
  }

  // Get crash reporting summary
  getCrashReportingSummary(): {
    isEnabled: boolean;
    totalReports: number;
    pendingReports: number;
    breadcrumbCount: number;
    tags: Record<string, string>;
  } {
    const pendingReports = this.crashReports.filter(report => !report.extra.sent).length;

    return {
      isEnabled: this.config.enabled,
      totalReports: this.crashReports.length,
      pendingReports,
      breadcrumbCount: this.breadcrumbs.length,
      tags: { ...this.tags },
    };
  }

  // Update configuration
  updateConfig(config: Partial<CrashReportingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Enable/disable crash reporting
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  // Clear all crash data
  async clearData(): Promise<void> {
    this.crashReports = [];
    this.breadcrumbs = [];
    this.tags = {};
    this.extra = {};

    await AsyncStorage.multiRemove(['crash_reports', 'crash_breadcrumbs']);
    console.log('Crash reporting data cleared');
  }

  // Test crash reporting
  testCrash(): void {
    const testError = new Error('Test crash for crash reporting');
    this.reportCrash(testError, { test: true });
  }

  // Destroy crash reporting
  destroy(): void {
    // Restore original error handler
    if (this.originalErrorHandler) {
      ErrorUtils.setGlobalHandler(this.originalErrorHandler);
    }

    this.isInitialized = false;
  }
}

// Export singleton instance
export const crashReporting = new CrashReportingManager();