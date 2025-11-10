/**
 * Monetization Redux Slice
 * Manages subscription state, purchase history, and monetization UI
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/store';
import monetizationService from '@/services/monetizationService';
import analyticsService from '@/services/analyticsService';
import type { SubscriptionTier, PurchaseState, IAPProduct } from '@/services/monetizationService';

// State interface
export interface MonetizationState {
  // Subscription status
  subscriptionTier: 'free' | 'plus' | 'family';
  isSubscriptionActive: boolean;
  subscriptionExpiresAt: string | null;
  isTrial: boolean;
  trialEndsAt: string | null;

  // Available products
  subscriptionTiers: SubscriptionTier[];
  iapProducts: IAPProduct[];

  // Paywall state
  paywallVisible: boolean;
  paywallTrigger: string | null;
  paywallContext: string | null;
  lastPaywallShown: string | null;

  // Purchase flow state
  isPurchasing: boolean;
  purchaseError: string | null;
  purchaseSuccess: boolean;

  // Feature access
  lockedFeatures: string[];
  featureUsageLimits: Record<string, { used: number; limit: number }>;

  // Metrics
  totalSpent: number;
  purchaseHistory: PurchaseTransaction[];

  // UI state
  showSubscriptionBanner: boolean;
  upgradePromptCount: number;

  // Loading states
  isLoading: boolean;
  isRestoring: boolean;
}

export interface PurchaseTransaction {
  id: string;
  type: 'subscription' | 'iap';
  productId: string;
  amount: number;
  currency: string;
  date: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
}

// Initial state
const initialState: MonetizationState = {
  subscriptionTier: 'free',
  isSubscriptionActive: true,
  subscriptionExpiresAt: null,
  isTrial: false,
  trialEndsAt: null,
  subscriptionTiers: [],
  iapProducts: [],
  paywallVisible: false,
  paywallTrigger: null,
  paywallContext: null,
  lastPaywallShown: null,
  isPurchasing: false,
  purchaseError: null,
  purchaseSuccess: false,
  lockedFeatures: [],
  featureUsageLimits: {},
  totalSpent: 0,
  purchaseHistory: [],
  showSubscriptionBanner: false,
  upgradePromptCount: 0,
  isLoading: false,
  isRestoring: false,
};

// Async thunks

// Initialize monetization
export const initializeMonetization = createAsyncThunk(
  'monetization/initialize',
  async () => {
    await monetizationService.initialize();
    const status = monetizationService.getSubscriptionStatus();
    const tiers = await monetizationService.getSubscriptionTiers();

    // Track initialization
    await analyticsService.track('app_open', {
      subscription_tier: status?.tier || 'free',
      is_trial: status?.isTrial
    });

    return { status, tiers };
  }
);

// Purchase subscription
export const purchaseSubscription = createAsyncThunk(
  'monetization/purchase',
  async ({ tierId, isYearly }: { tierId: string; isYearly?: boolean }) => {
    // Track purchase intent
    await analyticsService.track('subscription_started', {
      tier_id: tierId,
      is_yearly: isYearly
    });

    const success = await monetizationService.purchaseSubscription(tierId);

    if (success) {
      const status = monetizationService.getSubscriptionStatus();
      return { success: true, status };
    } else {
      throw new Error('Purchase failed');
    }
  }
);

// Start free trial
export const startFreeTrial = createAsyncThunk(
  'monetization/startTrial',
  async (tierId: string) => {
    await analyticsService.track('trial_started', { tier_id: tierId });
    const success = await monetizationService.startFreeTrial(tierId);

    if (success) {
      const status = monetizationService.getSubscriptionStatus();
      return { success: true, status };
    } else {
      throw new Error('Failed to start trial');
    }
  }
);

// Restore purchases
export const restorePurchases = createAsyncThunk(
  'monetization/restore',
  async () => {
    const success = await monetizationService.restorePurchases();
    if (success) {
      const status = monetizationService.getSubscriptionStatus();
      return { success: true, status };
    } else {
      throw new Error('Restore failed');
    }
  }
);

// Track feature usage
export const trackFeatureUsage = createAsyncThunk(
  'monetization/trackFeature',
  async ({ featureId, isPremium }: { featureId: string; isPremium: boolean }) => {
    if (isPremium) {
      await monetizationService.trackPremiumFeatureTriggered(featureId);
    }

    await analyticsService.trackFeatureUsage(featureId);

    return { featureId, isPremium };
  }
);

// Slice
const monetizationSlice = createSlice({
  name: 'monetization',
  initialState,
  reducers: {
    // Show paywall
    showPaywall: (
      state,
      action: PayloadAction<{ trigger: string; context?: string }>
    ) => {
      state.paywallVisible = true;
      state.paywallTrigger = action.payload.trigger;
      state.paywallContext = action.payload.context || null;
      state.lastPaywallShown = new Date().toISOString();
    },

    // Hide paywall
    hidePaywall: (state) => {
      state.paywallVisible = false;
      state.upgradePromptCount++;
    },

    // Update feature access
    updateFeatureAccess: (
      state,
      action: PayloadAction<{ featureId: string; hasAccess: boolean }>
    ) => {
      const { featureId, hasAccess } = action.payload;
      if (hasAccess) {
        state.lockedFeatures = state.lockedFeatures.filter(id => id !== featureId);
      } else if (!state.lockedFeatures.includes(featureId)) {
        state.lockedFeatures.push(featureId);
      }
    },

    // Update usage limits
    updateUsageLimit: (
      state,
      action: PayloadAction<{
        featureId: string;
        used: number;
        limit: number;
      }>
    ) => {
      const { featureId, used, limit } = action.payload;
      state.featureUsageLimits[featureId] = { used, limit };
    },

    // Show upgrade banner
    showUpgradeBanner: (state) => {
      state.showSubscriptionBanner = true;
    },

    // Hide upgrade banner
    hideUpgradeBanner: (state) => {
      state.showSubscriptionBanner = false;
    },

    // Clear purchase error
    clearPurchaseError: (state) => {
      state.purchaseError = null;
    },

    // Add purchase to history
    addPurchaseToHistory: (state, action: PayloadAction<PurchaseTransaction>) => {
      state.purchaseHistory.unshift(action.payload);
      if (action.payload.status === 'completed') {
        state.totalSpent += action.payload.amount;
      }
    },

    // Update subscription status
    updateSubscriptionStatus: (state, action: PayloadAction<PurchaseState>) => {
      const status = action.payload;
      state.subscriptionTier = status.tier;
      state.isSubscriptionActive = status.isActive;
      state.isTrial = status.isTrial || false;
      state.subscriptionExpiresAt = status.expiresAt?.toISOString() || null;
      state.trialEndsAt = status.trialEndsAt?.toISOString() || null;
    },
  },

  extraReducers: (builder) => {
    // Initialize monetization
    builder
      .addCase(initializeMonetization.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(initializeMonetization.fulfilled, (state, action) => {
        state.isLoading = false;

        if (action.payload.status) {
          state.subscriptionTier = action.payload.status.tier;
          state.isSubscriptionActive = action.payload.status.isActive;
          state.isTrial = action.payload.status.isTrial || false;
          state.subscriptionExpiresAt = action.payload.status.expiresAt?.toISOString() || null;
          state.trialEndsAt = action.payload.status.trialEndsAt?.toISOString() || null;
        }

        state.subscriptionTiers = action.payload.tiers;
      })
      .addCase(initializeMonetization.rejected, (state) => {
        state.isLoading = false;
      });

    // Purchase subscription
    builder
      .addCase(purchaseSubscription.pending, (state) => {
        state.isPurchasing = true;
        state.purchaseError = null;
        state.purchaseSuccess = false;
      })
      .addCase(purchaseSubscription.fulfilled, (state, action) => {
        state.isPurchasing = false;
        state.purchaseSuccess = true;

        if (action.payload.status) {
          state.subscriptionTier = action.payload.status.tier;
          state.isSubscriptionActive = action.payload.status.isActive;
          state.subscriptionExpiresAt = action.payload.status.expiresAt?.toISOString() || null;
        }

        // Hide paywall on successful purchase
        state.paywallVisible = false;
      })
      .addCase(purchaseSubscription.rejected, (state, action) => {
        state.isPurchasing = false;
        state.purchaseError = action.error.message || 'Purchase failed';
      });

    // Start trial
    builder
      .addCase(startFreeTrial.pending, (state) => {
        state.isPurchasing = true;
        state.purchaseError = null;
      })
      .addCase(startFreeTrial.fulfilled, (state, action) => {
        state.isPurchasing = false;

        if (action.payload.status) {
          state.subscriptionTier = action.payload.status.tier;
          state.isSubscriptionActive = true;
          state.isTrial = true;
          state.trialEndsAt = action.payload.status.trialEndsAt?.toISOString() || null;
        }

        // Hide paywall on successful trial start
        state.paywallVisible = false;
      })
      .addCase(startFreeTrial.rejected, (state, action) => {
        state.isPurchasing = false;
        state.purchaseError = action.error.message || 'Failed to start trial';
      });

    // Restore purchases
    builder
      .addCase(restorePurchases.pending, (state) => {
        state.isRestoring = true;
        state.purchaseError = null;
      })
      .addCase(restorePurchases.fulfilled, (state, action) => {
        state.isRestoring = false;

        if (action.payload.status) {
          state.subscriptionTier = action.payload.status.tier;
          state.isSubscriptionActive = action.payload.status.isActive;
        }
      })
      .addCase(restorePurchases.rejected, (state, action) => {
        state.isRestoring = false;
        state.purchaseError = action.error.message || 'Restore failed';
      });

    // Track feature usage
    builder.addCase(trackFeatureUsage.fulfilled, (state, action) => {
      const { featureId, isPremium } = action.payload;

      if (isPremium && state.subscriptionTier === 'free') {
        // Increment feature trigger count for free users
        if (!state.featureUsageLimits[featureId]) {
          state.featureUsageLimits[featureId] = { used: 0, limit: 3 };
        }
        state.featureUsageLimits[featureId].used++;
      }
    });
  },
});

// Actions
export const {
  showPaywall,
  hidePaywall,
  updateFeatureAccess,
  updateUsageLimit,
  showUpgradeBanner,
  hideUpgradeBanner,
  clearPurchaseError,
  addPurchaseToHistory,
  updateSubscriptionStatus,
} = monetizationSlice.actions;

// Selectors
export const selectSubscriptionTier = (state: RootState) =>
  state.monetization.subscriptionTier;

export const selectIsSubscriptionActive = (state: RootState) =>
  state.monetization.isSubscriptionActive;

export const selectIsTrial = (state: RootState) =>
  state.monetization.isTrial;

export const selectTrialEndsAt = (state: RootState) =>
  state.monetization.trialEndsAt;

export const selectPaywallVisible = (state: RootState) =>
  state.monetization.paywallVisible;

export const selectPaywallTrigger = (state: RootState) =>
  state.monetization.paywallTrigger;

export const selectPaywallContext = (state: RootState) =>
  state.monetization.paywallContext;

export const selectIsPurchasing = (state: RootState) =>
  state.monetization.isPurchasing;

export const selectPurchaseError = (state: RootState) =>
  state.monetization.purchaseError;

export const selectLockedFeatures = (state: RootState) =>
  state.monetization.lockedFeatures;

export const selectFeatureUsageLimits = (state: RootState) =>
  state.monetization.featureUsageLimits;

export const selectSubscriptionTiers = (state: RootState) =>
  state.monetization.subscriptionTiers;

export const selectShowUpgradeBanner = (state: RootState) =>
  state.monetization.showSubscriptionBanner;

// Computed selectors
export const selectIsPremium = (state: RootState) =>
  state.monetization.subscriptionTier !== 'free' &&
  state.monetization.isSubscriptionActive;

export const selectCanAccessFeature = (featureId: string) => (state: RootState) =>
  !state.monetization.lockedFeatures.includes(featureId);

export const selectFeatureUsageRemaining = (featureId: string) => (state: RootState) => {
  const limits = state.monetization.featureUsageLimits[featureId];
  if (!limits) return null;
  return limits.limit - limits.used;
};

export const selectDaysUntilTrialEnds = (state: RootState) => {
  if (!state.monetization.isTrial || !state.monetization.trialEndsAt) return null;
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil(
    (new Date(state.monetization.trialEndsAt).getTime() - Date.now()) / msPerDay
  );
  return Math.max(0, daysRemaining);
};

export default monetizationSlice.reducer;