/**
 * Analytics Service
 * Comprehensive analytics tracking for monetization and user behavior
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Event types for structured analytics
export type AnalyticsEventType =
  | 'app_open'
  | 'screen_view'
  | 'feature_used'
  | 'paywall_shown'
  | 'paywall_dismissed'
  | 'subscription_started'
  | 'subscription_cancelled'
  | 'subscription_renewed'
  | 'subscription_restored'
  | 'trial_started'
  | 'trial_converted'
  | 'trial_expired'
  | 'iap_purchased'
  | 'feature_locked'
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'onboarding_skipped'
  | 'user_engaged'
  | 'session_started'
  | 'session_ended';

export interface AnalyticsEvent {
  name: AnalyticsEventType;
  properties?: Record<string, any>;
  timestamp: Date;
  sessionId: string;
  userId?: string;
}

export interface UserProperties {
  userId: string;
  familyId?: string;
  registrationDate: Date;
  platform: 'ios' | 'android';
  appVersion: string;
  subscriptionTier: 'free' | 'plus' | 'family';
  country?: string;
  language?: string;
  familySize?: number;
  daysActive?: number;
  lastActiveDate?: Date;
}

export interface SessionData {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in seconds
  screenViews: number;
  events: number;
  crashed: boolean;
}

export interface MonetizationAnalytics {
  ltv: number;
  arpu: number;
  arppu: number; // Average Revenue Per Paying User
  conversionRate: number;
  trialConversionRate: number;
  churnRate: number;
  retentionRate: {
    day1: number;
    day7: number;
    day30: number;
  };
}

export interface FeatureEngagement {
  featureId: string;
  usageCount: number;
  lastUsed: Date;
  timeSpent: number; // in seconds
  conversionImpact: number; // 0-100 score
}

class AnalyticsService {
  private static instance: AnalyticsService;
  private currentSession: SessionData | null = null;
  private eventQueue: AnalyticsEvent[] = [];
  private userProperties: UserProperties | null = null;
  private isInitialized = false;
  private featureEngagement: Map<string, FeatureEngagement> = new Map();

  // Configuration
  private readonly BATCH_SIZE = 50;
  private readonly FLUSH_INTERVAL = 30000; // 30 seconds
  private flushTimer: ReturnType<typeof setTimeout> | null = null;

  // Critical events to track for monetization
  private readonly MONETIZATION_EVENTS = [
    'paywall_shown',
    'subscription_started',
    'trial_started',
    'trial_converted',
    'feature_locked'
  ];

  // High-value features that drive conversion
  private readonly HIGH_VALUE_FEATURES = [
    'ai_pet_interaction',
    'budget_insights',
    'meal_ai_suggestions',
    'family_analytics',
    'medical_tracking',
    'document_scanning'
  ];

  private constructor() {}

  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  async initialize(userId?: string): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load saved user properties
      const savedProps = await AsyncStorage.getItem('@analytics:userProperties');
      if (savedProps) {
        this.userProperties = JSON.parse(savedProps);
      } else if (userId) {
        this.userProperties = await this.createUserProperties(userId);
      }

      // Load feature engagement data
      const savedEngagement = await AsyncStorage.getItem('@analytics:featureEngagement');
      if (savedEngagement) {
        this.featureEngagement = new Map(JSON.parse(savedEngagement));
      }

      // Start a new session
      await this.startSession();

      // Set up flush timer
      this.startFlushTimer();

      this.isInitialized = true;
      console.log('[AnalyticsService] Initialized successfully');
    } catch (error) {
      console.error('[AnalyticsService] Initialization failed:', error);
    }
  }

  private async createUserProperties(userId: string): Promise<UserProperties> {
    return {
      userId,
      registrationDate: new Date(),
      platform: Platform.OS as 'ios' | 'android',
      appVersion: '1.0.0', // Get from app config
      subscriptionTier: 'free',
      daysActive: 0
    };
  }

  // Start a new session
  private async startSession(): Promise<void> {
    this.currentSession = {
      sessionId: this.generateSessionId(),
      startTime: new Date(),
      screenViews: 0,
      events: 0,
      crashed: false
    };

    await this.track('session_started');
  }

  // End current session
  async endSession(): Promise<void> {
    if (!this.currentSession) return;

    this.currentSession.endTime = new Date();
    this.currentSession.duration =
      (this.currentSession.endTime.getTime() - this.currentSession.startTime.getTime()) / 1000;

    await this.track('session_ended', {
      duration: this.currentSession.duration,
      screens_viewed: this.currentSession.screenViews,
      events_tracked: this.currentSession.events
    });

    // Flush any remaining events
    await this.flush();

    this.currentSession = null;
  }

  // Track an analytics event
  async track(
    eventName: AnalyticsEventType,
    properties?: Record<string, any>
  ): Promise<void> {
    if (!this.isInitialized) {
      console.warn('[AnalyticsService] Not initialized, skipping event:', eventName);
      return;
    }

    const event: AnalyticsEvent = {
      name: eventName,
      properties: {
        ...properties,
        platform: Platform.OS,
        subscription_tier: this.userProperties?.subscriptionTier || 'free'
      },
      timestamp: new Date(),
      sessionId: this.currentSession?.sessionId || 'unknown',
      userId: this.userProperties?.userId
    };

    // Add to queue
    this.eventQueue.push(event);

    // Update session stats
    if (this.currentSession) {
      this.currentSession.events++;
      if (eventName === 'screen_view') {
        this.currentSession.screenViews++;
      }
    }

    // Track monetization-critical events immediately
    if (this.MONETIZATION_EVENTS.includes(eventName)) {
      await this.trackMonetizationEvent(event);
    }

    // Check if we should flush
    if (this.eventQueue.length >= this.BATCH_SIZE) {
      await this.flush();
    }
  }

  // Track screen views
  async trackScreen(screenName: string, properties?: Record<string, any>): Promise<void> {
    await this.track('screen_view', {
      screen_name: screenName,
      ...properties
    });
  }

  // Track feature usage (critical for monetization)
  async trackFeatureUsage(
    featureId: string,
    duration?: number,
    properties?: Record<string, any>
  ): Promise<void> {
    // Update engagement map
    let engagement = this.featureEngagement.get(featureId);
    if (!engagement) {
      engagement = {
        featureId,
        usageCount: 0,
        lastUsed: new Date(),
        timeSpent: 0,
        conversionImpact: this.HIGH_VALUE_FEATURES.includes(featureId) ? 80 : 50
      };
    }

    engagement.usageCount++;
    engagement.lastUsed = new Date();
    if (duration) {
      engagement.timeSpent += duration;
    }

    this.featureEngagement.set(featureId, engagement);

    // Track event
    await this.track('feature_used', {
      feature_id: featureId,
      usage_count: engagement.usageCount,
      duration,
      is_premium: this.isPremiumFeature(featureId),
      ...properties
    });

    // Save engagement data
    await this.saveFeatureEngagement();
  }

  // Track paywall events (critical for conversion optimization)
  async trackPaywall(
    action: 'shown' | 'dismissed' | 'purchase_started' | 'purchase_completed',
    trigger: string,
    variant?: string
  ): Promise<void> {
    const eventMap = {
      shown: 'paywall_shown',
      dismissed: 'paywall_dismissed',
      purchase_started: 'subscription_started',
      purchase_completed: 'subscription_started'
    };

    await this.track(eventMap[action] as AnalyticsEventType, {
      trigger,
      variant,
      paywall_views_count: await this.getPaywallViewCount(),
      time_to_paywall: await this.getTimeToPaywall()
    });
  }

  // Track conversion funnel
  async trackFunnelStep(
    funnelName: string,
    step: string,
    stepNumber: number,
    properties?: Record<string, any>
  ): Promise<void> {
    await this.track('feature_used', {
      funnel_name: funnelName,
      funnel_step: step,
      funnel_step_number: stepNumber,
      ...properties
    });
  }

  // Update user properties
  async updateUserProperties(properties: Partial<UserProperties>): Promise<void> {
    if (!this.userProperties) return;

    this.userProperties = {
      ...this.userProperties,
      ...properties
    };

    await AsyncStorage.setItem(
      '@analytics:userProperties',
      JSON.stringify(this.userProperties)
    );
  }

  // Get monetization analytics
  async getMonetizationAnalytics(): Promise<MonetizationAnalytics> {
    // Calculate from stored events and user data
    // This would typically query your analytics backend
    return {
      ltv: await this.calculateLTV(),
      arpu: await this.calculateARPU(),
      arppu: await this.calculateARPPU(),
      conversionRate: await this.calculateConversionRate(),
      trialConversionRate: await this.calculateTrialConversionRate(),
      churnRate: await this.calculateChurnRate(),
      retentionRate: await this.calculateRetentionRates()
    };
  }

  // Calculate key metrics
  private async calculateLTV(): Promise<number> {
    // Simplified LTV calculation
    // Real implementation would use cohort analysis
    const avgSubscriptionValue = 7.49; // Blended average
    const avgLifetimeMonths = 8; // Industry average
    return avgSubscriptionValue * avgLifetimeMonths;
  }

  private async calculateARPU(): Promise<number> {
    // Average Revenue Per User
    // Would calculate from actual revenue data
    return 0.45; // Placeholder
  }

  private async calculateARPPU(): Promise<number> {
    // Average Revenue Per Paying User
    return 7.49; // Placeholder
  }

  private async calculateConversionRate(): Promise<number> {
    // Free to paid conversion rate
    return 5.2; // Placeholder percentage
  }

  private async calculateTrialConversionRate(): Promise<number> {
    // Trial to paid conversion rate
    return 25.0; // Placeholder percentage
  }

  private async calculateChurnRate(): Promise<number> {
    // Monthly churn rate
    return 8.5; // Placeholder percentage
  }

  private async calculateRetentionRates(): Promise<{
    day1: number;
    day7: number;
    day30: number;
  }> {
    return {
      day1: 65,
      day7: 45,
      day30: 32
    };
  }

  // Get feature engagement insights
  getFeatureEngagementInsights(): {
    mostUsed: string[];
    highConversion: string[];
    underutilized: string[];
  } {
    const features = Array.from(this.featureEngagement.values());

    // Sort by usage
    features.sort((a, b) => b.usageCount - a.usageCount);

    return {
      mostUsed: features.slice(0, 5).map(f => f.featureId),
      highConversion: features
        .filter(f => f.conversionImpact > 70)
        .map(f => f.featureId),
      underutilized: features
        .filter(f => f.usageCount < 5)
        .map(f => f.featureId)
    };
  }

  // Identify user segment for personalization
  async getUserSegment(): Promise<string> {
    if (!this.userProperties) return 'unknown';

    const engagement = await this.getEngagementLevel();
    const isPayer = this.userProperties.subscriptionTier !== 'free';

    if (isPayer) {
      return engagement > 70 ? 'power_user' : 'casual_payer';
    } else {
      if (engagement > 70) return 'engaged_free';
      if (engagement > 30) return 'active_free';
      return 'at_risk';
    }
  }

  // Calculate user engagement level (0-100)
  private async getEngagementLevel(): Promise<number> {
    if (!this.userProperties) return 0;

    // Factors: days active, features used, session duration
    const daysSinceRegistration =
      (Date.now() - new Date(this.userProperties.registrationDate).getTime()) /
      (1000 * 60 * 60 * 24);

    const activeRatio = (this.userProperties.daysActive || 0) / daysSinceRegistration;
    const featureUsage = this.featureEngagement.size / 20; // Normalize to 20 features

    return Math.min(100, (activeRatio * 60) + (featureUsage * 40));
  }

  // Helper methods
  private isPremiumFeature(featureId: string): boolean {
    const premiumFeatures = [
      'ai_pet_full',
      'analytics_dashboard',
      'medical_tracking',
      'document_scanning',
      'premium_themes',
      'export_data'
    ];
    return premiumFeatures.includes(featureId);
  }

  private async getPaywallViewCount(): Promise<number> {
    const stored = await AsyncStorage.getItem('@analytics:paywallViews');
    return stored ? parseInt(stored, 10) : 0;
  }

  private async getTimeToPaywall(): Promise<number> {
    if (!this.userProperties) return 0;

    const registrationTime = new Date(this.userProperties.registrationDate).getTime();
    return (Date.now() - registrationTime) / (1000 * 60); // Minutes
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Flush events to backend
  private async flush(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    try {
      // Send to analytics backend
      // For now, just log
      console.log('[AnalyticsService] Flushing', this.eventQueue.length, 'events');

      // Clear queue
      this.eventQueue = [];
    } catch (error) {
      console.error('[AnalyticsService] Flush failed:', error);
    }
  }

  // Start periodic flush timer
  private startFlushTimer(): void {
    if (this.flushTimer) return;

    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.FLUSH_INTERVAL);
  }

  // Track monetization-critical events
  private async trackMonetizationEvent(event: AnalyticsEvent): Promise<void> {
    // These events should be sent immediately to your backend
    console.log('[AnalyticsService] Critical monetization event:', event);

    // Update local monetization metrics
    const metrics = await AsyncStorage.getItem('@analytics:monetizationMetrics');
    const parsed = metrics ? JSON.parse(metrics) : {};

    parsed[event.name] = (parsed[event.name] || 0) + 1;
    parsed.lastUpdated = new Date();

    await AsyncStorage.setItem(
      '@analytics:monetizationMetrics',
      JSON.stringify(parsed)
    );
  }

  // Save feature engagement data
  private async saveFeatureEngagement(): Promise<void> {
    const data = Array.from(this.featureEngagement.entries());
    await AsyncStorage.setItem(
      '@analytics:featureEngagement',
      JSON.stringify(data)
    );
  }
}

export default AnalyticsService.getInstance();