import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { analyticsService } from './analyticsService';

export interface FeatureUsage {
  featureId: string;
  featureName: string;
  category: string;
  usageCount: number;
  uniqueUsers: Set<string>;
  totalTimeSpent: number; // milliseconds
  averageSessionTime: number;
  lastUsed: number;
  firstUsed: number;
  usageByDay: Record<string, number>;
  usageByHour: Record<string, number>;
  conversionEvents: FeatureConversion[];
  dropoffPoints: FeatureDropoff[];
}

export interface FeatureConversion {
  eventName: string;
  count: number;
  conversionRate: number;
  averageTimeToConvert: number;
}

export interface FeatureDropoff {
  step: string;
  dropoffRate: number;
  usersDropped: number;
  totalUsers: number;
}

export interface FeatureSession {
  featureId: string;
  userId: string;
  sessionId: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  actions: FeatureAction[];
  completed: boolean;
  exitPoint?: string;
}

export interface FeatureAction {
  actionId: string;
  actionName: string;
  timestamp: number;
  properties: Record<string, any>;
  duration?: number;
}

export interface FeatureInsight {
  type: 'usage_trend' | 'adoption_rate' | 'engagement_drop' | 'conversion_opportunity' | 'performance_issue';
  featureId: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
  impact: number; // 0-100
  confidence: number; // 0-100
  data: Record<string, any>;
  timestamp: number;
}

export interface FeatureFunnel {
  funnelId: string;
  name: string;
  steps: FunnelStep[];
  conversionRate: number;
  dropoffAnalysis: DropoffAnalysis[];
}

export interface FunnelStep {
  stepId: string;
  name: string;
  eventName: string;
  users: number;
  conversionRate: number;
  averageTimeToNext?: number;
}

export interface DropoffAnalysis {
  fromStep: string;
  toStep: string;
  dropoffRate: number;
  commonExitPoints: string[];
  recommendations: string[];
}

class FeatureUsageAnalyticsManager {
  private featureUsages: Map<string, FeatureUsage> = new Map();
  private activeSessions: Map<string, FeatureSession> = new Map();
  private insights: FeatureInsight[] = [];
  private funnels: FeatureFunnel[] = [];
  private isInitialized = false;

  // Initialize feature usage analytics
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load stored data
      await this.loadStoredData();

      // Setup periodic analysis
      this.setupPeriodicAnalysis();

      // Setup default funnels
      this.setupDefaultFunnels();

