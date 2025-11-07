# NestQuest Monetization Implementation Guide

## Executive Summary

NestQuest will implement a **hybrid freemium subscription model** with strategic IAP supplements, targeting 5-8% conversion to premium within 12 months. The strategy balances aggressive monetization goals with the 45% DAU/MAU engagement target.

## Revenue Model Architecture

### Primary Revenue Streams

```
Target Revenue Mix (Year 2):
├── Subscriptions: 75-80%
├── One-time IAPs: 15-20%
└── Rewarded Ads: 0-5% (optional)
```

### Subscription Tiers

#### NestQuest Basic (Free)
- **Price**: $0
- **Family Members**: 3 max
- **Core Features**: Task management, basic gamification, community
- **Storage**: 10 photos, 5 documents
- **Goals**: 1 active family goal
- **Meal Planning**: Weekly (3 recipes)

#### NestQuest Plus
- **US Price**: $4.99/month or $39.99/year (33% savings)
- **LATAM Price**: $2.99/month or $24.99/year
- **Family Members**: 6
- **Premium Features**:
  - Unlimited tasks & missions
  - Advanced budget tracking
  - AI Pet Assistant (basic)
  - 100 photos, 50 documents
  - 3 active goals

#### NestQuest Family
- **US Price**: $9.99/month or $79.99/year (33% savings)
- **LATAM Price**: $5.99/month or $47.99/year
- **Family Members**: Unlimited
- **Premium Features**:
  - Full AI Pet Assistant
  - Advanced analytics
  - Medical tracking
  - Document scanning
  - Custom themes
  - Export features

### In-App Purchases

```javascript
const IAP_CATALOG = {
  themes: {
    premium_pack: { price: 4.99, description: "10 exclusive home themes" },
    seasonal_pack: { price: 2.99, description: "Holiday & seasonal themes" }
  },
  arcade_coins: {
    small: { price: 0.99, coins: 100 },
    medium: { price: 4.99, coins: 600 },
    large: { price: 9.99, coins: 1500 }
  },
  power_ups: {
    exp_boost_7d: { price: 1.99, description: "2x EXP for 7 days" },
    skip_quest: { price: 0.99, description: "Skip any quest" }
  }
};
```

## Implementation Phases

### Phase 1: Foundation (NOW - 2 Months)

#### 1.1 Core Infrastructure

**Services Created:**
- `/src/services/monetizationService.ts` - Core monetization logic
- `/src/services/analyticsService.ts` - Event tracking & metrics
- `/src/services/abTestingService.ts` - Experiment framework

**Redux Integration:**
- `/src/features/monetization/store/monetizationSlice.ts` - State management

**Key Actions:**
1. Install RevenueCat SDK:
```bash
npm install react-native-purchases
cd ios && pod install
```

2. Configure RevenueCat:
```typescript
// App.tsx or _layout.tsx
import Purchases from 'react-native-purchases';

const initializePurchases = async () => {
  Purchases.setDebugLogsEnabled(__DEV__);

  if (Platform.OS === 'ios') {
    await Purchases.configure({ apiKey: REVENUECAT_IOS_KEY });
  } else {
    await Purchases.configure({ apiKey: REVENUECAT_ANDROID_KEY });
  }
};
```

3. Update store configuration:
```typescript
// src/store/index.ts
import monetizationSlice from '../features/monetization/store/monetizationSlice';

const rootReducer = combineReducers({
  // ... existing reducers
  monetization: monetizationSlice,
});
```

#### 1.2 Analytics Setup

Install analytics SDKs:
```bash
npm install @amplitude/analytics-react-native
npm install @segment/analytics-react-native
```

Configure tracking:
```typescript
// Initialize in app startup
await analyticsService.initialize(userId);

// Track key events
analyticsService.track('app_open');
analyticsService.trackFeatureUsage('budget_insights', duration);
analyticsService.trackPaywall('shown', 'feature_gate', 'variant_a');
```

### Phase 2: Feature Gating (Months 2-3)

#### 2.1 Create Premium Gates

```typescript
// src/components/PremiumGate.tsx
import { useAppSelector } from '@/store';
import { selectCanAccessFeature } from '@/features/monetization/store/monetizationSlice';

export const PremiumGate: React.FC<{
  featureId: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ featureId, children, fallback }) => {
  const hasAccess = useAppSelector(selectCanAccessFeature(featureId));

  if (!hasAccess) {
    return fallback || <LockedFeaturePrompt featureId={featureId} />;
  }

  return <>{children}</>;
};
```

#### 2.2 Implement Feature Limits

