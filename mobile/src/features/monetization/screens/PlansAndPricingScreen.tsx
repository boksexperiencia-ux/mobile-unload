/**
 * PlansAndPricingScreen.tsx
 *
 * A beautiful, conversion-optimized pricing page for NestQuest subscriptions.
 * Features premium styling, gradient backgrounds, i18n support, and comprehensive
 * plan comparison.
 *
 * @accessibility
 * - All interactive elements have proper accessibility labels
 * - Touch targets meet minimum 44x44 size requirements
 * - Screen reader friendly with descriptive labels
 * - High contrast colors for readability
 *
 * @i18n All user-facing strings use monetization:plans namespace
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  FormControl,
  Switch,
  Badge,
  Pressable,
  useColorModeValue,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

/**
 * Feature item in a pricing plan
 */
interface PlanFeature {
  key: string;
  included: boolean;
  premium?: boolean;
}

/**
 * Subscription plan configuration
 */
interface Plan {
  id: string;
  nameKey: string;
  descriptionKey: string;
  monthlyPrice: number;
  annualPrice: number;
  currency: string;
  popular?: boolean;
  trial?: boolean;
  features: PlanFeature[];
  maxUsers: number | 'unlimited';
  iconName: keyof typeof Ionicons.glyphMap;
  gradientColors: [string, string];
}

/**
 * Available subscription plans
 */
const plans: Plan[] = [
  {
    id: 'basic',
    nameKey: 'monetization:plans.basic.name',
    descriptionKey: 'monetization:plans.basic.description',
    monthlyPrice: 9.99,
    annualPrice: 99.99,
    currency: 'USD',
    features: [
      { key: 'members', included: true },
      { key: 'tasks', included: true },
      { key: 'budget', included: true },
      { key: 'mobile', included: true },
      { key: 'support', included: true },
      { key: 'analytics', included: false },
      { key: 'themes', included: false },
      { key: 'prioritySupport', included: false },
      { key: 'integrations', included: false },
    ],
    maxUsers: 4,
    iconName: 'home',
    gradientColors: ['#3b82f6', '#06b6d4'],
  },
  {
    id: 'family',
    nameKey: 'monetization:plans.familyPro.name',
    descriptionKey: 'monetization:plans.familyPro.description',
    monthlyPrice: 19.99,
    annualPrice: 199.99,
    currency: 'USD',
    popular: true,
    trial: true,
    features: [
      { key: 'members', included: true },
      { key: 'tasks', included: true },
      { key: 'budget', included: true },
      { key: 'health', included: true },
      { key: 'goals', included: true },
      { key: 'analytics', included: true, premium: true },
      { key: 'themes', included: true, premium: true },
      { key: 'support', included: true },
      { key: 'integrations', included: false },
    ],
    maxUsers: 8,
    iconName: 'people',
    gradientColors: ['#a855f7', '#ec4899'],
  },
  {
    id: 'enterprise',
    nameKey: 'monetization:plans.enterprise.name',
    descriptionKey: 'monetization:plans.enterprise.description',
    monthlyPrice: 39.99,
    annualPrice: 399.99,
    currency: 'USD',
    features: [
      { key: 'members', included: true },
      { key: 'tasks', included: true },
      { key: 'budget', included: true },
      { key: 'health', included: true },
      { key: 'goals', included: true },
      { key: 'analytics', included: true, premium: true },
      { key: 'themes', included: true, premium: true },
      { key: 'support', included: true },
      { key: 'integrations', included: true, premium: true },
    ],
    maxUsers: 'unlimited',
    iconName: 'business',
    gradientColors: ['#10b981', '#14b8a6'],
  },
];

/**
 * Plans and Pricing Screen Component
 *
 * Displays all available subscription plans with beautiful cards,
 * feature comparisons, and promo code support.
 */