      this.isInitialized = true;
      console.log('Feature usage analytics initialized');
    } catch (error) {
      console.error('Failed to initialize feature usage analytics:', error);
      throw error;
    }
  }

  // Track feature usage start
  async startFeatureUsage(
    featureId: string,
    featureName: string,
    category: string,
    userId?: string,
    properties?: Record<string, any>
  ): Promise<string> {
    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const currentUserId = userId || this.getCurrentUserId();

      // Create feature session
      const session: FeatureSession = {
        featureId,
        userId: currentUserId,
        sessionId,
        startTime: Date.now(),
        actions: [],
        completed: false,
      };

      this.activeSessions.set(sessionId, session);

      // Update feature usage
      await this.updateFeatureUsage(featureId, featureName, category, currentUserId);

      // Track in analytics
      await analyticsService.trackFeatureUsage(featureId, 'start', {
        feature_name: featureName,
        category,
        session_id: sessionId,
        ...properties,
      });

      console.log(`Feature usage started: ${featureId} - ${sessionId}`);
      return sessionId;
    } catch (error) {
      console.error('Failed to start feature usage tracking:', error);
      return '';
    }
  }

  // Track feature action
  async trackFeatureAction(
    sessionId: string,
    actionId: string,
    actionName: string,
    properties?: Record<string, any>
  ): Promise<void> {
    try {
      const session = this.activeSessions.get(sessionId);
      if (!session) return;

      const action: FeatureAction = {
        actionId,
        actionName,
        timestamp: Date.now(),
        properties: properties || {},
      };

      session.actions.push(action);

      // Track in analytics
      await analyticsService.trackFeatureUsage(session.featureId, actionName, {
        action_id: actionId,
        session_id: sessionId,
        step_number: session.actions.length,
        ...properties,
      });

      console.log(`Feature action tracked: ${session.featureId} - ${actionName}`);
    } catch (error) {
      console.error('Failed to track feature action:', error);
    }
  }

  // End feature usage
  async endFeatureUsage(
    sessionId: string,
    completed: boolean = false,
    exitPoint?: string,
    properties?: Record<string, any>
  ): Promise<void> {
    try {
      const session = this.activeSessions.get(sessionId);
      if (!session) return;

      const endTime = Date.now();
      const duration = endTime - session.startTime;

      // Update session
      session.endTime = endTime;
      session.duration = duration;
      session.completed = completed;
      session.exitPoint = exitPoint;

      // Update feature usage stats
      const usage = this.featureUsages.get(session.featureId);
      if (usage) {
        usage.totalTimeSpent += duration;
        usage.averageSessionTime = usage.totalTimeSpent / usage.usageCount;
        usage.lastUsed = endTime;
      }

      // Remove from active sessions
      this.activeSessions.delete(sessionId);

      // Save data
      await this.saveFeatureUsages();

      // Track in analytics
      await analyticsService.trackFeatureUsage(session.featureId, 'end', {
        session_id: sessionId,
        duration,
        completed,
        exit_point: exitPoint,
        actions_count: session.actions.length,
        ...properties,
      });

      console.log(`Feature usage ended: ${session.featureId} - ${duration}ms`);
    } catch (error) {
      console.error('Failed to end feature usage tracking:', error);
    }
  }

  // Track feature conversion
  async trackFeatureConversion(
    featureId: string,
    eventName: string,
    sessionId?: string,
    properties?: Record<string, any>
  ): Promise<void> {
    try {
      const usage = this.featureUsages.get(featureId);
      if (!usage) return;

      // Find or create conversion event
      let conversion = usage.conversionEvents.find(c => c.eventName === eventName);
      if (!conversion) {
        conversion = {
          eventName,
          count: 0,
          conversionRate: 0,
          averageTimeToConvert: 0,
        };
        usage.conversionEvents.push(conversion);
      }

      conversion.count++;
      conversion.conversionRate = (conversion.count / usage.usageCount) * 100;

      // Calculate time to convert if session provided
      if (sessionId) {
        const session = this.activeSessions.get(sessionId);
        if (session) {
          const timeToConvert = Date.now() - session.startTime;
          conversion.averageTimeToConvert = 
            (conversion.averageTimeToConvert * (conversion.count - 1) + timeToConvert) / conversion.count;
        }
      }

      await this.saveFeatureUsages();

      // Track in analytics
      await analyticsService.trackConversion(eventName, undefined, undefined, {
        feature_id: featureId,
        session_id: sessionId,
        ...properties,
      });

      console.log(`Feature conversion tracked: ${featureId} - ${eventName}`);
    } catch (error) {
      console.error('Failed to track feature conversion:', error);
    }
  }

  // Analyze feature usage patterns
  async analyzeUsagePatterns(): Promise<FeatureInsight[]> {
    const insights: FeatureInsight[] = [];

    for (const [featureId, usage] of this.featureUsages) {
      // Analyze usage trends
      const trendInsights = this.analyzeTrends(featureId, usage);
      insights.push(...trendInsights);

      // Analyze adoption rates
      const adoptionInsights = this.analyzeAdoption(featureId, usage);
      insights.push(...adoptionInsights);

      // Analyze engagement drops
      const engagementInsights = this.analyzeEngagement(featureId, usage);
      insights.push(...engagementInsights);

      // Analyze conversion opportunities
      const conversionInsights = this.analyzeConversions(featureId, usage);
      insights.push(...conversionInsights);
    }

    // Store insights
    this.insights = insights;
    await this.saveInsights();

    return insights;
  }

  // Get feature usage statistics
  getFeatureStats(featureId: string): FeatureUsage | null {
    return this.featureUsages.get(featureId) || null;
  }

  // Get all feature usage statistics
  getAllFeatureStats(): FeatureUsage[] {
    return Array.from(this.featureUsages.values());
  }

  // Get top features by usage
  getTopFeatures(limit: number = 10): FeatureUsage[] {
    return Array.from(this.featureUsages.values())
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit);
  }

  // Get least used features
  getLeastUsedFeatures(limit: number = 10): FeatureUsage[] {
    return Array.from(this.featureUsages.values())
      .sort((a, b) => a.usageCount - b.usageCount)
      .slice(0, limit);
  }

  // Get features by category
  getFeaturesByCategory(category: string): FeatureUsage[] {
    return Array.from(this.featureUsages.values())
      .filter(usage => usage.category === category);
  }

  // Get usage insights
  getUsageInsights(): FeatureInsight[] {
    return [...this.insights];
  }

  // Get critical insights
  getCriticalInsights(): FeatureInsight[] {
    return this.insights.filter(insight => insight.severity === 'critical');
  }

  // Create feature funnel
  async createFunnel(
    funnelId: string,
    name: string,
    steps: Omit<FunnelStep, 'users' | 'conversionRate'>[]
  ): Promise<void> {
    const funnel: FeatureFunnel = {
      funnelId,
      name,
      steps: steps.map(step => ({
        ...step,
        users: 0,
        conversionRate: 0,
      })),
      conversionRate: 0,
      dropoffAnalysis: [],
    };

    this.funnels.push(funnel);
    await this.analyzeFunnel(funnelId);
    await this.saveFunnels();
  }

  // Analyze funnel performance
  async analyzeFunnel(funnelId: string): Promise<FeatureFunnel | null> {
    const funnel = this.funnels.find(f => f.funnelId === funnelId);
    if (!funnel) return null;

    // This would typically query analytics data
    // For now, we'll use simplified logic based on stored usage data

    let previousStepUsers = 0;
    const dropoffAnalysis: DropoffAnalysis[] = [];

    for (let i = 0; i < funnel.steps.length; i++) {
      const step = funnel.steps[i];
      
      // Count users who completed this step (simplified)
      step.users = Math.floor(Math.random() * 1000); // Mock data
      
      if (i === 0) {
        step.conversionRate = 100;
        previousStepUsers = step.users;
      } else {
        step.conversionRate = previousStepUsers > 0 ? (step.users / previousStepUsers) * 100 : 0;
        
        // Analyze dropoff
        const dropoffRate = 100 - step.conversionRate;
        if (dropoffRate > 20) { // Significant dropoff
          dropoffAnalysis.push({
            fromStep: funnel.steps[i - 1].stepId,
            toStep: step.stepId,
            dropoffRate,
            commonExitPoints: ['back_button', 'app_background', 'error'],
            recommendations: [
              'Simplify the user flow',
              'Add progress indicators',
              'Improve error handling',
            ],
          });
        }
        
        previousStepUsers = step.users;
      }
    }

    // Calculate overall conversion rate
    const firstStep = funnel.steps[0];
    const lastStep = funnel.steps[funnel.steps.length - 1];
    funnel.conversionRate = firstStep.users > 0 ? (lastStep.users / firstStep.users) * 100 : 0;
    funnel.dropoffAnalysis = dropoffAnalysis;

    await this.saveFunnels();
    return funnel;
  }

  // Get funnel analysis
  getFunnelAnalysis(funnelId: string): FeatureFunnel | null {
    return this.funnels.find(f => f.funnelId === funnelId) || null;
  }

  // Get all funnels
  getAllFunnels(): FeatureFunnel[] {
    return [...this.funnels];
  }

  // Generate usage report
  generateUsageReport(): string {
    const totalFeatures = this.featureUsages.size;
    const totalUsage = Array.from(this.featureUsages.values()).reduce((sum, usage) => sum + usage.usageCount, 0);
    const topFeatures = this.getTopFeatures(5);
    const criticalInsights = this.getCriticalInsights();

    let report = '# Feature Usage Analytics Report\n\n';
    report += `## Summary\n`;
    report += `- Total Features Tracked: ${totalFeatures}\n`;
    report += `- Total Usage Events: ${totalUsage}\n`;
    report += `- Critical Insights: ${criticalInsights.length}\n\n`;

    report += `## Top Features\n`;
    topFeatures.forEach((feature, index) => {
      report += `${index + 1}. ${feature.featureName} (${feature.category}): ${feature.usageCount} uses\n`;
    });

    if (criticalInsights.length > 0) {
      report += `\n## Critical Insights\n`;
      criticalInsights.forEach(insight => {
        report += `- **${insight.title}**: ${insight.description}\n`;
        report += `  - Recommendation: ${insight.recommendation}\n`;
      });
    }

    return report;
  }

  // Update feature usage
  private async updateFeatureUsage(
    featureId: string,
    featureName: string,
    category: string,
    userId: string
  ): Promise<void> {
    let usage = this.featureUsages.get(featureId);
    
    if (!usage) {
      usage = {
        featureId,
        featureName,
        category,
        usageCount: 0,
        uniqueUsers: new Set(),
        totalTimeSpent: 0,
        averageSessionTime: 0,
        lastUsed: Date.now(),
        firstUsed: Date.now(),
        usageByDay: {},
        usageByHour: {},
        conversionEvents: [],
        dropoffPoints: [],
      };
      this.featureUsages.set(featureId, usage);
    }

    // Update usage stats
    usage.usageCount++;
    usage.uniqueUsers.add(userId);
    usage.lastUsed = Date.now();

    // Update usage by day
    const day = new Date().toISOString().split('T')[0];
    usage.usageByDay[day] = (usage.usageByDay[day] || 0) + 1;

    // Update usage by hour
    const hour = new Date().getHours().toString();
    usage.usageByHour[hour] = (usage.usageByHour[hour] || 0) + 1;

    await this.saveFeatureUsages();
  }

  // Analyze trends
  private analyzeTrends(featureId: string, usage: FeatureUsage): FeatureInsight[] {
    const insights: FeatureInsight[] = [];

    // Check for declining usage
    const recentDays = Object.entries(usage.usageByDay)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7);

    if (recentDays.length >= 3) {
      const trend = this.calculateTrend(recentDays.map(([, count]) => count));
      
      if (trend < -0.3) { // Declining trend
        insights.push({
          type: 'usage_trend',
          featureId,
          title: `Declining Usage: ${usage.featureName}`,
          description: `Usage has declined by ${Math.abs(trend * 100).toFixed(1)}% over the past week`,
          severity: trend < -0.5 ? 'high' : 'medium',
          recommendation: 'Investigate user feedback and consider feature improvements',
          impact: Math.abs(trend) * 100,
          confidence: 80,
          data: { trend, recentUsage: recentDays },
          timestamp: Date.now(),
        });
      }
    }

    return insights;
  }

  // Analyze adoption
  private analyzeAdoption(featureId: string, usage: FeatureUsage): FeatureInsight[] {
    const insights: FeatureInsight[] = [];

    // Check for low adoption
    const totalUsers = 1000; // Would get from user analytics
    const adoptionRate = (usage.uniqueUsers.size / totalUsers) * 100;

    if (adoptionRate < 10) { // Low adoption
      insights.push({
        type: 'adoption_rate',
        featureId,
        title: `Low Adoption: ${usage.featureName}`,
        description: `Only ${adoptionRate.toFixed(1)}% of users have tried this feature`,
        severity: adoptionRate < 5 ? 'high' : 'medium',
        recommendation: 'Improve feature discoverability and onboarding',
        impact: 100 - adoptionRate,
        confidence: 90,
        data: { adoptionRate, uniqueUsers: usage.uniqueUsers.size, totalUsers },
        timestamp: Date.now(),
      });
    }

    return insights;
  }

  // Analyze engagement
  private analyzeEngagement(featureId: string, usage: FeatureUsage): FeatureInsight[] {
    const insights: FeatureInsight[] = [];

    // Check for low engagement (short session times)
    if (usage.averageSessionTime < 30000 && usage.usageCount > 10) { // Less than 30 seconds
      insights.push({
        type: 'engagement_drop',
        featureId,
        title: `Low Engagement: ${usage.featureName}`,
        description: `Average session time is only ${(usage.averageSessionTime / 1000).toFixed(1)} seconds`,
        severity: usage.averageSessionTime < 10000 ? 'high' : 'medium',
        recommendation: 'Improve user experience and reduce friction',
        impact: 70,
        confidence: 85,
        data: { averageSessionTime: usage.averageSessionTime, usageCount: usage.usageCount },
        timestamp: Date.now(),
      });
    }

    return insights;
  }

  // Analyze conversions
  private analyzeConversions(featureId: string, usage: FeatureUsage): FeatureInsight[] {
    const insights: FeatureInsight[] = [];

    // Check for low conversion rates
    usage.conversionEvents.forEach(conversion => {
      if (conversion.conversionRate < 20 && conversion.count > 5) { // Low conversion
        insights.push({
          type: 'conversion_opportunity',
          featureId,
          title: `Low Conversion: ${conversion.eventName}`,
          description: `Conversion rate is only ${conversion.conversionRate.toFixed(1)}%`,
          severity: conversion.conversionRate < 10 ? 'high' : 'medium',
          recommendation: 'Optimize conversion funnel and remove barriers',
          impact: 100 - conversion.conversionRate,
          confidence: 75,
          data: { 
            eventName: conversion.eventName,
            conversionRate: conversion.conversionRate,
            count: conversion.count 
          },
          timestamp: Date.now(),
        });
      }
    });

    return insights;
  }

  // Calculate trend
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
    const sumX2 = values.reduce((sum, _, index) => sum + (index * index), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgY = sumY / n;

    return avgY > 0 ? slope / avgY : 0; // Normalized slope
  }

  // Setup periodic analysis
  private setupPeriodicAnalysis(): void {
    // Run analysis every hour
    setInterval(async () => {
      try {
        await this.analyzeUsagePatterns();
      } catch (error) {
        console.error('Failed to run periodic analysis:', error);
      }
    }, 60 * 60 * 1000); // 1 hour
  }

  // Setup default funnels
  private setupDefaultFunnels(): void {
    const defaultFunnels = [
      {
        funnelId: 'onboarding',
        name: 'User Onboarding',
        steps: [
          { stepId: 'app_opened', name: 'App Opened', eventName: 'app_opened' },
          { stepId: 'signup_started', name: 'Signup Started', eventName: 'signup_started' },
          { stepId: 'profile_created', name: 'Profile Created', eventName: 'profile_created' },
          { stepId: 'first_task_created', name: 'First Task Created', eventName: 'task_created' },
          { stepId: 'onboarding_completed', name: 'Onboarding Completed', eventName: 'onboarding_completed' },
        ],
      },
      {
        funnelId: 'task_completion',
        name: 'Task Completion',
        steps: [
          { stepId: 'task_viewed', name: 'Task Viewed', eventName: 'task_viewed' },
          { stepId: 'task_started', name: 'Task Started', eventName: 'task_started' },
          { stepId: 'task_progress', name: 'Progress Made', eventName: 'task_progress' },
          { stepId: 'task_completed', name: 'Task Completed', eventName: 'task_completed' },
          { stepId: 'reward_claimed', name: 'Reward Claimed', eventName: 'reward_claimed' },
        ],
      },
    ];

    defaultFunnels.forEach(funnel => {
      const exists = this.funnels.some(f => f.funnelId === funnel.funnelId);
      if (!exists) {
        this.createFunnel(funnel.funnelId, funnel.name, funnel.steps);
      }
    });
  }

  // Get current user ID
  private getCurrentUserId(): string {
    const userProps = analyticsService.getAnalyticsSummary().userProperties;
    return userProps?.userId || `user_${Date.now()}`;
  }

  // Load stored data
  private async loadStoredData(): Promise<void> {
    try {
      // Load feature usages
      const storedUsages = await AsyncStorage.getItem('feature_usages');
      if (storedUsages) {
        const usagesData = JSON.parse(storedUsages);
        this.featureUsages = new Map(
          usagesData.map((usage: any) => [
            usage.featureId,
            { ...usage, uniqueUsers: new Set(usage.uniqueUsers) }
          ])
        );
      }

      // Load insights
      const storedInsights = await AsyncStorage.getItem('feature_insights');
      if (storedInsights) {
        this.insights = JSON.parse(storedInsights);
      }

      // Load funnels
      const storedFunnels = await AsyncStorage.getItem('feature_funnels');
      if (storedFunnels) {
        this.funnels = JSON.parse(storedFunnels);
      }
    } catch (error) {
      console.error('Failed to load feature usage data:', error);
    }
  }

  // Save feature usages
  private async saveFeatureUsages(): Promise<void> {
    try {
      const usagesData = Array.from(this.featureUsages.values()).map(usage => ({
        ...usage,
        uniqueUsers: Array.from(usage.uniqueUsers),
      }));
      await AsyncStorage.setItem('feature_usages', JSON.stringify(usagesData));
    } catch (error) {
      console.error('Failed to save feature usages:', error);
    }
  }

  // Save insights
  private async saveInsights(): Promise<void> {
    try {
      await AsyncStorage.setItem('feature_insights', JSON.stringify(this.insights));
    } catch (error) {
      console.error('Failed to save insights:', error);
    }
  }

  // Save funnels
  private async saveFunnels(): Promise<void> {
    try {
      await AsyncStorage.setItem('feature_funnels', JSON.stringify(this.funnels));
    } catch (error) {
      console.error('Failed to save funnels:', error);
    }
  }

  // Clear all data
  async clearData(): Promise<void> {
    this.featureUsages.clear();
    this.activeSessions.clear();
    this.insights = [];
    this.funnels = [];

    await AsyncStorage.multiRemove([
      'feature_usages',
      'feature_insights',
      'feature_funnels',
    ]);

    console.log('Feature usage analytics data cleared');
  }
}

// Export singleton instance
export const featureUsageAnalytics = new FeatureUsageAnalyticsManager();