/**
 * A/B Testing Service
 * Manages experiments and feature flags for monetization optimization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import analyticsService from './analyticsService';

export interface Experiment {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'completed' | 'paused';
  startDate?: Date;
  endDate?: Date;
  targetAudience?: string;
  variants: ExperimentVariant[];
  primaryMetric: string;
  secondaryMetrics?: string[];
  minimumSampleSize: number;
  confidenceLevel: number; // 95, 99
}

export interface ExperimentVariant {
  id: string;
  name: string;
  allocation: number; // percentage 0-100
  config: Record<string, any>;
  metrics?: VariantMetrics;
}

export interface VariantMetrics {
  impressions: number;
  conversions: number;
  conversionRate: number;
  revenue: number;
  avgRevenuePerUser: number;
  confidence?: number;
  isWinner?: boolean;
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercentage: number;
  targeting?: TargetingRule[];
  value?: any;
}

export interface TargetingRule {
  attribute: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in';
  value: any;
}

export interface UserExperimentAssignment {
  experimentId: string;
  variantId: string;
  assignedAt: Date;
}

class ABTestingService {
  private static instance: ABTestingService;
  private experiments: Map<string, Experiment> = new Map();
  private featureFlags: Map<string, FeatureFlag> = new Map();
  private userAssignments: Map<string, UserExperimentAssignment> = new Map();
  private userId: string | null = null;
  private userAttributes: Record<string, any> = {};
  private isInitialized = false;

  // Predefined monetization experiments
  private readonly MONETIZATION_EXPERIMENTS: Experiment[] = [
    {
      id: 'paywall_timing',
      name: 'Paywall Timing Optimization',
      description: 'Test when to show the paywall for maximum conversion',
      status: 'running',
      variants: [
        {
          id: 'immediate',
          name: 'Immediate (on first premium feature)',
          allocation: 20,
          config: { showAfterActions: 0 }
        },
        {
          id: 'after_3_actions',
          name: 'After 3 Premium Actions',
          allocation: 40,
          config: { showAfterActions: 3 }
        },
        {
          id: 'after_7_days',
          name: 'After 7 Days',
          allocation: 40,
          config: { showAfterDays: 7 }
        }
      ],
      primaryMetric: 'trial_start_rate',
      secondaryMetrics: ['subscription_rate', 'retention_d7'],
      minimumSampleSize: 1000,
      confidenceLevel: 95
    },
    {
      id: 'trial_length',
      name: 'Trial Duration Test',
      description: 'Optimize trial length for conversion',
      status: 'running',
      variants: [
        {
          id: '7_days',
          name: '7-Day Trial',
          allocation: 50,
          config: { trialDays: 7 }
        },
        {
          id: '14_days',
          name: '14-Day Trial',
          allocation: 50,
          config: { trialDays: 14 }
        }
      ],
      primaryMetric: 'trial_to_paid_conversion',
      minimumSampleSize: 500,
      confidenceLevel: 95
    },
    {
      id: 'pricing_display',
      name: 'Pricing Display Strategy',
      description: 'Test different ways to present pricing',
      status: 'running',
      variants: [
        {
          id: 'monthly_first',
          name: 'Monthly Price First',
          allocation: 33,
          config: { defaultView: 'monthly', showSavings: false }
        },
        {
          id: 'yearly_with_savings',
          name: 'Yearly with Savings Badge',
          allocation: 33,
          config: { defaultView: 'yearly', showSavings: true, savingsText: 'Save 33%' }
        },
        {
          id: 'side_by_side',
          name: 'Side by Side Comparison',
          allocation: 34,
          config: { defaultView: 'comparison', showMonthlyEquivalent: true }
        }
      ],
      primaryMetric: 'subscription_revenue',
      minimumSampleSize: 1500,
      confidenceLevel: 95
    },
    {
      id: 'onboarding_paywall',
      name: 'Onboarding Paywall Test',
      description: 'Test showing paywall during onboarding',
      status: 'draft',
      variants: [
        {
          id: 'no_paywall',
          name: 'No Paywall in Onboarding',
          allocation: 50,
          config: { showInOnboarding: false }
        },
        {
          id: 'soft_paywall',
          name: 'Soft Paywall (Skippable)',
          allocation: 50,
          config: { showInOnboarding: true, skippable: true }
        }
      ],
      primaryMetric: 'd1_retention',
      secondaryMetrics: ['trial_start_rate', 'd7_retention'],
      minimumSampleSize: 2000,
      confidenceLevel: 95
    }
  ];

  // Predefined feature flags
  private readonly FEATURE_FLAGS: FeatureFlag[] = [
    {
      id: 'smart_paywall',
      name: 'Smart Paywall Timing',
      description: 'Use ML to determine optimal paywall timing per user',
      enabled: false,
      rolloutPercentage: 0
    },
    {
      id: 'regional_pricing',
      name: 'Regional Pricing',
      description: 'Show different prices based on user country',
      enabled: true,
      rolloutPercentage: 100
    },
    {
      id: 'family_discount',
      name: 'Family Plan Discount',
      description: 'Offer discount when 3+ family members join',
      enabled: true,
      rolloutPercentage: 50,
      value: { discountPercent: 20, minMembers: 3 }
    },
    {
      id: 'rewarded_ads',
      name: 'Rewarded Video Ads',
      description: 'Show rewarded ads for free users',
      enabled: false,
      rolloutPercentage: 0
    },
    {
      id: 'premium_trial_reminder',
      name: 'Premium Trial Reminders',
      description: 'Send push notifications during trial',
      enabled: true,
      rolloutPercentage: 100,
      value: { reminderDays: [1, 3, 6] }
    }
  ];

  private constructor() {}

  static getInstance(): ABTestingService {
    if (!ABTestingService.instance) {
      ABTestingService.instance = new ABTestingService();
    }
    return ABTestingService.instance;
  }

  async initialize(userId: string, userAttributes?: Record<string, any>): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.userId = userId;
      this.userAttributes = userAttributes || {};

      // Load experiments
      for (const experiment of this.MONETIZATION_EXPERIMENTS) {
        this.experiments.set(experiment.id, experiment);
      }

      // Load feature flags
      for (const flag of this.FEATURE_FLAGS) {
        this.featureFlags.set(flag.id, flag);
      }

      // Load user's existing assignments
      await this.loadUserAssignments();

      // Assign user to experiments
      await this.assignUserToExperiments();

      this.isInitialized = true;
      console.log('[ABTestingService] Initialized successfully');
    } catch (error) {
      console.error('[ABTestingService] Initialization failed:', error);
    }
  }

  // Get variant for an experiment
  getVariant(experimentId: string): ExperimentVariant | null {
    const assignment = this.userAssignments.get(experimentId);
    if (!assignment) return null;

    const experiment = this.experiments.get(experimentId);
    if (!experiment) return null;

    return experiment.variants.find(v => v.id === assignment.variantId) || null;
  }

  // Get feature flag value
  getFeatureFlag(flagId: string): any {
    const flag = this.featureFlags.get(flagId);
    if (!flag || !flag.enabled) return null;

    // Check rollout percentage
    if (!this.isUserInRollout(flag.rolloutPercentage)) {
      return null;
    }

    // Check targeting rules
    if (flag.targeting && !this.matchesTargeting(flag.targeting)) {
      return null;
    }

    return flag.value !== undefined ? flag.value : flag.enabled;
  }

  // Check if feature is enabled
  isFeatureEnabled(flagId: string): boolean {
    return this.getFeatureFlag(flagId) !== null;
  }

  // Track experiment conversion
  async trackConversion(
    experimentId: string,
    value?: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    const assignment = this.userAssignments.get(experimentId);
    if (!assignment) return;

    // Track in analytics
    await analyticsService.track('feature_used', {
      experiment_id: experimentId,
      variant_id: assignment.variantId,
      conversion: true,
      value,
      ...metadata
    });

    // Update local metrics
    await this.updateVariantMetrics(experimentId, assignment.variantId, 'conversion', value);
  }

  // Track experiment impression
  async trackImpression(experimentId: string): Promise<void> {
    const assignment = this.userAssignments.get(experimentId);
    if (!assignment) return;

    await analyticsService.track('feature_used', {
      experiment_id: experimentId,
      variant_id: assignment.variantId,
      impression: true
    });

    await this.updateVariantMetrics(experimentId, assignment.variantId, 'impression');
  }

  // Get experiment results
  getExperimentResults(experimentId: string): {
    winner?: string;
    confidence?: number;
    results: VariantMetrics[];
  } | null {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) return null;

    const results = experiment.variants.map(variant => {
      return variant.metrics || {
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0,
        avgRevenuePerUser: 0
      };
    });

    // Calculate statistical significance
    if (results.length === 2 && results[0].impressions > 100 && results[1].impressions > 100) {
      const { winner, confidence } = this.calculateSignificance(results[0], results[1]);
      return { winner, confidence, results };
    }

    return { results };
  }

  // Get all active experiments for dashboard
  getActiveExperiments(): Experiment[] {
    return Array.from(this.experiments.values()).filter(
      exp => exp.status === 'running'
    );
  }

  // Monetization-specific helpers

  // Get paywall configuration based on experiment
  getPaywallConfig(): {
    timing: 'immediate' | 'delayed' | 'smart';
    delayActions?: number;
    delayDays?: number;
    variant: string;
  } {
    const variant = this.getVariant('paywall_timing');
    if (!variant) {
      return { timing: 'delayed', delayActions: 3, variant: 'default' };
    }

    return {
      timing: variant.config.showAfterActions === 0 ? 'immediate' : 'delayed',
      delayActions: variant.config.showAfterActions,
      delayDays: variant.config.showAfterDays,
      variant: variant.id
    };
  }

  // Get trial configuration
  getTrialConfig(): {
    duration: number;
    reminderDays: number[];
    variant: string;
  } {
    const variant = this.getVariant('trial_length');
    const reminderFlag = this.getFeatureFlag('premium_trial_reminder');

    return {
      duration: variant?.config.trialDays || 7,
      reminderDays: reminderFlag?.reminderDays || [3, 6],
      variant: variant?.id || 'default'
    };
  }

  // Get pricing display configuration
  getPricingDisplayConfig(): {
    defaultView: 'monthly' | 'yearly' | 'comparison';
    showSavings: boolean;
    savingsText?: string;
    showMonthlyEquivalent?: boolean;
    variant: string;
  } {
    const variant = this.getVariant('pricing_display');
    if (!variant) {
      return {
        defaultView: 'monthly',
        showSavings: true,
        variant: 'default'
      };
    }

    return {
      defaultView: variant.config.defaultView || 'monthly',
      showSavings: variant.config.showSavings ?? true,
      savingsText: variant.config.savingsText,
      showMonthlyEquivalent: variant.config.showMonthlyEquivalent,
      variant: variant.id
    };
  }

  // Check if user should see rewarded ads
  shouldShowRewardedAds(): boolean {
    return this.isFeatureEnabled('rewarded_ads');
  }

  // Private methods

  private async assignUserToExperiments(): Promise<void> {
    if (!this.userId) return;

    for (const [experimentId, experiment] of this.experiments) {
      // Skip if already assigned or experiment not running
      if (this.userAssignments.has(experimentId) || experiment.status !== 'running') {
        continue;
      }

      // Assign variant based on allocation
      const variant = this.selectVariant(experiment);
      if (variant) {
        const assignment: UserExperimentAssignment = {
          experimentId,
          variantId: variant.id,
          assignedAt: new Date()
        };

        this.userAssignments.set(experimentId, assignment);
      }
    }

    // Save assignments
    await this.saveUserAssignments();
  }

  private selectVariant(experiment: Experiment): ExperimentVariant | null {
    const random = this.hashUserId(this.userId + experiment.id) % 100;
    let cumulative = 0;

    for (const variant of experiment.variants) {
      cumulative += variant.allocation;
      if (random < cumulative) {
        return variant;
      }
    }

    return null;
  }

  private hashUserId(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private isUserInRollout(percentage: number): boolean {
    if (!this.userId) return false;
    const hash = this.hashUserId(this.userId) % 100;
    return hash < percentage;
  }

  private matchesTargeting(rules: TargetingRule[]): boolean {
    for (const rule of rules) {
      const userValue = this.userAttributes[rule.attribute];

      switch (rule.operator) {
        case 'equals':
          if (userValue !== rule.value) return false;
          break;
        case 'contains':
          if (!userValue?.includes(rule.value)) return false;
          break;
        case 'greater_than':
          if (userValue <= rule.value) return false;
          break;
        case 'less_than':
          if (userValue >= rule.value) return false;
          break;
        case 'in':
          if (!rule.value.includes(userValue)) return false;
          break;
      }
    }
    return true;
  }

  private async updateVariantMetrics(
    experimentId: string,
    variantId: string,
    event: 'impression' | 'conversion',
    value?: number
  ): Promise<void> {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) return;

    const variant = experiment.variants.find(v => v.id === variantId);
    if (!variant) return;

    if (!variant.metrics) {
      variant.metrics = {
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0,
        avgRevenuePerUser: 0
      };
    }

    if (event === 'impression') {
      variant.metrics.impressions++;
    } else if (event === 'conversion') {
      variant.metrics.conversions++;
      if (value) {
        variant.metrics.revenue += value;
      }
    }

    // Recalculate rates
    if (variant.metrics.impressions > 0) {
      variant.metrics.conversionRate =
        (variant.metrics.conversions / variant.metrics.impressions) * 100;
      variant.metrics.avgRevenuePerUser =
        variant.metrics.revenue / variant.metrics.impressions;
    }
  }

  private calculateSignificance(
    control: VariantMetrics,
    variant: VariantMetrics
  ): { winner?: string; confidence: number } {
    // Simplified statistical significance calculation
    // In production, use proper statistical tests (Chi-square, T-test)

    const controlRate = control.conversionRate / 100;
    const variantRate = variant.conversionRate / 100;
    const pooledRate =
      (control.conversions + variant.conversions) /
      (control.impressions + variant.impressions);

    const standardError = Math.sqrt(
      pooledRate * (1 - pooledRate) *
      (1 / control.impressions + 1 / variant.impressions)
    );

    const zScore = Math.abs(variantRate - controlRate) / standardError;

    // Convert z-score to confidence level
    const confidence = this.zScoreToConfidence(zScore);

    const winner = variantRate > controlRate ? 'variant' : 'control';

    return { winner: confidence > 95 ? winner : undefined, confidence };
  }

  private zScoreToConfidence(zScore: number): number {
    // Simplified z-score to confidence conversion
    if (zScore > 2.58) return 99;
    if (zScore > 1.96) return 95;
    if (zScore > 1.64) return 90;
    return Math.min(zScore * 30, 89);
  }

  private async loadUserAssignments(): Promise<void> {
    if (!this.userId) return;

    const stored = await AsyncStorage.getItem(`@ab:assignments:${this.userId}`);
    if (stored) {
      const assignments = JSON.parse(stored);
      for (const assignment of assignments) {
        this.userAssignments.set(assignment.experimentId, assignment);
      }
    }
  }

  private async saveUserAssignments(): Promise<void> {
    if (!this.userId) return;

    const assignments = Array.from(this.userAssignments.values());
    await AsyncStorage.setItem(
      `@ab:assignments:${this.userId}`,
      JSON.stringify(assignments)
    );
  }
}

export default ABTestingService.getInstance();