export default function PlansAndPricingScreen() {
  const { t } = useI18n();
  const [isAnnual, setIsAnnual] = useState(true);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  // Theme colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'white');
  const secondaryText = useColorModeValue('gray.600', 'gray.400');
  const successBg = useColorModeValue('green.50', 'green.900');
  const successBorder = useColorModeValue('green.500', 'green.600');
  const successText = useColorModeValue('green.700', 'green.100');

  /**
   * Calculate savings for annual billing
   */
  const calculateSavings = (plan: Plan) => {
    const monthlyTotal = plan.monthlyPrice * 12;
    const savings = monthlyTotal - plan.annualPrice;
    const percentage = Math.round((savings / monthlyTotal) * 100);
    return { savings, percentage };
  };

  /**
   * Apply promo code discount
   */
  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === 'family2024') {
      setAppliedPromo('20% off first year');
    } else if (promoCode.toLowerCase() === 'save10') {
      setAppliedPromo('$10 off monthly plans');
    } else {
      setAppliedPromo(t('monetization:plans.invalidPromo', 'Invalid promo code'));
    }
  };

  /**
   * Get final price after promo code
   */
  const getPrice = (plan: Plan) => {
    const basePrice = isAnnual ? plan.annualPrice : plan.monthlyPrice;
    if (appliedPromo && appliedPromo.includes('20%')) {
      return isAnnual ? basePrice * 0.8 : basePrice;
    }
    if (appliedPromo && appliedPromo.includes('$10')) {
      return Math.max(0, basePrice - (isAnnual ? 120 : 10));
    }
    return basePrice;
  };

  /**
   * Navigate to checkout
   */
  const handleSelectPlan = (planId: string) => {
    router.push({
      pathname: '/subscription/checkout',
      params: {
        plan: planId,
        billing: isAnnual ? 'annual' : 'monthly',
      },
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <Box flex={1} bg={bgColor}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 32 }}
          accessibilityLabel={t('monetization:plans.title', 'Plans & Pricing')}
        >
        <Box px={4} pt={6}>
          {/* Header */}
          <HStack mb={6} alignItems="center">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel={t('monetization:plans.backToHome', 'Back to Home')}
              p={2}
            >
              <HStack space={2} alignItems="center">
                <Icon as={Ionicons} name="arrow-back" size="md" color="primary.600" />
                <Text color="primary.600" fontSize="md">
                  {t('monetization:plans.backToHome', 'Back to Home')}
                </Text>
              </HStack>
            </Pressable>
          </HStack>

          {/* Hero Section */}
          <VStack space={4} mb={8} alignItems="center">
            <Heading
              size="2xl"
              textAlign="center"
              color={textColor}
              accessibilityRole="header"
            >
              {t('monetization:plans.heroTitle', 'Choose Your Premium Plan')}
            </Heading>
            <Text
              fontSize="lg"
              textAlign="center"
              color={secondaryText}
              maxW="600px"
            >
              {t(
                'monetization:plans.heroSubtitle',
                'Professional family management tools to keep your household organized and efficient'
              )}
            </Text>
          </VStack>

          {/* Trial Banner */}
          <Box
            mb={6}
            p={4}
            bg={successBg}
            borderWidth={1}
            borderColor={successBorder}
            borderRadius="lg"
          >
            <HStack space={3} alignItems="center">
              <Icon as={Ionicons} name="gift" size="lg" color={successText} />
              <Text color={successText} fontSize="md" flex={1} fontWeight="medium">
                {t(
                  'monetization:plans.trialBanner',
                  'Start your FREE 14-day trial today - No credit card required!'
                )}
              </Text>
            </HStack>
          </Box>

          {/* Billing Toggle */}
          <VStack space={4} mb={8} alignItems="center">
            <HStack
              space={4}
              alignItems="center"
              p={3}
              bg={cardBg}
              borderRadius="full"
              shadow={2}
            >
              <Text
                fontSize="md"
                fontWeight={!isAnnual ? 'bold' : 'normal'}
                color={!isAnnual ? textColor : secondaryText}
              >
                {t('monetization:plans.monthly', 'Monthly')}
              </Text>
              <Switch
                isChecked={isAnnual}
                onToggle={() => setIsAnnual(!isAnnual)}
                size="md"
                accessibilityLabel={
                  isAnnual
                    ? t('monetization:plans.annual', 'Annual')
                    : t('monetization:plans.monthly', 'Monthly')
                }
              />
              <Text
                fontSize="md"
                fontWeight={isAnnual ? 'bold' : 'normal'}
                color={isAnnual ? textColor : secondaryText}
              >
                {t('monetization:plans.annual', 'Annual')}
              </Text>
              <Badge colorScheme="success" borderRadius="full">
                {t('monetization:plans.saveUpTo', 'Save up to {{percentage}}%', {
                  percentage: 25,
                })}
              </Badge>
            </HStack>
          </VStack>

          {/* Pricing Cards */}
          <VStack space={6} mb={8}>
            {plans.map((plan) => {
              const { savings, percentage } = calculateSavings(plan);
              const currentPrice = getPrice(plan);
              const featurePrefix = `monetization:plans.${plan.id}.features.`;

              return (
                <Box
                  key={plan.id}
                  bg={cardBg}
                  borderRadius="2xl"
                  borderWidth={plan.popular ? 3 : 1}
                  borderColor={plan.popular ? 'purple.500' : borderColor}
                  shadow={plan.popular ? 8 : 2}
                  overflow="hidden"
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <Box position="absolute" top={4} right={4} zIndex={10}>
                      <Badge
                        colorScheme="purple"
                        borderRadius="full"
                        px={3}
                        py={1}
                        _text={{ fontSize: 'sm', fontWeight: 'bold' }}
                      >
                        <HStack space={1} alignItems="center">
                          <Icon as={Ionicons} name="star" size="xs" color="white" />
                          <Text color="white" fontSize="sm" fontWeight="bold">
                            {t('monetization:plans.mostPopular', 'Most Popular')}
                          </Text>
                        </HStack>
                      </Badge>
                    </Box>
                  )}

                  {/* Card Header with Gradient */}
                  <Box>
                    <LinearGradient
                      colors={plan.gradientColors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{ padding: 24 }}
                    >
                      <HStack space={4} alignItems="center" mb={3}>
                        <Box
                          bg="white"
                          p={3}
                          borderRadius="xl"
                          shadow={3}
                        >
                          <Icon
                            as={Ionicons}
                            name={plan.iconName}
                            size="2xl"
                            color={plan.gradientColors[0]}
                          />
                        </Box>
                        <VStack flex={1}>
                          <Heading size="lg" color="white">
                            {t(plan.nameKey, plan.id)}
                          </Heading>
                          <Text color="white" opacity={0.9} fontSize="sm">
                            {t(plan.descriptionKey, '')}
                          </Text>
                        </VStack>
                      </HStack>

                      {/* Price */}
                      <VStack space={1}>
                        <HStack alignItems="baseline" space={1}>
                          <Heading size="3xl" color="white">
                            ${currentPrice.toFixed(2)}
                          </Heading>
                          <Text color="white" fontSize="lg" opacity={0.9}>
                            {t(
                              isAnnual
                                ? 'monetization:plans.perYear'
                                : 'monetization:plans.perMonth',
                              isAnnual ? '/year' : '/month'
                            )}
                          </Text>
                        </HStack>

                        {isAnnual && (
                          <VStack space={1}>
                            <Text color="white" fontSize="sm" opacity={0.9}>
                              ${(currentPrice / 12).toFixed(2)}
                              {t(
                                'monetization:plans.whenBilledAnnually',
                                '/month when billed annually'
                              )}
                            </Text>
                            <Badge colorScheme="green" alignSelf="flex-start">
                              {t('monetization:checkout.saveWithYearly', 'Save {{percentage}}%', {
                                percentage,
                              })}
                            </Badge>
                          </VStack>
                        )}

                        {appliedPromo && !appliedPromo.includes('Invalid') && (
                          <Badge colorScheme="success" alignSelf="flex-start" mt={2}>
                            {t('monetization:plans.promoApplied', 'Promo Applied: {{discount}}', {
                              discount: appliedPromo,
                            })}
                          </Badge>
                        )}
                      </VStack>
                    </LinearGradient>
                  </Box>

                  {/* Features List */}
                  <VStack space={3} p={6}>
                    {plan.features.map((feature) => {
                      const featureKey = `${featurePrefix}${feature.key}`;
                      return (
                        <HStack key={feature.key} space={3} alignItems="center">
                          <Icon
                            as={Ionicons}
                            name={feature.included ? 'checkmark-circle' : 'close-circle'}
                            size="md"
                            color={feature.included ? 'success.500' : 'gray.400'}
                          />
                          <Text
                            flex={1}
                            fontSize="md"
                            color={feature.included ? textColor : secondaryText}
                            strikeThrough={!feature.included}
                          >
                            {t(featureKey, feature.key)}
                          </Text>
                          {feature.premium && (
                            <Badge colorScheme="purple" size="sm">
                              {t('monetization:plans.premium', 'Premium')}
                            </Badge>
                          )}
                        </HStack>
                      );
                    })}
                  </VStack>

                  {/* Action Button */}
                  <Box px={6} pb={6}>
                    <Button
                      size="lg"
                      colorScheme={plan.popular ? 'purple' : 'primary'}
                      onPress={() => handleSelectPlan(plan.id)}
                      _text={{ fontSize: 'md', fontWeight: 'bold' }}
                      accessibilityRole="button"
                      accessibilityLabel={
                        plan.trial
                          ? t('monetization:plans.freeTrial', 'Start Free Trial')
                          : t('monetization:plans.choosePlan', 'Choose Plan')
                      }
                    >
                      {plan.trial
                        ? t('monetization:plans.freeTrial', 'Start Free Trial')
                        : t('monetization:plans.choosePlan', 'Choose Plan')}
                    </Button>

                    {plan.trial && (
                      <Text
                        textAlign="center"
                        fontSize="sm"
                        color={secondaryText}
                        mt={2}
                      >
                        {t('monetization:plans.trialThen', '14-day free trial, then {{price}}/{{period}}', {
                          price: `$${currentPrice.toFixed(2)}`,
                          period: isAnnual ? 'year' : 'month',
                        })}
                      </Text>
                    )}
                  </Box>
                </Box>
              );
            })}
          </VStack>

          {/* Promo Code Section */}
          <Box
            bg={cardBg}
            borderRadius="xl"
            borderWidth={1}
            borderColor={borderColor}
            p={6}
            mb={8}
            shadow={2}
          >
            <Heading size="md" mb={4} color={textColor}>
              {t('monetization:plans.promoCode', 'Promo Code')}
            </Heading>
            <VStack space={4}>
              <HStack space={3}>
                <FormControl flex={1}>
                  <Input
                    placeholder={t('monetization:plans.enterPromoCode', 'Enter promo code')}
                    value={promoCode}
                    onChangeText={setPromoCode}
                    size="lg"
                    accessibilityLabel={t('monetization:plans.enterPromoCode', 'Enter promo code')}
                  />
                </FormControl>
                <Button
                  onPress={applyPromoCode}
                  isDisabled={!promoCode.trim()}
                  size="lg"
                  px={6}
                  accessibilityRole="button"
                  accessibilityLabel={t('monetization:plans.apply', 'Apply')}
                >
                  {t('monetization:plans.apply', 'Apply')}
                </Button>
              </HStack>

              {appliedPromo && (
                <Badge
                  colorScheme={appliedPromo.includes('Invalid') ? 'error' : 'success'}
                  alignSelf="flex-start"
                  px={3}
                  py={2}
                >
                  {appliedPromo}
                </Badge>
              )}
            </VStack>
          </Box>

          {/* FAQ Section */}
          <Box
            bg={cardBg}
            borderRadius="xl"
            borderWidth={1}
            borderColor={borderColor}
            p={6}
            shadow={2}
          >
            <Heading size="md" mb={6} color={textColor}>
              {t('monetization:plans.faq.title', 'Frequently Asked Questions')}
            </Heading>
            <VStack space={6}>
              <VStack space={2}>
                <Heading size="sm" color={textColor}>
                  {t(
                    'monetization:plans.faq.changePlans.question',
                    'Can I change plans anytime?'
                  )}
                </Heading>
                <Text color={secondaryText} fontSize="md">
                  {t(
                    'monetization:plans.faq.changePlans.answer',
                    'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately with prorated billing.'
                  )}
                </Text>
              </VStack>

              <VStack space={2}>
                <Heading size="sm" color={textColor}>
                  {t(
                    'monetization:plans.faq.paymentMethods.question',
                    'What payment methods do you accept?'
                  )}
                </Heading>
                <Text color={secondaryText} fontSize="md">
                  {t(
                    'monetization:plans.faq.paymentMethods.answer',
                    'We accept all major credit cards, PayPal, Apple Pay, and Google Pay. All payments are processed securely.'
                  )}
                </Text>
              </VStack>

              <VStack space={2}>
                <Heading size="sm" color={textColor}>
                  {t(
                    'monetization:plans.faq.familyDiscount.question',
                    'Is there a family discount?'
                  )}
                </Heading>
                <Text color={secondaryText} fontSize="md">
                  {t(
                    'monetization:plans.faq.familyDiscount.answer',
                    'Our annual plans already include significant savings. Contact us for custom enterprise pricing for large organizations.'
                  )}
                </Text>
              </VStack>
            </VStack>
          </Box>
        </Box>
      </ScrollView>
      </Box>
    </KeyboardAvoidingView>
  );
}