```typescript
// Example: Limit free users to 3 family members
const MAX_FREE_MEMBERS = 3;

const canAddMember = () => {
  const tier = useAppSelector(selectSubscriptionTier);
  const memberCount = useAppSelector(selectFamilyMemberCount);

  if (tier === 'free' && memberCount >= MAX_FREE_MEMBERS) {
    dispatch(showPaywall({ trigger: 'member_limit', context: 'family' }));
    return false;
  }
  return true;
};
```

### Phase 3: Paywall Implementation (Month 3)

#### 3.1 Create Paywall Component

```typescript
// src/features/monetization/components/Paywall.tsx
export const Paywall: React.FC = () => {
  const tiers = useAppSelector(selectSubscriptionTiers);
  const abConfig = abTestingService.getPricingDisplayConfig();

  return (
    <Modal>
      <PaywallHeader />
      <FeatureComparison tiers={tiers} />
      <PricingCards
        defaultView={abConfig.defaultView}
        showSavings={abConfig.showSavings}
      />
      <TrialButton />
      <RestorePurchases />
    </Modal>
  );
};
```

#### 3.2 Paywall Triggers

```typescript
const PAYWALL_TRIGGERS = {
  feature_gate: ['ai_pet_full', 'analytics', 'medical_tracking'],
  usage_limit: ['member_limit', 'photo_limit', 'goal_limit'],
  time_based: ['day_3', 'day_7', 'day_14'],
  engagement: ['high_usage', 'power_user'],
  contextual: ['budget_insights', 'meal_ai', 'achievement_unlock']
};
```

### Phase 4: A/B Testing (Months 3-4)

#### 4.1 Experiment Setup

```typescript
// Initialize A/B testing
await abTestingService.initialize(userId, {
  subscription_tier: 'free',
  days_since_install: 5,
  family_size: 4
});

// Get experiment variants
const paywallConfig = abTestingService.getPaywallConfig();
const trialConfig = abTestingService.getTrialConfig();
```

#### 4.2 Key Experiments

1. **Paywall Timing**: Immediate vs After 3 Actions vs After 7 Days
2. **Trial Duration**: 7 days vs 14 days
3. **Pricing Display**: Monthly vs Yearly vs Side-by-side
4. **Onboarding Paywall**: None vs Soft (skippable)

### Phase 5: Optimization Loop (Months 4-6)

#### 5.1 Metrics Dashboard

```typescript
// src/features/monetization/components/MetricsDashboard.tsx
const MetricsDashboard = () => {
  const metrics = await analyticsService.getMonetizationAnalytics();

  return (
    <Dashboard>
      <MetricCard title="MRR" value={metrics.mrr} />
      <MetricCard title="ARPU" value={metrics.arpu} />
      <MetricCard title="LTV" value={metrics.ltv} />
      <ConversionFunnel data={metrics.conversionFunnel} />
      <RetentionCurve data={metrics.retentionRate} />
    </Dashboard>
  );
};
```

## Key Metrics to Track

### Conversion Metrics
- Free → Trial conversion rate (Target: 8-12%)
- Trial → Paid conversion rate (Target: 25-35%)
- Free → Paid conversion rate (Target: 5-8%)
- Paywall view → Purchase rate (Target: 3-5%)

### Revenue Metrics
- MRR (Monthly Recurring Revenue)
- ARPU (Target: $0.40-0.60)
- ARPPU (Target: $7-10)
- LTV (Target: $40-60)

### Engagement Metrics
- DAU/MAU (Target: ≥45%)
- D1/D7/D30 Retention
- Feature adoption rates
- Premium feature usage

## Regional Considerations

### LATAM Market Strategy

```typescript
const REGIONAL_PRICING = {
  US: { multiplier: 1.0, currency: 'USD' },
  CA: { multiplier: 1.3, currency: 'CAD' },
  MX: { multiplier: 0.6, currency: 'MXN', localPrice: true },
  GT: { multiplier: 0.5, currency: 'GTQ', localPrice: true },
  CR: { multiplier: 0.55, currency: 'CRC', localPrice: true }
};
```

### Payment Methods
- **US/Canada**: Credit cards, Apple/Google Pay
- **Mexico**: OXXO, credit/debit cards
- **Central America**: Local cards, cash vouchers

## Anti-Patterns to Avoid

### ❌ DON'T:
- Gate core engagement features (EXP, basic gamification)
- Show paywall on first app open
- Limit existing features after launch
- Use aggressive dark patterns
- Ignore free user experience
- Implement pay-to-win mechanics

