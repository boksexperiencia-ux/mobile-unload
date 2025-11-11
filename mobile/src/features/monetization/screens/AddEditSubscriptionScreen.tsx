/**
 * AddEditSubscriptionScreen.tsx
 *
 * Production-ready screen for selecting and managing NestQuest subscription plans.
 * Users can choose a plan tier, billing cycle, payment method, and apply promo codes.
 *
 * Features:
 * - Plan selection (Basic, Family Pro, Enterprise)
 * - Billing cycle toggle (Monthly/Annual with savings display)
 * - Payment method selection
 * - Promo code application
 * - Terms and conditions acceptance
 * - Subscription preview card
 * - Form validation
 * - Accessibility support
 */

import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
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
  Radio,
  Checkbox,
  Pressable,
  Badge,
  Divider,
  useToast,
  Spinner,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  purchaseSubscription,
  selectIsPurchasing,
  selectPurchaseError,
  selectSubscriptionTier,
} from '../store/monetizationSlice';

// Types
interface Plan {
  id: 'basic' | 'family-pro' | 'enterprise';
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  recommended?: boolean;
  color: string;
}

interface PaymentMethodOption {
  id: string;
  type: 'card' | 'paypal' | 'apple' | 'google';
  label: string;
  last4?: string;
}

interface SubscriptionFormData {
  selectedPlan: Plan | null;
  billingCycle: 'monthly' | 'annual';
  paymentMethod: PaymentMethodOption | null;
  promoCode: string;
  promoDiscount: number;
  agreedToTerms: boolean;
}

