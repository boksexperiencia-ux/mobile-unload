/**
 * Paywall Screen Component
 * Main subscription offering screen with A/B testing support
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectSubscriptionTiers,
  selectIsPurchasing,
  selectPurchaseError,
  purchaseSubscription,
  startFreeTrial,
  restorePurchases,
  hidePaywall,
  selectPaywallTrigger,
  selectPaywallContext,
} from '@/features/monetization/store/monetizationSlice';
import { useI18n } from '@/i18n/hooks';
import abTestingService from '@/services/abTestingService';
import analyticsService from '@/services/analyticsService';

const { width: screenWidth } = Dimensions.get('window');

interface PricingCardProps {
  tier: any;
  isPopular?: boolean;
  isSelected: boolean;
  onSelect: () => void;
  pricingConfig: any;
}

const PricingCard: React.FC<PricingCardProps> = ({
  tier,
  isPopular,
  isSelected,
  onSelect,
  pricingConfig,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.pricingCard,
        isSelected && styles.selectedCard,
        isPopular && styles.popularCard,
      ]}
      onPress={onSelect}
      activeOpacity={0.8}
    >
      {isPopular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
        </View>
      )}

      <View style={styles.cardHeader}>
        <Text style={styles.tierName}>{tier.name}</Text>
        <Text style={styles.price}>{tier.priceString}</Text>
        {pricingConfig.showSavings && tier.savings && (
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsText}>{tier.savings}</Text>
          </View>
        )}
      </View>

      <View style={styles.featuresList}>
        {tier.features.map((feature: string, index: number) => (
          <View key={index} style={styles.featureRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      {isSelected && (
        <View style={styles.selectedIndicator}>
          <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
        </View>
      )}
    </TouchableOpacity>
  );
};

export const PaywallScreen: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();

  const tiers = useAppSelector(selectSubscriptionTiers);
  const isPurchasing = useAppSelector(selectIsPurchasing);
  const purchaseError = useAppSelector(selectPurchaseError);
  const trigger = useAppSelector(selectPaywallTrigger);
  const context = useAppSelector(selectPaywallContext);

  const [selectedTier, setSelectedTier] = useState<string>('family_monthly');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [showFeatureComparison, setShowFeatureComparison] = useState(false);

  // Get A/B test configurations
  const pricingConfig = abTestingService.getPricingDisplayConfig();
  const paywallConfig = abTestingService.getPaywallConfig();
  const trialConfig = abTestingService.getTrialConfig();

  useEffect(() => {
    // Track paywall view
    analyticsService.trackPaywall('shown', trigger || 'unknown', pricingConfig.variant);
    abTestingService.trackImpression('pricing_display');

    // Set default selection based on A/B test
    if (pricingConfig.defaultView === 'yearly') {
      setBillingPeriod('yearly');
      setSelectedTier('family_yearly');
    }
  }, []);

  const handlePurchase = async () => {
    try {
      // Track purchase attempt
      await analyticsService.track('subscription_started', {
        tier_id: selectedTier,
        billing_period: billingPeriod,
        trigger,
        context,
        variant: pricingConfig.variant,
      });

      // Check if we should offer trial
      const shouldOfferTrial = selectedTier.includes('family') && trialConfig.duration > 0;

      if (shouldOfferTrial) {
        await dispatch(startFreeTrial(selectedTier));
      } else {
        await dispatch(purchaseSubscription({
          tierId: selectedTier,
          isYearly: billingPeriod === 'yearly',
        }));
      }

      // Track A/B test conversion
      await abTestingService.trackConversion('pricing_display', getSelectedTierPrice());

    } catch (error) {
      console.error('Purchase failed:', error);
    }
  };

  const handleRestore = async () => {
    await analyticsService.track('subscription_restored', { trigger });
    await dispatch(restorePurchases());
  };

  const handleClose = () => {
    analyticsService.trackPaywall('dismissed', trigger || 'unknown', pricingConfig.variant);
    dispatch(hidePaywall());
  };

  const getSelectedTierPrice = () => {
    const tier = tiers.find(t => t.id === selectedTier);
    return tier?.price || 0;
  };

  const getContextualHeader = () => {
    switch (context) {
      case 'ai_pet':
        return {
          title: 'Unlock Your AI Pet Assistant',
          subtitle: 'Get personalized help managing your family',
          icon: 'paw',
        };
      case 'analytics':
        return {
          title: 'Discover Family Insights',
          subtitle: 'Track progress and celebrate achievements',
          icon: 'stats-chart',
        };
      case 'medical':
        return {
          title: 'Complete Health Tracking',
          subtitle: 'Keep your family healthy and safe',
          icon: 'medical',
        };
      default:
        return {
          title: 'Upgrade to Premium',
          subtitle: 'Unlock all features for your family',
          icon: 'star',
        };
    }
  };

  const header = getContextualHeader();

  if (purchaseError) {
    Alert.alert(
      t('monetization:error.purchaseFailed'),
      purchaseError,
      [{ text: t('common:buttons.ok') }]
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
      >
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Ionicons name={header.icon as any} size={48} color="#fff" />
          <Text style={styles.headerTitle}>{header.title}</Text>
          <Text style={styles.headerSubtitle}>{header.subtitle}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Billing Period Toggle */}
        {pricingConfig.defaultView !== 'comparison' && (
          <View style={styles.billingToggle}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                billingPeriod === 'monthly' && styles.activeToggle,
              ]}
              onPress={() => setBillingPeriod('monthly')}
            >
              <Text
                style={[
                  styles.toggleText,
                  billingPeriod === 'monthly' && styles.activeToggleText,
                ]}
              >
                Monthly
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.toggleButton,
                billingPeriod === 'yearly' && styles.activeToggle,
              ]}
              onPress={() => setBillingPeriod('yearly')}
            >
              <Text
                style={[
                  styles.toggleText,
                  billingPeriod === 'yearly' && styles.activeToggleText,
                ]}
              >
                Yearly
              </Text>
              {pricingConfig.showSavings && (
                <View style={styles.yearlyBadge}>
                  <Text style={styles.yearlyBadgeText}>Save 33%</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Pricing Cards */}
        <View style={styles.pricingContainer}>
          {tiers
            .filter(tier => tier.id !== 'free')
            .map(tier => (
              <PricingCard
                key={tier.id}
                tier={tier}
                isPopular={tier.isPopular}
                isSelected={selectedTier === tier.id}
                onSelect={() => setSelectedTier(tier.id)}
                pricingConfig={pricingConfig}
              />
            ))}
        </View>

        {/* Feature Comparison */}
        <TouchableOpacity
          style={styles.comparisonButton}
          onPress={() => setShowFeatureComparison(!showFeatureComparison)}
        >
          <Text style={styles.comparisonButtonText}>
            {showFeatureComparison ? 'Hide' : 'Show'} Feature Comparison
          </Text>
          <Ionicons
            name={showFeatureComparison ? 'chevron-up' : 'chevron-down'}
            size={20}
            color="#2196F3"
          />
        </TouchableOpacity>

        {showFeatureComparison && (
          <View style={styles.comparisonTable}>
            {/* Add detailed feature comparison table here */}
            <Text style={styles.comparisonText}>
              Detailed feature comparison coming soon...
            </Text>
          </View>
        )}

        {/* Trust Badges */}
        <View style={styles.trustBadges}>
          <View style={styles.badge}>
            <Ionicons name="lock-closed" size={20} color="#666" />
            <Text style={styles.badgeText}>Secure Payment</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="refresh" size={20} color="#666" />
            <Text style={styles.badgeText}>Cancel Anytime</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="shield-checkmark" size={20} color="#666" />
            <Text style={styles.badgeText}>Family Safe</Text>
          </View>
        </View>

        {/* Terms */}
        <Text style={styles.terms}>
          {trialConfig.duration > 0
            ? `Start your ${trialConfig.duration}-day free trial. `
            : ''}
          Subscriptions auto-renew. Cancel anytime in Settings.
        </Text>
      </ScrollView>

      {/* CTA Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.ctaButton, isPurchasing && styles.ctaButtonDisabled]}
          onPress={handlePurchase}
          disabled={isPurchasing}
        >
          {isPurchasing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.ctaButtonText}>
              {trialConfig.duration > 0
                ? `Start ${trialConfig.duration}-Day Free Trial`
                : 'Subscribe Now'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
          <Text style={styles.restoreButtonText}>Restore Purchases</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 30,
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    right: 20,
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    position: 'relative',
  },
  activeToggle: {
    backgroundColor: '#2196F3',
  },
  toggleText: {
    fontSize: 16,
    color: '#666',
  },
  activeToggleText: {
    color: '#fff',
    fontWeight: '600',
  },
  yearlyBadge: {
    position: 'absolute',
    top: -8,
    right: 10,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  yearlyBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  pricingContainer: {
    marginBottom: 20,
  },
  pricingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedCard: {
    borderColor: '#2196F3',
  },
  popularCard: {
    borderColor: '#764ba2',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    backgroundColor: '#764ba2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  cardHeader: {
    marginBottom: 16,
  },
  tierName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  savingsBadge: {
    marginTop: 8,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  savingsText: {
    fontSize: 12,
    color: '#F57C00',
    fontWeight: '600',
  },
  featuresList: {
    marginTop: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  comparisonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 20,
  },
  comparisonButtonText: {
    fontSize: 14,
    color: '#2196F3',
    marginRight: 8,
  },
  comparisonTable: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  comparisonText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  trustBadges: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  badge: {
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  terms: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  ctaButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  ctaButtonDisabled: {
    opacity: 0.6,
  },
  ctaButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  restoreButtonText: {
    fontSize: 14,
    color: '#2196F3',
  },
});

export default PaywallScreen;