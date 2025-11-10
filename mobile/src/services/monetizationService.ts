/**
 * Monetization Service
 * Core service for managing subscriptions, purchases, and revenue tracking
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Types for monetization
export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  priceString: string;
  currency: string;
  features: string[];
  familyMemberLimit: number;
  isPopular?: boolean;
  savings?: string;
}

export interface PurchaseState {
  tier: 'free' | 'plus' | 'family';
  isActive: boolean;
  expiresAt?: Date;
  purchaseToken?: string;
  originalPurchaseDate?: Date;
  isTrial?: boolean;
  trialEndsAt?: Date;
}

export interface MonetizationMetrics {
  conversionFunnel: {
    appOpens: number;
    onboardingComplete: number;
    freeTrialStarted: number;
    subscriptionPurchased: number;
    renewed: number;
  };
  revenue: {
    mrr: number; // Monthly Recurring Revenue
    arpu: number; // Average Revenue Per User
    ltv: number; // Lifetime Value
    churnRate: number;
  };
  engagement: {
    daysActive: number;
    featuresUsed: string[];
    premiumFeaturesTriggered: string[];
    paywallViews: number;
    lastPaywallView?: Date;
  };
}

export interface IAPProduct {
  id: string;
  type: 'consumable' | 'non_consumable' | 'subscription';
  price: number;
  priceString: string;
  currency: string;
  title: string;
  description: string;
}

class MonetizationService {
  private static instance: MonetizationService;
  private purchaseState: PurchaseState | null = null;
  private metrics: MonetizationMetrics | null = null;
  private initialized = false;

  // Product IDs for different platforms
  private readonly PRODUCT_IDS = {
    ios: {
      plus_monthly: 'com.nestquest.plus.monthly',
      plus_yearly: 'com.nestquest.plus.yearly',
      family_monthly: 'com.nestquest.family.monthly',
      family_yearly: 'com.nestquest.family.yearly',
      // One-time purchases
      theme_pack_premium: 'com.nestquest.themes.premium',
      arcade_coins_small: 'com.nestquest.coins.small',
      arcade_coins_medium: 'com.nestquest.coins.medium',
      arcade_coins_large: 'com.nestquest.coins.large',
    },
    android: {
      plus_monthly: 'plus_monthly',
      plus_yearly: 'plus_yearly',
      family_monthly: 'family_monthly',
      family_yearly: 'family_yearly',
      // One-time purchases
      theme_pack_premium: 'themes_premium',
      arcade_coins_small: 'coins_small',
      arcade_coins_medium: 'coins_medium',
      arcade_coins_large: 'coins_large',
    }
  };

  // Subscription tiers with regional pricing
  private readonly SUBSCRIPTION_TIERS: Record<string, SubscriptionTier[]> = {
    US: [
      {
        id: 'free',
        name: 'NestQuest Basic',
        price: 0,
        priceString: 'Free',
        currency: 'USD',
        familyMemberLimit: 3,
        features: [
          '3 family members',
          'Basic task management',
          'Weekly meal planning',
          'Community features',
          '1 family goal',
          'Basic gamification'
        ]
      },
      {
        id: 'plus_monthly',
        name: 'NestQuest Plus',
        price: 4.99,
        priceString: '$4.99/month',
        currency: 'USD',
        familyMemberLimit: 6,
        features: [
          '6 family members',
          'Unlimited tasks & missions',
          'Advanced budget tracking',
          'Full meal planning',
          'AI Pet Assistant (basic)',
          '3 family goals',
          '100 photo memories'
        ]
      },
      {
        id: 'family_monthly',
        name: 'NestQuest Family',
        price: 9.99,
        priceString: '$9.99/month',
        currency: 'USD',
        familyMemberLimit: -1, // unlimited
        isPopular: true,
        features: [
          'Unlimited family members',
          'Full AI Pet Assistant',
          'Advanced analytics',
          'Premium themes',
          'Medical tracking',
          'Document scanning',
          'Export features',
          'Priority support'
        ]
      }
    ],
    MX: [
      {
        id: 'free',
        name: 'NestQuest Básico',
        price: 0,
        priceString: 'Gratis',
        currency: 'MXN',
        familyMemberLimit: 3,
        features: [
          '3 miembros familiares',
          'Gestión básica de tareas',
          'Planificación semanal',
          'Funciones comunitarias',
          '1 meta familiar',
          'Gamificación básica'
        ]
      },
      {
        id: 'plus_monthly',
        name: 'NestQuest Plus',
        price: 59,
        priceString: '$59 MXN/mes',
        currency: 'MXN',
        familyMemberLimit: 6,
        features: [
          '6 miembros familiares',
          'Tareas ilimitadas',
          'Seguimiento de presupuesto',
          'Planificación completa',
          'Asistente IA (básico)',
          '3 metas familiares',
          '100 fotos'
        ]
      },
      {
        id: 'family_monthly',
        name: 'NestQuest Familia',
        price: 119,
        priceString: '$119 MXN/mes',
        currency: 'MXN',
        familyMemberLimit: -1,
        isPopular: true,
        features: [
          'Miembros ilimitados',
          'Asistente IA completo',
          'Análisis avanzados',
          'Temas premium',
          'Seguimiento médico',
          'Escaneo de documentos',
          'Exportar datos',
          'Soporte prioritario'
        ]
      }
    ]
  };

  private constructor() {}

  static getInstance(): MonetizationService {
    if (!MonetizationService.instance) {
      MonetizationService.instance = new MonetizationService();
    }
    return MonetizationService.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Load saved purchase state
      const savedState = await AsyncStorage.getItem('@monetization:purchaseState');
      if (savedState) {
        this.purchaseState = JSON.parse(savedState);
      } else {
        this.purchaseState = {
          tier: 'free',
          isActive: true,
          isTrial: false
        };
      }

      // Load metrics
      const savedMetrics = await AsyncStorage.getItem('@monetization:metrics');
      if (savedMetrics) {
        this.metrics = JSON.parse(savedMetrics);
      } else {
        this.metrics = this.initializeMetrics();
      }

      // Initialize platform-specific SDKs
      await this.initializePlatformSDKs();

      this.initialized = true;
      console.log('[MonetizationService] Initialized successfully');
    } catch (error) {
      console.error('[MonetizationService] Initialization failed:', error);
      throw error;
    }
  }

  private async initializePlatformSDKs(): Promise<void> {
    // This is where you'll initialize RevenueCat or platform-specific SDKs
    // For now, we'll mock this
    console.log('[MonetizationService] Platform SDKs initialized');
  }

  private initializeMetrics(): MonetizationMetrics {
    return {
      conversionFunnel: {
        appOpens: 0,
        onboardingComplete: 0,
        freeTrialStarted: 0,
        subscriptionPurchased: 0,
        renewed: 0
      },
      revenue: {
        mrr: 0,
        arpu: 0,
        ltv: 0,
        churnRate: 0
      },
      engagement: {
        daysActive: 0,
        featuresUsed: [],
        premiumFeaturesTriggered: [],
        paywallViews: 0
      }
    };
  }

  // Get subscription tiers for user's region
  async getSubscriptionTiers(countryCode?: string): Promise<SubscriptionTier[]> {
    const region = countryCode || await this.detectUserRegion();
    return this.SUBSCRIPTION_TIERS[region] || this.SUBSCRIPTION_TIERS.US;
  }

  private async detectUserRegion(): Promise<string> {
    // Implement region detection based on device locale or IP
    // For now, return US as default
    return 'US';
  }

  // Check if user has access to a premium feature
  hasAccessToFeature(featureId: string): boolean {
    if (!this.purchaseState) return false;

    const freeFeatures = [
      'basic_tasks',
      'basic_calendar',
      'basic_chat',
      'basic_gamification',
      'single_goal',
      'weekly_meal_plan'
    ];

    const plusFeatures = [
      ...freeFeatures,
      'unlimited_tasks',
      'budget_tracking',
      'full_meal_planning',
      'ai_pet_basic',
      'multiple_goals',
      'photo_memories'
    ];

    const familyFeatures = [
      ...plusFeatures,
      'unlimited_members',
      'ai_pet_full',
      'analytics',
      'premium_themes',
      'medical_tracking',
      'document_scanning',
      'export_features'
    ];

    switch (this.purchaseState.tier) {
      case 'family':
        return familyFeatures.includes(featureId);
      case 'plus':
        return plusFeatures.includes(featureId);
      case 'free':
        return freeFeatures.includes(featureId);
      default:
        return false;
    }
  }

  // Track when user triggers a premium feature
  async trackPremiumFeatureTriggered(featureId: string): Promise<void> {
    if (!this.metrics) return;

    if (!this.metrics.engagement.premiumFeaturesTriggered.includes(featureId)) {
      this.metrics.engagement.premiumFeaturesTriggered.push(featureId);
    }

    // Save metrics
    await this.saveMetrics();

    // Check if we should show paywall
    if (await this.shouldShowPaywall(featureId)) {
      // Trigger paywall display
      await this.showPaywall('feature_gate', featureId);
    }
  }

  private async shouldShowPaywall(context: string): Promise<boolean> {
    if (!this.metrics) return false;
    if (this.purchaseState?.tier !== 'free') return false;

    const lastView = this.metrics.engagement.lastPaywallView;
    if (!lastView) return true;

    // Don't show more than once per day
    const hoursSinceLastView = (Date.now() - new Date(lastView).getTime()) / (1000 * 60 * 60);
    return hoursSinceLastView > 24;
  }

  async showPaywall(trigger: string, context?: string): Promise<void> {
    if (!this.metrics) return;

    this.metrics.engagement.paywallViews++;
    this.metrics.engagement.lastPaywallView = new Date();

    await this.saveMetrics();

    // Track analytics event
    await this.trackEvent('paywall_shown', {
      trigger,
      context,
      views_count: this.metrics.engagement.paywallViews
    });

    console.log('[MonetizationService] Paywall shown:', { trigger, context });
  }

  // Purchase a subscription
  async purchaseSubscription(tierId: string): Promise<boolean> {
    try {
      // Track funnel step - subscription purchase started is tracked externally
      // We only track completion here

      // Platform-specific purchase logic would go here
      // For now, we'll mock a successful purchase
      const tier = tierId.includes('family') ? 'family' : 'plus';

      this.purchaseState = {
        tier,
        isActive: true,
        originalPurchaseDate: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        isTrial: false
      };

      await this.savePurchaseState();
      await this.trackFunnelStep('subscriptionPurchased');

      // Update revenue metrics
      await this.updateRevenueMetrics();

      return true;
    } catch (error) {
      console.error('[MonetizationService] Purchase failed:', error);
      await this.trackEvent('purchase_failed', { error: String(error) });
      return false;
    }
  }

  // Start a free trial
  async startFreeTrial(tierId: string): Promise<boolean> {
    try {
      await this.trackFunnelStep('freeTrialStarted');

      const tier = tierId.includes('family') ? 'family' : 'plus';

      this.purchaseState = {
        tier,
        isActive: true,
        isTrial: true,
        trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      };

      await this.savePurchaseState();
      return true;
    } catch (error) {
      console.error('[MonetizationService] Trial start failed:', error);
      return false;
    }
  }

  // Restore purchases (for app reinstalls)
  async restorePurchases(): Promise<boolean> {
    try {
      // Platform-specific restore logic
      console.log('[MonetizationService] Restoring purchases...');

      // Check with RevenueCat or platform SDK
      // For now, return success
      return true;
    } catch (error) {
      console.error('[MonetizationService] Restore failed:', error);
      return false;
    }
  }

  // Get current subscription status
  getSubscriptionStatus(): PurchaseState | null {
    return this.purchaseState;
  }

  // Check if user is on premium tier
  isPremium(): boolean {
    return this.purchaseState?.tier !== 'free' && this.purchaseState?.isActive === true;
  }

  // Track conversion funnel steps
  private async trackFunnelStep(step: keyof MonetizationMetrics['conversionFunnel']): Promise<void> {
    if (!this.metrics) return;

    this.metrics.conversionFunnel[step]++;
    await this.saveMetrics();
  }

  // Track analytics events
  private async trackEvent(eventName: string, properties?: Record<string, any>): Promise<void> {
    // This would integrate with your analytics service
    console.log('[MonetizationService] Track event:', eventName, properties);
  }

  // Update revenue metrics
  private async updateRevenueMetrics(): Promise<void> {
    if (!this.metrics || !this.purchaseState) return;

    // Calculate MRR based on current tier
    const tierPrices = { free: 0, plus: 4.99, family: 9.99 };
    this.metrics.revenue.mrr = tierPrices[this.purchaseState.tier];

    // Update ARPU (would need total user count from elsewhere)
    // For now, using a placeholder
    this.metrics.revenue.arpu = this.metrics.revenue.mrr;

    await this.saveMetrics();
  }

  // Save state to AsyncStorage
  private async savePurchaseState(): Promise<void> {
    await AsyncStorage.setItem(
      '@monetization:purchaseState',
      JSON.stringify(this.purchaseState)
    );
  }

  private async saveMetrics(): Promise<void> {
    await AsyncStorage.setItem(
      '@monetization:metrics',
      JSON.stringify(this.metrics)
    );
  }

  // Get metrics for dashboard
  getMetrics(): MonetizationMetrics | null {
    return this.metrics;
  }

  // Calculate trial conversion rate
  getTrialConversionRate(): number {
    if (!this.metrics) return 0;
    const { freeTrialStarted, subscriptionPurchased } = this.metrics.conversionFunnel;
    return freeTrialStarted > 0 ? (subscriptionPurchased / freeTrialStarted) * 100 : 0;
  }

  // Get feature usage stats
  getFeatureUsageStats(): Record<string, number> {
    // This would track which features are most used
    return {
      tasks: 85,
      calendar: 72,
      budget: 45,
      meals: 38,
      ai_pet: 62
    };
  }
}

export default MonetizationService.getInstance();