### ✅ DO:
- Keep core family features free
- Gate convenience and advanced features
- Show paywall contextually
- Offer genuine value for premium
- Maintain ethical monetization
- Test everything with data

## Testing Checklist

### Pre-Launch Testing
- [ ] Purchase flow works on iOS TestFlight
- [ ] Purchase flow works on Android internal testing
- [ ] Restore purchases works after reinstall
- [ ] Regional pricing displays correctly
- [ ] Subscription management accessible
- [ ] Analytics events firing correctly
- [ ] A/B test variants loading properly
- [ ] Paywall dismissible and non-blocking
- [ ] Feature gates work correctly
- [ ] Trial expiration handled gracefully

### Post-Launch Monitoring
- [ ] Monitor conversion funnel daily
- [ ] Track refund rates (target <5%)
- [ ] Review paywall abandonment reasons
- [ ] Analyze feature usage by tier
- [ ] Monitor support tickets for purchase issues
- [ ] Track subscription renewal rates
- [ ] Review A/B test results weekly
- [ ] Adjust pricing based on elasticity data

## Integration Code Examples

### 1. Check Premium Access
```typescript
import { useAppSelector } from '@/store';
import { selectIsPremium, selectCanAccessFeature } from '@/features/monetization/store/monetizationSlice';

const MyComponent = () => {
  const isPremium = useAppSelector(selectIsPremium);
  const canUseAI = useAppSelector(selectCanAccessFeature('ai_pet_full'));

  if (!canUseAI) {
    return <UpgradePrompt feature="AI Pet Assistant" />;
  }

  return <AIAssistant />;
};
```

### 2. Track Premium Feature Usage
```typescript
const handlePremiumFeature = async () => {
  const hasAccess = monetizationService.hasAccessToFeature('analytics_dashboard');

  if (!hasAccess) {
    await dispatch(trackFeatureUsage({
      featureId: 'analytics_dashboard',
      isPremium: true
    }));
    dispatch(showPaywall({
      trigger: 'feature_locked',
      context: 'analytics'
    }));
    return;
  }

  // Show feature
  navigation.navigate('/analytics');
};
```

### 3. Handle Purchase
```typescript
const handleSubscribe = async (tierId: string) => {
  try {
    setLoading(true);

    // Track intent
    await analyticsService.track('subscription_started', { tier_id: tierId });

    // Make purchase
    const result = await dispatch(purchaseSubscription({ tierId, isYearly: true }));

    if (result.meta.requestStatus === 'fulfilled') {
      // Success
      await analyticsService.track('subscription_completed', { tier_id: tierId });
      showSuccessMessage('Welcome to NestQuest Premium!');
    }
  } catch (error) {
    await analyticsService.track('subscription_failed', {
      tier_id: tierId,
      error: error.message
    });
    showError('Purchase failed. Please try again.');
  } finally {
    setLoading(false);
  }
};
```

## Revenue Projections

### Conservative Scenario (Year 1)
- 10,000 active families by month 12
- 3% conversion to paid
- $6 ARPU for paying users
- **Monthly Revenue**: $1,800
- **Annual Revenue**: ~$15,000

### Target Scenario (Year 1)
- 25,000 active families
- 5% conversion rate
- $7.50 ARPU for paying users
- **Monthly Revenue**: $9,375
- **Annual Revenue**: ~$75,000

### Optimistic Scenario (Year 2)
- 100,000 active families
- 8% conversion rate
- $8.50 ARPU for paying users
- **Monthly Revenue**: $68,000
- **Annual Revenue**: ~$800,000

## Next Steps

1. **Immediate (Week 1)**:
   - Set up RevenueCat account
   - Configure products in App Store Connect
   - Configure products in Google Play Console
   - Initialize analytics SDK

2. **Short-term (Month 1)**:
   - Implement monetization service
   - Add Redux integration
   - Create basic paywall UI
   - Set up analytics tracking

3. **Medium-term (Months 2-3)**:
   - Implement feature gating
   - Launch A/B testing
   - Create paywall variants
   - Add regional pricing

4. **Long-term (Months 4-6)**:
   - Optimize based on data
   - Add family plan features
   - Consider rewarded ads
   - Expand payment methods

## Support & Resources

- RevenueCat Docs: https://docs.revenuecat.com/
- App Store Connect: https://appstoreconnect.apple.com/
- Google Play Console: https://play.google.com/console/
- Amplitude Analytics: https://amplitude.com/docs/

## Contact for Monetization Questions

For implementation questions or strategic decisions, consult:
- Product: Define feature gates and premium value
- Engineering: Technical implementation
- Analytics: Metrics and tracking setup
- Marketing: Messaging and positioning