import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Application from 'expo-application';

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp: number;
  sessionId: string;
  userId?: string;
}

export interface UserProperties {
  userId: string;
  familyId?: string;
  userRole?: string;
  appVersion: string;
  platform: string;
  deviceModel?: string;
  osVersion?: string;
  firstLaunch: number;
  lastActive: number;
}

export interface SessionInfo {
  sessionId: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  screenViews: number;
  events: number;
  crashes: number;
}

export interface AnalyticsConfig {
  enabled: boolean;
  batchSize: number;
  flushInterval: number; // milliseconds
  maxRetries: number;
  endpoint?: string;
  apiKey?: string;
}

// Default configuration
const DEFAULT_CONFIG: AnalyticsConfig = {
  enabled: true,
  batchSize: 20,
  flushInterval: 30000, // 30 seconds
  maxRetries: 3,
};

class AnalyticsManager {
  private config: AnalyticsConfig = DEFAULT_CONFIG;
  private currentSession: SessionInfo | null = null;
  private eventQueue: AnalyticsEvent[] = [];
  private userProperties: UserProperties | null = null;
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private isInitialized = false;

  // Initialize analytics
  async initialize(config?: Partial<AnalyticsConfig>): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Merge configuration
      this.config = { ...DEFAULT_CONFIG, ...config };

      // Load user properties
      await this.loadUserProperties();

      // Start new session
      await this.startSession();

      // Setup flush timer
      this.setupFlushTimer();

      // Load queued events
      await this.loadQueuedEvents();