const AddEditSubscriptionScreen: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const isPurchasing = useAppSelector(selectIsPurchasing);
  const purchaseError = useAppSelector(selectPurchaseError);
  const currentTier = useAppSelector(selectSubscriptionTier);

  // Form state
  const [formData, setFormData] = useState<SubscriptionFormData>({
    selectedPlan: null,
    billingCycle: 'annual',
    paymentMethod: null,
    promoCode: '',
    promoDiscount: 0,
    agreedToTerms: false,
  });

  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Available plans
  const plans: Plan[] = useMemo(
    () => [
      {
        id: 'basic',
        name: t('monetization:plans.basic.name', 'Basic Family'),
        monthlyPrice: 4.99,
        annualPrice: 49.99,
        color: '#3B82F6',
        features: [
          t('monetization:plans.basic.features.members', 'Up to 4 family members'),
          t('monetization:plans.basic.features.tasks', 'Basic task management'),
          t('monetization:plans.basic.features.budget', 'Simple budget tracking'),
          t('monetization:plans.basic.features.mobile', 'Mobile app access'),
          t('monetization:plans.basic.features.support', 'Email support'),
        ],
      },
      {
        id: 'family-pro',
        name: t('monetization:plans.familyPro.name', 'Family Pro'),
        monthlyPrice: 9.99,
        annualPrice: 99.99,
        color: '#8B5CF6',
        recommended: true,
        features: [
          t('monetization:plans.familyPro.features.members', 'Up to 8 family members'),
          t('monetization:plans.familyPro.features.tasks', 'Advanced task management'),
          t('monetization:plans.familyPro.features.budget', 'Complete budget suite'),
          t('monetization:plans.familyPro.features.health', 'Health tracking'),
          t('monetization:plans.familyPro.features.goals', 'Goal setting & rewards'),
          t('monetization:plans.familyPro.features.analytics', 'Advanced analytics'),
          t('monetization:plans.familyPro.features.themes', 'Premium themes'),
          t('monetization:plans.familyPro.features.support', 'Priority support'),
        ],
      },
      {
        id: 'enterprise',
        name: t('monetization:plans.enterprise.name', 'Enterprise'),
        monthlyPrice: 19.99,
        annualPrice: 199.99,
        color: '#10B981',
        features: [
          t('monetization:plans.enterprise.features.members', 'Unlimited family members'),
          t('monetization:plans.enterprise.features.tasks', 'Enterprise task management'),
          t('monetization:plans.enterprise.features.budget', 'Advanced financial suite'),
          t('monetization:plans.enterprise.features.health', 'Health & wellness tracking'),
          t('monetization:plans.enterprise.features.goals', 'Advanced goal management'),
          t('monetization:plans.enterprise.features.analytics', 'Advanced analytics'),
          t('monetization:plans.enterprise.features.themes', 'Premium themes'),
          t('monetization:plans.enterprise.features.support', 'Priority support'),
          t('monetization:plans.enterprise.features.integrations', 'Custom integrations'),
        ],
      },
    ],
    [t]
  );

  // Available payment methods
  const paymentMethods: PaymentMethodOption[] = useMemo(
    () => [
      {
        id: 'card-1',
        type: 'card',
        label: t('monetization:paymentMethods.cardEndingIn', 'Card ending in {{last4}}', { last4: '4532' }),
        last4: '4532',
      },
      {
        id: 'card-2',
        type: 'card',
        label: t('monetization:paymentMethods.cardEndingIn', 'Card ending in {{last4}}', { last4: '7890' }),
        last4: '7890',
      },
      {
        id: 'paypal',
        type: 'paypal',
        label: 'PayPal',
      },
      {
        id: 'apple-pay',
        type: 'apple',
        label: 'Apple Pay',
      },
      {
        id: 'google-pay',
        type: 'google',
        label: 'Google Pay',
      },
    ],
    [t]
  );

  // Calculated values
  const selectedPrice = useMemo(() => {
    if (!formData.selectedPlan) return 0;
    return formData.billingCycle === 'monthly'
      ? formData.selectedPlan.monthlyPrice
      : formData.selectedPlan.annualPrice;
  }, [formData.selectedPlan, formData.billingCycle]);

  const annualSavings = useMemo(() => {
    if (!formData.selectedPlan) return 0;
    const monthlyTotal = formData.selectedPlan.monthlyPrice * 12;
    const annualTotal = formData.selectedPlan.annualPrice;
    return Math.round(((monthlyTotal - annualTotal) / monthlyTotal) * 100);
  }, [formData.selectedPlan]);

  const discountAmount = useMemo(() => {
    return (selectedPrice * formData.promoDiscount) / 100;
  }, [selectedPrice, formData.promoDiscount]);

  const finalPrice = useMemo(() => {
    return Math.max(0, selectedPrice - discountAmount);
  }, [selectedPrice, discountAmount]);

  // Handlers
  const handleSelectPlan = (plan: Plan) => {
    setFormData((prev) => ({ ...prev, selectedPlan: plan }));
  };

  const handleBillingCycleChange = (value: 'monthly' | 'annual') => {
    setFormData((prev) => ({ ...prev, billingCycle: value }));
  };

  const handleSelectPaymentMethod = (method: PaymentMethodOption) => {
    setFormData((prev) => ({ ...prev, paymentMethod: method }));
  };

  const handleApplyPromoCode = async () => {
    if (!formData.promoCode.trim()) {
      setPromoError(t('monetization:plans.invalidPromo', 'Invalid promo code'));
      return;
    }

    setIsApplyingPromo(true);
    setPromoError(null);

    // Simulate API call to validate promo code
    setTimeout(() => {
      // Mock validation - in production, this would call an API
      const validPromoCodes: Record<string, number> = {
        FAMILY20: 20,
        SAVE15: 15,
        WELCOME10: 10,
      };

      const discount = validPromoCodes[formData.promoCode.toUpperCase()];

      if (discount) {
        setFormData((prev) => ({ ...prev, promoDiscount: discount }));
        toast.show({
          description: t('monetization:plans.promoApplied', 'Promo Applied: {{discount}}', {
            discount: `${discount}%`,
          }),
          bg: 'success.600',
        });
      } else {
        setPromoError(t('monetization:plans.invalidPromo', 'Invalid promo code'));
      }

      setIsApplyingPromo(false);
    }, 1000);
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.selectedPlan) {
      toast.show({
        description: t('common:errors.validation', 'Please select a plan'),
        bg: 'error.600',
      });
      return;
    }

    if (!formData.paymentMethod) {
      toast.show({
        description: t('common:errors.validation', 'Please select a payment method'),
        bg: 'error.600',
      });
      return;
    }

    if (!formData.agreedToTerms) {
      toast.show({
        description: t('common:errors.validation', 'Please accept the terms and conditions'),
        bg: 'error.600',
      });
      return;
    }

    // Dispatch purchase action
    try {
      await dispatch(
        purchaseSubscription({
          tierId: formData.selectedPlan.id,
          isYearly: formData.billingCycle === 'annual',
        })
      ).unwrap();

      toast.show({
        description: t('monetization:success.message', 'Thank you for upgrading!'),
        bg: 'success.600',
      });

      router.back();
    } catch (error) {
      toast.show({
        description: purchaseError || t('monetization:error.genericError', 'Something went wrong'),
        bg: 'error.600',
      });
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const getPaymentMethodIcon = (type: PaymentMethodOption['type']) => {
    switch (type) {
      case 'card':
        return 'card-outline';
      case 'paypal':
        return 'logo-paypal';
      case 'apple':
        return 'logo-apple';
      case 'google':
        return 'logo-google';
      default:
        return 'wallet-outline';
    }
  };

  return (
    <Box flex={1} bg="coolGray.50">
      <LinearGradient
        colors={['#8B5CF6', '#6366F1', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200 }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <HStack
            alignItems="center"
            justifyContent="space-between"
            px={4}
            pt={Platform.OS === 'ios' ? 12 : 8}
            pb={4}
          >
            <HStack alignItems="center" space={3}>
              <Button
                variant="ghost"
                size="lg"
                onPress={handleCancel}
                accessibilityLabel={t('common:actions.cancel', 'Cancel')}
                accessibilityHint={t('common:actions.cancelHint', 'Dismiss this screen')}
                _pressed={{ bg: 'white:alpha.20' }}
              >
                <Icon as={Ionicons} name="close" size="lg" color="white" />
              </Button>
              <VStack>
                <Heading size="lg" color="white">
                  {t('monetization:plans.title', 'Plans & Pricing')}
                </Heading>
                <Text fontSize="sm" color="white:alpha.80">
                  {t('monetization:plans.subtitle', 'Choose the plan that fits your family')}
                </Text>
              </VStack>
            </HStack>
          </HStack>

          <VStack space={4} px={4} mt={4}>
            {/* Billing Cycle Toggle */}
            <Box
              bg="white"
              rounded="2xl"
              shadow={2}
              p={4}
              borderWidth={1}
              borderColor="coolGray.200"
            >
              <VStack space={3}>
                <HStack alignItems="center" justifyContent="space-between">
                  <Text fontSize="md" fontWeight="600" color="coolGray.800">
                    {t('monetization:checkout.billingCycle', 'Billing Cycle')}
                  </Text>
                  {formData.billingCycle === 'annual' && annualSavings > 0 && (
                    <Badge colorScheme="success" rounded="full" variant="solid">
                      {t('monetization:plans.saveUpTo', 'Save up to {{percentage}}%', {
                        percentage: annualSavings,
                      })}
                    </Badge>
                  )}
                </HStack>

                <Radio.Group
                  name="billingCycle"
                  value={formData.billingCycle}
                  onChange={(value) => handleBillingCycleChange(value as 'monthly' | 'annual')}
                  accessibilityLabel={t('monetization:checkout.billingCycle', 'Billing Cycle')}
                >
                  <VStack space={2}>
                    <Radio
                      value="monthly"
                      colorScheme="purple"
                      accessibilityLabel={t('monetization:plans.monthly', 'Monthly')}
                    >
                      <Text fontSize="md" color="coolGray.700">
                        {t('monetization:plans.monthly', 'Monthly')}
                      </Text>
                    </Radio>
                    <Radio
                      value="annual"
                      colorScheme="purple"
                      accessibilityLabel={t('monetization:plans.annual', 'Annual')}
                    >
                      <HStack alignItems="center" space={2}>
                        <Text fontSize="md" color="coolGray.700">
                          {t('monetization:plans.annual', 'Annual')}
                        </Text>
                        <Text fontSize="sm" color="success.600" fontWeight="600">
                          ({t('monetization:plans.saveUpTo', 'Save {{percentage}}%', { percentage: annualSavings })})
                        </Text>
                      </HStack>
                    </Radio>
                  </VStack>
                </Radio.Group>
              </VStack>
            </Box>

            {/* Plan Selection */}
            <VStack space={3}>
              <Text fontSize="lg" fontWeight="600" color="coolGray.800" px={1}>
                {t('monetization:plans.selectPlan', 'Select Plan')}
              </Text>

              {plans.map((plan) => (
                <Pressable
                  key={plan.id}
                  onPress={() => handleSelectPlan(plan)}
                  accessibilityRole="button"
                  accessibilityLabel={`${plan.name} plan`}
                  accessibilityState={{ selected: formData.selectedPlan?.id === plan.id }}
                  accessibilityHint={`Select ${plan.name} plan at ${
                    formData.billingCycle === 'monthly'
                      ? `$${plan.monthlyPrice} per month`
                      : `$${plan.annualPrice} per year`
                  }`}
                >
                  {({ isPressed }) => (
                    <Box
                      bg={isPressed ? 'coolGray.100' : 'white'}
                      rounded="2xl"
                      shadow={formData.selectedPlan?.id === plan.id ? 4 : 2}
                      borderWidth={2}
                      borderColor={
                        formData.selectedPlan?.id === plan.id
                          ? plan.color
                          : 'coolGray.200'
                      }
                      overflow="hidden"
                      style={{
                        transform: [
                          {
                            scale: isPressed ? 0.98 : 1,
                          },
                        ],
                      }}
                    >
                      {plan.recommended && (
                        <Box bg={plan.color} py={1}>
                          <Text
                            fontSize="xs"
                            fontWeight="700"
                            color="white"
                            textAlign="center"
                            textTransform="uppercase"
                            letterSpacing="wider"
                          >
                            {t('monetization:plans.mostPopular', 'Most Popular')}
                          </Text>
                        </Box>
                      )}

                      <VStack space={3} p={4}>
                        <HStack alignItems="flex-start" justifyContent="space-between">
                          <VStack flex={1}>
                            <Text fontSize="xl" fontWeight="700" color="coolGray.800">
                              {plan.name}
                            </Text>
                            <HStack alignItems="baseline" space={1} mt={1}>
                              <Text fontSize="3xl" fontWeight="800" color={plan.color}>
                                $
                                {formData.billingCycle === 'monthly'
                                  ? plan.monthlyPrice.toFixed(2)
                                  : plan.annualPrice.toFixed(2)}
                              </Text>
                              <Text fontSize="sm" color="coolGray.600">
                                {formData.billingCycle === 'monthly'
                                  ? t('monetization:plans.perMonth', '/month')
                                  : t('monetization:plans.perYear', '/year')}
                              </Text>
                            </HStack>
                            {formData.billingCycle === 'annual' && (
                              <Text fontSize="xs" color="coolGray.500" mt={1}>
                                {t('monetization:plans.whenBilledAnnually', '/month when billed annually')}
                              </Text>
                            )}
                          </VStack>

                          {formData.selectedPlan?.id === plan.id && (
                            <Icon
                              as={Ionicons}
                              name="checkmark-circle"
                              size="2xl"
                              color={plan.color}
                            />
                          )}
                        </HStack>

                        <Divider bg="coolGray.200" />

                        <VStack space={2}>
                          {plan.features.map((feature, index) => (
                            <HStack key={index} alignItems="center" space={2}>
                              <Icon
                                as={Ionicons}
                                name="checkmark-circle"
                                size="sm"
                                color={plan.color}
                              />
                              <Text fontSize="sm" color="coolGray.700" flex={1}>
                                {feature}
                              </Text>
                            </HStack>
                          ))}
                        </VStack>
                      </VStack>
                    </Box>
                  )}
                </Pressable>
              ))}
            </VStack>

            {/* Payment Method Selection */}
            {formData.selectedPlan && (
              <Box
                bg="white"
                rounded="2xl"
                shadow={2}
                p={4}
                borderWidth={1}
                borderColor="coolGray.200"
              >
                <VStack space={3}>
                  <Text fontSize="md" fontWeight="600" color="coolGray.800">
                    {t('monetization:checkout.paymentMethod', 'Payment Method')}
                  </Text>

                  <Radio.Group
                    name="paymentMethod"
                    value={formData.paymentMethod?.id || ''}
                    onChange={(value) => {
                      const method = paymentMethods.find((m) => m.id === value);
                      if (method) handleSelectPaymentMethod(method);
                    }}
                    accessibilityLabel={t('monetization:checkout.paymentMethod', 'Payment Method')}
                  >
                    <VStack space={2}>
                      {paymentMethods.map((method) => (
                        <Radio
                          key={method.id}
                          value={method.id}
                          colorScheme="purple"
                          accessibilityLabel={method.label}
                        >
                          <HStack alignItems="center" space={2}>
                            <Icon
                              as={Ionicons}
                              name={getPaymentMethodIcon(method.type)}
                              size="sm"
                              color="coolGray.600"
                            />
                            <Text fontSize="md" color="coolGray.700">
                              {method.label}
                            </Text>
                          </HStack>
                        </Radio>
                      ))}
                    </VStack>
                  </Radio.Group>

                  <Button
                    variant="outline"
                    colorScheme="purple"
                    leftIcon={<Icon as={Ionicons} name="add-circle-outline" />}
                    accessibilityLabel={t('monetization:paymentMethods.addNew', 'Add Payment Method')}
                    accessibilityHint={t('common:actions.addHint', 'Add a new payment method')}
                  >
                    {t('monetization:paymentMethods.addNew', 'Add Payment Method')}
                  </Button>
                </VStack>
              </Box>
            )}

            {/* Promo Code */}
            {formData.selectedPlan && (
              <Box
                bg="white"
                rounded="2xl"
                shadow={2}
                p={4}
                borderWidth={1}
                borderColor="coolGray.200"
              >
                <VStack space={3}>
                  <Text fontSize="md" fontWeight="600" color="coolGray.800">
                    {t('monetization:plans.promoCode', 'Promo Code')}
                  </Text>

                  <FormControl isInvalid={!!promoError}>
                    <HStack space={2}>
                      <Input
                        flex={1}
                        placeholder={t('monetization:plans.enterPromoCode', 'Enter promo code')}
                        value={formData.promoCode}
                        onChangeText={(text) =>
                          setFormData((prev) => ({ ...prev, promoCode: text }))
                        }
                        isDisabled={formData.promoDiscount > 0}
                        accessibilityLabel={t('monetization:plans.promoCode', 'Promo Code')}
                        accessibilityHint={t('common:actions.enterHint', 'Enter a promo code')}
                      />
                      <Button
                        onPress={handleApplyPromoCode}
                        isLoading={isApplyingPromo}
                        isDisabled={!formData.promoCode.trim() || formData.promoDiscount > 0}
                        colorScheme="purple"
                        accessibilityLabel={t('monetization:plans.apply', 'Apply')}
                        accessibilityHint={t('common:actions.applyHint', 'Apply promo code')}
                      >
                        {t('monetization:plans.apply', 'Apply')}
                      </Button>
                    </HStack>
                    {promoError && (
                      <FormControl.ErrorMessage
                        leftIcon={<Icon as={Ionicons} name="alert-circle-outline" />}
                      >
                        {promoError}
                      </FormControl.ErrorMessage>
                    )}
                    {formData.promoDiscount > 0 && (
                      <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        bg="success.50"
                        p={2}
                        rounded="lg"
                        mt={2}
                      >
                        <HStack alignItems="center" space={2}>
                          <Icon as={Ionicons} name="checkmark-circle" color="success.600" />
                          <Text fontSize="sm" color="success.800" fontWeight="600">
                            {t('monetization:plans.promoApplied', 'Promo Applied: {{discount}}', {
                              discount: `${formData.promoDiscount}% off`,
                            })}
                          </Text>
                        </HStack>
                        <Button
                          size="xs"
                          variant="ghost"
                          colorScheme="success"
                          onPress={() =>
                            setFormData((prev) => ({ ...prev, promoCode: '', promoDiscount: 0 }))
                          }
                          accessibilityLabel={t('common:actions.remove', 'Remove')}
                        >
                          <Icon as={Ionicons} name="close" size="sm" />
                        </Button>
                      </HStack>
                    )}
                  </FormControl>
                </VStack>
              </Box>
            )}

            {/* Preview Card */}
            {formData.selectedPlan && (
              <Box
                bg="white"
                rounded="2xl"
                shadow={2}
                p={4}
                borderWidth={1}
                borderColor="coolGray.200"
              >
                <VStack space={3}>
                  <HStack alignItems="center" space={2}>
                    <Icon as={Ionicons} name="receipt-outline" size="md" color="purple.600" />
                    <Text fontSize="md" fontWeight="600" color="coolGray.800">
                      {t('monetization:checkout.summary', 'Order Summary')}
                    </Text>
                  </HStack>

                  <Divider bg="coolGray.200" />

                  <VStack space={2}>
                    <HStack justifyContent="space-between">
                      <Text fontSize="sm" color="coolGray.600">
                        {formData.selectedPlan.name}
                      </Text>
                      <Text fontSize="sm" color="coolGray.800" fontWeight="600">
                        ${selectedPrice.toFixed(2)}
                      </Text>
                    </HStack>

                    <HStack justifyContent="space-between">
                      <Text fontSize="sm" color="coolGray.600">
                        {t('monetization:checkout.billingCycle', 'Billing Cycle')}
                      </Text>
                      <Text fontSize="sm" color="coolGray.800">
                        {formData.billingCycle === 'monthly'
                          ? t('monetization:plans.monthly', 'Monthly')
                          : t('monetization:plans.annual', 'Annual')}
                      </Text>
                    </HStack>

                    {formData.promoDiscount > 0 && (
                      <HStack justifyContent="space-between">
                        <Text fontSize="sm" color="success.600">
                          {t('common:labels.discount', 'Discount')} ({formData.promoDiscount}%)
                        </Text>
                        <Text fontSize="sm" color="success.600" fontWeight="600">
                          -${discountAmount.toFixed(2)}
                        </Text>
                      </HStack>
                    )}

                    <Divider bg="coolGray.200" />

                    <HStack justifyContent="space-between" alignItems="center">
                      <Text fontSize="lg" fontWeight="700" color="coolGray.800">
                        {t('monetization:checkout.total', 'Total')}
                      </Text>
                      <VStack alignItems="flex-end">
                        <Text fontSize="2xl" fontWeight="800" color="purple.600">
                          ${finalPrice.toFixed(2)}
                        </Text>
                        <Text fontSize="xs" color="coolGray.500">
                          {formData.billingCycle === 'monthly'
                            ? t('monetization:plans.billedMonthly', 'Billed monthly')
                            : t('monetization:plans.billedAnnually', 'Billed annually')}
                        </Text>
                      </VStack>
                    </HStack>
                  </VStack>
                </VStack>
              </Box>
            )}

            {/* Terms and Conditions */}
            {formData.selectedPlan && (
              <Box
                bg="white"
                rounded="2xl"
                shadow={2}
                p={4}
                borderWidth={1}
                borderColor="coolGray.200"
              >
                <Checkbox
                  value="terms"
                  isChecked={formData.agreedToTerms}
                  onChange={(isChecked) =>
                    setFormData((prev) => ({ ...prev, agreedToTerms: isChecked }))
                  }
                  colorScheme="purple"
                  accessibilityLabel={t('common:labels.termsAndConditions', 'Terms and Conditions')}
                  accessibilityHint={t('common:actions.agreeHint', 'Agree to terms and conditions')}
                >
                  <Text fontSize="sm" color="coolGray.700" flex={1}>
                    {t('common:labels.agreeToTerms', 'I agree to the')}{' '}
                    <Text color="purple.600" underline>
                      {t('common:labels.termsOfService', 'Terms of Service')}
                    </Text>{' '}
                    {t('common:labels.and', 'and')}{' '}
                    <Text color="purple.600" underline>
                      {t('common:labels.privacyPolicy', 'Privacy Policy')}
                    </Text>
                  </Text>
                </Checkbox>
              </Box>
            )}
          </VStack>
        </ScrollView>

        {/* Fixed Bottom Actions */}
        {formData.selectedPlan && (
          <Box
            bg="white"
            borderTopWidth={1}
            borderTopColor="coolGray.200"
            px={4}
            py={3}
            shadow={6}
            position="absolute"
            bottom={0}
            left={0}
            right={0}
          >
            <VStack space={2}>
              <Button
                size="lg"
                colorScheme="purple"
                onPress={handleSubmit}
                isLoading={isPurchasing}
                isDisabled={
                  !formData.selectedPlan ||
                  !formData.paymentMethod ||
                  !formData.agreedToTerms ||
                  isPurchasing
                }
                leftIcon={<Icon as={Ionicons} name="checkmark-circle" />}
                accessibilityLabel={t('monetization:checkout.completePurchase', 'Complete Purchase')}
                accessibilityHint={t('common:actions.submitHint', 'Complete your subscription purchase')}
                accessibilityState={{ disabled: isPurchasing }}
                _text={{
                  fontSize: 'md',
                  fontWeight: '700',
                }}
              >
                {isPurchasing
                  ? t('monetization:checkout.processing', 'Processing...')
                  : t('monetization:checkout.completePurchase', 'Complete Purchase')}
              </Button>

              <Button
                size="md"
                variant="ghost"
                colorScheme="coolGray"
                onPress={handleCancel}
                isDisabled={isPurchasing}
                accessibilityLabel={t('common:actions.cancel', 'Cancel')}
                accessibilityHint={t('common:actions.cancelHint', 'Cancel subscription purchase')}
              >
                {t('common:actions.cancel', 'Cancel')}
              </Button>
            </VStack>
          </Box>
        )}
      </KeyboardAvoidingView>
    </Box>
  );
};

export default AddEditSubscriptionScreen;