      this.isInitialized = true;
      console.log('Analytics service initialized');
    } catch (error) {
      console.error('Failed to initialize analytics:', error);
      throw error;
    }
  }

  // Track event
  async trackEvent(name: string, properties?: Record<string, any>): Promise<void> {
    if (!this.config.enabled || !this.currentSession) return;

    try {
      const event: AnalyticsEvent = {
        name,
        properties: {
          ...properties,
          platform: Platform.OS,
          appVersion: this.userProperties?.appVersion,
          sessionId: this.currentSession.sessionId,
        },
        timestamp: Date.now(),
        sessionId: this.currentSession.sessionId,
        userId: this.userProperties?.userId,
      };

      // Add to queue
      this.eventQueue.push(event);
      
      // Update session stats
      this.currentSession.events++;

      // Save queue
      await this.saveQueuedEvents();

      // Flush if batch size reached
      if (this.eventQueue.length >= this.config.batchSize) {
        await this.flush();
      }

      console.log('Event tracked:', name, properties);
    } catch (error) {
      console.error('Failed to track event:', error);
    }
  }

  // Track screen view
  async trackScreenView(screenName: string, properties?: Record<string, any>): Promise<void> {
    if (!this.currentSession) return;

    this.currentSession.screenViews++;
    
    await this.trackEvent('screen_view', {
      screen_name: screenName,
      ...properties,
    });
  }

  // Track user action
  async trackUserAction(action: string, target: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('user_action', {
      action,
      target,
      ...properties,
    });
  }

  // Track performance metric
  async trackPerformance(metric: string, value: number, unit: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('performance_metric', {
      metric,
      value,
      unit,
      ...properties,
    });
  }

  // Track error
  async trackError(error: Error, context?: Record<string, any>): Promise<void> {
    if (!this.currentSession) return;

    this.currentSession.crashes++;

    await this.trackEvent('error', {
      error_name: error.name,
      error_message: error.message,
      error_stack: error.stack,
      ...context,
    });
  }

  // Track feature usage
  async trackFeatureUsage(feature: string, action: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('feature_usage', {
      feature,
      action,
      ...properties,
    });
  }

  // Track conversion event
  async trackConversion(event: string, value?: number, currency?: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('conversion', {
      conversion_event: event,
      value,
      currency,
      ...properties,
    });
  }

  // Set user properties
  async setUserProperties(properties: Partial<UserProperties>): Promise<void> {
    if (!this.userProperties) {
      await this.loadUserProperties();
    }

    this.userProperties = {
      ...this.userProperties!,
      ...properties,
      lastActive: Date.now(),
    };

    await this.saveUserProperties();
    console.log('User properties updated:', properties);
  }

  // Set user ID
  async setUserId(userId: string): Promise<void> {
    await this.setUserProperties({ userId });
  }

  // Start new session
  private async startSession(): Promise<void> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.currentSession = {
      sessionId,
      startTime: Date.now(),
      screenViews: 0,
      events: 0,
      crashes: 0,
    };

    await this.trackEvent('session_start', {
      session_id: sessionId,
    });

    console.log('New session started:', sessionId);
  }

  // End current session
  async endSession(): Promise<void> {
    if (!this.currentSession) return;

    const endTime = Date.now();
    const duration = endTime - this.currentSession.startTime;

    this.currentSession.endTime = endTime;
    this.currentSession.duration = duration;

    await this.trackEvent('session_end', {
      session_id: this.currentSession.sessionId,
      duration,
      screen_views: this.currentSession.screenViews,
      events: this.currentSession.events,
      crashes: this.currentSession.crashes,
    });

    // Flush remaining events
    await this.flush();

    console.log('Session ended:', this.currentSession.sessionId, `${duration}ms`);
    this.currentSession = null;
  }

  // Flush events to server
  async flush(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    try {
      const events = [...this.eventQueue];
      this.eventQueue = [];

      // Save updated queue
      await this.saveQueuedEvents();

      // Send events to server
      if (this.config.endpoint && this.config.apiKey) {
        await this.sendEventsToServer(events);
      } else {
        // Log events for development
        console.log('Analytics events (no endpoint configured):', events);
      }

      console.log(`Flushed ${events.length} analytics events`);
    } catch (error) {
      console.error('Failed to flush analytics events:', error);
      
      // Re-add events to queue for retry
      this.eventQueue.unshift(...this.eventQueue);
      await this.saveQueuedEvents();
    }
  }

  // Send events to server
  private async sendEventsToServer(events: AnalyticsEvent[]): Promise<void> {
    if (!this.config.endpoint || !this.config.apiKey) return;

    const payload = {
      events,
      user_properties: this.userProperties,
      timestamp: Date.now(),
    };

    const response = await fetch(this.config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Analytics API error: ${response.status} ${response.statusText}`);
    }
  }

  // Setup flush timer
  private setupFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.config.flushInterval);
  }

  // Load user properties
  private async loadUserProperties(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('analytics_user_properties');
      if (stored) {
        this.userProperties = JSON.parse(stored);
      } else {
        // Create new user properties
        this.userProperties = await this.createUserProperties();
        await this.saveUserProperties();
      }
    } catch (error) {
      console.error('Failed to load user properties:', error);
      this.userProperties = await this.createUserProperties();
    }
  }

  // Create new user properties
  private async createUserProperties(): Promise<UserProperties> {
    const appVersion = Application.nativeApplicationVersion || '1.0.0';
    const deviceModel = Device.modelName || 'Unknown';
    const osVersion = Device.osVersion || 'Unknown';

    return {
      userId: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      appVersion,
      platform: Platform.OS,
      deviceModel,
      osVersion,
      firstLaunch: Date.now(),
      lastActive: Date.now(),
    };
  }

  // Save user properties
  private async saveUserProperties(): Promise<void> {
    if (!this.userProperties) return;

    try {
      await AsyncStorage.setItem('analytics_user_properties', JSON.stringify(this.userProperties));
    } catch (error) {
      console.error('Failed to save user properties:', error);
    }
  }

  // Load queued events
  private async loadQueuedEvents(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('analytics_event_queue');
      if (stored) {
        this.eventQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load queued events:', error);
      this.eventQueue = [];
    }
  }

  // Save queued events
  private async saveQueuedEvents(): Promise<void> {
    try {
      await AsyncStorage.setItem('analytics_event_queue', JSON.stringify(this.eventQueue));
    } catch (error) {
      console.error('Failed to save queued events:', error);
    }
  }

  // Get analytics summary
  getAnalyticsSummary(): {
    isEnabled: boolean;
    queuedEvents: number;
    currentSession: SessionInfo | null;
    userProperties: UserProperties | null;
  } {
    return {
      isEnabled: this.config.enabled,
      queuedEvents: this.eventQueue.length,
      currentSession: this.currentSession,
      userProperties: this.userProperties,
    };
  }

  // Update configuration
  updateConfig(config: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (config.flushInterval) {
      this.setupFlushTimer();
    }
  }

  // Enable/disable analytics
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    
    if (!enabled) {
      // Clear queue and stop timer
      this.eventQueue = [];
      if (this.flushTimer) {
        clearInterval(this.flushTimer);
        this.flushTimer = null;
      }
    } else if (!this.flushTimer) {
      // Restart timer
      this.setupFlushTimer();
    }
  }

  // Clear all analytics data
  async clearData(): Promise<void> {
    this.eventQueue = [];
    await AsyncStorage.multiRemove([
      'analytics_user_properties',
      'analytics_event_queue',
    ]);
    
    // Create new user properties
    this.userProperties = await this.createUserProperties();
    await this.saveUserProperties();
    
    console.log('Analytics data cleared');
  }

  // Destroy analytics service
  async destroy(): Promise<void> {
    if (this.currentSession) {
      await this.endSession();
    }

    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    await this.flush();
    this.isInitialized = false;
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsManager();